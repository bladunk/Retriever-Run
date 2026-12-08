"""The Wilderness Awaits, a timed original cue using recorded acoustic parts."""
from pathlib import Path
import runpy
import sys
import wave

import numpy as np

HERE = Path(__file__).resolve().parent
BANK = runpy.run_path(str(HERE.parent / 'cinematic/score.py'))
RATE, decode, field = BANK['RATE'], BANK['decode'], BANK['BANK']
DURATION = 44
# D major refracted through an opening B minor drone. The four-note ascension
# returns in the strings at the alpine reveal and resolves over the closing D.
HARMONY = [
    (1.35, 47, [54, 62, 66, 69]), (4.80, 50, [57, 62, 66, 69]),
    (7.46, 43, [55, 59, 62, 67]), (10.40, 50, [54, 62, 66, 69]),
    (13.20, 47, [54, 59, 62, 69]), (15.83, 43, [55, 59, 62, 66]),
    (18.50, 50, [57, 62, 66, 69]), (21.14, 45, [57, 61, 64, 69]),
    (23.70, 47, [54, 59, 62, 66]), (26.20, 43, [55, 59, 62, 67]),
    (28.38, 45, [57, 61, 64, 69]), (30.60, 50, [57, 62, 66, 69]),
    (32.72, 43, [55, 59, 62, 67]), (34.70, 47, [54, 59, 62, 66]),
    (36.66, 45, [57, 61, 64, 69]), (38.60, 50, [57, 62, 66, 69]),
    (41.10, 50, [54, 57, 62, 69]),
]
MELODY = [
    (4.98, 66, 1.0), (6.05, 69, .76), (6.84, 71, .63), (7.50, 74, 2.35),
    (10.63, 69, .96), (11.64, 66, .72), (12.43, 64, .60), (13.27, 66, 2.12),
    (16.35, 62, .74), (17.22, 67, 1.21), (18.58, 66, .94), (19.66, 69, 1.31),
    (21.27, 73, 1.10), (22.42, 76, 1.11), (23.82, 71, 1.35), (25.21, 74, 1.13),
    (26.45, 78, 1.29), (27.85, 79, .66), (28.58, 76, 1.78),
    (30.63, 78, .93), (31.63, 81, .71), (32.41, 83, .64), (33.04, 86, 1.52),
    (34.79, 83, .79), (35.70, 78, 1.05), (36.78, 76, 1.38),
    (38.65, 78, .98), (39.74, 74, 2.90),
]


def produce(path):
    rng = np.random.default_rng(426)
    mix = np.zeros((round(DURATION * RATE), 2), dtype=np.float64)
    samples = {
        group: [(midi, decode(HERE.parent / 'directors-cut/audio' / (name + '.flac')))
                for midi, name in library]
        for group, library in {
            'cello': [(38,'cello-d2'), (45,'cello-a2'), (52,'cello-e3')],
            'violin': [(67,'violin-g4'), (71,'violin-b4'), (74,'violin-d5')],
        }.items()
    }
    plucks = decode(field / 'instruments.mp3')

    def add(take, at, gain, pan, attack, release):
        start = round(at * RATE)
        length = min(len(take), len(mix) - start)
        if length <= 1:
            return
        seconds = np.arange(length) / RATE
        env = np.sin(np.pi/2 * np.clip(np.minimum(seconds / attack, (seconds[-1]-seconds) / release),0,1)) ** 2
        mix[start:start+length] += take[:length,None] * env[:,None] * gain * np.sqrt([(1-pan)/2,(1+pan)/2])

    def transpose(recording, offset, reference, note, duration):
        pitch = 2 ** ((note-reference)/12)
        indices = offset * RATE + pitch * np.arange(round(duration*RATE))
        raw = np.interp(indices, np.arange(len(recording)), recording, right=0)
        return raw / max(.025,np.max(np.abs(raw)))

    def bow(group, note, at, duration, gain, pan, attack):
        root, recording = min(samples[group], key=lambda pair:abs(pair[0]-note))
        duration = min(duration, (len(recording)/RATE-.11) / (2**((note-root)/12)))
        add(transpose(recording,.09,root,note,duration), at,gain,pan,attack,.26)

    def pick(group, note, at, gain, pan, duration):
        root, offset, length = min(BANK['SAMPLES'][group], key=lambda item:abs(item[0]-note))
        add(transpose(plucks,offset,root,note,min(length,duration)), at,gain,pan,.013,.19)

    for index,(at,bass,chord) in enumerate(HARMONY):
        end = HARMONY[index+1][0] if index+1 < len(HARMONY) else 43.6
        bow('cello',bass,at,end-at+.2,.11 if at<28 else .13,-.36,.33)
        if at>4:
            for step,pitch in enumerate([chord[0],chord[2],chord[1],chord[3],chord[2]]):
                moment = at + .46 * step + rng.uniform(.008,.026)
                if moment < end-.20:
                    pick('guitar',pitch,moment,.105-step*.009,-.46,.96)
        if 13 < at < 38:
            pick('bass',bass,at+.08,.087,.10,1.1)
        if 18 < at < 37:
            bow('violin',chord[2]+12,at+.1,end-at+.10,.044,.42,.36)
        if 28 < at < 39:
            pick('drum',0,at+.1,.043,.06,.6)

    for at,pitch,duration in MELODY:
        bow('violin',pitch,at,duration+.13,.166 if at<30 else .18,.21,.16)
        if 23 < at < 41:
            bow('cello',pitch-12,at+.12,duration,.067,-.26,.18)

    for name,at,length,gain,pan in [
        ('field-creek.mp3',0,6.4,.12,-.28),
        ('canada-goose.mp3',2.2,1.5,.027,.34),
        ('field-crane.mp3',14.10,3.34,.12,.14),
        ('field-creek.mp3',30.6,3.95,.085,-.18),
    ]:
        add(decode(field / name)[:round(length*RATE)],at,gain,pan,.68,.85)

    resulted = mix.copy()
    for delay,gain in ((.028,.13),(.069,.082),(.133,.048),(.231,.022)):
        offset = round(delay*RATE)
        resulted[offset:] += mix[:-offset,::-1]*gain
    clock = np.arange(len(resulted))/RATE
    resulted *= np.clip(np.minimum(clock/.38,(DURATION-clock)/1.88),0,1)[:,None]
    resulted *= .65 / np.max(np.abs(resulted))
    with wave.open(str(path),'wb') as wav:
        wav.setparams((2,2,RATE,0,'NONE','not compressed'))
        wav.writeframes((resulted*32767).astype('<i2').tobytes())


if __name__ == '__main__':
    produce(Path(sys.argv[1]))
