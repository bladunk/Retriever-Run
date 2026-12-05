"""Render a fixed-timestep portrait master and mobile First Impressions encode."""
import argparse
import json
from pathlib import Path
import re
import subprocess

from PIL import Image, ImageDraw, ImageFont, ImageOps
from score import bounce

ROOT = Path(__file__).resolve().parents[2]
REFERENCE = ROOT / 'docs/production/evidence/great-migration/gameplay'
W, H, FPS = 1080, 1920, 30
PAPER, INK, BRASS = '#e9dcc0', '#293e32', '#906241'
CREAM = '#fff4df'
FONT = Path('/usr/share/fonts/truetype/liberation')
SERIF = FONT / 'LiberationSerif-Regular.ttf'
ITALIC = FONT / 'LiberationSerif-Italic.ttf'
SANS = Path('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf')
MAP = (ROOT / 'src/lodge-map.js').read_text()
ROUTE = json.loads(re.search(r'const stops = (.*?)\nconst shores', MAP, re.S)[1])
SHORE = json.loads(re.search(r'const shores = (.*?)\nconst lakes', MAP, re.S)[1])

# Times are expressed as end frames so every section is sampled at a uniform
# cadence and cuts are independent of browser recording clock or buffering.
EDIT = [
    (111, 'marsh', 'motion', 17, 'The Gulf Coast', 'At first light'),
    (225, 'cypress', 'motion', 8, 'The southern wetlands', 'A partner for the long way north'),
    (324, 'south', 'atlas', 0, 'The lower flyway', ''),
    (432, 'cranes', 'flight', 0, 'Along the Platte', ''),
    (514, 'lodge-early', 'lodge', 0, 'A place to come home to', ''),
    (595, 'lodge-late', 'lodge', 0, 'A lifetime in the field', ''),
    (684, 'canada', 'atlas', 0, 'North into Canada', ''),
    (725, 'aurora', 'motion', 15, 'Under the northern lights', ''),
    (825, 'challenge', 'motion', 0, 'Into Endless', ''),
    (960, 'portrait', 'motion', 7, '', ''),
]
SCENES = {
    'south': [('flyway','Mississippi Delta'),('timber','Arkansas Flooded Timber'),('ozark','Ozark River Country')],
    'plains': [('farm','Midwest Farm Country'),('sandhills','Nebraska Sandhills'),
        ('prairie','Dakota Prairie Potholes'),('dakota','Northern Dakota Wetlands')],
    'canada': [('manitoba','Manitoba Marshlands'),('parklands','Saskatchewan Parklands'),
        ('boreal','Canadian Boreal Forest'),('foothills','Rocky Mountain Foothills')],
}
LODGES = ['Hunting Shack','Retriever’s Cabin','Waterfowl Lodge','Flyway Estate','Master Hunter’s Lodge']

def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-hide_banner','-loglevel','error','-y',
                    '-filter_threads','2','-filter_complex_threads','2',*map(str,args)],check=True)

def font(path, size):
    return ImageFont.truetype(str(path), size)

def heading(draw, text, y, size, color, style=SERIF):
    draw.text((W/2,y), text, font=font(style,size), fill=color, anchor='mm')

def frame_photo(image, src, area, caption, dark=False):
    x,y,w,h = area
    photo = ImageOps.fit(Image.open(src).convert('RGB'),(w,h),Image.Resampling.LANCZOS,centering=(.5,.53))
    image.paste(photo,(x,y))
    draw = ImageDraw.Draw(image)
    draw.rectangle((x,y,x+w-1,y+h-1),outline='#947a53' if not dark else '#6e806d',width=2)
    if caption:
        draw.text((x+7,y+h+10),caption,font=font(SANS,19),fill=INK if not dark else CREAM)

def paper():
    return Image.new('RGB',(W,H),PAPER)

def map_base(draw, count, at):
    # Use the shared cartography points. The sequence traces a fictional
    # trajectory, with only the broad route and no literal GPS claim.
    scale, ox, oy = 1.65, 257, 205
    place = lambda p: (p[0]*scale+ox,p[1]*scale+oy)
    draw.polygon(list(map(place,SHORE)),fill='#aeb296',outline='#74795e',width=2)
    coords = list(map(place,ROUTE))
    draw.line(coords,fill='#69715d',width=3)
    draw.line(coords[:count],fill=BRASS,width=7)
    for index,(x,y) in enumerate(coords):
        r = 9 if index == count-1 else 4
        draw.ellipse((x-r,y-r,x+r,y+r),fill=BRASS if index < count else PAPER,outline=INK,width=2)
    # Route marker breathes gently without shifting the surrounding page.
    x,y = coords[count-1]
    r = 14 + at*10
    draw.ellipse((x-r,y-r,x+r,y+r),outline='#b48b5a',width=2)

def route_page(key, index, count, title):
    result = paper()
    draw = ImageDraw.Draw(result)
    heading(draw,title,142,74,INK)
    map_base(draw,5 if key == 'south' else 15,index/count)
    places = SCENES[key]
    for i,(name,label) in enumerate(places):
        row,col = divmod(i,2)
        y = 850+row*434
        x = 64+col*482
        landscape = REFERENCE / ('journey-' + name + '.jpg')
        frame_photo(result,landscape,(x,y,466,386),label)
    if key == 'south':
        frame_photo(result,REFERENCE/'journey-cypress.jpg',(546,1284,466,386),'Wood Duck · flooded timber')
    heading(draw,'THE GREAT MIGRATION',1800,25,INK,SANS)
    return result

def plains_overlay():
    overlay = Image.new('RGBA',(W,H))
    draw = ImageDraw.Draw(overlay)
    draw.rectangle((0,1108,W,H),fill='#202e25')
    heading(draw,'Along the Platte',1188,58,CREAM)
    for i,(key,label) in enumerate(SCENES['plains']):
        row,col = divmod(i,2)
        frame_photo(overlay,REFERENCE / ('journey-' + key + '.jpg'),
                    (74+col*475,1254+row*245,455,201),label,True)
    return overlay

def legacy_page(key, lodges, title):
    early = key == 'lodge-early'
    result = paper()
    draw = ImageDraw.Draw(result)
    heading(draw,title,184,70,INK)
    ids = [0,1,2] if early else [3,4]
    if early:
        for i in ids:
            frame_photo(result,lodges/f'lodge-{i+1}.jpg',(192,315+i*475,696,428),LODGES[i])
    else:
        for i in ids:
            frame_photo(result,lodges/f'lodge-{i+1}.jpg',(102,302+(i-3)*616,876,535),LODGES[i])
        trophy = Image.open(ROOT/'public/lodge/trophy-master-crest.webp').convert('RGBA')
        trophy.thumbnail((158,155))
        result.paste(trophy,((W-trophy.width)//2,1530),trophy)
    return result

def caption(shot, location, line):
    finish = shot == 'portrait'
    shade = Image.new('RGBA',(1,H))
    shade.putdata([(16,25,22, round((244 if finish else 178)*max(0,min(1,(y-1000)/650))**1.4))
                   for y in range(H)])
    layer = shade.resize((W,H))
    draw = ImageDraw.Draw(layer)
    if finish:
        heading(draw,'RETRIEVER',1255,112,CREAM)
        heading(draw,'Run',1410,160,CREAM,ITALIC)
        draw.line((381,1495,699,1495),fill='#d7b782',width=3)
        heading(draw,'THE GREAT MIGRATION',1556,31,'#e5c795',SANS)
        heading(draw,'How far will you go?',1655,52,CREAM,ITALIC)
    elif line:
        heading(draw,location.upper(),1405,25,'#e5c795',SANS)
        heading(draw,line,1490,64,CREAM)
    else:
        heading(draw,location,1510,69,CREAM)
    return layer


def animate_page(folder, shot, title, frames):
    for index in range(frames):
        page = route_page(shot,index,frames,title)
        page.save(folder / f'{index:04d}.jpg',quality=95)


def motion_input(folder, frames, seek=0, stretch=1):
    take = json.loads((folder/'take.json').read_text())
    first = round(seek*take['fps']/FPS)
    available = len(list(folder.glob('*.jpg'))) - first
    input_rate = take['fps']/stretch
    if available/input_rate + 1/FPS < frames/FPS:
        raise ValueError(f'{folder.name} needs {frames/FPS:.2f}s but only has {available/input_rate:.2f}s')
    return ['-framerate',f'{input_rate:.6f}','-start_number',str(first),'-i',folder/'%04d.jpg']


def assemble(args):
    working = args.work.resolve()
    working.mkdir(parents=True,exist_ok=True)
    sequence = []
    inventory = []
    previous = 0
    for clip,(end, name, kind, seek, location, words) in enumerate(EDIT):
        frames=end-previous
        output = working/f'{clip:02d}.mp4'
        overlay = working/f'{clip:02d}.png'
        crop = f'scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},setsar=1'
        if kind == 'atlas':
            folder = working/name
            folder.mkdir(exist_ok=True)
            animate_page(folder,name,location,frames)
            options = ['-framerate',str(FPS),'-i',folder/'%04d.jpg']
            if name == 'south':
                options += motion_input(args.takes/'woodduck',frames,stretch=1.33)
                graph = ('[1:v]fps=30,scale=466:386:force_original_aspect_ratio=increase,crop=466:386,setsar=1[duck];'
                         '[0:v][duck]overlay=546:1284:format=auto[out]')
            else:
                graph = '[0:v]setsar=1[out]'
        elif kind == 'lodge':
            art = working/(name+'.jpg')
            legacy_page(name,args.lodges,location).save(art,quality=96)
            options = ['-loop','1','-framerate',str(FPS),'-i',art]
            graph = ('[0:v]scale=2160:3840:flags=lanczos,zoompan=z=1.004+on*.00052:'
                     'x=iw/2-iw/zoom/2:y=ih/2-ih/zoom/2:d=1:s=1080x1920:fps=30,setsar=1[out]')
        elif kind == 'flight':
            options = motion_input(args.takes/name,frames,stretch=1.22)
            plains_overlay().save(overlay)
            options+=['-i',overlay]
            graph = (f'[0:v]fps=30,crop=iw:ih*.62:0:0,scale={W}:1152:force_original_aspect_ratio=increase,'
                     f'crop={W}:1152,setsar=1,pad={W}:{H}:0:0:#202e25[view];'
                     '[view][1:v]overlay=format=auto[out]')
        else:
            options = motion_input(args.takes/name,frames,seek)
            caption(name,location,words).save(overlay)
            options+=['-i',overlay]
            opening = ',fade=t=in:st=0:d=0.44' if name=='marsh' else ''
            closing = ',fade=t=out:st=4.05:d=0.45' if name=='portrait' else ''
            graph = (f'[0:v]fps=30,{crop},eq=saturation=.91:contrast=1.03[picture];'
                     f'[picture][1:v]overlay=format=auto{opening}{closing}[out]')
        ffmpeg(*options,'-filter_complex',graph,'-map','[out]','-an','-frames:v',frames,'-c:v','libx264',
               '-threads',3,'-preset','veryfast','-crf',16,'-profile:v','high','-pix_fmt','yuv420p',output)
        sequence.append(f"file '{output}'")
        inventory.append({'start':previous/FPS,'end':end/FPS,'shot':name,'source':kind,'title':location,
                          'caption':words,'take_frame':seek,'regions':dict(SCENES.get(name,[]))})
        previous=end
        print('Edited',name,flush=True)

    index = working/'sequence.txt'
    index.write_text('\n'.join(sequence)+'\n')
    score = working/'score.wav'
    bounce(score,previous/FPS)
    master = working/'first-impressions-master.mp4'
    ffmpeg('-f','concat','-safe',0,'-i',index,'-i',score,'-map','0:v','-map','1:a','-t',previous/FPS,
           '-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','-map_metadata','-1',master)
    public=ROOT/'public/cinematic'
    ffmpeg('-i',master,'-vf','scale=720:1280:flags=lanczos','-c:v','libx264','-threads',4,'-preset','medium',
           '-profile:v','main','-level:v','3.1','-crf',18,'-maxrate','3800k','-bufsize','5200k',
           '-g',30,'-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart','-map_metadata','-1',
           public/'first-impressions.mp4')
    image=Image.open(args.takes/'portrait'/'0010.jpg')
    ImageOps.fit(image,(540,960)).save(public/'first-impressions.webp',quality=91)
    (working/'shots.json').write_text(json.dumps(inventory,indent=2)+'\n')

if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    for name in ['takes','lodges','work']:
        parser.add_argument(name,type=Path)
    assemble(parser.parse_args())
