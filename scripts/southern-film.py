"""Edit untouched production-renderer frames and check matching takes.

python3 scripts/southern-film.py <directory of browser outputs> <destination>
No interpolation or colour changes. Names and offsets in the shot list below.
"""
from pathlib import Path
import json
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFont

root, out = map(Path, sys.argv[1:])
out.mkdir(parents=True,exist_ok=True)
regions = {
    'gulf': ('Gulf Coast Marsh', 'pier'),
    'cypress': ('Southern Cypress Swamp', 'knees'),
    'flyway': ('Mississippi Delta','farmedge'),
    'timber': ('Arkansas Flooded Timber','oaks'),
}
ink, gold, cream = '#102320', '#edc67c', '#fff5da'
title = ImageFont.truetype('DejaVuSerif.ttf',19)
caption = ImageFont.truetype('DejaVuSans-Bold.ttf',11)

def read(file):
    return json.loads(file.read_text())

def save(name, rows):
    (out/name).write_text(json.dumps(rows,indent=2)+'\n')

def check_takes():
    rows = {}
    for key, (_, extra) in regions.items():
        for place in (key,extra):
            versions = ['ref','motion'] if place==key else ['motion']
            shots = [root/f'{v}-{place}' for v in versions]
            take = read(shots[0]/'take.json')
            assert (take['fps'],take['seed'],take['seconds'])==(15,17,10)
            reference = read(shots[0]/'motion.json')
            counters = {}
            for version, shot in zip(versions,shots):
                assert read(shot/'take.json')==take
                run = read(shot/'motion.json')
                for field in ['inputs','executed','state','appearances']:
                    assert run[field]==reference[field], (place,field)
                a,b = [r['cameraMotion']['recent'] for r in [reference,run]]
                assert len(a)==len(b)>0
                for x,y in zip(a,b):
                    for field in ['time','distance','yawDeg','lateralM']:
                        assert abs(x[field]-y[field])<1e-8
                counters[version] = dict(build=run['build'],hunt=run['hunt'])
            rows[place] = dict(**take,counters=counters,executed=reference['executed'],end=reference['state'])
    save('takes.json',rows)

def movie(paired):
    width = 648 if paired else 320
    name = 'comparison' if paired else 'southern-wilderness'
    with subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24',
         '-video_size',f'{width}x640','-framerate','15','-i','-','-c:v','libx264','-threads','2',
         '-crf','23','-pix_fmt','yuv420p','-movflags','+faststart',str(out/f'{name}.mp4')],stdin=subprocess.PIPE) as ff:
        for chapter,(key,(place,extra)) in enumerate(regions.items(),1):
            frame = Image.new('RGB',(width,640),ink)
            draw = ImageDraw.Draw(frame)
            draw.text((10,9),f'{chapter:02}',fill=gold,font=title)
            draw.text((47,9),place,fill=cream,font=title)
            if paired:
                draw.text((638,19),'BALANCED    /    SEED 17    /    15 FPS',fill=gold,font=caption,anchor='rm')
                draw.text((10,623),'CONFLUENCE    /    GUIDED HUNT',anchor='lm',fill=gold,font=caption)
                draw.text((338,623),'SOUTHERN WILDERNESS    /    GUIDED HUNT',anchor='lm',fill=gold,font=caption)
            else:
                draw.text((10,623),'GUIDED HUNT    /    BALANCED    /    15 FPS',anchor='lm',fill=gold,font=caption)
            order = sorted([key,extra],key=lambda k:read(root/f'motion-{k}'/'take.json')['from'])
            for shot in [key] if paired else order:
                for n in range(1,121):
                    for col, version in enumerate(['ref','motion'] if paired else ['motion']):
                        with Image.open(root/f'{version}-{shot}'/'frames'/f'{8*n:07d}.jpg') as picture:
                            assert picture.size==(320,568)
                            frame.paste(picture,(328*col,38))
                    ff.stdin.write(frame.tobytes())
        ff.stdin.close()
        assert ff.wait()==0

def gallery():
    rows=[]
    for region, (place,_) in regions.items():
        sheet = Image.new('RGB',(984,1246),ink)
        draw = ImageDraw.Draw(sheet)
        draw.text((10,10),place,fill=cream,font=title)
        draw.text((974,20),'SEED 7    /    SAME CAMERA AND COURSE',fill=gold,font=caption,anchor='rm')
        for col, preset in enumerate(['low','balanced','high']):
            rows_by_version = []
            for i,version in enumerate(['ref','final']):
                directory=root/f'{version}-{preset}'
                report=read(directory/'report.json')
                assert report['viewport']==dict(width=320,height=568) and report['quality']==preset
                sample=next(r for r in report['results'] if r['label']==region)
                rows_by_version.append(sample)
                x,y = 6+col*326,41+i*601
                label = 'CONFLUENCE' if i==0 else 'SOUTHERN WILDERNESS'
                draw.text((x+4,y+6),label+'    /    '+preset.upper(),fill=gold,font=caption)
                with Image.open(directory/(region+'-clean.jpg')) as shot:
                    assert shot.size==(320,568)
                    sheet.paste(shot,(x,y+25))
            a,b=rows_by_version
            for key in ['seed','seconds','weather','lane','jump','slide','ticks','distance','hazards']:
                assert a[key]==b[key], (key,region,preset)
            counters={k:[r['perf'][k] for r in rows_by_version] for k in ['geometries','draws','triangles','textures','programs']}
            rows.append(dict(region=region,preset=preset,seconds=a['seconds'],weather=a['weather'],**counters))
        sheet.save(out/f'{region}.jpg',quality=94)
    save('presets.json',rows)

if __name__=='__main__':
    check_takes()
    gallery()
    movie(True)
    movie(False)
