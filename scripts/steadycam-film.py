"""Join corresponding game canvas samples. Inputs are directories named prefix-<start>."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json
import subprocess
import sys

before, after, destination = sys.argv[1:]
out = Path(destination)
out.mkdir(parents=True, exist_ok=True)
label = ImageFont.truetype("DejaVuSans-Bold.ttf", 16)
locations = [('0', 'Gulf Coast'), ('120', 'Ozark'), ('435.5', 'Rockies')]
panels = []
manifest = []
for start, region in locations:
    dirs = [Path(prefix + '-' + start) for prefix in (before, after)]
    takes = [json.loads((d / 'take.json').read_text()) for d in dirs]
    assert takes[0] == takes[1] and takes[0]['from'] == float(start)
    assert takes[0]['fps'] == 15 and takes[0]['seconds'] == 6
    a, b = [json.loads((d / 'motion.json').read_text()) for d in dirs]
    for field in ['inputs', 'executed', 'state']:
        assert a[field] == b[field], field
    assert a['state']['ticks'] == 720
    manifest.append(dict(region=region, take=takes[0], before=a, after=b))
    for tick in range(8, 721, 8):
        panels.append((region, tick, [d / 'frames' / f'{tick:07}.jpg' for d in dirs]))

(out / 'takes.json').write_text(json.dumps(manifest, indent=2) + '\n')
cmd = ['ffmpeg','-v','error','-y','-f','rawvideo','-s','640x604','-pix_fmt','rgb24',
       '-r','15','-i','-','-c:v','libx264','-threads','2','-crf','16','-pix_fmt','yuv420p',
       '-movflags','+faststart',str(out / 'turns.mp4')]
with subprocess.Popen(cmd, stdin=subprocess.PIPE) as video:
    for region, tick, paths in panels:
        frame = Image.new('RGB',(640,604),'#112821')
        draw = ImageDraw.Draw(frame)
        for i, (path, version) in enumerate(zip(paths, ('Photoreal', 'Steadycam'))):
            with Image.open(path) as im:
                assert im.size == (320,568)
                frame.paste(im,(320*i,36))
            draw.text((320*i+12,8), version+'   /   '+region, fill='#fff2cd',font=label)
        video.stdin.write(frame.tobytes())
    video.stdin.close()
    assert video.wait() == 0
