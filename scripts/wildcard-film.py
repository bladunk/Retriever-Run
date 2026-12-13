"""Pair guided canvas samples and show the key events delivered so far."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json
import subprocess
import sys

root, out = map(Path, sys.argv[1:])
out.mkdir(parents=True, exist_ok=True)
bold = ImageFont.truetype("DejaVuSans-Bold.ttf", 18)
label = ImageFont.truetype("DejaVuSans.ttf", 15)
keys = ImageFont.truetype("DejaVuSans-Bold.ttf", 22)
pairs = [('106.25', 'Flooded Timber'), ('366.5', 'Boreal Forest'), ('448.125', 'Rockies')]
meta = []
frames = []
for start, region in pairs:
    samples = []
    for version in ('gauntlet', 'wildcard'):
        folder = root / (version + '-' + start)
        take = json.loads((folder / 'take.json').read_text())
        data = json.loads((folder / 'motion.json').read_text())
        assert take['fps'] == 15 and take['seconds'] == 10 and take['from'] == float(start)
        assert data['state']['ticks'] == 1200 and data['state']['mode'] == 'running'
        # The guide plans an extra 100 ms beyond the shot. Never display
        # planned keys that were outside the actual capture interval.
        assert len(data['inputs']) == take['inputs']
        played = [m for m in data['inputs'] if m['at'] < float(start)+10]
        assert data['executed'] == len(played)
        assert data['hunt']['peakGeometries'] <= 130
        samples.append(dict(course=version, take=take, state=data['state'], build=data['build'],
                            inputs=played, hunt=data['hunt']))
    a, b = samples
    assert a['take']['seed'] == b['take']['seed'] and a['state'] == b['state']
    meta.append(dict(region=region, before=a, after=b))
    for tick in range(8, 1201, 8):
        frames.append((region, start, tick, samples))

(out / 'takes.json').write_text(json.dumps(meta, indent=2) + '\n')
cmd = ['ffmpeg','-v','error','-y','-f','rawvideo','-s','640x668','-pix_fmt','rgb24',
       '-r','15','-i','-','-c:v','libx264','-threads','2','-crf','24','-pix_fmt','yuv420p',
       '-movflags','+faststart',str(out / 'wildcard.mp4')]
icons = {'ArrowUp':'↑', 'ArrowDown':'↓', 'ArrowLeft':'←', 'ArrowRight':'→'}
with subprocess.Popen(cmd, stdin=subprocess.PIPE) as video:
    for region, start, tick, pair in frames:
        frame = Image.new('RGB',(640,668),'#102921')
        draw = ImageDraw.Draw(frame)
        now = float(start)+tick/120
        for i, sample in enumerate(pair):
            x = 320*i
            name = sample['course']
            path = root / (name + '-' + start) / 'frames' / f'{tick:07}.jpg'
            with Image.open(path) as im:
                assert im.size == (320,568)
                frame.paste(im,(x,40))
            draw.text((x+12,9),name.title(),font=bold,fill='#fff2cd')
            draw.text((x+305,11),region if now<450 else 'Endless',anchor='ra',font=label,fill='#cbd9ce')
            moves = [m for m in sample['inputs'] if m['at']<now][-9:]
            for j, m in enumerate(moves):
                color = '#ffda82' if now-m['at']<.42 else '#b9ccc4'
                draw.text((x+12+j*31,608),icons[m['key']],font=keys,fill=color)
            draw.text((x+12,641),f'Guided   /   Seed {sample["take"]["seed"]}   /   {int(now//60)}:{int(now%60):02}',
                      font=label,fill='#b9ccc4')
        video.stdin.write(frame.tobytes())
    video.stdin.close()
    assert video.wait() == 0
