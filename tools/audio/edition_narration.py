"""Record the 90-second English additions after running catalog-voice.mjs.

From the project root run
python tools/audio/edition_narration.py --cache ../speech-cache gt3rs fk8 captiva
with edge-tts, numpy and ffmpeg. Only the English narration text goes to
the speech service. Other languages and the source caption files are untouched.
"""
import argparse
import asyncio
import json
from pathlib import Path

from aiohttp import ClientError
from edge_tts.exceptions import EdgeTTSException
import numpy as np

from mix_score import VOICE_ONLY, ffmpeg, samples, rms
from connected_read import RATE, ROOT, read, speech, record_phrases, fit_phrase


def pronunciation(s):
    return s.replace('911 GT3 RS', 'nine eleven G T three R S')


async def take(lines, cache):
    for attempt in range(6):
        try:
            return await speech(' '.join(lines), cache, '-16%')
        except (EdgeTTSException, ClientError, TimeoutError):
            if attempt == 5:
                raise
            await asyncio.sleep(2**attempt)


async def record(model, cache):
    rows = read(f'cars/{model}-tour.json')['en']
    if len(rows) != 9 or any(len(row) != 3 for row in rows):
        raise ValueError('Expected nine pairs of captions')
    phrases = [pronunciation(s) for row in rows for s in row[1:]]
    chapters, breaks = [], []
    for start in range(0, 18, 6):
        # Three chapters together retain the narrator's phrasing between shots.
        lines = phrases[start:start+6]
        raw, markers = await take(lines, cache)
        pairs = [lines[n:n+2] for n in range(0, len(lines), 2)]
        for i, (clip, tags) in enumerate(record_phrases(raw, markers, pairs)):
            at = start*5 + 10*i
            corrected, pause, tempo = fit_phrase(clip, tags, 10, minimum_tempo=.875)
            corrected *= np.clip(.063 / rms(corrected), .65, 2.5)
            chapters.append(corrected)
            breaks.append(round(at + pause[0], 2))
            print(model, at, f'{len(clip)/RATE:.2f}s tempo {tempo:.3f}', breaks[-1])
    return np.concatenate(chapters), breaks


def encode(model, voice, breaks):
    if model not in VOICE_ONLY or len(voice) != 90*RATE:
        raise ValueError(f'Unexpected format for {model}')
    dest = ROOT / 'public' / 'media' / f'{model}-en.mp3'
    tmp = dest.with_suffix('.tmp.mp3')
    gain = -24-20*np.log10(rms(voice))
    try:
        ffmpeg('-y', '-f', 'f32le', '-ar', RATE, '-ac', 1, '-i', '-',
               '-af', f'volume={gain:.4f}dB,alimiter=limit=0.80:level=false:latency=true',
               '-ar', 44100, '-c:a', 'libmp3lame', '-b:a', '112k', '-metadata',
               'comment=AutoSchema3D-Voice-1', tmp, data=voice.astype('<f4').tobytes())
        decoded = samples(tmp, RATE, 1).ravel()
        if len(decoded) != len(voice) or np.max(np.abs(decoded)) >= .99:
            raise ValueError(f'Invalid length or peak for {model}')
        boundaries = sorted([*range(0, 91, 10), *breaks])
        for a, b in zip(boundaries, boundaries[1:]):
            section = slice(round(a*RATE), round(b*RATE))
            before, after = voice[section], decoded[section]
            edge = np.r_[after[:RATE//25], after[-RATE//25:]]
            if (rms(after) < .01 or np.max(np.abs(edge)) > .004
                    or not np.corrcoef(before, after)[0, 1] > .95):
                raise ValueError(f'Failed timing or level check at {a} seconds')
        tmp.replace(dest)
    finally:
        tmp.unlink(missing_ok=True)


async def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', required=True, type=Path)
    parser.add_argument('models', nargs='+', choices=['gt3rs', 'camry2020', 'fk8', 'captiva'])
    args = parser.parse_args()
    for model in args.models:
        voice, breaks = await record(model, args.cache)
        encode(model, voice, breaks)
        path = args.cache / f'{model}.breaks.json'
        path.write_text(json.dumps(breaks)+'\n', encoding='utf-8')
        print('Use in src/animation/narration.json under breaks,', model, 'en', breaks)


if __name__ == '__main__':
    asyncio.run(main())
