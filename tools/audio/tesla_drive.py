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


def tesla_rotor():
    # Keep a little texture near each shaft harmonic without a broadband
    # noise floor. The 20th order should not dominate a stationary overview.
    def partial(n, width, blend):
        hz = n * SHAFT
        phase = 2*np.pi*hz*TIME + .075*band(1.25, .8)
        tone = (1 + .071*band(1, .74))*np.sin(phase)
        return normalized(tone + blend*band(hz, width))

    return (.59*partial(2, 3, .13) + .80*partial(4, 4, .18)
            + .11*partial(8, 5, .35) + .044*partial(12, 7, .25)
            + .075*partial(20, 7, .35) + .022*partial(40, 9, .36))


def tesla_whine():
    # The accelerating reference has sidebands at +d, +3d and -d around
    # 4.994 kHz. Substitute the much smaller cutaway offset for the sweep.
    center = 2*np.pi*4994*TIME + .38*band(5, 2.6)
    delta = 2*np.pi*(4*SHAFT)*TIME + .13*band(2, 1)

    def sideband(n):
        return (1 + .12*band(2, 1.5))*np.sin(center + n*delta)

    return sideband(1) + .45*sideband(3) + .24*sideband(-1)


def write(name, wave):
    audio = 0.127 * normalized(wave)
    # vehicleSound.js trims the MP3 filter edges at loopStart and loopEnd.
    audio = np.pad(audio, RATE//10, mode='wrap')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE),
                    '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k',
                    str(OUTPUT / (name + '.mp3'))], input=audio.astype('<f4').tobytes(), check=True)


if __name__ == '__main__':
    # Pitch follows the number of pinion teeth in the rendered gear set.
    write('helical', order(20) + 0.19*order(40))
    write('teslaRotor', tesla_rotor())
    write('teslaWhine', tesla_whine())
