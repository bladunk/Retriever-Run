"""Build the review from phase-three-browser HUD frames. No frame synthesis."""
import json
import runpy
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

src = Path(sys.argv[1])
out = Path('docs/production/evidence/northern-frontier')
out.mkdir(exist_ok=True, parents=True)
ink = '#112428'
cream = '#f5f1e3'
gold = '#edc887'
font = ImageFont.truetype('DejaVuSans.ttf', 15)
title = ImageFont.truetype('DejaVuSans-Bold.ttf', 18)
regions = ['Manitoba', 'Parklands', 'Boreal', 'Foothills', 'Mountain', 'Endless']
shots = ['manitoba','parklands','boreal','foothills','mountain','alpine-0','alpine-1']
pairs = [('b310','a314.5'), ('b340','a347'), ('b379','a379.5'),
         ('b409','a409.5'), ('b428','a429'), ('b452','a453')]


def load(folder, name):
    return json.loads((src/folder/(name+'.json')).read_text())


def write(name, obj):
    (out/(name+'.json')).write_text(json.dumps(obj, indent=2)+'\n')


def label(img, x, y, text, major=False):
    ImageDraw.Draw(img).text((x,y), text, font=title if major else font, fill=cream if major else gold)


def frame(folder, i):
    return Image.open(src/folder/f'{i:04}.jpg').convert('RGB')


def encode(name, size, frames, music=False):
    args = ['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',size,'-r','10','-i','-']
    if music:
        args += ['-i',str(src/'north.wav'),'-c:a','aac','-b:a','160k']
    args += ['-vcodec','libx264','-threads','2','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',
             '-movflags','+faststart',str(out/(name+'.mp4'))]
    with subprocess.Popen(args,stdin=subprocess.PIPE) as encoder:
        for img in frames:
            encoder.stdin.write(img.tobytes())
        encoder.stdin.close()
        assert encoder.wait()==0


def comparison():
    data = []
    for n,(before,after) in enumerate(pairs):
        take = load(before,'take')
        assert take==load(after,'take')
        a,b = [load(folder,'motion') for folder in (before,after)]
        for field in ('inputs','state','executed'):
            assert a[field]==b[field]
        data.append(dict(region=regions[n],take=take,baseline=a,candidate=b,frames=load(after,'costs')))
        for i in range(30):
            sheet = Image.new('RGB',(672,650),ink)
            label(sheet,10,8,regions[n]+'    /    Balanced',True)
            label(sheet,445,10,f"Seed 17     •     {take['from']+(i+1)/10:.1f} s")
            for j,folder in enumerate((before,after)):
                x = 10+j*332
                label(sheet,x,36,['Main   7424bc9','Northern Frontier'][j])
                sheet.paste(frame(folder,i),(x,66))
            yield sheet
    write('matched',data)


def score():
    # Thirty bars in D. A low open fifth at the waterline returns in
    # the upper voice on the divide. Use the game's cleared sample bank.
    lib = runpy.run_path('scripts/cinematic/score.py')
    sr = lib['RATE']
    samples = lib['decode'](lib['BANK']/'instruments.mp3')
    mix = np.zeros((90*sr,2),dtype='float32')

    def add(at, data, volume, pan):
        i = round(sr*at)
        part = mix[i:i+len(data)]
        part += data[:len(part),None]*volume*np.sqrt([.5-.5*pan,.5+.5*pan])

    def play(at, name, note, gain, pan):
        ref, start, length = min(lib['SAMPLES'][name],key=lambda row:abs(row[0]-note))
        source = samples[round(sr*start):round(sr*(start+length))]
        pitch = 2**((note-ref)/12)
        clip = np.interp(np.arange(0,len(source)-1,pitch),np.arange(len(source)),source)
        add(at,clip*lib['envelope'](len(clip),.008,.15),gain,pan)

    harmony = [(38,50,57,66),(31,50,59,67),(35,54,59,62),(33,52,57,64),
               (40,52,59,67),(38,54,57,62),(31,55,62,69),(33,52,61,69)]
    progression = [0,1,2,3, 0,5,6,3, 2,1,4,2,1,3, 0,6,5,3, 2,6,0,7,1,5,6,7, 0,1,5,0]
    for i,index in enumerate(progression):
        bass,lo,mid,hi = harmony[index]
        at = i*3
        play(at,'bass',bass,.24,0)
        for j,note in enumerate([lo,mid,hi,mid,lo+12,hi,mid,hi]):
            if (i<4 or i>26) and j%2 or i==29 and j>2:
                continue
            play(at+j*.375,'guitar',note,.28 if j%4==0 else .135,(-1)**j*.33)
        if 4<=i<=27:
            play(at+.75,'guitar',hi+7,.19,.12)
            play(at+2.25,'guitar',hi+5,.13,-.11)
            if i>=14:
                play(at,'drum',0,.14,0)
                play(at+1.5,'drum',0,.09,-.12)
                play(at+1.875,'banjo',mid+12,.10,.49)
        for k,note in enumerate([lo,mid,hi]):
            t = np.arange(int(4*sr))/sr
            tone = 440*2**((note-69)/12)
            swell = np.sin(2*np.pi*t*tone+.11*np.sin(28*t))+.18*np.sin(4*np.pi*t*tone)
            add(at,swell*np.sin(np.pi*t/4)**2,.009 if i<14 else .018,(k-1)*.48)
    for offset,gain in [(.049,.14),(.12,.08),(.375,.09)]:
        delay = round(offset*sr)
        mix[delay:] += gain*mix[:-delay,::-1]
    mix *= lib['envelope'](len(mix),.16,2.1)[:,None]
    with wave.open(str(src/'north.wav'),'wb') as wav:
        wav.setparams((2,2,sr,0,'NONE','uncompressed'))
        wav.writeframes((mix/np.max(abs(mix))*29000).astype('<i2').tobytes())


def reel():
    # Chapter cuts on the bar. The final passage keeps the actual 450 s handoff.
    for start,bars in [(298,2),(310,4),(337,4),(362,2),(372,3),(391,2),(405,3),(423,4),(439,6)]:
        for i in range(bars*30):
            yield frame('fullrun',(start-293)*10+i)


def views():
    records={}
    for folder in ['main','pass','final','low','high']:
        records[folder]={}
        for r in load(folder,'report')['results']:
            p = r['perf']
            assert r['tiles']==7 and p['drawingBuffer']['width']==320
            row = {k:r[k] for k in ['seed','distance','seconds','weather']}
            row.update({k:p[k] for k in ['build','drawingBuffer','draws','triangles','geometries','textures','programs']})
            if folder!='main':
                for k in ['seed','distance','seconds','weather']:
                    assert row[k]==records['main'][r['label']][k]
            records[folder][r['label']]=row
    write('poses',records)
    for shot in shots:
        if shot.startswith('alpine'):
            continue
        sheet=Image.new('RGB',(1000,666),ink)
        label(sheet,10,9,f"{shot.title()}    /    Seed 7    /    {records['main'][shot]['seconds']} s",True)
        for i,(folder,name) in enumerate([('main','Main'),('pass','First pass'),('final','Final')]):
            x=10+330*i
            row=records[folder][shot]
            label(sheet,x,38,name)
            sheet.paste(Image.open(src/folder/(shot+'.png')),(x,64))
            label(sheet,x,637,f"{row['triangles']:,} triangles    /    {row['draws']} draws")
        sheet.save(out/(shot+'.jpg'),quality=95)
    sheet=Image.new('RGB',(1000,1280),ink)
    for j,shot in enumerate(('boreal','mountain')):
        label(sheet,10,8+640*j,shot.title()+'    /    Seed 7',True)
        for i,folder in enumerate(['low','final','high']):
            x,y = 10+330*i,640*j
            row=records[folder][shot]
            label(sheet,x,y+37,f"{row['drawingBuffer']['preset'].title()}    /    {row['triangles']:,} triangles")
            sheet.paste(Image.open(src/folder/(shot+'.png')),(x,y+62))
    sheet.save(out/'tiers.jpg',quality=94)


if 'score' in sys.argv:
    score()
if 'compare' in sys.argv:
    encode('comparison','672x650',comparison())
if 'poses' in sys.argv:
    views()
if 'hunt' in sys.argv:
    take=load('fullrun','take')
    assert take['from']==293 and take['seconds']==165
    data=load('fullrun','motion')
    costs=load('fullrun','costs')
    assert len(costs)==1650 and data['state']['ticks']==19800
    assert data['state']['mode']=='running' and take['seed']==31 and take['fps']==10
    assert all(r['ticks']==12*(i+1) and abs(r['elapsed']-293-(i+1)/10)<.001 for i,r in enumerate(costs))
    assert all(a['distance']<b['distance'] for a,b in zip(costs,costs[1:]))
    assert max(r['geometries'] for r in costs)<=130 and max(r['textures'] for r in costs)<=34
    write('hunt',dict(take=take,motion=data,frames=costs))
    encode('hunt','320x568',(frame('fullrun',i) for i in range(1650)))
    encode('highlights','320x568',reel(),True)


def details():
    sheet = Image.new('RGB',(1000,1144),ink)
    label(sheet,14,11,'In motion    /    Seed 17    /    Balanced',True)
    for n, (i,t,top,subject) in enumerate([(0,15,102,'Marsh flock'),(2,11,100,'Lake opening'),
                                           (3,21,85,'River valley'),(4,16,116,'Glacial shore')]):
        y = 49+271*n
        label(sheet,14,y,f"{subject}    /    Main at left    /    Candidate at right    /    {load(pairs[i][0],'take')['from']+(t+1)/10:.1f} s")
        for col,folder in enumerate(pairs[i]):
            img = frame(folder,t).crop((0,top,320,top+152))
            sheet.paste(img.resize((480,228),Image.Resampling.LANCZOS),(14+492*col,y+27))
    sheet.save(out/'detail.jpg',quality=95)
    sheet = Image.new('RGB',(1020,754),ink)
    label(sheet,14,10,'The divide    /    Production and the alpine experiments',True)
    label(sheet,14,43,'Production    /    Seed 17    /    430.7 s')
    sheet.paste(frame('a429',16),(14,79))
    label(sheet,356,43,'Horizon    /    Experimental')
    lab = Image.open(src/'horizon.webp').crop((960,30,1920,569))
    sheet.paste(lab.resize((640,359),Image.Resampling.LANCZOS),(356,79))
    label(sheet,356,457,'Waterworks    /    Ultra    /    Planar reflection')
    lab = Image.open('tools/waterworks/evidence/rockies-comparison.webp').crop((800,944,1600,1392))
    sheet.paste(lab.resize((400,224),Image.Resampling.LANCZOS),(356,490))
    for i,line in enumerate(['Landscape studies','use different cameras','and omit live hazards.','','Gameplay uses the','shared sky atlas and','moving wave normals.']):
        label(sheet,770,498+i*27,line)
    sheet.save(out/'labs.jpg',quality=94)


if 'compare' in sys.argv:
    details()


def studies():
    sheet = Image.new('RGB',(1000,946),ink)
    label(sheet,14,10,'Glacial basin    /    Seed 17    /    Balanced    /    429.1 to 431.0 s',True)
    assert load('cycle','motion')['inputs']==load('a429','motion')['inputs']
    for col,folder in enumerate(('b428','cycle','a429')):
        x=10+330*col
        label(sheet,x,42,('Main','First pass','Final')[col])
        for row,i in enumerate((0,6,13,19)):
            sheet.paste(frame(folder,i).crop((0,90,320,300)),(x,65+220*row))
    sheet.save(out/'basin.jpg',quality=96)
    sheet = Image.new('RGB',(1000,1008),ink)
    label(sheet,14,10,'Canopy and shoreline    /    Balanced    /    2× crops',True)
    for col,folder in enumerate(('main','final')):
        x=14+492*col
        label(sheet,x,43,('Main','Northern Frontier')[col]+'    /    Boreal    /    Seed 7')
        img=Image.open(src/folder/'boreal.png').crop((0,53,240,267))
        sheet.paste(img.resize((480,428),Image.Resampling.LANCZOS),(x,74))
        label(sheet,x,528,'Near bank    /    Seed 17    /    380.7 s')
        img=frame(pairs[2][col],11).crop((80,52,320,266))
        sheet.paste(img.resize((480,428),Image.Resampling.LANCZOS),(x,558))
    sheet.save(out/'canopy.jpg',quality=96)


if 'studies' in sys.argv:
    studies()


def journey():
    data = load('fullrun','costs')
    sheet=Image.new('RGB',(1010,1426),ink)
    label(sheet,10,9,'From Dakota to Endless    /    One continuous hunt    /    Seed 31',True)
    moments = [(294,'Dakota'),(306,'Channel'),(316.1,'Flyover'),(335,'Parklands'),
               (346,'Aspen'),(364,'Boreal'),(380,'Lake'),(397,'Foothills'),
               (410,'Pass'),(430,'Glacial shore'),(447,'Last reach'),(456,'Endless')]
    for j,(seconds,caption) in enumerate(moments):
        i=round(10*(seconds-293))-1
        assert abs(data[i]['elapsed']-seconds)<.001
        x,y=10+250*(j%4),44+460*(j//4)
        label(sheet,x,y,f"{seconds} s    /    {caption}")
        sheet.paste(frame('fullrun',i).resize((240,426),Image.Resampling.LANCZOS),(x,y+24))
    sheet.save(out/'journey.jpg',quality=94)


def climates():
    sheet=Image.new('RGB',(1000,1866),ink)
    label(sheet,10,9,'Endless scenery    /    Seed 7    /    Balanced',True)
    label(sheet,10,39,'461 and 480 s are production views. The remaining views use the extended local art studio.')
    rows=load('final','report')['results']+load('alps','report')['results']
    records=[]
    for j in range(9):
        key=f'alpine-{j}'
        r=next(row for row in rows if row['label']==key)
        folder='final' if j<2 else 'alps'
        if r['tiles']<7 and (src/f'alps{j}'/'report.json').is_file():
            folder=f'alps{j}'
            r=next(row for row in load(folder,'report')['results'] if row['label']==key)
        # Deep preview converts the distance back to time with the course director.
        assert r['tiles']==7 and round(r['elapsed'])==r['seconds']
        x,y=10+330*(j%3),71+598*(j//3)
        label(sheet,x,y,f"{r['seconds']} s    /    {r['weather']}")
        sheet.paste(Image.open(src/folder/(key+'.png')),(x,y+22))
        row={k:r[k] for k in ['label','seed','seconds','distance','elapsed','weather','tiles']}
        row['studio']=j>=2
        row.update({k:r['perf'][k] for k in ['build','drawingBuffer','draws','triangles','geometries','textures']})
        records.append(row)
    sheet.save(out/'endless.jpg',quality=94)
    write('endless',records)


if 'journey' in sys.argv:
    journey()
if 'climates' in sys.argv:
    climates()


def performance():
    data=load('fullrun','costs')
    sheet=Image.new('RGB',(1110,856),ink)
    draw=ImageDraw.Draw(sheet)
    label(sheet,22,15,'Submitted triangles    /    Balanced    /    Seed 31',True)
    label(sheet,778,20,'1,650 frames    •    293.1 to 458.0 s')
    x=lambda t: 79+6*(t-293)
    y=lambda n: 303-(n-100000)*.002
    for j,(t,name) in enumerate(zip([293,300,330,360,390,420,450],['ND']+regions)):
        if j%2:
            draw.rectangle([x(t),78,x(t+30),332],fill='#193035')
        label(sheet,round(x(t))+2,55,name)
        label(sheet,round(x(t))+2,343,str(t))
    for n in range(100000,200001,20000):
        line=gold if n==180000 else '#385055'
        draw.line((x(293),y(n),x(458),y(n)),fill=line,width=1)
        label(sheet,20,round(y(n))-9,str(n//1000)+'k')
    draw.line([(x(r['elapsed']),y(r['triangles'])) for r in data],fill='#ade0d4',width=2)
    peaks=[]
    for r in data:
        if r['triangles']<=180000:
            continue
        a,b=x(r['elapsed']),y(r['triangles'])
        draw.ellipse((a-2,b-2,a+2,b+2),fill='#ff906f')
        if not peaks or r['ticks']!=peaks[-1]['lastTick']+12:
            peaks.append(dict(start=round(r['elapsed'],1),frames=0,peak=0))
        group=peaks[-1]
        group.update(lastTick=r['ticks'],end=round(r['elapsed'],1),frames=group['frames']+1,
                     peak=max(group['peak'],r['triangles']))
    write('exceedances',peaks)
    label(sheet,20,383,'Coral marks frames above 180,000. Each frame shows the peak in that territory.',True)
    for j,region in enumerate(regions[:5]):
        a=300+30*j
        row=max((r for r in data if a<=r['elapsed']<a+30),key=lambda r:r['triangles'])
        left=20+215*j
        label(sheet,left,426,f"{region}   /   {row['elapsed']:.1f} s")
        label(sheet,left,455,f"{row['triangles']:,}",True)
        sheet.paste(frame('fullrun',row['ticks']//12-1).resize((206,366),Image.Resampling.LANCZOS),(left,483))
    sheet.save(out/'costs.png')


if 'performance' in sys.argv:
    performance()
