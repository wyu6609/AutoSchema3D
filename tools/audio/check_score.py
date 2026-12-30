"""Check the published voice cues and Pearl music where applicable.

Run from the repository root with python -B tools/audio/check_score.py.
This checks alignment with the existing mix. It does not synthesize music,
compare voice timing with the dry masters or change any files.
"""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import sys

import numpy as np

from extend_tesla import MODELS
from mix_score import SCORE, VOICE_ONLY, samples, voice_cuts

RATE = 12000
WINDOW = RATE * 30
MEDIA = Path(__file__).resolve().parents[2] / "public" / "media"
SCRIPT = MEDIA.parents[1] / 'src' / 'animation' / 'narration.json'
BREAKS = json.loads(SCRIPT.read_text(encoding='utf-8'))['breaks']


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


def check_voice(path, audio, model):
    times = voice_cuts(model)
    # The new reads keep each ten-second chapter intact. Check the silence
    # around its recorded breath instead of assuming exactly five seconds.
    lang = path.stem.split('-', 1)[1]
    breaks = BREAKS.get(model, {}).get(lang)
    if breaks is not None:
        times[1:18:2] = breaks
    issues = []
    if len(audio) != times[-1] * RATE:
        issues.append(f'{path.name}: expected {times[-1]} seconds, got {len(audio)/RATE:.3f}')
    for start, end in zip(times, times[1:]):
        cue = audio[round(start*RATE):round(end*RATE)]
        if not len(cue) or not np.sqrt(np.mean(cue**2)) > .01:
            issues.append(f'{path.name}: missing voice at {start:g} s')
        elif max(np.max(np.abs(cue[:RATE//25])), np.max(np.abs(cue[-RATE//25:]))) > .005:
            issues.append(f'{path.name}: voice crosses cue boundary at {start:g}-{end:g} s')
    return issues


def check(path, score):
    audio = samples(path, RATE, 1).ravel()
    model = path.name.split("-", 1)[0]
    if model in VOICE_ONLY:
        return check_voice(path, audio, model)
    scored = {"rav4": 169, "juniper": 180}.get(model, 120 if model in MODELS else 90)
    outro = model in (*MODELS, 'juniper')
    duration = scored + (15 if outro else 0)
    issues = []
    if abs(len(audio) - duration * RATE) > 1:
        issues.append(f"{path.name}: expected {duration} seconds, got {len(audio)/RATE:.3f}")
    if outro:
        # Two 7.5 s voice-only cues follow the complete original score.
        for index in range(2):
            start = scored * RATE + index * 15 * RATE // 2
            cue = audio[start:start+15*RATE//2]
            if len(cue) < 7 * RATE or not np.sqrt(np.mean(cue**2)) > .01:
                issues.append(f"{path.name}: missing voice at {start/RATE:g} s")
    for start, mix, ref in windows(model, audio[:scored*RATE], score):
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
    print(f"Verified tour audio and applicable score alignment in {len(paths)} tracks.")


if __name__ == "__main__":
    main()
