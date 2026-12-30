"""Synthesize seamless X-ray drive-unit effects. Requires NumPy and FFmpeg."""
from pathlib import Path
import subprocess

import numpy as np

OUTPUT = Path(__file__).resolve().parents[2] / 'src/audio/effects'
RATE = 24000
SECONDS = 3
SAMPLES = SECONDS * RATE
TIME = np.arange(SAMPLES) / RATE
FREQ = np.fft.rfftfreq(SAMPLES, 1/RATE)
RNG = np.random.default_rng(721)
SHAFT = 30  # revolutions per second at playbackRate 1


def normalized(wave):
    return wave / np.sqrt(np.mean(wave**2))


def band(center, width):
    # These low-rate signals modulate the tone. No wind or fan bed is mixed in.
    shape = np.exp(-0.5 * ((FREQ - center) / width)**2)
    shape[0] = 0
    return normalized(np.fft.irfft(shape * np.exp(2j*np.pi*RNG.random(len(FREQ)))))


def order(n):
    # Small frequency and level variations around a shaft harmonic. Work
    # on integer bins so even the modulation is continuous at the seam.
    hz = SHAFT * n
    phase = 2*np.pi*hz*TIME + 0.58*band(6, 3) + RNG.uniform(-np.pi, np.pi)
    return (1 + 0.14*band(2, 1.4))*np.sin(phase)


def write(name, wave):
    audio = 0.127 * normalized(wave)
    # vehicleSound.js trims the MP3 filter edges at loopStart and loopEnd.
    audio = np.pad(audio, RATE//10, mode='wrap')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE),
                    '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k',
                    str(OUTPUT / (name + '.mp3'))], input=audio.astype('<f4').tobytes(), check=True)


if __name__ == '__main__':
    # A faint upper harmonic of the 18th order, with its nearest sidebands.
    # 126 x 30 Hz = 3780 Hz at the reference shaft speed.
    write('magnet', order(126) + 0.18*order(125) + 0.14*order(127))
    write('induction', order(120) + 0.21*order(119) + 0.14*order(121))
    # Pitch follows the number of pinion teeth in the rendered gear set.
    write('helical', order(20) + 0.19*order(40))
