"""Compose fixed-tick Hunt video from phase-three-browser outputs. Never interpolate gameplay."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import subprocess, json, sys

source, dest = map(Path,sys.argv[1:])
dest.mkdir(exist_ok=True, parents=True)
places = {
    'gulf':'Gulf Coast Marsh', 'cypress':'Southern Cypress Swamp',
    'timber':'Arkansas Flooded Timber', 'ozark':'Ozark River Country',
    'farm':'Midwest Farm Country', 'platte':'Platte River Valley',
    'boreal':'Canadian Boreal Forest', 'alpine':'Canadian Mountain Wilderness',
    'lake':'Beyond the migration'
}
versions = ['A    LIVE SOURCE', 'B    NATURAL LIGHT', 'C    CONFLUENCE']
face = ImageFont.truetype('DejaVuSans-Bold.ttf',14)
small = ImageFont.truetype('DejaVuSans.ttf',12)
gold, white = '#e9c782', '#fff6e1'

def read(path):
    return json.loads(path.read_text())

def check(folders):
    takes = [read(p/'take.json') for p in folders]
    runs = [read(p/'motion.json') for p in folders]
    take = takes[0]
    assert take['seed']==17 and take['fps']==15 and take['seconds']==10
    assert all(t==take for t in takes)
    for run in runs[1:]:
        for key in ['inputs','executed','state','appearances']:
            assert runs[0][key] == run[key], (folders,key)
        a,b=[r['cameraMotion']['recent'] for r in [runs[0],run]]
        assert len(a)==len(b)>0
        for x,y in zip(a,b):
            for field in ['time','distance','yawDeg','lateralM']:
                assert abs(x[field]-y[field])<1e-8
    return dict(**take, builds=[r['build']['id'] for r in runs], counters=[r['hunt'] for r in runs])

def movie(paired):
    name = 'compare' if paired else 'confluence'
    columns = 'abc' if paired else 'c'
    width = len(columns)*324-4
    with subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24',
           '-video_size',f'{width}x628','-framerate','15','-i','-','-c:v','libx264','-threads','2',
           '-crf','23','-pix_fmt','yuv420p','-movflags','+faststart',str(dest/(name+'.mp4'))],stdin=subprocess.PIPE) as ff:
        for i,(key,place) in enumerate(places.items()):
            if paired and key in ('platte','lake'):
                continue
            folders = [source/f'{version}-{key}' for version in columns]
            frame=Image.new('RGB',(width,628),'#10231e')
            pen=ImageDraw.Draw(frame)
            pen.text((10,7),f'{i+1:02}   {place}',fill=white,font=face)
            if paired:
                pen.text((width-10,8),'GUIDED HUNT     /     BALANCED     /     SEED 17     /     15 FPS',anchor='rt',fill=gold,font=small)
            for c in range(len(columns)):
                label=versions[c] if paired else 'CONFLUENCE     /     BALANCED     /     15 FPS'
                pen.text((324*c+10,606),label,fill=gold,font=small)
            for n in (range(31,121) if paired else range(1,151)):
                for c,folder in enumerate(folders):
                    with Image.open(folder/'frames'/f'{8*n:07d}.jpg') as shot:
                        assert shot.size==(320,568)
                        frame.paste(shot,(324*c,30))
                ff.stdin.write(frame.tobytes())
        ff.stdin.close()
        assert ff.wait()==0

shots={}
for key in places:
    columns = 'c' if key in ('platte','lake') else 'abc'
    shots[key]=check([source/f'{version}-{key}' for version in columns])
(dest/'takes.json').write_text(json.dumps(shots,indent=2)+'\n')
movie(False)
movie(True)
