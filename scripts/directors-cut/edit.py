"""Frame-based portrait edit for the Director's Cut, with three review studies."""
import argparse
import ast
from functools import lru_cache
import json
from math import hypot, sin
from pathlib import Path
import re
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter

from score import bounce

ROOT = Path(__file__).resolve().parents[2]
EVIDENCE = ROOT / 'docs/production/evidence/directors-cut'
W, H, FPS = 1080, 1920, 24
CREAM, BRASS, INK = '#f4e8d1', '#deb785', '#14241e'
SERIF = '/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf'
ITALIC = '/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf'
SANS = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
EDIT = [
    (96, 'dawn'), (204, 'companion'), (288, 'crane-close'), (420, 'route'), (556, 'lodges'),
    (646, 'alpine'), (730, 'challenge'), (852, 'portrait'),
]
ROOMS = ['Hunting Shack','Retriever’s Cabin','Waterfowl Lodge','Flyway Estate','Master Hunter’s Lodge']
ROUTE_LABELS = [
    'Gulf Coast Marsh', 'Southern Cypress Swamp', 'Mississippi Delta', 'Arkansas Flooded Timber',
    'Ozark River Country', 'Midwest Farm Country', 'Platte River Valley', 'Nebraska Sandhills',
    'Dakota Prairie Potholes', 'Northern Dakota Wetlands', 'Manitoba Marshlands',
    'Saskatchewan Parklands', 'Canadian Boreal Forest', 'Canadian Rocky Mountain Foothills',
    'Canadian Mountain Wilderness',
]


@lru_cache
def font(path, size):
    return ImageFont.truetype(path, size)


def center(draw, y, text, size, color=CREAM, face=SERIF):
    draw.text((W/2, y), text, fill=color, font=font(face,size), anchor='mm')


def tracking(draw, y, text, size, color=BRASS, spacing=5):
    face = font(SANS,size)
    widths = [face.getlength(char) for char in text]
    x = (W-sum(widths)-spacing*(len(text)-1))/2
    for char, width in zip(text,widths):
        draw.text((x,y),char,font=face,fill=color)
        x += width+spacing


def ease(value):
    t = max(0,min(1,value))
    return t*t*(3-2*t)


def grain(size, low, high, seed):
    rng = np.random.default_rng(seed)
    points = rng.random((28,18))
    large = Image.fromarray(np.uint8(points*255)).resize(size,Image.Resampling.BICUBIC)
    large = large.filter(ImageFilter.GaussianBlur(12))
    field = np.float32(large)/255 + rng.normal(0,.047,(size[1],size[0]))
    scale = np.clip(field,0,1)
    start, end = np.array(low), np.array(high)
    return Image.fromarray(np.uint8(start+scale[...,None]*(end-start)))


def motion_frame(takes, take, frame):
    with Image.open(takes/take/f'{frame:04d}.jpg') as original:
        frame_image = ImageOps.fit(original.convert('RGB'),(W,H),Image.Resampling.LANCZOS)
    # A restrained warm/cool grade. Warm high values in the Gulf and Lodge,
    # and cool the water and mountain shadows while keeping snow neutral.
    warm = take in {'dawn','cypress','companion','crane-close'}
    curves = []
    for tint in ((1.04, 1.01, .94) if warm else (.98,1.02,1.025)):
        curves.extend(round(max(0,min(255,(value/255)**1.08*255*tint+3))) for value in range(256))
    return frame_image.point(curves)


@lru_cache
def vignette(ending):
    y,x = np.ogrid[:H,:W]
    sides = np.clip(((x-W*.5)/(W*.57))**2+((y-H*.52)/(H*.65))**2-.42,0,1)*68
    lower = np.clip((y-(1090 if ending else 1280))/(535 if ending else 630),0,1)**1.5*(222 if ending else 96)
    alpha = Image.fromarray(np.uint8(np.minimum(234,sides+lower)))
    layer = Image.new('RGBA',(W,H),'#121f19')
    layer.putalpha(alpha)
    return layer


def fade_layer(image, overlay, weight):
    if weight <= 0:
        return image
    if weight < 1:
        overlay = overlay.copy()
        overlay.putalpha(overlay.getchannel('A').point(lambda a: round(a*weight)))
    image.paste(overlay,(0,0),overlay)
    return image


@lru_cache
def scene_text(take):
    result = Image.new('RGBA',(W,H))
    draw = ImageDraw.Draw(result)
    if take == 'dawn':
        tracking(draw,1437,'THE GULF COAST',26)
        center(draw,1520,'At first light',88)
    elif take in {'cypress','companion'}:
        center(draw,1540,'A faithful companion.',69,face=ITALIC)
    elif take == 'alpine':
        tracking(draw,1462,'CANADIAN ROCKIES',25)
        center(draw,1534,'Where the trail gets wild',68)
    elif take == 'portrait':
        tracking(draw,1232,'THE GREAT MIGRATION',25)
        center(draw,1352,'Retriever',153)
        center(draw,1491,'Run',159,face=ITALIC)
        draw.line((466,1590,614,1590),fill=BRASS,width=2)
        center(draw,1681,'How far will you go?',50,face=ITALIC)
    return result


def sequence_frame(takes, take, i, length):
    image = motion_frame(takes,take,i)
    image = fade_layer(image,vignette(take == 'portrait'),1)
    duration = length/FPS
    at = i/FPS
    return fade_layer(image,scene_text(take),ease((at-.40)/.64)*ease((duration-at)/.33))


MAP = (ROOT/'src/lodge-map.js').read_text()
get_points = lambda key,next_key: ast.literal_eval(re.search(rf'const {key} = (.*?)\nconst {next_key}', MAP,re.S)[1])
LAND, STOPS, LAKES = get_points('shores','lakes'), get_points('stops','shores'), get_points('lakes','width')


@lru_cache
def chart_base():
    background = grain((W,H),(198,181,143),(238,224,190),734)
    ink = ImageDraw.Draw(background)
    for x in range(40,1060,76):
        ink.line((x,300,x,1500),fill='#b3a17f',width=1)
    for y in range(350,1510,69):
        ink.line((40,y,1040,y),fill='#b3a17f',width=1)
    project = lambda p: (int(p[0]*2.65+46),int(p[1]*3.06+365))
    coast = [project(point) for point in LAND]
    land = grain((W,H),(71,91,69),(132,147,110),39)
    lines = ImageDraw.Draw(land)
    for y in range(376,1440,29):
        lines.line([(x, y+19*sin(x/111+y/147)+8*sin(x/36)) for x in range(0,W,8)],
                   fill='#9ba581',width=1)
    mask = Image.new('L',(W,H))
    ImageDraw.Draw(mask).polygon(coast,fill=255)
    background.paste(land,(0,0),mask)
    ink.line(coast+[coast[0]],fill='#586544',width=4,joint='curve')
    for x,y,rx,ry,_ in LAKES:
        px,py = project((x,y))
        ink.ellipse((px-rx*2,py-ry*2,px+rx*2,py+ry*2),fill='#c9c4a0',outline='#697761',width=2)
    points = [project(point) for point in STOPS]
    ink.line(points,fill='#485146',width=5,joint='curve')
    ink.rounded_rectangle((42,42,W-42,H-42),radius=10,outline='#7d7351',width=2)
    tracking(ink,150,'THE NORTH AMERICAN FLYWAY',23,INK,4)
    center(ink,230,'From marsh to mountain',76,INK)
    ink.polygon([(950,439),(935,506),(950,489),(966,506)],fill=INK)
    ink.text((950,413),'N',font=font(SANS,25),anchor='mm',fill=INK)
    tracking(ink,1768,'FIFTEEN TERRITORIES',25,INK,5)
    return background,points


def chart(i,length):
    base,points = chart_base()
    canvas = base.copy()
    ink = ImageDraw.Draw(canvas)
    segments = [hypot(b[0]-a[0],b[1]-a[1]) for a,b in zip(points,points[1:])]
    remain = sum(segments)*ease((i/FPS-.24)/4.75)
    route = points[:1]
    visited = 1
    for index, distance in enumerate(segments):
        if remain < distance:
            a,b = points[index:index+2]
            route.append(tuple(a[axis]+(b[axis]-a[axis])*remain/distance for axis in range(2)))
            break
        route.append(points[index+1])
        visited += 1
        remain -= distance
    if len(route) > 1:
        ink.line(route,fill='#293f31',width=14,joint='curve')
        ink.line(route,fill='#e6c88a',width=7,joint='curve')
    for index,(x,y) in enumerate(points):
        r = 13 if index in {0,6,10,14} else 6
        ink.ellipse((x-r,y-r,x+r,y+r),fill='#f3d294' if index<visited else '#516956',
                    outline='#263f32',width=3)
    x,y = route[-1]
    ink.ellipse((x-18,y-18,x+18,y+18),outline='#fff1be',width=3)
    key = ROUTE_LABELS[14 if visited >= 11 else 6 if visited >= 6 else 0]
    center(ink,1579,key,53 if len(key)<28 else 44,INK)
    return canvas


@lru_cache
def lodge_base():
    background = grain((W,H),(12,22,18),(46,57,43),744)
    draw = ImageDraw.Draw(background)
    tracking(draw,301,'THE SPORTING LEGACY',23,BRASS,5)
    center(draw,405,'A place to come home to',74)
    return background


@lru_cache
def room_image(index):
    source = EVIDENCE/'lodges'/f'lodge-{index+1}.jpg'
    with Image.open(source) as original:
        return ImageOps.fit(original.convert('RGB'),(984,720),Image.Resampling.LANCZOS)


def lodges(i,length):
    image = lodge_base().copy()
    # Hold the endpoints. The middle rooms pass along the same sightline.
    timeline = [0,.23,.405,.57,.72]
    t = i/length
    index = max(n for n,value in enumerate(timeline) if value<=t)
    opacity = ease((t-timeline[index])/.085) if index else 1
    room = room_image(index)
    if index and opacity < 1:
        room = Image.blend(room_image(index-1),room,opacity)
    image.paste(room,(48,562))
    ink = ImageDraw.Draw(image)
    ink.rectangle((48,562,1031,1281),outline='#ad8e68',width=2)
    ink.line((113,1431,967,1431),fill='#9b7c56',width=2)
    Roman = ['I','II','III','IV','V']
    for n,mark in enumerate(Roman):
        x = 113+n*213.5
        ink.ellipse((x-10,1421,x+10,1441),fill=BRASS if n<=index else '#334638')
        ink.text((x,1486),mark,font=font(SERIF,34),fill=CREAM if n==index else '#ae9f85',anchor='mm')
    center(ink,1594,ROOMS[index],68)
    return image


def ffmpeg(*args):
    subprocess.run(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-y',
                    '-filter_threads','2','-filter_complex_threads','2',*map(str,args)],check=True)


def encode(output, frames, track=None, small=False):
    width,height = (480,854) if small else (W,H)
    args = ['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24',
            '-s',f'{width}x{height}','-r',str(FPS),'-i','pipe:0']
    if track:
        args += ['-i',str(track),'-c:a','aac','-b:a','192k','-shortest']
    args += ['-c:v','libx264','-threads','2','-crf','17','-preset','veryfast','-pix_fmt','yuv420p',
             '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',str(output)]
    with subprocess.Popen(args,stdin=subprocess.PIPE) as proc:
        for image in frames:
            if small:
                image = image.resize((width,height),Image.Resampling.LANCZOS)
            proc.stdin.write(image.tobytes())
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError('Frame encode failed')


def final_frames(takes):
    start=0
    for end,take in EDIT:
        count=end-start
        mode = {'route':chart, 'lodges':lodges}.get(take)
        if mode is None:
            metadata=json.loads((takes/take/'take.json').read_text())
            if metadata['fps'] != FPS or round(metadata['seconds']*FPS)<count:
                raise ValueError(f'{take}: wrong cadence or insufficient source frames')
        for i in range(count):
            yield mode(i,count) if mode else sequence_frame(takes,take,i,count)
        start=end


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('takes',type=Path)
    parser.add_argument('outputs',type=Path)
    parser.add_argument('--studies',action='store_true')
    args=parser.parse_args()
    args.outputs.mkdir(exist_ok=True,parents=True)
    if args.studies:
        # These are deliberate alternative openings. Legacy and Expedition
        # tell different stories through the room composition and route.
        encode(args.outputs/'concept-a-sporting-adventure.mp4',
               (sequence_frame(args.takes,'dawn' if n<24 else 'cypress',n%24,24) for n in range(48)),small=True)
        encode(args.outputs/'concept-b-sporting-legacy.mp4',(lodges(n,96) for n in range(96)),small=True)
        encode(args.outputs/'concept-c-expedition.mp4',(chart(n,132) for n in range(132)),small=True)
        return
    track=args.outputs/'score.wav'
    bounce(track)
    master=args.outputs/'directors-cut-master.mp4'
    encode(master,final_frames(args.takes),track)
    delivery=ROOT/'public/cinematic/directors-cut.mp4'
    ffmpeg('-i',master,'-vf','scale=720:1280:flags=lanczos','-c:v','libx264','-threads',2,'-preset','fast',
           '-profile:v','main','-level:v','3.1','-crf',17,'-pix_fmt','yuv420p','-c:a','copy',
           '-movflags','+faststart',delivery)
    ffmpeg('-ss',.9,'-i',master,'-frames:v',1,'-vf','scale=720:1280:flags=lanczos',
           '-quality',88,ROOT/'public/cinematic/directors-cut.webp')
    names={'route':ROUTE_LABELS,'lodges':ROOMS}
    start=0
    shots=[]
    for end,take in EDIT:
        shots.append({'from':start/FPS,'until':end/FPS,'take':take,
                      'subjects':names.get(take), 'source':None if take in names else
                      json.loads((args.takes/take/'take.json').read_text())})
        start=end
    (args.outputs/'shots.json').write_text(json.dumps(shots,indent=2)+'\n')


if __name__=='__main__':
    main()
