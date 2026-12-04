"""Edit the checked-in film from actual Art Studio and guided-course captures."""
import json
import re
from pathlib import Path
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont, ImageOps
from score import synthesize

ROOT = Path(__file__).resolve().parents[2]
FPS = 30
W, H = 1080, 1920
DURATION = 31
CREAM, BRASS, INK = '#f7edd9', '#dcb880', '#263d31'
TYPES = '/usr/share/fonts/truetype'
SERIF = TYPES + '/liberation/LiberationSerif-Regular.ttf'
ITALIC = TYPES + '/liberation/LiberationSerif-Italic.ttf'
SANS = TYPES + '/dejavu/DejaVuSans.ttf'
MAP = (ROOT / 'src/lodge-map.js').read_text()
ROUTE = json.loads(re.search(r'const stops = (.*?)\nconst shores', MAP, re.S)[1])
SHORE = json.loads(re.search(r'const shores = (.*?)\nconst lakes', MAP, re.S)[1])
LODGES = ['Hunting Shack', 'Retriever’s Cabin', 'Waterfowl Lodge', 'Flyway Estate', 'Master Hunter’s Lodge']

# end time, capture, mode, chapter number or Lodge tier, caption class
EDIT = [
    (1.80, 'gulf', 'pan', 1, 'begin'),
    (2.97, 'wood-duck', 'studio', 4, 'begin'),
    (4.30, 'route', 'map', 4, 'journey'),
    (5.26, 'cypress', 'route', 2, 'journey'),
    (6.20, 'flyway', 'pan', 3, 'journey'),
    (7.16, 'timber', 'route', 4, 'journey'),
    (8.10, 'ozark', 'pan', 5, 'journey'),
    (9.42, 'dog-side', 'studio', 2, 'gear'),
    (10.60, 'dog-gear', 'studio', 6, 'gear'),
    (11.48, 'crossing', 'guide', None, 'gear'),
    (12.38, 'retrieve', 'guide', None, 'gear'),
    (13.02, 'farm', 'pan', 6, 'wild'),
    (13.71, 'platte', 'route', 7, 'wild'),
    (14.48, 'cranes', 'studio', 7, 'wild'),
    (15.01, 'sandhills', 'pan', 8, 'wild'),
    (15.54, 'prairie', 'pan', 9, 'wild'),
    (16.12, 'dakota', 'pan', 10, 'wild'),
    (16.80, 'aurora', 'studio', 14, 'wild'),
    (17.60, 'lodge-1', 'lodge', 1, 'legacy'),
    (18.38, 'lodge-2', 'lodge', 2, 'legacy'),
    (19.16, 'lodge-3', 'lodge', 3, 'legacy'),
    (19.96, 'lodge-4', 'lodge', 4, 'legacy'),
    (20.80, 'lodge-5', 'lodge', 5, 'legacy'),
    (21.54, 'manitoba', 'route', 11, 'canada'),
    (22.31, 'parklands', 'pan', 12, 'canada'),
    (23.08, 'boreal', 'route', 13, 'canada'),
    (23.77, 'foothills', 'pan', 14, 'canada'),
    (24.57, 'mountain', 'route', 15, 'canada'),
    (25.21, 'route', 'map', 15, 'challenge'),
    (26.66, 'endless-15', 'route', 15, 'challenge'),
    (31.00, 'dog-face', 'studio', 15, 'title'),
]
CAPTIONS = {
    'begin': ('', ['Every great journey', 'begins somewhere.']),
    'journey': ('THE JOURNEY NORTH', ['15 territories.', 'One extraordinary journey.']),
    'gear': ('THE RETRIEVER', ['Earn your gear.', 'Forge your legacy.']),
    'wild': ('THE LIVING WILDERNESS', ['Discover the wild.']),
    'legacy': ('THE SPORTING LEGACY', ['Every hunt leaves', 'a legacy.']),
    'canada': ('CANADA', ['From the marshes', 'to the Rockies.']),
    'challenge': ('THE GAUNTLET', ['How far will you go?']),
}

def process(args, **options):
    return subprocess.run(args, check=True, **options)

def ffmpeg(args):
    process(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-filter_threads', '2',
             '-filter_complex_threads', '2', *args])

def duration_of(path):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                         '-of', 'csv=p=0', str(path)]))

def letters(draw, text, y, size, tracking, color=CREAM):
    font = ImageFont.truetype(SANS, size)
    widths = [draw.textlength(char, font=font) for char in text]
    x = (W - sum(widths) - (len(text) - 1) * tracking) / 2
    for char, width in zip(text, widths):
        draw.text((x, y), char, fill=color, font=font, anchor='lt')
        x += width + tracking

def gradient(top, bottom, alpha):
    im = Image.new('RGBA', (1, H))
    im.putdata([(15, 26, 22, round(alpha * max(0., min(1., (y-top)/(bottom-top)))**1.25)) for y in range(H)])
    return im.resize((W, H))

def map_art(progress, full):
    paper = Image.new('RGB', (W, H), '#dfd1ad')
    d = ImageDraw.Draw(paper)
    factor, dx, dy = 2.78, 25, 493
    point = lambda pair: (dx + pair[0]*factor, dy + pair[1]*factor)
    for i in range(4):
        d.rectangle((37+i*4, 90+i*4, W-37-i*4, H-90-i*4), outline='#98855e')
    for y in range(420, 1530, 67):
        d.line((51, y, W-51, y), fill='#c3b48d', width=1)
    for x in range(74, 1020, 74):
        d.line((x, 424, x, 1525), fill='#c3b48d', width=1)
    d.polygon(list(map(point, SHORE)), fill='#acb396', outline='#6c765b', width=4)
    # Shaded-relief lines follow the app cartographic composition.
    for y in range(70, 290, 35):
        d.arc((88,y*factor+dy-130,890,y*factor+dy+71), 200, 348, fill='#9ba58a', width=2)
    for x,y,rx,ry in [(223,104,15,6),(253,130,18,6),(264,147,4,11),(282,147,10,5),(306,152,7,3)]:
        d.ellipse((dx+(x-rx)*factor,dy+(y-ry)*factor,dx+(x+rx)*factor,dy+(y+ry)*factor),fill='#dfd1ad')
    stops = list(map(point, ROUTE))
    d.line(stops, fill='#657460', width=4, joint='curve')
    end = min(14, int(progress))
    for a in range(end):
        d.line([stops[a], stops[a+1]], fill='#8f5d32', width=11)
    if end < 14:
        fraction = progress - end
        x, y = stops[end]
        u, v = stops[end+1]
        d.line([(x,y),(x+(u-x)*fraction,y+(v-y)*fraction)], fill='#8f5d32', width=11)
    for i, (x,y) in enumerate(stops):
        r = 15 if i == end else 9
        d.ellipse((x-r,y-r,x+r,y+r), fill='#a66c3a' if i <= end else '#eddfbc', outline='#394d3d', width=3)
    font = ImageFont.truetype(SANS, 28)
    d.text((310, 533), 'CANADIAN ROCKIES', font=font, fill=INK)
    d.text((630, 1410), 'GULF OF MEXICO', font=font, fill=INK)
    d.text((146, 878), 'N', font=font, fill=INK, anchor='mm')
    d.polygon([(146,903),(133,948),(146,941),(159,948)],fill=INK)
    letters(d, 'THE RETRIEVER RUN FIELD MAP', 298, 27, 5, INK)
    d.text((W/2, 405), 'The northward route', fill=INK, font=ImageFont.truetype(SERIF,74),anchor='mm')
    letters(d, 'CANADIAN ROCKIES' if full else 'DEPARTURE FROM THE GULF', 1595, 29, 6, INK)
    return paper

def overlay_at(path, theme, tier=None):
    layer = gradient(1035, 1600, 220)
    d = ImageDraw.Draw(layer)
    if theme == 'title':
        layer = gradient(870, 1700, 247)
        d = ImageDraw.Draw(layer)
        letters(d, 'RETRIEVER', 1215, 72, 11)
        d.text((W/2, 1390), 'Run', font=ImageFont.truetype(ITALIC, 167), anchor='mm', fill=CREAM)
        d.line((372, 1490, 708, 1490), fill=BRASS, width=3)
        letters(d, 'THE GREAT MIGRATION', 1533, 29, 8, BRASS)
        d.text((W/2, 1644), 'The wilderness awaits.', font=ImageFont.truetype(SERIF, 50), anchor='mm', fill=CREAM)
    else:
        eyebrow, lines = CAPTIONS[theme]
        d.line((502, 1304, 578, 1304), fill=BRASS, width=3)
        if eyebrow:
            letters(d, eyebrow, 1345, 26, 5, BRASS)
        font = ImageFont.truetype(SERIF, 67)
        for i, line in enumerate(lines):
            d.text((W/2, 1465 + i*76), line, font=font, fill=CREAM, anchor='mm', stroke_width=1, stroke_fill='#263830')
        if tier is not None:
            d.text((W/2, 1640), LODGES[tier-1], font=ImageFont.truetype(ITALIC, 48), fill=BRASS, anchor='mm')
    layer.save(path)

def lodge_image(src, dst, tier):
    # Hold the actual display plane above the captions and use the same room
    # out of focus behind it. The wide architecture remains visible on phones.
    art = Image.open(src).convert('RGB')
    backdrop = ImageOps.fit(art, (W, H), centering=(.5,.56))
    panel = ImageOps.fit(art, (W, 1090), centering=(.47 if tier % 2 else .54,.48))
    backdrop.paste(panel, (0, 150))
    backdrop.save(dst)

def make(takes, route_dir, working):
    working.mkdir(parents=True, exist_ok=True)
    public = ROOT / 'public/cinematic'
    public.mkdir(parents=True, exist_ok=True)
    original = ROOT / 'docs/production/evidence/sporting-legacy/gameplay'
    reference = original / 'sporting-legacy-offline.mp4'
    checkpoints = route_dir / 'report.json'
    if checkpoints.exists():
        trajectory = next(p for p in route_dir.glob('*.webm') if p.stat().st_size > 500_000)
        data = json.loads(checkpoints.read_text())
        if isinstance(data, dict):
            data = data['results']
        evidence = {row['label']: row['recordingSeconds'] for row in data if 'recordingSeconds' in row}
        route_crop = ''
    else:
        trajectory = reference
        data = json.loads((original / 'render-comparison.json').read_text())['sporting-legacy']['chapters']
        evidence = {row['label']: row['recordingSeconds'] for row in data}
        route_crop = 'crop=124:254:0:10,'
    sequence = []
    shots = []
    previous = 0
    for i, (end, name, kind, subject, theme) in enumerate(EDIT):
        start = previous
        previous = round(end * FPS)
        frames = previous - start
        length = frames / FPS
        target = working / f'{i:02d}.mp4'
        layer = working / f'{i:02d}-caption.png'
        overlay_at(layer, theme, subject if kind == 'lodge' else None)
        source = {'name':name,'classification':kind,'start':start/FPS,'end':previous/FPS,'caption':theme}
        scaling = f'scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H}'
        seek = 0
        if kind == 'map':
            for frame in range(frames):
                full = subject == 15
                u = frame / max(1, frames - 1)
                progress = 10 + 4*u if full else 3*u
                map_art(progress, full).save(working / f'map-{i:02d}-{frame:03d}.png')
            args = ['-framerate',str(FPS),'-i',str(working / f'map-{i:02d}-%03d.png')]
            vf = 'setsar=1'
        elif kind == 'pan':
            path = original.parent / 'cinematic' / ('journey-' + name + '.jpg')
            args = ['-loop','1','-framerate',str(FPS),'-i',str(path)]
            vf = (f'{scaling},scale={W*2}:{H*2}:flags=lanczos,'
                  f'zoompan=z=1.018+on*.0013:x=iw/2-iw/zoom/2:y=ih/2-ih/zoom/2:d=1:s={W}x{H}:fps={FPS},setsar=1')
            source.update(file=path.name)
        elif kind == 'lodge':
            photo = working / f'room-{subject}.jpg'
            lodge_image(takes / f'lodge-{subject}.jpg', photo, subject)
            args = ['-loop','1','-framerate',str(FPS),'-i',str(photo)]
            vf = (f'scale={W*2}:{H*2}:flags=lanczos,zoompan=z=1.016+on*.0016:x=iw/2-iw/zoom/2:'
                  f'y=ih/2-ih/zoom/2:d=1:s={W}x{H}:fps={FPS},setsar=1')
        else:
            if kind == 'studio':
                path = takes / (name + '.webm')
                seek = max(0, duration_of(path) - length - .14)
                # The signature portrait holds longer than the captured motion.
                if theme == 'title':
                    seek = max(0, duration_of(path) - length - .14)
                src_filter = ''
            elif kind == 'guide':
                path = ROOT / 'public/lodge' / ('guide-' + name + '.mp4')
                seek = min(.62,max(0,duration_of(path)-length-.04))
                src_filter = ''
            else:
                label = name if name.startswith('endless') else 'journey-' + name
                path = trajectory
                seek = max(0, evidence[label] - (.76 if kind == 'route' else .46))
                src_filter = route_crop
            args = ['-ss',str(seek),'-i',str(path)]
            vf = (f'{src_filter}fps={FPS},{scaling},setsar=1,'
                  'eq=contrast=1.05:saturation=0.90:brightness=-0.013,'
                  f'tpad=stop_mode=clone:stop_duration={length:.4f}')
            source.update(file=path.name, seek=seek)
        if kind == 'map':
            graph, extra = f'[0:v]{vf}[out]', []
        else:
            graph = f'[0:v]{vf}[picture];[picture][1:v]overlay=format=auto[out]'
            extra = ['-i',str(layer)]
        ffmpeg([*args,*extra,'-filter_complex',graph,'-map','[out]','-an','-frames:v',str(frames),
                '-threads','3','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',str(target)])
        print(f'{i + 1}/{len(EDIT)} {name}', flush=True)
        sequence.append("file '" + str(target) + "'")
        shots.append(source)
    index = working / 'concat.txt'
    index.write_text('\n'.join(sequence)+'\n')
    score = working / 'score.wav'
    synthesize(score)
    film = public / 'great-migration-1.mp4'
    ffmpeg(['-f','concat','-safe','0','-i',str(index),'-i',str(score),'-map','0:v','-map','1:a','-c:v','copy',
            '-c:a','aac','-b:a','176k','-movflags','+faststart','-map_metadata','-1','-t',str(DURATION),str(film)])
    poster = Image.open(takes / 'dog-face.jpg').convert('RGB')
    poster = ImageOps.fit(poster, (540, 960))
    poster.save(public / 'great-migration-1.webp', quality=88)
    (working / 'shots.json').write_text(json.dumps(shots, indent=2)+'\n')

if __name__ == '__main__':
    make(*(Path(arg).resolve() for arg in sys.argv[1:]))
