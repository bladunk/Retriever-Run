"""CPU compositing of original portrait mattes and authored motion layers."""
from functools import lru_cache
from pathlib import Path
import math

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
from scipy.interpolate import PchipInterpolator

from relief import W, H, POINTS, project

ROOT = Path(__file__).resolve().parents[2]
CREAM, BRASS, PINE = '#f8eed4', '#d5ad69', '#233e37'


def clamp(value):
    return max(0, min(1, value))


def ease(value):
    p = clamp(value)
    return p*p*(3-2*p)


@lru_cache
def font(size, kind='serif'):
    anchors = {
        'serif': '/usr/share/fonts/opentype/urw-base35/C059-Roman.otf',
        'italic': '/usr/share/fonts/opentype/urw-base35/C059-Italic.otf',
        'bold': '/usr/share/fonts/opentype/urw-base35/C059-Bold.otf',
        'sans': '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    }
    fallback = '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
    return ImageFont.truetype(anchors[kind] if Path(anchors[kind]).exists() else fallback, size)


def letters(draw, center, words, size, fill=CREAM, tracking=0, kind='sans'):
    face = font(size,kind)
    x, y = center
    if not tracking:
        draw.text(center,words, font=face, anchor='mm', fill=fill)
        return
    widths = [draw.textlength(char, font=face) for char in words]
    x -= (sum(widths) + (len(words)-1)*tracking)/2
    for char, width in zip(words,widths):
        draw.text((x,y),char,font=face,anchor='lm',fill=fill)
        x += width+tracking


def label(frame, words, y, alpha, size=42, tracking=4, kind='sans'):
    if alpha <= 0:
        return frame
    # Limit alpha work to the line's crop, including the shadow.
    height = size*3
    card = Image.new('RGBA',(W,height))
    draw = ImageDraw.Draw(card)
    letters(draw,(W/2+1,height/2+3),words,size,(12,19,17,round(212*alpha)),tracking,kind)
    letters(draw,(W/2,height/2),words,size,(252,239,215,round(255*alpha)),tracking,kind)
    frame.paste(card,(0,round(y-height/2)),card)
    return frame


@lru_cache(maxsize=16)
def source(path, horizontal=.5):
    return ImageOps.fit(Image.open(path).convert('RGB'), (W,H), Image.Resampling.LANCZOS, centering=(horizontal,.5))


def moving_plate(path, progress, dx=12, near=14, dy=13, zoom=.035, horizontal=.5):
    frame = source(path,horizontal)
    # The bottom of the view moves further than the horizon. The small optical
    # shift preserves screen direction within a take and never pans past a matte.
    p = ease(progress)
    pad = 26 + (zoom*W) * (.28+p*.72)
    bx = (p-.5)*dx*2
    by = (p-.5)*dy*2
    front = (p-.5)*near*2
    quad = (pad+bx,pad+by, pad+bx+front,H-pad+by, W-pad+bx+front,H-pad+by, W-pad+bx,pad+by)
    return frame.transform((W,H),Image.Transform.QUAD,quad,Image.Resampling.BICUBIC)


@lru_cache(maxsize=10)
def mask_polygon(points, feather):
    mask = Image.new('L',(W,H))
    ImageDraw.Draw(mask).polygon([(round(x*W),round(y*H)) for x,y in points],fill=255)
    return mask.filter(ImageFilter.GaussianBlur(feather))


def current(frame, t, polygon, amount):
    mask = mask_polygon(polygon,25)
    x0,y0,x1,y1 = mask.getbbox()
    plane = frame.crop((x0,y0,x1,y1))
    pixels = np.asarray(plane)
    height,width = pixels.shape[:2]
    y = np.arange(height)
    row = np.round(np.sin(.130*y-2.5*t)*amount + np.sin(.042*y+1.12*t)*(amount*.55)).astype(int)
    x = np.clip(np.arange(width)[None,:]+row[:,None],0,width-1)
    sample = pixels[y[:,None],x].astype(np.float32)
    shimmer = 1 + .017*np.sin(.13*y - 3.3*t) + .012*np.sin(.37*y + 1.7*t)
    sample *= shimmer[:,None,None]
    frame.paste(Image.fromarray(np.uint8(np.clip(sample,0,255))), (x0,y0), mask.crop((x0,y0,x1,y1)))
    return frame


@lru_cache(maxsize=14)
def soft_light(width, height, rgb):
    x,y = np.meshgrid(np.linspace(-1,1,width),np.linspace(-1,1,height))
    alpha = np.asarray(255*np.exp(-4.9*(x*x+y*y)),dtype=np.uint8)
    result = Image.new('RGBA',(width,height),rgb)
    result.putalpha(Image.fromarray(alpha))
    return result


def lamp(frame, x, y, width, height, rgb, opacity):
    light = soft_light(width,height,rgb)
    mask = light.getchannel('A').point(lambda a:round(a*opacity))
    frame.paste(light,(round(x-width/2),round(y-height/2)),mask)


def flock(frame, t, long_necks=True):
    sky = Image.new('RGBA',(W,H))
    draw = ImageDraw.Draw(sky)
    for i in range(9 if long_necks else 6):
        side = -1 if i%2 else 1
        step = (i+1)//2
        if long_necks:
            x = (t*.128+.18)*W - step*92 + 14*math.sin(i*2.8)
            y = (.30-t*.011)*H + side*step*23 + math.sin(1.9*t+i) * 3.4
            size = 1.32 - step*.135
        else:
            x = (.36+t*.071)*W-step*28
            y = (.208-t*.007)*H+side*step*11
            size = .37 - step*.036
        beat = math.sin(2*math.pi*(t*(1.33 if long_necks else 1.9) + .24*i))
        tint = (52,55,58,225) if long_necks else (53,53,48,198)
        def pts(sequence):
            return [(round(x+px*size),round(y+py*size)) for px,py in sequence]
        draw.polygon(pts([(-15,0),(-9,-3),(1,-3),(8,-6),(18,-10),(23,-13),(27,-12),
                          (24,-9),(17,-8),(9,-2),(5,3),(-3,5),(-14,3)]),fill=tint)
        if long_necks:
            draw.line(pts([(-8,2),(-18,4),(-27,3)]),fill=tint,width=max(1,round(size*1.2)))
            draw.line(pts([(-9,3),(-18,5),(-25,5)]),fill=tint,width=max(1,round(size)))
        bend = -10 - 14*beat
        draw.polygon(pts([(2,0),(-5,bend*.57),(-15,bend-2),(-33,bend-9),
                          (-28,bend-1),(-20,bend+5),(-9,bend+10),(-7,4)]),fill=tint)
        near = 8 - 16*beat
        draw.polygon(pts([(3,1),(-1,near*.39),(-13,near+7),(-31,near+12),
                          (-24,near+16),(-9,near+12),(-1,near+7),(-4,5)]),fill=tint)
    blurred = sky.filter(ImageFilter.GaussianBlur(.47 if long_necks else .68))
    frame.paste(blurred,(0,0),blurred)
    return frame


def coast(art, t, progress):
    frame = moving_plate(art/'marsh.png',progress, dx=16,near=31,dy=6,zoom=.016)
    current(frame,t,((.00,.38),(.28,.36),(.53,.39),(.23,.46),(.39,.52),(.93,.64),(1,.84),(.26,.80),(.13,.61),(0,.62)),2.8)
    lamp(frame,455+t*15,586,780,102,(247,213,156),.053)
    return flock(frame,t,False)


def cypress(art,t,progress):
    frame = moving_plate(art/'companion.png',progress,dx=-11,near=19,dy=16,zoom=.017)
    current(frame,t,((.60,.68),(1,.54),(1,1),(.32,1),(.55,.82)),1.8)
    lamp(frame,790+t*6,679,610,410,(255,187,87),.038+.013*math.sin(t*.44))
    return frame


def prairie(art,t,progress):
    frame = moving_plate(art/'cranes.png',progress,dx=19,near=-12,dy=10,zoom=.00)
    current(frame,t,((.00,.61),(.40,.55),(.97,.61),(1,.75),(.49,.73),(.07,.65)),2.3)
    return flock(frame,t)


def mountain(art,t,progress):
    frame = moving_plate(art/'boreal.png',progress,dx=-22,near=11,dy=12,zoom=.010)
    current(frame,t,((.49,.51),(1,.48),(1,.83),(.76,.78),(.64,.70),(.36,.62)),3.1)
    lamp(frame,740+t*22,900,810,132,(236,210,176),.075)
    return frame


def summit(art,t,progress):
    frame = moving_plate(art/'summit.png',progress,dx=9,near=-14,dy=-8,zoom=.015)
    lamp(frame,562+t*20,1025,840,130,(226,234,238),.045)
    alpha=ease((t-.6)/1.12)
    if alpha:
        frame=label(frame,'THE GREAT MIGRATION',343,alpha,33,8)
        frame=label(frame,'RETRIEVER RUN',447,alpha,94,2,'bold')
        frame=label(frame,'The wilderness awaits.',556,ease((t-1.65)/.9),47,0,'italic')
    return frame

@lru_cache(maxsize=2)
def atlas_base(path):
    atlas = Image.open(path).convert('RGB')
    matte = Image.new('RGB',(W,H),'#e6dfc6')
    masked = Image.new('L',(W,H))
    ImageDraw.Draw(masked).rounded_rectangle((39,186,W-40,1578),radius=43,fill=255)
    matte.paste(atlas,(0,0),masked.filter(ImageFilter.GaussianBlur(35)))
    draw=ImageDraw.Draw(matte)
    draw.rounded_rectangle((60,140,W-61,H-155),radius=15,outline='#8d9278',width=2)
    draw.rounded_rectangle((73,153,W-74,H-168),radius=11,outline='#b5b397',width=1)
    grid = '#9fa98c'
    for parallel in (25,35,45,55,65):
        coords=[project(lon,parallel) for lon in range(-135,-63,2)]
        coords=[point for point in coords if 83<point[0]<W-83 and 500<point[1]<1450]
        if len(coords)>1:
            draw.line(coords,fill=grid,width=1)
    for meridian in (-125,-115,-105,-95,-85,-75):
        coords=[project(meridian,lat) for lat in range(25,65)]
        coords=[point for point in coords if 83<point[0]<W-83 and 505<point[1]<1450]
        if len(coords)>1:
            draw.line(coords,fill=grid,width=1)
    letters(draw,(W/2,279),'A NORTH AMERICAN EXPEDITION',29,PINE,4)
    letters(draw,(W/2,387),'The Flyway',111,PINE,0,'serif')
    draw.line((370,483,710,483), fill='#ad8754', width=2)
    letters(draw,(663,658),'C A N A D A',34,'#516653',0)
    letters(draw,(443,1197),'U N I T E D   S T A T E S',24,'#506652',0)
    letters(draw,(267,1108),'Pacific Ocean',29,'#5b7771',0,'italic')
    letters(draw,(W/2,1501),'15 TERRITORIES',39,PINE,5)
    letters(draw,(W/2,1590),'Gulf marshes to the Canadian Rockies',34,PINE,0,'italic')
    # Cartographic north star and a small key, away from the route.
    x,y=910,1080
    draw.polygon([(x,y-55),(x+12,y),(x,y+45),(x-12,y)], fill='#355346')
    draw.polygon([(x,y-55),(x,y),(x-12,y)],fill='#b19462')
    draw.ellipse((x-29,y-29,x+29,y+29),outline='#8c9b80',width=2)
    letters(draw,(x,y-77),'N',25,PINE)
    return matte


def atlas(art,t,progress):
    frame = atlas_base(art/'atlas.jpg').copy()
    draw = ImageDraw.Draw(frame)
    points = np.array([project(lon,lat) for lon,lat in POINTS])
    chord = np.r_[0,np.cumsum(np.linalg.norm(np.diff(points,axis=0),axis=1))]
    chord /= chord[-1]
    coords = PchipInterpolator(chord,points,axis=0)
    finished = .035 + .965*ease((t-.37)/3.75)
    line = [tuple(row) for row in coords(np.linspace(0,finished,115))]
    draw.line(line,fill='#ede3c4',width=14,joint='curve')
    draw.line(line,fill='#77512f',width=7,joint='curve')
    draw.line(line,fill='#d4a057',width=3,joint='curve')
    for i,(x,y) in enumerate(points):
        if chord[i] > finished:
            break
        radius = 12 if i in (0,14) else 5
        draw.ellipse((x-radius,y-radius,x+radius,y+radius), fill='#efcd8b',outline=PINE,width=3)
    x,y=line[-1]
    draw.ellipse((x-8,y-8,x+8,y+8), fill=BRASS,outline='#fff0c9',width=3)
    x0,y0=points[0]
    draw.text((x0-19,y0+28),'Gulf marshes',font=font(33,'italic'),fill=PINE,anchor='ra')
    if finished>.85:
        xf,yf=points[-1]
        draw.text((xf+31,yf-30),'Canadian Rockies',font=font(34,'italic'),fill=PINE)
    return frame


@lru_cache(maxsize=16)
def prop(path, width):
    result=Image.open(path).convert('RGBA')
    result.thumbnail((width*2,width*2),Image.Resampling.LANCZOS)
    return result.resize((width,round(width*result.height/result.width)),Image.Resampling.LANCZOS)


def place_prop(frame, path, width, x, y, pitch=1):
    subject=prop(path,width)
    if pitch<1:
        subject=subject.resize((width,round(subject.height*pitch)),Image.Resampling.LANCZOS)
    mask=subject.getchannel('A')
    shadow=mask.filter(ImageFilter.GaussianBlur(12)).point(lambda a:round(a*.54))
    shadow_origin=(round(x+7),round(y+12))
    frame.paste('#1e170f',(*shadow_origin,shadow_origin[0]+subject.width,shadow_origin[1]+subject.height),shadow)
    frame.paste(subject,(round(x),round(y)),mask)


def outfit(t,progress):
    gear=ROOT/'public/gear'
    vest=moving_plate(gear/'cypress-canvas-vest.webp',progress,dx=-10,near=0,dy=9,zoom=.015,horizontal=.82)
    if progress<.43:
        return vest
    bandana=moving_plate(gear/'master-hunter-bandana.webp',progress,dx=-10,near=0,dy=10,zoom=.01,horizontal=.79)
    return Image.blend(vest,bandana,ease((progress-.43)/.42))


def room(index,t,progress):
    shifts=(.63, .98, .11, .43, .34)
    fires=((.61,.59),(.77,.60),(.23,.54),(.23,.66),(.27,.55))
    path=ROOT/f'public/lodge/sporting-room-{index+1}.webp'
    frame=moving_plate(path,progress,dx=-18+index*9,near=17,dy=7,zoom=.009,horizontal=shifts[index])
    x,y=fires[index]
    lamp(frame,x*W,y*H,470,420,(255,150,58),.078+.023*math.sin(t*6)+.013*math.sin(t*19))
    if index==3:
        place_prop(frame,ROOT/'public/lodge/trophy-mallard.webp',265,224+26*progress,1480)
    if index==4:
        # In the raking light of the last room the crest lies on the near table.
        place_prop(frame,ROOT/'public/lodge/trophy-master-crest.webp',210,647+21*progress,1580,pitch=.58)
    return frame


def legacy(t):
    if t < 1.24:
        return outfit(t,t/1.24)
    beats=(1.24,2.15,3.03,3.92,4.87,6.90)
    index=next((i for i,end in enumerate(beats[1:]) if t <= end),4)
    local=t-beats[index]
    length=beats[index+1]-beats[index]
    frame=room(index,t,clamp(local/length))
    # Match by warm hearth light, with a short dissolve between rooms.
    if index>0 and local<.18:
        frame=Image.blend(room(index-1,t,1),frame,ease(local/.18))
    if index==4:
        frame=label(frame,'Earn your legacy.',1164,ease(local/.75),60,0,'italic')
    return frame
