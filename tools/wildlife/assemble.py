"""Assemble matched study and HUD frame sequences. Requires Pillow, DejaVu and ffmpeg."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json
import subprocess
import sys

work, out = map(Path, sys.argv[1:3])
out.mkdir(exist_ok=True, parents=True)
font = '/usr/share/fonts/truetype/dejavu/DejaVuSans'
ink, paper, gold = '#122622', '#edf0de', '#f0c679'
labels = dict(zip(
    'mallard wood-duck pintail wigeon gadwall green-teal blue-teal shoveler canvasback redhead ringneck scaup goldeneye bufflehead hooded-merganser common-merganser canada-goose snow-goose ross-goose white-fronted-goose cackling-goose pheasant crane heron egret eagle deer moose alligator'.split(),
    'Mallard|Wood Duck|Northern Pintail|American Wigeon|Gadwall|Green-winged Teal|Blue-winged Teal|Northern Shoveler|Canvasback|Redhead|Ring-necked Duck|Lesser Scaup|Common Goldeneye|Bufflehead|Hooded Merganser|Common Merganser|Canada Goose|Snow Goose|Ross’s Goose|Greater White-fronted Goose|Cackling Goose|Ring-necked Pheasant|Sandhill Crane|Great Blue Heron|Great Egret|Bald Eagle|White-tailed Deer|Moose|American Alligator'.split('|')))
priority = 'mallard wood-duck pintail green-teal blue-teal canvasback canada-goose snow-goose'.split()
fonts = {n:ImageFont.truetype(font+('-Bold' if n>16 else '')+'.ttf',n) for n in [14,16,18,22,26]}
def text(img,x,y,s,size=16,color=paper):
    ImageDraw.Draw(img).text((x,y),s,font=fonts[size],fill=color)
def frame(folder,name,i=None):
    file = name + ('' if i is None else f'{i:03}') + '.jpg'
    with Image.open(work/folder/file) as src:
        return src.convert('RGB')
def evidence(name,frames,rate):
    cmd=['ffmpeg','-nostdin','-y','-loglevel','error','-f','image2pipe','-vcodec','mjpeg',
         '-framerate',str(rate),'-i','-','-c:v','libx264','-threads','2','-preset','veryfast',
         '-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',str(out/(name+'.mp4'))]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
        for img in frames:
            if isinstance(img,Path):
                proc.stdin.write(img.read_bytes())
            else:
                img.save(proc.stdin,'JPEG',quality=96)
        proc.stdin.close()
        assert proc.wait()==0
def sheet():
    before,after=[json.loads((work/(n+'sheet')/'costs.json').read_text()) for n in ['old','final']]
    summary={}
    for k in range(3):
        ids=list(labels)[10*k:10*k+10]
        img=Image.new('RGB',(1344,108+len(ids)*202),ink)
        text(img,22,14,f'Wildlife Alive    /    {k+1} of 3     •     Procedural studies',26,gold)
        for j,label in enumerate(['Main   /   profile','18   /   profile','Main   /   action','18   /   action']):
            text(img,22+j*330,62,label,18)
        for row,id in enumerate(ids):
            y=98+row*202
            for col in range(4):
                folder='finalsheet' if col%2 else 'oldsheet'
                img.paste(frame(folder,id+('-air' if col>1 else '')).resize((320,160),box=(0,25,500,275)),(22+col*330,y))
            text(img,22,y+164,labels[id],18)
            info=summary[id]={}
            for a,title in [(before,'main'),(after,'18')]:
                info[title]=[a[id],a[id+'-air']]
            text(img,682,y+166,'Action      %s → %s triangles     /     %s → %s calls'%(
                before[id+'-air']['triangles'],after[id+'-air']['triangles'],before[id+'-air']['calls'],after[id+'-air']['calls']),16,gold)
        img.save(out/f'catalog-{k+1}.jpg',quality=94)
    (out/'costs.json').write_text(json.dumps(summary,indent=2)+'\n')
def orbit():
    for i in range(36):
        img=Image.new('RGB',(1440,544),ink)
        text(img,14,10,'Waterfowl    /    360° procedural studies',22,gold)
        for j,id in enumerate(priority):
            x,y=j%4*360,48+j//4*246
            img.paste(frame('finalmovie','orbit'+id,i).resize((354,212)),(x+3,y))
            text(img,x+10,y+215,labels[id])
        yield img
def grid(title,ids):
    for i in range(60):
        img=Image.new('RGB',(1012,46+336*(len(ids)//2)),ink)
        text(img,10,8,title,22,gold)
        for j,(folder,id,label) in enumerate(ids):
            x,y=j%2*506,44+j//2*336
            img.paste(frame(folder,id,i),(x+3,y))
            text(img,x+12,y+304,label,18)
        yield img
def studies():
    evidence('orbit',orbit(),9)
    evidence('flight',grid('Flight    /    ¼ speed    •    procedural studies',[
        (folder,id,labels[id]+'    /    '+title) for id in ['mallard','canada-goose']
        for folder,title in [('oldbefore','Main'),('finalmovie','18')]]),15)
    for name,title,ids in [
        ('bank','Shoreline    /    real time    •    procedural studies',['watermallard','watercanvasback','heron','egret']),
        ('cover','Ground movement    /    real time    •    procedural studies',['deer','moose','alligator','pheasant']),
        ('passage','Migration    /    real time    •    procedural study',['flock'])]:
        if name=='passage':
            evidence(name,(frame('finalmovie','flock',i) for i in range(60)),15)
        else:
            evidence(name,grid(title,[('finalmovie',id,labels[id.removeprefix('water')]) for id in ids]),15)
def rigs():
    img=Image.new('RGB',(1524,1070),ink)
    text(img,12,12,'Resident rigs    /    flat studio, warm playback',26,gold)
    for i,id in enumerate(['mallard','eagle','deer']):
        text(img,12,58+336*i,labels[id],18)
        for j,pose in enumerate(['Profile2','Flight2','Flight7']):
            img.paste(frame('finalviewrig',id+pose),(6+j*506,86+336*i))
    img.save(out/'rigs.jpg',quality=95)
def hunt():
    def images():
        for folder,n in [('south',360),('platte',210),('north',330)]:
            for i in range(n):
                yield work/folder/f'{i:04}.jpg'
    evidence('hunt',images(),10)
for arg in sys.argv[3:]:
    {'sheet':sheet,'studies':studies,'hunt':hunt,'rigs':rigs}[arg]()
