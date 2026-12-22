"""Edit the consecutive guided 15 fps WebKit takes. Python 3, DejaVu, Pillow and FFmpeg.
Use python3 scripts/encounter-film.py SCRATCH after capture, see WILDERNESS_ENCOUNTERS.md.
"""
import json
import os
import subprocess
import sys
from pathlib import Path
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont

root = Path(sys.argv[1])
out = Path('docs/production/evidence/wilderness-encounters')
out.mkdir(parents=True, exist_ok=True)
# Title and the simulation tick for the still. All 120 moving frames of each shot are retained.
cuts = [
    ('boardwalk', 'The broken landing', 176),
    ('floodplain', 'Into flooded timber', 440),
    ('narrows', 'Limestone narrows', 352),
    ('pasture', 'Harvest crossing', 176),
    ('ford', 'The gravel ford', 352),
    ('breach', 'Beyond the washout', 440),
    ('windfall', 'Boreal windfall', 528),
    ('snowline', 'At the snow line', 264),
    ('rockslide', 'Below the rockslide', 352)
]
regions = dict(gulf='Gulf Coast Marsh', cypress='Southern Cypress Swamp', timber='Arkansas Flooded Timber',
               ozark='Ozark River Country', farm='Midwest Farm Country', platte='Platte River Valley',
               prairie='Dakota Prairie Potholes', boreal='Canadian Boreal Forest', mountain='Canadian Mountain Wilderness',
               foothills='Rocky Mountain Foothills', parklands='Saskatchewan Parklands', flyway='Mississippi Delta',
               manitoba='Manitoba Marshlands', sandhills='Nebraska Sandhills', dakota='Northern Dakota Wetlands')
pine, ivory, brass = '#0d2421', '#fff5dc', '#e2bd79'
@lru_cache(maxsize=12)
def font(size, serif=False):
    return ImageFont.truetype('DejaVu' + ('Serif' if serif else 'Sans-Bold') + '.ttf', size)

def text(draw, xy, name, size, color=ivory, serif=False, anchor='la'):
    draw.text(xy, name, font=font(size,serif), fill=color, anchor=anchor)

def read(p):
    return json.loads(p.read_text())

# Recapture the audited selection using an independently built candidate.
# Use a fresh scratch directory so an earlier bake cannot supply a frame.
if '--capture' in sys.argv:
    for row in read(out/'takes.json'):
        key=row['family']
        folder=root/('encfilm-'+key)
        if (folder/'passage.json').exists():
            continue
        env=dict(os.environ,FIELD_QA_OUTPUT=str(folder))
        subprocess.run(['node','scripts/phase-three-browser.mjs','wildcard','webkit','balanced','small',
            'film-capture','frames','cinematic-motion','seed='+str(row['seed']),'from-seconds='+str(row['from']),
            'seconds=8','film-fps=15'],check=True,env=env)
        details=dict(id=key,region=row['territory'],seed=row['seed'],entry=row['entry'],
                     exit=row['exit'],focusTime=row['focus'])
        (folder/'passage.json').write_text(json.dumps(details))

takes=[]
for number,(key,title,tick) in enumerate(cuts,1):
    source = root/('revised-'+key)
    if not (source/'passage.json').exists():
        source = root/('encfilm-'+key)
    passage, take, motion = [read(source/(name+'.json')) for name in ('passage','take','motion')]
    assert passage['id']==key==motion['wilderness']['lastPassage']
    assert take['seed']==passage['seed'] and take['fps']==15 and take['seconds']==8
    assert motion['state']['ticks']==960 and motion['state']['mode']=='running'
    frames=[source/'frames'/f'{i:07d}.jpg' for i in range(8,961,8)]
    assert all(f.exists() for f in frames)
    card=Image.new('RGB',(480,992),pine)
    draw=ImageDraw.Draw(card)
    text(draw,(18,11),'RETRIEVER RUN    /    WILDERNESS ENCOUNTERS',13,brass)
    text(draw,(462,10),f'{number:02d}',16,brass,anchor='ra')
    text(draw,(16,31),title,31,serif=True)
    region=regions[passage['region']]
    text(draw,(16,938),region,20,serif=True)
    phase='ENDLESS' if take['from']>=450 else 'MIGRATION'
    text(draw,(17,970),phase+'    /    GUIDED GAMEPLAY',12,brass)
    text(draw,(464,970),'WEBKIT    /    15 FPS',12,brass,anchor='ra')
    record=dict(family=key, offset=(number-1)*8, region=region, territory=passage['region'], phase=phase, stillTick=tick, **take,
                entry=passage['entry'], focus=passage['focusTime'], exit=passage['exit'],
                build=motion['build']['id'], prepared=motion['wilderness']['maxSections'],
                peaks=[motion['hunt']['peakGeometries'],motion['hunt']['peakTextures']],
                appearances=motion['appearances'], turns=motion['cameraMotion']['turnTargetSamples'],
                outsideFrame=motion['cameraMotion']['outsideFrame'], controls=motion['inputs'])
    takes.append((record,frames,card))

sheet=Image.new('RGB',(1008,2088),pine)
draw=ImageDraw.Draw(sheet)
text(draw,(18,13),'Wilderness encounters',38,serif=True)
text(draw,(990,32),'GUIDED PLAY    /    BALANCED    /    WEBKIT',15,brass,anchor='ra')
for i,(record,frames,_) in enumerate(takes):
    x,y=12+(i%3)*332, 79+(i//3)*669
    sheet.paste(Image.open(frames[record['stillTick']//8-1]),(x,y))
    text(draw,(x+1,y+579),cuts[i][1],23,serif=True)
    text(draw,(x+2,y+615),record['region'].upper(),13,brass)
sheet.save(out/'passages.jpg',quality=95,subsampling=0)
(out/'takes.json').write_text(json.dumps([t[0] for t in takes],indent=2)+'\n')
if '--sheet' in sys.argv:
    sys.exit()
proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-s','480x992','-pix_fmt','rgb24',
    '-framerate','15','-i','-','-an','-c:v','libx264','-threads','2','-preset','veryfast',
    '-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',str(out/'highlights.mp4')],stdin=subprocess.PIPE)
for record,frames,card in takes:
    for i,path in enumerate(frames,1):
        with Image.open(path) as im:
            assert im.size==(320,568)
            card.paste(im.resize((480,852),Image.Resampling.LANCZOS),(0,76))
        draw=ImageDraw.Draw(card)
        draw.line((0,929,round(480*i/120),929),fill=brass,width=3)
        proc.stdin.write(card.tobytes())
proc.stdin.close()
sys.exit(proc.wait())
