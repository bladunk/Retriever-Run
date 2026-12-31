"""Assemble 10 Hz Chromium HUD frames, with no motion interpolation.
Run from the repository root with the parent of the QA folders as argv[1].
"""
import csv
import json
import statistics
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

root = Path(sys.argv[1])
out = Path('docs/production/evidence/changing-seasons')
out.mkdir(exist_ok=True, parents=True)
film = 'migration16'
font = ImageFont.truetype('DejaVuSans.ttf', 15)
heading = ImageFont.truetype('DejaVuSans-Bold.ttf', 17)
ink = '#102729'
cream = '#fcf7eb'
gold = '#efc786'
keys = ['Gulf Coast', 'Cypress', 'Delta', 'Flooded Timber', 'Ozarks', 'Farm', 'Platte',
        'Sandhills', 'Potholes', 'Northern Dakota', 'Manitoba', 'Parklands',
        'Boreal', 'Foothills', 'Rockies', 'Endless']


def load(folder, file='costs'):
    return json.loads((root / folder / (file+'.json')).read_text())


def write(file, obj):
    (out/(file+'.json')).write_text(json.dumps(obj, indent=2)+'\n')


def frame(folder, i):
    with Image.open(root/folder/f'{i:04}.jpg') as source:
        return source.convert('RGB')


def label(sheet, x, y, text, bold=False):
    ImageDraw.Draw(sheet).text((x,y), text, font=heading if bold else font, fill=cream if bold else gold)


def gallery(name, cells, cols):
    sheet = Image.new('RGB', (12+cols*332, 10+(len(cells)+cols-1)//cols*634), ink)
    for i, (title, caption, img) in enumerate(cells):
        x, y = 12+i%cols*332, 10+i//cols*634
        label(sheet,x,y,title,True)
        label(sheet,x,y+24,caption)
        sheet.paste(img,(x,y+49))
    sheet.save(out/(name+'.jpg'),quality=94)


def encode(name, size, frames, crf=20):
    command = ['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',size,
               '-r','10','-i','-','-vcodec','libx264','-preset','veryfast','-threads','2','-crf',str(crf),
               '-pix_fmt','yuv420p','-movflags','+faststart',str(out/(name+'.mp4'))]
    with subprocess.Popen(command,stdin=subprocess.PIPE) as ff:
        for img in frames:
            ff.stdin.write(img.tobytes())
        ff.stdin.close()
        assert ff.wait()==0


def costs(rows):
    peak = max(rows,key=lambda r:r['triangles'])
    return dict(frames=len(rows), medianTriangles=statistics.median(r['triangles'] for r in rows),
                medianDraws=statistics.median(r['draws'] for r in rows),
                over180k=sum(r['triangles']>180000 for r in rows),
                over100=sum(r['draws']>100 for r in rows), peakAt=round(peak['elapsed'],1),
                **{k:max(r[k] for r in rows) for k in ('draws','triangles','geometries','textures','programs')})


def budget_plot(rows):
    # Per-second maxima keep short spikes visible. Preserve all ten samples
    # per second in the CSV so the maxima can be inspected independently.
    sheet = Image.new('RGB',(1450,608),ink)
    draw = ImageDraw.Draw(sheet)
    label(sheet,20,16,'Balanced   /   Gulf Coast to the second glacial shore',True)
    label(sheet,20,45,'Seed 31     •     Peak in each second     •     Coral marks a review crossing     •     Clock in seconds')
    for j,(field,title,limit) in enumerate([('triangles','Triangles',180000),('draws','Draws',100),
                                            ('geometries','Geometries',130),('textures','Textures',34)]):
        y = 189 + j*122
        label(sheet,20,y-65,title,True)
        label(sheet,20,y-39,f'{limit:,} limit' if j>1 else f'{limit:,} review')
        for t in range(0,635,30):
            x = 150 + t*2
            draw.line((x,y-110,x,y),fill=gold if t==450 else '#315051')
            if j==3:
                label(sheet,x-8,y+6,str(t))
        draw.line((150,y-92,1420,y-92),fill=gold)
        draw.line((150,y,1420,y),fill='#315051')
        for i in range(0,len(rows),10):
            value = max(r[field] for r in rows[i:i+10])
            x = 150 + i//5
            draw.line((x,y-round(92*value/limit),x,y-1),width=2,fill='#ff7c62' if value>limit else '#77c6b1')
    label(sheet,150,586,'Gulf Coast')
    label(sheet,1050,586,'Endless')
    sheet.save(out/'budget.png')


def comparison():
    # Main starts at a neutral pose, the candidate plays through from zero.
    # Match by world clock, not by the nearest screenshot number.
    record = []
    for j,start in enumerate([26,56,86,116,141,176,206,236,266,296,321,356,386,416,445]):
        folder = f'b{start}'
        take = load(folder,'take')
        data = load(folder)
        assert take['seed']==31 and take['fps']==10
        center = 30*(j+1)
        first = max(0,min(len(data)-30,round((center-take['from'])*10)-15))
        assert data[first]['elapsed'] < center < data[first+29]['elapsed']
        for i in range(first,first+30):
            t = data[i]['elapsed']
            at = round(t*10)-1
            assert abs(rows[at]['elapsed']-t)<.002
            assert abs(rows[at]['distance']-data[i]['distance'])<.05
            sheet = Image.new('RGB',(676,642),ink)
            label(sheet,12,7,keys[j]+'   /   '+keys[j+1],True)
            label(sheet,436,9,f'Seed 31     •     {t:.1f} s')
            label(sheet,12,34,'Main    325189e    •    local start')
            label(sheet,344,34,'Changing Seasons    •    continuous')
            sheet.paste(frame(folder,i),(12,61))
            sheet.paste(frame(film,at),(344,61))
            yield sheet
        record.append(dict(to=keys[j+1],take=take,first=first,last=first+29,
                           original=costs(data[first:first+30]),candidate=costs(rows[at-29:at+1])))
    write('matched',record)


def demonstration():
    for folder in ['sun',film,'rainbalanced','snowbalanced','aurora']:
        start = 435 if folder==film else 0
        for i in range(start,start+30):
            yield frame(folder,i)


if 'weather' in sys.argv:
    samples = {}
    cells = []
    for weather in ['rain','snow']:
        for tier in ['low','balanced','high','auto']:
            folder = weather+tier
            rows = load(folder)
            samples[folder] = dict(take=load(folder,'take'), motion=load(folder,'motion'), costs=costs(rows))
            row = rows[14]
            cells.append((tier.title()+'   /   '+row['weather'],
                          f"{row['elapsed']:.1f} s    •    {row['draws']} draws    •    {row['triangles']:,} tris",
                          frame(folder,14)))
            if weather=='rain':
                trace=load(folder,'gl')
                samples[folder]['gl'] = {k:v for k,v in trace['counts'].items() if
                                         'Shader' in k or 'Program' in k or 'tex' in k.lower() or 'buffer' in k.lower()}
                samples[folder]['slowest'] = sorted(trace['slow'],key=lambda r:-r['ms'])[:8]
    gallery('tiers',cells,4)
    write('tiers',samples)
    encode('weather','320x568',demonstration())
    cells = []
    for folder in ['sun','rainbalanced','snowbalanced','aurora']:
        r = load(folder)[14]
        cells.append((r['weather'],f"Seed {load(folder,'take')['seed']}    •    {r['elapsed']:.1f} s",frame(folder,14)))
    gallery('weather',cells,2)
if 'iterations' in sys.argv:
    passes = []
    clips = {}
    for key,time in [('Flooded Timber',98),('Rockies',429)]:
        for tag,folder in [('Main',f'p{time}'),('First pass',f'first{time}'),('Revised',film)]:
            take = load('p'+str(time),'take')
            start = round(take['from']*10) if folder==film else 0
            clip = load(folder)[start:start+30]
            passes.append((key+'   /   '+tag,f"{clip[14]['elapsed']:.1f} s   •   {clip[14]['triangles']:,} triangles",frame(folder,start+14)))
            clips[key+' / '+tag] = costs(clip)
    gallery('iterations',passes,3)
    write('iterations',clips)

if 'run' in sys.argv:
    rows = load(film)
    motion = load(film,'motion')
    assert len(rows)==6350 and motion['state']['ticks']==76200
    assert motion['hunt']['discarded']==0 and motion['executed']==len(motion['inputs'])
    assert all(r['ticks']==(i+1)*12 and (not i or r['distance']>rows[i-1]['distance']) for i,r in enumerate(rows))
    assert all(abs(r['elapsed']-(i+1)/10)<.001 for i,r in enumerate(rows))
    assert all(r['geometries']<=130 and r['textures']<=34 for r in rows)
    with (out/'frames.csv').open('w',newline='') as stream:
        writer = csv.DictWriter(stream,fieldnames=list(rows[0]),lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    budget_plot(rows)
    write('run',dict(take=load(film,'take'),motion=motion,all=costs(rows),
                     northern=costs(rows[2930:4580]),regions={key:costs(rows[j*300:(j+1)*300 if j<15 else None])
                                                         for j,key in enumerate(keys)},frames='frames.csv'))
    encode('endless','320x568',(frame(film,i) for i in range(4500,6350)),22)
    # Sample each distance band at the same offset from its leading edge.
    bands = ['Glacial shore','High spruce valley','Scree pass','Icefield overlook',
             'Larch basin','Western cirque','Braided meltwater','Granite gorge',
             'Subalpine meadow','Glacial shore again']
    cells = []
    for n,band in enumerate(bands):
        target = rows[4499]['distance'] + 570*n + 200
        i = next(index for index,row in enumerate(rows) if row['distance']>=target)
        cells.append((band,f"{(i+1)/10:.1f} s    •    "+rows[i]['weather'],frame(film,i)))
    gallery('bands',cells,5)

if 'passage' in sys.argv:
    rows = load(film)
    assert len(rows)>=4730 and all(r['ticks']==(i+1)*12 for i,r in enumerate(rows))
    encode('migration','320x568',(frame(film,i) for i in range(4600)),24)
    moments=[9,40,60,98,129,148,180,215,244,274,311,340,368,402,447]
    encode('highlights','320x568',(frame(film,i) for t in moments for i in range(t*10,t*10+60)))
    encode('comparison','676x642',comparison())
    cells=[]
    for j,t in enumerate(moments+[470]):
        i=t*10+29
        cells.append((keys[j],f"{(i+1)/10:.1f} s    •    "+rows[i]['weather'],frame(film,i)))
    gallery('passage',cells,4)

if 'edges' in sys.argv:
    clips = ['edge116','edge141']
    for folder in clips:
        motion = load(folder,'motion')
        assert len(load(folder))==100 and motion['hunt']['discarded']==0
    encode('ozark','320x568',(frame(folder,i) for folder in clips for i in range(100)))
    write('ozark',[dict(take=load(f,'take'),motion=load(f,'motion'),costs=load(f)) for f in clips])

if 'streams' in sys.argv:
    rows = load('platte17')
    assert load('platte17','take')['seed']==17 and len(rows)==210
    assert load('platte17','motion')['hunt']['discarded']==0
    cells=[]
    for row,at in [(126,182.9766),(139,198.7163)]:
        for lead in [1.2,.6,.1]:
            i = min(range(len(rows)),key=lambda k:abs(rows[k]['elapsed']-at+lead))
            r = rows[i]
            cells.append((f"Platte   /   Row {row}",f"{r['elapsed']:.1f} s    •    {r['weather']}",frame('platte17',i)))
    gallery('streams',cells,3)
    encode('streams','320x568',(frame('platte17',i) for start in (18,175) for i in range(start,start+24)))

if 'inspect' in sys.argv:
    issues = [('Gulf Coast','Triangle peak',9.7), ('Cypress','Fog and muted contrast',43.7),
              ('Ozarks','Wet rock and crown density',129.9), ('Boreal','Straight drift edges',372),
              ('Endless','Cabin in the lake',575.8), ('Endless','Pale cliff face',596.4)]
    gallery('inspection',[(key,f"{t:.1f} s    •    {note}",frame(film,round(t*10)-1))
                          for key,note,t in issues],3)
