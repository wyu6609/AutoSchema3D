"""Record English Tesla narration and fit whole phrases to the film shots."""
import argparse
import asyncio
import json
from pathlib import Path

from aiohttp import ClientError
from edge_tts.exceptions import EdgeTTSException
import numpy as np

from connected_read import RATE, read, speech, record_phrases, fit_phrase
from mix_score import SCORE, TAG, ffmpeg, samples, rms


def chapters(model):
    rows = read(f'cars/{model}-tour.json')['en']
    coverage = read('animation/narration.json')['coverage']['en']
    ending = read('animation/teslaOutro.json')[model]['en']
    times = [*range(0, 91, 10), 95.8, 101.7, 108, 113.8, 120, 127.5, 135]
    lines = [row[1:] for row in rows] + [[line] for line in coverage + ending]
    if len(times) != len(lines) + 1:
        raise ValueError('Incomplete tour script')
    return list(zip(times, times[1:], lines))


async def record(model, cache):
    tour = chapters(model)
    audio = np.zeros(135*RATE, dtype='<f4')
    breaks = []
    for first, last in [(0, 3), (3, 6), (6, 9), (9, 14), (14, 16)]:
        shots = tour[first:last]
        rows = [[s.replace('Model 3', 'Model Three') for s in row] for _, _, row in shots]
        text = ' '.join(s for row in rows for s in row)
        for attempt in range(5):
            try:
                raw, cues = await speech(text, cache, '-16%')
                break
            except (EdgeTTSException, ClientError, TimeoutError):
                if attempt == 4:
                    raise
                await asyncio.sleep(2**attempt)
        for (clip, tags), (start, end, _) in zip(record_phrases(raw, cues, rows), shots):
            corrected, pauses, tempo = fit_phrase(clip, tags, end-start)
            breaks.extend(round(start+pause, 2) for pause in pauses)
            # Gently balance the level between paragraphs before adding the bed.
            corrected *= np.clip(.063 / rms(corrected), .65, 2.5)
            audio[round(start*RATE):round(end*RATE)] = corrected
            print(f'{model} {start:5.1f}s  read {len(clip)/RATE:5.2f}s  tempo {tempo:.3f}')
    if len(breaks) != 9:
        raise ValueError('Missing caption timings')
    return audio, breaks


def encode(model, path, voice, breaks):
    # Reuse the same Pearl excerpts as the other languages. The savings
    # calculation remains unscored. Model S is voice only from the start.
    tag = 'AutoSchema3D-Voice-1'
    mix = voice.copy()
    if model != 'models':
        tag = TAG.decode()
        score = samples(SCORE, RATE, 1).ravel()
        if len(score) != 90*RATE:
            raise ValueError('Expected the 90-second project score')
        bed = np.concatenate((score, score[54*RATE:84*RATE]))
        fade = RATE//2
        bed[90*RATE-fade:90*RATE] *= np.linspace(1, 0, fade)
        bed[90*RATE:90*RATE+fade] *= np.linspace(0, 1, fade)
        bed[-2*fade:] *= np.linspace(1, 0, 2*fade)
        mix[:len(bed)] += bed * (10**(-16/20)*rms(voice)/rms(bed))
    tmp = path.with_suffix('.tmp.mp3')
    if path.exists():
        raise FileExistsError(path)
    try:
        gain = -24-20*np.log10(rms(voice))
        ffmpeg('-y', '-f', 'f32le', '-ar', RATE, '-ac', 1, '-i', '-',
               '-af', f'volume={gain:.4f}dB,alimiter=limit=0.80:level=false:latency=true',
               '-ar', 44100, '-c:a', 'libmp3lame', '-b:a', '112k', '-metadata',
               'comment='+tag, tmp, data=mix.tobytes())
        decoded = samples(tmp, RATE, 1).ravel()
        if len(decoded) != len(voice) or np.max(np.abs(decoded)) >= .99:
            raise ValueError(f'Invalid duration or clipped recording: {model}')
        cuts = sorted([*range(0, 91, 10), *breaks, 95.8, 101.7, 108, 113.8, 120, 127.5, 135])
        for a, b in zip(cuts, cuts[1:]):
            sl = slice(round(a*RATE), round(b*RATE))
            corr = np.corrcoef(voice[sl], decoded[sl])[0, 1]
            if rms(voice[sl]) < .01 or not corr > .94:
                raise ValueError(f'Invalid voice at {a:.2f}s, alignment {corr:.5f}')
        tmp.rename(path)
    finally:
        tmp.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model', choices=['model3', 'models', 'modelx'])
    parser.add_argument('output', type=Path)
    parser.add_argument('--cache', type=Path, required=True)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    path = args.output / (args.model+'-en.mp3')
    voice, breaks = asyncio.run(record(args.model, args.cache))
    encode(args.model, path, voice, breaks)
    path.with_suffix('.json').write_text(json.dumps(breaks)+'\n', encoding='utf-8')
    print(path, breaks)


if __name__ == '__main__':
    main()
