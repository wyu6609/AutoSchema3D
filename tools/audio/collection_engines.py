"""Create the two additional four-stroke cutaway sounds (NumPy and FFmpeg).

The cylinder count sets the pulse rate. The idle speeds, tract resonances and
timing scatter are illustrative. These are synthesized effects, not recordings.
"""
from pathlib import Path
from os import environ
import subprocess
import numpy as np

RATE = 24000
OUT = Path(__file__).resolve().parents[2] / 'src/audio/effects'


def write(name, cylinders, rpm, peaks):
    # An integer number of two-revolution cycles makes the loop periodic.
    n = RATE * 8
    cycles = int(8 * rpm / 120)
    rng = np.random.default_rng(cylinders)
    t = np.arange(n)/RATE
    hz = np.fft.rfftfreq(n, 1/RATE)
    pulse = np.zeros(n)
    engine = cycles * cylinders
    intervals = 1 + rng.normal(0,.009,engine)
    intervals += .018*np.sin(np.arange(engine)*2*np.pi*7/engine)
    pos = np.rint(np.cumsum(intervals)/sum(intervals)*n).astype(int) % n
    energy = rng.uniform(.79,1.15,cylinders)
    pulse[pos] = np.tile(energy,cycles)*rng.normal(1,.072,engine)
    # Reflected pulses in the two exhaust banks broaden the low-frequency
    # peaks. Intake hiss and the individual cylinder events share a clock.
    pulse += .21*np.roll(pulse,int(.0022*RATE))
    def filter_band(signal, center, width):
        spec = np.fft.rfft(signal)
        spec *= np.exp(-.5*((hz-center)/width)**2)
        spec[:int(28*8)] = 0
        v = np.fft.irfft(spec)
        return v/np.std(v)
    voice = np.zeros(n)
    for freq,width,gain in peaks:
        voice += gain*filter_band(pulse, freq, width)
    air = filter_band(rng.standard_normal(n), 830, 350)
    voice += (.038+.019*np.cos(2*np.pi*engine/8*t))*air
    voice += .057*filter_band(rng.standard_normal(n),125,78)
    voice = np.tanh(voice*.55)
    voice *= .119/np.std(voice)
    # The Web Audio player trims 100 ms at either end of every loop.
    # Keep its seam on the original full-cycle boundary after MP3 decoding.
    voice = np.pad(voice, RATE // 10, mode='wrap')
    subprocess.run([environ.get('FFMPEG','ffmpeg'),'-loglevel','error','-y',
                    '-f','f32le','-ar',str(RATE),'-ac','1','-i','pipe:0',
                    '-b:a','96k',str(OUT/(name+'.mp3'))],input=voice.astype('<f4').tobytes(),check=True)


if __name__=='__main__':
    write('v10',10,900,[(77,17,.82),(151,31,.46),(242,45,.25),(384,68,.13),(582,97,.09)])
    write('w16',16,750,[(55,10,.39),(99,23,.78),(178,52,.29),(302,65,.1),(510,117,.048)])
