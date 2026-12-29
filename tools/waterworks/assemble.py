"""Package native WebGL frames and matched stills. No interpolation or retiming."""
from pathlib import Path
from PIL import Image, ImageFont, ImageDraw
import argparse
import json
import subprocess

sites = {'marsh':'Coastal Marsh','cypress':'Cypress Swamp','ozark':'Ozark River','rockies':'Alpine Lake'}
fonts = '/usr/share/fonts/truetype/liberation/Liberation'
parser = argparse.ArgumentParser()
parser.add_argument('root',type=Path,help='Capture parent containing film/ and stills/')
parser.add_argument('output',type=Path)
parser.add_argument('--reel',action='store_true')
args = parser.parse_args()
out = args.output
out.mkdir(parents=True,exist_ok=True)


def reel():
    # Preserve one output frame per captured frame. Captions occupy the first
    # seconds of each trail take, leaving the rest of the water unobstructed.
    mux = subprocess.Popen([
        'ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','800x450',
        '-r','15','-i','-','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p',
        '-movflags','+faststart','-metadata','title=Retriever Run | Operation Waterworks',
        '-metadata','comment=Labrador by kenchoo and all of life via 3DPets, adapted by Retriever Run, CC BY 4.0. See ASSETS.md.',
        str(out/'Waterworks.mp4')],stdin=subprocess.PIPE)
    title=ImageFont.truetype(fonts+'Serif-Regular.ttf',32)
    label=ImageFont.truetype(fonts+'Sans-Bold.ttf',11)
    for chapter,(key,name) in enumerate(sites.items(),1):
        shots=['follow','shore','open']
        if key=='marsh':
            shots.append('paws')
        for shot in shots:
            for i in range(75):
                frame=Image.open(args.root/'film'/f'{key}-ultra-auto-{shot}-{i:04}.jpg').convert('RGB')
                assert frame.size==(800,450)
                if shot=='follow' and i<51:
                    fade=min(1,(51-i)/11)
                    overlay=Image.new('RGBA',frame.size)
                    d=ImageDraw.Draw(overlay)
                    for y in range(150):
                        d.line((0,y,799,y),fill=(5,20,24,round(185*fade*(1-y/150)**1.38)))
                    d.text((29,24),f'W A T E R W O R K S     /     0{chapter}    +    U L T R A',font=label,fill=(255,216,153,int(255*fade)))
                    d.text((28,39),name,font=title,fill=(255,251,236,int(255*fade)),stroke_width=1,stroke_fill=(12,21,20,int(90*fade)))
                    frame.paste(overlay,mask=overlay.getchannel('A'))
                mux.stdin.write(frame.tobytes())
    mux.stdin.close()
    assert mux.wait()==0


def sheet(key,columns,shots,suffix):
    font=ImageFont.truetype(fonts+'Sans-Bold.ttf',17)
    result=Image.new('RGB',(800*len(columns),42+450*len(shots)),'#102328')
    d=ImageDraw.Draw(result)
    for i,(title,variant) in enumerate(columns):
        d.text((i*800+16,11),sites[key]+'    /    '+title,font=font,fill='#f8eed8')
        for j,shot in enumerate(shots):
            path=args.root/'stills'/f'{key}-{variant}-{shot}-0000.jpg'
            image=Image.open(path)
            assert image.size==(800,450)
            result.paste(image,(i*800,42+450*j))
    result.save(out/f'{key}-{suffix}.webp',quality=91,method=5)


if args.reel:
    reel()
else:
    for site in sites:
        sheet(site,[('Main material','ultra-main'),('Waterworks Ultra','ultra-auto')],
              ['follow','shore','open'],'comparison')
        sheet(site,[(tier.title(),tier+'-auto') for tier in ['experimental','ultra','mobile']],
              ['shore','open'],'tiers')
    for site,mode in [('cypress','planar'),('rockies','probe')]:
        sheet(site,[('Tier default','ultra-auto'),(mode.title(),'ultra-'+mode)],['open','shore'],'reflection')
    results={p.stem:json.loads(p.read_text()) for path in ('film','stills') for p in sorted((args.root/path).glob('*.json'))}
    (out/'measurements.json').write_text(json.dumps(results,indent=2)+'\n')
