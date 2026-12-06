"""Original 35.5-second cue using recorded guitar, violin and cello."""
from pathlib import Path
import runpy
import wave

import numpy as np

HERE = Path(__file__).resolve().parent
bank = runpy.run_path(str(HERE.parent / 'cinematic' / 'score.py'))
RATE, decode, effects = bank['RATE'], bank['decode'], bank['BANK']
LENGTH = 35.5

# Phrase changes coincide with the wetlands, flight, map, Lodge and summit cuts.
harmony = [
    (.70, 50, (57, 62, 66, 69)), (3.80, 47, (54, 59, 62, 66)),
    (6.00, 43, (55, 59, 62, 67)), (8.56, 50, (54, 57, 62, 66)),
    (12.00, 45, (57, 61, 64, 69)), (14.88, 43, (55, 59, 62, 69)),
    (17.50, 47, (54, 59, 62, 66)), (20.18, 43, (55, 59, 62, 67)),
    (23.18, 50, (57, 62, 66, 69)), (25.63, 45, (57, 61, 64, 69)),
    (27.18, 47, (54, 59, 62, 66)), (29.14, 43, (55, 59, 62, 69)),
    (30.55, 50, (57, 62, 66, 69)), (33.50, 50, (54, 57, 62, 66)),
]
# A rising fourth and a stepwise answer. The final statement resolves to D.
melody = [
    (4.20, 69, 1.09), (5.38, 74, 1.55), (6.94, 76, 1.02),
    (8.04, 74, .81), (8.98, 71, 1.40), (10.45, 69, 1.40),
    (12.17, 64, 1.22), (13.48, 69, 1.08), (14.70, 71, 1.72),
    (17.60, 66, .95), (18.65, 71, 1.31), (20.03, 74, 1.49),
    (21.58, 76, 1.58), (23.38, 78, 1.00), (24.52, 81, 1.16),
    (25.83, 76, 1.09), (27.20, 78, .81), (28.10, 74, .74),
    (29.03, 71, 1.33), (30.62, 69, .98), (31.70, 74, 2.64),
]


def bounce(path):
    rng = np.random.default_rng(7309)
    mix = np.zeros((round(LENGTH * RATE), 2), dtype=np.float64)
    instrument_bank = decode(effects / 'instruments.mp3')
    strings = {
        'cello': [(38, 'cello-d2'), (45, 'cello-a2'), (52, 'cello-e3')],
        'violin': [(67, 'violin-g4'), (71, 'violin-b4'), (74, 'violin-d5')],
    }
    samples = {name: decode(HERE / 'audio' / (name + '.flac'))
               for family in strings.values() for _, name in family}

    def add(take, time, volume, pan, attack, release):
        first = round(time * RATE)
        count = min(len(take), len(mix) - first)
        if count < 2:
            return
        t = np.arange(count) / RATE
        env = np.clip(np.minimum(t / attack, (t[-1] - t) / release), 0, 1)
        mix[first:first+count] += take[:count, None] * env[:, None] * volume * np.sqrt(
            [(1 - pan) / 2, (1 + pan) / 2])

    def transpose(source, start, pitch, limit):
        reference, sample, duration = source
        speed = 2 ** ((pitch - reference) / 12)
        positions = round(start * RATE) + speed * np.arange(round(RATE * min(limit, duration / speed)))
        take = np.interp(positions, np.arange(len(sample)), sample)
        return take / max(.04, np.max(np.abs(take)))

    def pick(name, note, at, volume, pan, duration=1.2):
        pitch, start, last = min(bank['SAMPLES'][name], key=lambda item: abs(item[0] - note))
        sample = transpose((pitch, instrument_bank, last), start, note, duration)
        add(sample, at, volume, pan, .009, .18)

    def bow(name, note, at, duration, volume, pan, attack=.14):
        reference, sample = min(strings[name], key=lambda item: abs(item[0] - note))
        audio = samples[sample]
        take = transpose((reference, audio, len(audio) / RATE - .11), .08, note, duration)
        add(take, at, volume, pan, attack, .22)

    for index, (at, bass, chord) in enumerate(harmony):
        until = harmony[index+1][0] if index+1 < len(harmony) else LENGTH
        if index > 0:
            bow('cello', bass, at+.08, until-at+.16, .065 if index < 5 else .094, -.28, .31)
        for pick_index, note in enumerate((chord[0], chord[2], chord[1], chord[3], chord[2], chord[1])):
            strike = at + .36*pick_index + rng.uniform(.002, .024)
            if strike < until-.14:
                pick('guitar', note, strike, (.112-.007*pick_index)*(1 if index < 10 else .86), -.32)
        if 5 <= index < 12:
            pick('bass', bass, at+.05, .094, .03)
        if 8 <= index <= 11:
            pick('guitar', chord[3]+12, at+.23, .040, .53)
            pick('drum', 0, at+.06, .043, .06, .4)

    for at, pitch, duration in melody:
        bow('violin', pitch, at, duration+.10, .14 if at < 22 else .19, .25)
        if 20 < at < 33:
            bow('cello', pitch-12, at+.19, duration, .045, -.39, .2)

    for name, at, duration, volume, pan in (
        ('field-creek.mp3', 0, 5.2, .16, -.31),
        ('canada-goose.mp3', 1.38, 1.68, .059, .36),
        ('field-crane.mp3', 9.04, 2.82, .18, .18),
        ('field-creek.mp3', 22.90, 4.32, .095, -.26),
    ):
        add(decode(effects / name)[:round(duration*RATE)], at, volume, pan, .44, .82)

    wet = mix.copy()
    for delay, level in ((.034, .11), (.075, .070), (.137, .040), (.254, .023)):
        offset = round(delay * RATE)
        wet[offset:] += level * mix[:-offset, ::-1]
    t = np.arange(len(wet))/RATE
    wet *= np.clip(np.minimum(t/.15, (LENGTH-t)/1.44), 0, 1)[:, None]
    wet *= .66 / np.max(np.abs(wet))
    with wave.open(str(path), 'wb') as result:
        result.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
        result.writeframes((wet * 32767).astype('<i2').tobytes())
