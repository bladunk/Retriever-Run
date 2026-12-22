"""Pair unedited fixed-tick film-capture folders. Run from repo root with two scratch roots."""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

roots = [Path(arg) for arg in sys.argv[1:]]
assert len(roots) == 2
out = Path('docs/production/evidence/terra-nova')
shots = [(130, 'Ozark River Country'), (100, 'Arkansas Flooded Timber'),
         (252, 'Dakota Prairie Potholes'), (427, 'Canadian Mountain Wilderness')]
font = ImageFont.truetype('DejaVuSans-Bold.ttf', 15)
small = ImageFont.truetype('DejaVuSans.ttf', 14)
labels = ['MAIN', 'TERRA NOVA']
record = []
encoder = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo',
    '-pix_fmt', 'rgb24', '-video_size', '644x652', '-framerate', '15', '-i', '-',
    '-c:v', 'libx264', '-threads', '2', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart', str(out/'matched.mp4')], stdin=subprocess.PIPE)

for start, name in shots:
    paths = [root/str(start) for root in roots]
    takes, motion = [[json.loads((p/file).read_text()) for p in paths]
                     for file in ('take.json', 'motion.json')]
    take = takes[0]
    assert take == takes[1] and (take['from'], take['fps'], take['seconds']) == (start, 15, 3)
    cameras = [m['cameraMotion']['recent'] for m in motion]
    assert len(cameras[0]) == len(cameras[1]) > 0
    for a, b in zip(*cameras):
        for field in ['time', 'distance', 'yawDeg', 'lateralM']:
            assert abs(a[field]-b[field]) < 1e-8, (start,field)
    for key in ['inputs', 'executed', 'state', 'appearances']:
        assert motion[0][key] == motion[1][key], (start,key)
    record.append(dict(take, name=name, inputs=motion[0]['inputs'], state=motion[0]['state'],
                       outside=[m['cameraMotion']['outsideFrame'] for m in motion],
                       hazards=motion[0]['appearances']))
    for tick in range(8,361,8):
        frame = Image.new('RGB', (644,652), '#142a25')
        draw = ImageDraw.Draw(frame)
        for i, path in enumerate(paths):
            x = i*324
            draw.text((x+12,12),labels[i],font=font,fill=['#eeeadd','#e4be78'][i])
            with Image.open(path/'frames'/f'{tick:07d}.jpg') as shot:
                assert shot.size == (320,568)
                frame.paste(shot,(x,40))
        draw.text((12,621),name,font=font,fill='#fff6e1')
        draw.text((630,622), f"Seed {take['seed']}    /    {start+tick/120:.2f} s    /    Balanced",
                  anchor='ra', font=small, fill='#e4be78')
        encoder.stdin.write(frame.tobytes())
encoder.stdin.close()
assert encoder.wait() == 0
(out/'shots.json').write_text(json.dumps(record,indent=2)+'\n')
