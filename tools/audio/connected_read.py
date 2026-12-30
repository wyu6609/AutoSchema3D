"""Shared speech synthesis, pause detection and chapter fitting for English reads."""
import hashlib
import json
import os
from pathlib import Path
import numpy as np
import edge_tts

from mix_score import ffmpeg, samples

ROOT = Path(__file__).resolve().parents[2]
VOICE = 'en-US-AndrewMultilingualNeural'
RATE = 24000


def read(path):
    return json.loads((ROOT / 'src' / path).read_text(encoding='utf-8'))


async def speech(text, cache, rate='+0%'):
    """Cache only complete reads, keyed by exact script and voice settings."""
    cache.mkdir(parents=True, exist_ok=True)
    digest = hashlib.sha256((VOICE + rate + text).encode()).hexdigest()[:20]
    mp3 = cache / (digest + '.mp3')
    timing = cache / (digest + '.json')
    if not timing.exists() or not mp3.exists():
        speech = edge_tts.Communicate(text, VOICE, rate=rate, proxy=os.getenv('HTTPS_PROXY'),
                                      receive_timeout=65)
        buf, cues = bytearray(), []
        async for item in speech.stream():
            if item['type'] == 'audio':
                buf.extend(item['data'])
            elif item['type'] == 'SentenceBoundary':
                cues.append([item['offset'] / 1e7, item['text']])
        if not cues or not buf:
            raise ValueError('Missing recording or phrase times')
        mp3.write_bytes(buf)
        timing.write_text(json.dumps(cues), encoding='utf-8')
    return samples(mp3, RATE, 1).ravel(), json.loads(timing.read_text(encoding='utf-8'))


# Work in ten-millisecond windows. Keep the service's natural pause between
# the captions of a chapter, even when it doesn't fall at the five-second mark.
FRAME = RATE // 100


def levels(raw):
    windows = raw[:len(raw)//FRAME*FRAME].reshape(-1, FRAME)
    return 10*np.log10(np.maximum(1e-10, np.mean(windows**2, axis=1)))


def breath(db, expected):
    """Return the centre of a real pause around a sentence timestamp."""
    silence = np.diff(np.r_[0, db < -46, 0])
    gaps = [(i+j)//2 for i, j in zip(np.flatnonzero(silence == 1), np.flatnonzero(silence == -1))
            if j-i >= 14]
    index = min(gaps, key=lambda i: abs(i-expected*100), default=-100)
    if abs(index-expected*100) > 48:
        raise ValueError(f'Missing pause at {expected:.2f} s')
    return int(index)


def record_phrases(raw, cues, rows):
    """Match complete sentence metadata to each caption, then cut only at chapter breaks."""
    db = levels(raw)
    index, starts = 0, []
    for lines in rows:
        tags = []
        for line in lines:
            tags.append(cues[index][0])
            readback = ''
            while index < len(cues) and len(readback) < len(line):
                readback = (readback+' '+cues[index][1]).strip()
                index += 1
            if readback != line:
                raise ValueError(f'Caption mismatch: {line} / {readback}')
        starts.append(tags)
    if index != len(cues):
        raise ValueError('Unexpected trailing speech')
    cuts = [0] + [breath(db, tag[0]) for tag in starts[1:]] + [len(db)]
    for lo, hi, tags in zip(cuts, cuts[1:], starts):
        active = np.flatnonzero(db[lo:hi] > -53) + lo
        if len(active) < 60:
            raise ValueError('Silent chapter')
        first = max(lo, int(active[0])-7)
        last = min(hi, int(active[-1])+9)
        yield raw[first*FRAME:last*FRAME], [tag-first/100 for tag in tags[1:]]


def fit_phrase(clip, tags, seconds, minimum_tempo=.92):
    """Light pitch-preserving tempo correction on whole phrases, never individual words."""
    room = round(seconds*RATE)
    tempo = len(clip) / (room - .43*RATE)
    tempo = max(minimum_tempo, tempo) if tempo < 1 else max(1, len(clip)/(room-.32*RATE))
    if tempo > 1.13 or len(clip)/tempo < room - 1.16*RATE:
        raise ValueError(f'Review read length {len(clip)/RATE:.2f}s for {seconds:.2f}s slot')
    if tempo != 1:
        buf = ffmpeg('-f', 'f32le', '-ar', RATE, '-ac', 1, '-i', '-',
                     '-af', f'atempo={tempo:.7f}', '-f', 'f32le', '-', data=clip.tobytes())
        clip = np.frombuffer(buf, '<f4')
    if room - len(clip) < .19*RATE:
        raise ValueError('No space for a natural breath at the end of the chapter')
    delay = round(.14*RATE)
    audio = np.zeros(room, dtype='<f4')
    audio[delay:delay+len(clip)] = clip
    db = levels(audio)
    midpoints = [breath(db, tag/tempo + delay/RATE)/100 for tag in tags]
    return audio, midpoints, tempo
