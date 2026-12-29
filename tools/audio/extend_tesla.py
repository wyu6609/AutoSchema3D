"""Append the project's existing camera and driver assistance narration.

Pass a directory containing the 90 s Pearl mixes and the matching 180 s
Juniper mixes, then a fresh destination directory. No network or new score.
"""
import argparse
from pathlib import Path

import numpy as np

from mix_score import TAG, ffmpeg, samples

MODELS = ('model3', 'modelx', 'cybertruck')
LANGUAGES = ('en', 'cmn', 'zh', 'hi', 'bn-BD')
RATE = 44100


def mixed(path, seconds):
    with path.open('rb') as stream:
        if TAG not in stream.read(4096):
            raise ValueError(f'Expected a Pearl 2 mix at {path}')
    track = samples(path, RATE, 1).ravel()
    if len(track) != RATE * seconds:
        raise ValueError(f'Expected {seconds}s at {path}')
    return track


def camera_segment(path):
    clip = mixed(path, 180)[144 * RATE:174 * RATE].copy()
    # The first word starts after 144.20. All five warnings finish by 173.45.
    # The Model Y closing line begins as early as 173.77 in English.
    fade_in, fade_out, tail = RATE // 5, RATE // 4, 3 * RATE // 10
    clip[:fade_in] *= np.linspace(0, 1, fade_in)
    clip[-tail-fade_out:-tail] *= np.linspace(1, 0, fade_out)
    clip[-tail:] = 0
    return clip


def spoken_level(track):
    # Match active speech, excluding quiet music and pauses between captions.
    power = (track.reshape(-1, RATE // 10) ** 2).mean(axis=1)
    return np.sqrt(power[power > 10 ** (-33 / 10)].mean())


def extend(path, segment, output):
    original = mixed(path, 90)
    gain = min(spoken_level(original) / spoken_level(segment), .87 / np.max(np.abs(segment)))
    audio = np.concatenate((original, segment * gain))
    dest = output / path.name
    if dest.exists():
        raise FileExistsError(dest)
    temp = dest.with_suffix('.tmp.mp3')
    try:
        ffmpeg('-y', '-f', 'f32le', '-ar', RATE, '-ac', 1, '-i', '-',
               '-c:a', 'libmp3lame', '-b:a', '112k', '-metadata', 'comment=' + TAG.decode(),
               temp, data=audio.astype('<f4').tobytes())
        decoded = mixed(temp, 120)
        peak = np.max(np.abs(decoded))
        # Verify both sides of the splice independently at zero lag.
        alignments = [np.corrcoef(a, b)[0, 1] for a, b in zip(
            np.split(audio, [90 * RATE]), np.split(decoded, [90 * RATE]))]
        if not (peak < 1 and all(v > .98 for v in alignments)):
            raise ValueError(f'Invalid mix {path}: peak {peak}, correlations {alignments}')
        temp.rename(dest)
        print(f'{path.name}: peak {peak:.4f}, alignment {min(alignments):.5f}', flush=True)
    finally:
        temp.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for language in LANGUAGES:
        segment = camera_segment(args.source / f'juniper-{language}.mp3')
        for model in MODELS:
            extend(args.source / f'{model}-{language}.mp3', segment, args.output)


if __name__ == '__main__':
    main()
