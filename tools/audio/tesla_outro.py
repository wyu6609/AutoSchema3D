"""Append the two EV comparison cues without re-encoding any existing speech."""
import argparse
import asyncio
import hashlib
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

import numpy as np

from extend_tesla import LANGUAGES, MODELS
from mix_score import TAG, ffmpeg, rms, samples

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
from directory_narration import VOICES


async def voice(cache, lang, text):
    """Cache an entire sentence group for one 7.5-second caption."""
    speaker = VOICES[lang]
    key = hashlib.sha256((speaker + text).encode()).hexdigest()[:16]
    path = cache / (key + '.mp3')
    if not path.exists():
        import edge_tts
        temp = path.with_suffix('.partial')
        for attempt in range(3):
            try:
                await edge_tts.Communicate(text, speaker, rate='+7%').save(str(temp))
                temp.replace(path)
                break
            except (TimeoutError, edge_tts.exceptions.NoAudioReceived):
                temp.unlink(missing_ok=True)
                if attempt == 2:
                    raise
                await asyncio.sleep(2 ** attempt)
    return path


def active_level(audio, rate):
    # Estimate speech level from 100 ms bins, skipping pauses and quiet score.
    power = (audio.reshape(-1, rate // 10) ** 2).mean(axis=1)
    voiced = power[power > 10 ** (-33 / 10)]
    if not len(voiced):
        raise ValueError('Missing voice')
    return np.sqrt(voiced.mean())


def cue(path, rate, level):
    raw = samples(path, rate, 1).ravel()
    active = np.flatnonzero(np.abs(raw) > .002)
    if len(active) < rate // 4:
        raise ValueError(f'Empty cue: {path}')
    clip = raw[max(0, active[0]-rate//16):active[-1]+rate//12]
    # Reserve room for a short breath at either end. Shorter lines keep
    # their natural pace. Longer lines retain their pitch.
    speed = len(clip) / (7.05 * rate)
    if speed > 1.2:
        raise ValueError(f'Shorten this cue: {path}')
    if speed > 1:
        data = ffmpeg('-f', 'f32le', '-ar', rate, '-ac', 1, '-i', '-',
                      '-af', f'atempo={speed:.7f}', '-f', 'f32le', '-', data=clip.tobytes())
        clip = np.frombuffer(data, '<f4')
    result = np.zeros(15 * rate // 2, dtype='<f4')
    start = rate // 6
    result[start:start+len(clip)] = clip
    result *= min(level / active_level(result, rate), .83 / np.max(np.abs(result)))
    return result


def payload_start(data, bitrate, rate):
    """Skip ID3 and the initial CBR Info frame in a project master."""
    size = sum((b & 127) << (7 * (3-i)) for i, b in enumerate(data[6:10]))
    offset = 10 + size
    pos = offset + (144 * bitrate // rate)
    if (data[:3] != b'ID3' or TAG not in data[:offset] or
            b'Info' not in data[offset:pos] or data[pos:pos+2] != b'\xff\xfb'):
        raise ValueError('Expected the project CBR MP3 master')
    return pos


def append(src, dst, lines, is_y):
    seconds, rate, channels, bitrate = (180, 48000, 2, 128000) if is_y else (120, 44100, 1, 112000)
    cut = seconds * rate
    original = samples(src, rate, channels)
    if len(original) != cut or dst.exists():
        raise ValueError(f'Expected a {seconds}s master and a fresh output path: {src}')
    level = active_level(original[-30*rate:].mean(axis=1), rate)
    tail = np.concatenate([cue(path, rate, level) for path in lines])
    with TemporaryDirectory(dir=dst.parent) as tmp:
        joined, ready = Path(tmp) / 'joined.mp3', Path(tmp) / 'ready.mp3'
        # Encode only silence before the new speech, on the original CBR
        # frame grid. Disable the bit reservoir so the first retained frame
        # never depends on data in the discarded frames.
        delay = f'adelay={cut}S' + (',pan=stereo|c0=c0|c1=c0' if is_y else '')
        ffmpeg('-f', 'f32le', '-ar', rate, '-ac', 1, '-i', '-', '-ac', channels,
               '-af', delay, '-c:a', 'libmp3lame', '-b:a', bitrate,
               '-reservoir', 0, '-metadata', 'comment=' + TAG.decode(), joined,
               data=tail.tobytes())
        old = src.read_bytes()
        payload = old[payload_start(old, bitrate, rate):]
        new = joined.read_bytes()
        start = payload_start(new, bitrate, rate)
        end = start + len(payload)
        if new[end:end+2] != b'\xff\xfb':
            raise ValueError(f'Frame grid mismatch: {src}')
        joined.write_bytes(new[:start] + payload + new[end:])
        # Remux to refresh the checksum, seek table and gapless fields.
        ffmpeg('-i', joined, '-c:a', 'copy', ready)
        decoded = samples(ready, rate, channels)
        if (len(decoded) != cut + 15 * rate or not np.array_equal(decoded[:cut], original)
                or np.max(np.abs(decoded[cut:])) >= 1):
            raise ValueError(f'Duration, prefix alignment or clipping error: {src}')
        for spoken, rendered in zip(np.split(tail, 2), np.split(decoded[cut:].mean(axis=1), 2)):
            if not np.corrcoef(spoken, rendered)[0, 1] > .98 or rms(rendered) < .01:
                raise ValueError(f'Missing or misaligned outro cue: {src}')
        ready.rename(dst)
    print(f'{dst.name}: {seconds + 15}s, original samples unchanged', flush=True)


async def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--cache', type=Path, required=True)
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    args.output.mkdir(parents=True, exist_ok=True)
    copy = json.loads((ROOT / 'src/animation/teslaOutro.json').read_text(encoding='utf8'))
    # Finish the network phase first, so interrupted speech requests can
    # resume from cache without invalidating any already-rendered tracks.
    jobs = []
    for model in (*MODELS, 'juniper'):
        for lang in LANGUAGES:
            name = f'{model}-{lang}.mp3'
            lines = [await voice(args.cache, lang, text) for text in copy[model][lang]]
            jobs.append((name, lines, model == 'juniper'))
    for name, lines, is_y in jobs:
        append(args.source / name, args.output / name, lines, is_y)


if __name__ == '__main__':
    asyncio.run(main())
