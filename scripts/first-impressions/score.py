"""Original acoustic arrangement for First Impressions."""
from pathlib import Path
import runpy
import wave

import numpy as np

bank_source = runpy.run_path(str(Path(__file__).parents[1] / 'cinematic/score.py'))
decode = bank_source['decode']
bank_dir = bank_source['BANK']
sample_index = bank_source['SAMPLES']
rate = bank_source['RATE']

# The two-note opening returns in the higher register in Canada and resolves
# against the final title. Fingerpicked accompaniment is in a slow 6/8.
music = [
    (38, (50, 57, 64), (69, None, 66, None, 64, None)),
    (35, (54, 59, 62), (62, None, 66, 69, None, None)),
    (43, (55, 62, 67), (71, None, 74, 71, 69, None)),
    (38, (54, 57, 62), (66, None, 69, 74, None, 76)),
    (35, (54, 59, 66), (78, None, 76, 74, None, 71)),
    (31, (55, 62, 67), (67, 69, 71, 74, None, 76)),
    (38, (54, 57, 62), (78, None, 81, 78, 76, None)),
    (33, (52, 57, 64), (76, 78, 81, 83, None, None)),
    (31, (55, 59, 62), (79, None, 76, 74, 71, None)),
    (38, (54, 57, 62), (74, None, 69, None, 62, None)),
]

def bounce(output, length):
    source = decode(bank_dir / 'instruments.mp3')
    mix = np.zeros((round(rate * length), 2), dtype=np.float64)

    def add(samples, at, gain, pan=0):
        start = round(at * rate)
        remaining = min(len(samples), len(mix) - start)
        if remaining > 0:
            mix[start:start+remaining] += (gain * samples[:remaining])[:, None] * np.sqrt([(1-pan)*.5, (1+pan)*.5])

    def instrument(name, note, duration):
        original, start, recorded = min(sample_index[name], key=lambda item: abs(item[0]-note))
        ratio = 2**((note-original)/12)
        indices = round(start * rate) + ratio * np.arange(round(rate * min(duration,recorded/ratio)))
        return np.interp(indices, np.arange(len(source)), source)

    def play(name,note,at,duration,gain,pan):
        samples = instrument(name,note,duration)
        t = np.arange(len(samples))/rate
        envelope = np.clip(np.minimum(t/.012,(t[-1]-t)/.14),0,1)
        add(samples * envelope,at,gain,pan)

    def swell(note, at, gain, pan):
        sample = instrument('guitar',note,1.02)
        # Stretch the stable overtones of an acoustic note with overlap-add.
        # Keeping the instrumental attack out of the pad leaves room for the pick.
        window_size = int(.19 * rate)
        pad = np.zeros(round(3.4 * rate))
        offset = int(.175 * rate)
        span = min(int(.40 * rate),len(sample)-offset-window_size)
        if span <= 0:
            return
        for n in range(0,len(pad)-window_size,window_size//3):
            read = offset + ((n*307) % span)
            pad[n:n+window_size] += sample[read:read+window_size] * np.hanning(window_size)
        t = np.arange(len(pad))/rate
        add(pad * np.minimum(np.minimum(t/.7,(t[-1]-t)/.9),1),at,gain,pan)

    for bar,(bass,notes,melody) in enumerate(music):
        start = .36 + 3.0*bar
        play('guitar',bass+12,start,.97,.26,-.30)
        for i,note in enumerate((notes[0], notes[1], notes[2], notes[0], notes[2])):
            play('guitar',note,start+.27+.5*i,1.08,.14 if bar < 2 else .18,-.40)
        for i,note in enumerate(melody):
            if note is not None:
                play('guitar',note,start+i*.5,1.05,.27,.27)
        if bar >= 2:
            play('bass',bass,start+.04,1.06,.29,-.05)
            play('bass',bass+7,start+1.53,.88,.17,.02)
        if 3 <= bar <= 7:
            for i,note in enumerate((notes[1]+12, notes[2], notes[1])):
                play('banjo',note,start+.77+.65*i,.55,.075,.43)
        if bar >= 4:
            swell(notes[0],start,.16,-.64)
            swell(notes[2],start+.17,.10,.57)
        if 6 <= bar <= 8:
            play('drum',0,start,.38,.09,0)
            play('drum',0,start+1.5,.34,.066,.07)

    for name,at,seconds,level,pan in (
        ('field-creek.mp3',0,4.48,.17,-.18),
        ('canada-goose.mp3',1.2,1.6,.05,.40),
        ('field-crane.mp3',11.15,2.7,.20,.24),
    ):
        take = decode(bank_dir / name)[:round(seconds*rate)]
        t = np.arange(len(take))/rate
        add(take*np.minimum(np.minimum(t/.55,(t[-1]-t)/.80),1),at,level,pan)
    wet = mix.copy()
    for seconds,gain in ((.038,.13),(.081,.08),(.139,.044)):
        offset = round(seconds*rate)
        wet[offset:] += gain*mix[:-offset,::-1]
    t = np.arange(len(wet))/rate
    wet *= np.minimum(np.minimum(t/.14,(t[-1]-t)/1.4),1)[:,None]
    pcm = (np.tanh(wet / np.max(np.abs(wet))*.74)*32767).astype('<i2')
    with wave.open(str(output),'wb') as result:
        result.setparams((2,2,rate,0,'NONE','not compressed'))
        result.writeframes(pcm.tobytes())
