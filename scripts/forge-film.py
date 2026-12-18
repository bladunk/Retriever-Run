"""Compose the field reel from consecutive renderer frames, plus the studio guide.
Usage: python3 scripts/forge-film.py SCRATCH (DejaVu, FFmpeg, Pillow).
"""
from collections import defaultdict
from functools import lru_cache
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json
import subprocess
import sys

root=Path(sys.argv[1])
out=Path('docs/production/evidence/obstacle-forge')
plates=root/'plates'
read=lambda path:json.loads(path.read_text())
forms=read(plates/'forms.json')
name={f['id']:f['name'] for f in forms}
gold='#e0b674'
pine='#102b26'
cream='#faf1d6'

@lru_cache(maxsize=40)
def font(size,serif=False):
    family='Serif' if serif else 'Sans-Bold'
    return ImageFont.truetype('DejaVu'+family+'.ttf',size)

def label(d,x,y,s,n,fill=cream,serif=False):
    d.text((x,y),s,font=font(n,serif),fill=fill)

prompts={'log':'JUMP','drift':'JUMP','root':'JUMP','branch':'SLIDE','tree':'DODGE OR JUMP',
         'fence':'JUMP','fallen':'DODGE','tractor':'DODGE'}
for batch,(title,group) in enumerate([
    ('Crossing the trail',forms[:7]),('Choosing a lane',forms[7:12]),
    ('Low cover and windfall',forms[12:])],1):
    sheet=Image.new('RGB',(1216,150+len(group)*316),pine)
    d=ImageDraw.Draw(sheet)
    label(d,24,18,'RETRIEVER RUN      /      OBSTACLE FORGE                                      STUDIO    0'+str(batch)+'    /    03',19,gold)
    label(d,21,54,title,50,serif=True)
    for index,f in enumerate(group):
        y=133+index*316
        d.line((24,y,1192,y),fill='#466155')
        label(d,24,y+10,f['name'],25)
        s=prompts[f['solid']]
        label(d,1192-d.textlength(s,font=font(20)),y+12,s,20,gold)
        for i in range(3):
            img=Image.open(plates/(f['id']+'-'+str(i)+'.png')).convert('RGB')
            sheet.paste(img.resize((384,248),Image.Resampling.LANCZOS),(24+i*392,y+50))
    sheet.save(out/('studio-'+str(batch)+'.jpg'),quality=93,subsampling=0)

if '--studio' in sys.argv:
    sys.exit()
takes=read(out/'selection.json')
places=['Southern Cypress','Mississippi Delta','Platte River Valley','Boreal Forest','Rockies  /  Endless']
def sample(folder):
    info=read(folder/'motion.json')
    return {k:info[k] for k in ['build','hunt','executed','inputs','state','appearances'] if k in info}
baseline=sample(root/'orig-31.5')
results=[]
groups=[]
encoder=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24',
    '-s','640x1320','-r','15','-i','-','-an','-c:v','libx264','-threads','2','-crf','18',
    '-pix_fmt','yuv420p','-movflags','+faststart',str(out/'highlights.mp4')],stdin=subprocess.PIPE)
for k,take in enumerate(takes):
    start=take['start']
    folder=root/('master-'+str(start))
    current=sample(folder)
    meta=read(folder/'take.json')
    assert meta['from']==start and meta['seed']==take['seed'] and meta['fps']==15
    assert current['state']['ticks']==720 and current['state']['mode']=='running'
    assert current['hunt']['peakGeometries']<=130
    if k==0:
        for prop in ('inputs','executed','state'):
            assert baseline[prop]==current[prop]
    results.append(dict(current,**{'take':meta}))
    rows=defaultdict(list)
    for e in take['shots']:
        assert e['id'] in current['appearances'],e
        rows[e['time']].append(e)
    def frame(i):
        return Image.open(folder/'frames'/('%07d.jpg'%(8*i))).convert('RGB')
    for time,items in rows.items():
        offset=.34 if start<100 else .27
        i=round((time-start-offset)*15)
        groups.append((k,i,frame(i),sorted(items,key=lambda e:e['lane'])))
    for i in range(1,91):
        im=Image.new('RGB',(640,1320),pine)
        d=ImageDraw.Draw(im)
        label(d,22,17,'OBSTACLE  FORGE      /      0'+str(k+1)+'   OF   05',16,gold)
        label(d,20,40,places[k],35,serif=True)
        im.paste(frame(i).resize((640,1136),Image.Resampling.LANCZOS),(0,96))
        label(d,22,1250,'WILDCARD     /     GUIDED HUNT                                      15 FPS',16,gold)
        label(d,22,1277,'Seed  %d      ·      %d m  %04.1f s'%(take['seed'],int((start+i/15)//60),(start+i/15)%60),18)
        d.rectangle((0,1315,int(640*(k*90+i)/450),1319),fill=gold)
        encoder.stdin.write(im.tobytes())
encoder.stdin.close()
assert encoder.wait()==0
assert {e['id'] for _,_,_,items in groups for e in items}==set(name)
(out/'render.json').write_text(json.dumps(dict(cypressBaseline=baseline,clips=results),indent=2)+'\n')
grid=Image.new('RGB',(1368,126+((len(groups)+3)//4)*695),pine)
d=ImageDraw.Draw(grid)
label(d,18,20,'RETRIEVER  RUN    /    GUIDED WILDCARD    /    BALANCED',20,gold)
label(d,16,50,'The view on approach',44,serif=True)
for j,(k,i,img,items) in enumerate(groups):
    x=18+j%4*336
    y=122+j//4*695
    grid.paste(img,(x,y))
    label(d,x,y+578,'%02d   /   %s    +%.1f s'%(k+1,places[k],i/15),15,gold)
    for l,e in enumerate(items):
        lane=['Left','Middle','Right'][e['lane']+1]
        label(d,x,y+603+l*22,lane+'   ·   '+name[e['id']],16)
grid.save(out/'field.jpg',quality=94,subsampling=0)
