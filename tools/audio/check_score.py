"""Verify that the published MP3s actually contain the project's Pearl music.

Run from the repository root with python -B tools/audio/check_score.py.
This checks alignment with the existing mix. It does not synthesize music,
compare voice timing with the dry masters or change any files.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import sys

import numpy as np

from extend_tesla import MODELS
from mix_score import SCORE, samples

RATE = 12000
WINDOW = RATE * 30
MEDIA = Path(__file__).resolve().parents[2] / "public" / "media"


def correlation(x, y):
    """Return zero for silent or missing audio instead of a non-finite score."""
    if len(x) != len(y) or not len(x):
        return 0.0
    denom = np.linalg.norm(x) * np.linalg.norm(y)
    return float(np.dot(x, y) / denom) if denom else 0.0


def windows(model, audio, score):
    if model == "rav4":
        # The untouched 169 s RAV4 master has different edits. Its common
        # main cue is 3.15 s later than in the shorter tour mix.
        delay = round(3.15 * RATE)
        for start in range(30 * RATE, 80 * RATE, 10 * RATE):
            stop = start + 10 * RATE
            yield start + delay, audio[start+delay:stop+delay], score[start:stop]
    else:
        # The 30 s extension follows the second Juniper cycle at 144 s.
        bed = (np.concatenate((score, score[54*RATE:84*RATE])) if model in MODELS
               else np.resize(score, len(audio)))
        for start in range(0, len(audio), WINDOW):
            yield start, audio[start:start+WINDOW], bed[start:start+WINDOW]


def check(path, score):
    audio = samples(path, RATE, 1).ravel()
    model = path.name.split("-", 1)[0]
    duration = {"rav4": 169, "juniper": 180}.get(model, 120 if model in MODELS else 90)
    issues = []
    if abs(len(audio) - duration * RATE) > 1:
        issues.append(f"{path.name}: expected {duration} seconds, got {len(audio)/RATE:.3f}")
    for start, mix, ref in windows(model, audio, score):
        value = correlation(mix, ref)
        # Speech keeps the correlations small. The weakest measured 30 s
        # window in the 69-car catalog was 0.124. Allow for encoding noise.
        if not np.isfinite(value) or value < .065:
            issues.append(f"{path.name}: weak or absent music at {start/RATE:g} s ({value:.4f})")
    return issues


def main():
    paths = sorted(MEDIA.glob("*.mp3"))
    if not paths:
        sys.exit(f"No tour audio found in {MEDIA}")
    score = samples(SCORE, RATE, 1).ravel()
    if len(score) != RATE * 90:
        sys.exit("Expected a 90-second Pearl score")
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = pool.map(lambda path: check(path, score), paths)
        problems = [issue for issues in results for issue in issues]
    if problems:
        sys.exit("\n".join(problems))
    print(f"Verified Pearl score alignment in {len(paths)} tracks.")


if __name__ == "__main__":
    main()
