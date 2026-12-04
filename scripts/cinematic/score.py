"""Original 64-beat acoustic cue and foley for The Great Migration."""
from pathlib import Path
import subprocess
import sys
import wave

import numpy as np
from scipy import signal

RATE = 48000
LENGTH = 31
ROOT = Path(__file__).resolve().parents[2]
BANK = ROOT / "src/assets/audio"
SAMPLES = {
    "guitar": [(40, .075, 1.32), (46, 2.865, 1.32), (52, 5.655, 1.32), (58, 8.445, 1.32),
               (64, 11.235, 1.32), (68, 12.63, 1.32), (71, 14.025, 1.2932), (74, 15.3932, .9458)],
    "banjo": [(62, 16.414, .9), (66, 17.389, .9), (69, 18.364, .6595), (71, 19.0985, .6508)],
    "bass": [(31, 20.6059, 1.1), (38, 22.9559, 1.1), (45, 25.3059, 1.1)],
    "drum": [(0, 26.4809, .48)],
}
BARS = [
    (38, [54, 57, 64], [69, None, 71, 66]),
    (38, [57, 62, 69], [64, None, 66, 62]),
    (35, [54, 57, 62], [66, 69, 71, None]),
    (31, [55, 59, 62], [67, 66, 62, None]),
    (38, [54, 57, 62], [69, 71, 74, 76]),
    (33, [52, 57, 64], [73, 71, 69, None]),
    (35, [54, 59, 66], [66, 69, 71, 74]),
    (31, [55, 59, 62], [79, 76, 74, 71]),
    (38, [54, 57, 62], [69, 71, 74, 78]),
    (43, [55, 62, 66], [79, 78, 76, 74]),
    (38, [54, 57, 62], [81, 79, 78, 76]),
    (35, [54, 59, 62], [74, 76, 78, 81]),
    (31, [55, 59, 62], [79, 81, 83, 81]),
    (33, [55, 57, 64], [79, 76, 73, 69]),
    (38, [54, 57, 62], [74, None, 78, None]),
    (38, [54, 57, 62], [74, None, 69, 62]),
]

def decode(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(RATE),
                                   "-f", "f32le", "-"])
    return np.frombuffer(raw, dtype="<f4")

def envelope(length, attack, release):
    t = np.arange(length) / RATE
    return np.minimum(np.minimum(t / attack, (t[-1] - t) / release), 1)

def synthesize(output):
    bank = decode(BANK / "instruments.mp3")
    mix = np.zeros((LENGTH * RATE, 2), dtype=np.float64)

    def add(samples, at, amplitude, pan=0):
        start = round(at * RATE)
        rows = min(len(samples), len(mix) - start)
        if rows > 0:
            mix[start:start + rows] += (samples[:rows] * amplitude)[:, None] * np.sqrt([(1 - pan) / 2, (1 + pan) / 2])

    def instrument(name, pitch, at, volume, duration=1.3, pan=0):
        note, offset, length = min(SAMPLES[name], key=lambda sample: abs(sample[0] - pitch))
        speed = 2 ** ((pitch - note) / 12)
        t = np.arange(min(int(duration * RATE), int(length / speed * RATE))) * speed
        recording = np.interp(t + round(offset * RATE), np.arange(len(bank)), bank)
        add(recording * envelope(len(t), .009, .14), at, volume, pan)

    def bow(pitch, at, length, volume, pan):
        t = np.arange(round(length * RATE)) / RATE
        frequency = 440 * 2 ** ((pitch - 69) / 12)
        phase = np.pi * 2 * frequency * t + .25 * np.sin(np.pi * 10.3 * t)
        sound = sum(np.sin((phase + n * .12) * n) / n ** 1.4 for n in range(1, 6))
        add(sound * envelope(len(t), .38, .5), at, volume, pan)

    for i, (bass, chord, hook) in enumerate(BARS):
        at = i * 1.92
        instrument("guitar", bass + 12, at, .20, pan=-.22)
        for j, p in enumerate([chord[0], chord[1], chord[2], chord[1]]):
            instrument("guitar", p, at + .24 + .42 * j, .16 + .006 * i, pan=-.36)
        for j, p in enumerate(hook):
            if p is not None:
                instrument("guitar", p, at + .48 * j, .24 if i < 4 else .27, pan=.32)
        if i >= 2:
            instrument("bass", bass, at + .015, .34, .95, -.03)
        if 3 <= i <= 13:
            for j, p in enumerate([chord[1], chord[2], chord[1]]):
                instrument("banjo", p, at + .72 + .36 * j, .075 + i * .004, .44, .44)
        if i > 5:
            bow(chord[0] - 12, at, 2.08, .021 + .001 * i, -.34)
            bow(chord[1], at + .07, 2.04, .018, .32)
        if 8 <= i <= 13:
            for offset, volume in ((0, .18), (.97, .102)):
                instrument("drum", 0, at + offset, volume, .4)
        if 10 <= i <= 14:
            bow(chord[2], at + .17, 1.84, .023, .55)

    # Two credited sound sources plus original wind, feather and paw foley.
    creek = decode(BANK / "field-creek.mp3")[:5 * RATE]
    add(creek * envelope(len(creek), .19, 1.8), 0, .12, -.18)
    # The Canada goose recording is from U.S. National Park Service. See AUDIO.md for the exact source.
    goose = decode(BANK / "canada-goose.mp3")
    add(goose * envelope(len(goose), .07, .37), .98, .085, .41)
    rng = np.random.default_rng(5722)
    for at, length, pitch, amplitude, pan in [(1.71, .51, 840, .035, .23), (8.68, .33, 320, .035, -.3),
             (10.83, .57, 985, .07, .31), (12.95, .5, 650, .031, .48), (24.9, .35, 400, .055, -.2)]:
        noise = rng.standard_normal(round(RATE * length))
        filtered = signal.sosfilt(signal.butter(2, [pitch * .5, pitch * 2], btype="bandpass", fs=RATE, output="sos"), noise)
        add(filtered * envelope(len(noise), .033, length * .81), at, amplitude, pan)
    wet = mix.copy()
    for seconds, gain in [(.037, .13), (.071, .085), (.124, .053), (.192, .03)]:
        offset = round(seconds * RATE)
        wet[offset:] += gain * mix[:-offset, ::-1]
    wet *= envelope(len(wet), .06, .76)[:, None]
    peak = np.max(np.abs(wet))
    pcm = (np.tanh(wet / peak * .81) * 32767).astype("<i2")
    with wave.open(str(output), "wb") as wav:
        wav.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
        wav.writeframes(pcm.tobytes())

if __name__ == "__main__":
    synthesize(Path(sys.argv[1]))
