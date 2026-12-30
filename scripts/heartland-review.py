"""Assemble captures from phase-three-browser and the original matched run."""
import json
from pathlib import Path
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

source, out = map(Path, sys.argv[1:3])
out.mkdir(parents=True, exist_ok=True)
regions = {
    'farm': 'Midwest Farm Country',
    'platte': 'Platte River Valley',
    'sandhills': 'Nebraska Sandhills',
    'prairie': 'Dakota Prairie Potholes',
    'dakota': 'Northern Dakota Wetlands',
}
tiers = ['low', 'balanced', 'high']
font = ImageFont.truetype('DejaVuSans.ttf', 15)
bold = ImageFont.truetype('DejaVuSans-Bold.ttf', 19)
paper = '#122a29'
cream = '#fff1d4'
gold = '#efbb71'


def load(folder, filename):
    return json.loads((source / folder / filename).read_text())


def save(name, data):
    (out / name).write_text(json.dumps(data, indent=2) + '\n')


def label(canvas, where, name, major=False):
    draw = ImageDraw.Draw(canvas)
    draw.text(where, name, font=bold if major else font, fill=cream if major else gold)


def views():
    records = {}
    for version in ['before', 'pass1', 'final']:
        for tier in (['balanced'] if version == 'pass1' else tiers):
            folder = version if version == 'pass1' else version + '-' + tier
            report = load(folder, 'report.json')
            samples = {}
            for shot in report['results']:
                key = shot['label']
                p = shot['perf']
                assert shot['tiles'] == 7 and p['drawingBuffer']['preset'] == tier
                samples[key] = {k: shot[k] for k in ['seed', 'seconds', 'distance', 'weather']}
                samples[key].update({k: p[k] for k in [
                    'build', 'drawingBuffer', 'triangles', 'draws', 'geometries', 'textures',
                    'programs', 'presentationMs', 'cpuMs']})
            records[folder] = samples
    save('poses.json', records)
    for key, name in regions.items():
        sheet = Image.new('RGB', (1000, 1020), paper)
        label(sheet, (12, 9), name + '   /   Seed 7', True)
        for i, tier in enumerate(tiers):
            x = 10+330*i
            label(sheet, (x, 39), tier.title() if i != 0 else 'Low   /   Battery Saver')
            before, after = [records[v+'-'+tier][key] for v in ('before', 'final')]
            for field in ['seed', 'seconds', 'distance', 'drawingBuffer', 'weather']:
                assert before[field] == after[field]
            sheet.paste(Image.open(source / ('final-'+tier) / (key+'.png')), (x, 64))
            label(sheet, (x, 640), f"{after['triangles']:,} triangles   /   {after['draws']} draws")
        # Matched square crops at 2x, with no retouching or reconstruction.
        y = 174 if key in ('platte', 'sandhills') else 202
        x = 0 if key in ('farm', 'sandhills', 'dakota') else 160
        for i, (folder, title) in enumerate(zip(['before-balanced', 'pass1', 'final-balanced'],
                                                 ['Main', 'First pass', 'Final'])):
            label(sheet, (10+i*330, 672), title + '   /   Balanced')
            frame = Image.open(source / folder / (key+'.png'))
            crop = frame.crop((x, y, x+160, y+155)).resize((320, 310), Image.Resampling.NEAREST)
            sheet.paste(crop, (10+i*330, 699))
        sheet.save(out / (key+'.jpg'), quality=95, subsampling=0)


def encoder(name, width, height):
    return subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo',
                             '-s', f'{width}x{height}', '-pix_fmt', 'rgb24', '-r', '10',
                             '-i', 'pipe:0', '-c:v', 'libx264', '-threads', '2', '-preset', 'fast',
                             '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
                             str(out / name)], stdin=subprocess.PIPE)


def read_frame(folder, i):
    return Image.open(source / folder / f'{i:04}.jpg').convert('RGB')


def finish(movie):
    movie.stdin.close()
    assert movie.wait() == 0


def compare():
    movie = encoder('comparison.mp4', 664, 640)
    takes = []
    for name, start in zip(regions.values(), [150, 191, 218, 249, 278]):
        folders = ['ref17' if start == 150 else 'ref'+str(start), 'after'+str(start)]
        a, b = [load(f, 'take.json') for f in folders]
        assert a == b
        main, final = [load(f, 'motion.json') for f in folders]
        for field in ['state', 'inputs', 'executed', 'driver']:
            assert main[field] == final[field]
        takes.append(dict(a, state=main['state'], actions=main['inputs']))
        sheet = Image.new('RGB', (664, 640), paper)
        label(sheet, (8, 8), name, True)
        label(sheet, (8, 36), 'Main   /   184a7f7')
        label(sheet, (336, 36), 'Heartland   /   Balanced')
        for i in range(a['seconds']*a['fps']):
            for j, f in enumerate(folders):
                sheet.paste(read_frame(f, i), (8+j*328, 64))
            movie.stdin.write(sheet.tobytes())
    finish(movie)
    save('pairs.json', takes)


def reel():
    take = load('hunt', 'take.json')
    assert take['from'] == 144 and take['fps'] == 10 and take['seconds'] == 162
    save('hunt.json', dict(take, **load('hunt', 'motion.json')))
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-framerate', '10', '-i',
                    str(source / 'hunt' / '%04d.jpg'), '-c:v', 'libx264', '-threads', '2',
                    '-crf', '21', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
                    str(out / 'hunt.mp4')], check=True)
    movie = encoder('heartland.mp4', 336, 632)
    for n, (name, start, seconds) in enumerate(zip(regions.values(), [154, 185, 211, 246, 276],
                                                   [13, 16, 21, 12, 13]), 1):
        sheet = Image.new('RGB', (336, 632), paper)
        label(sheet, (8, 6), name, True)
        label(sheet, (8, 31), f'HEARTLAND     /     0{n}    OF    05')
        for i in range(seconds*10):
            frame = read_frame('hunt', (start-144)*10+i)
            sheet.paste(frame, (8, 56))
            movie.stdin.write(sheet.tobytes())
    finish(movie)


for job in sys.argv[3:] or ['views', 'compare', 'reel']:
    {'views': views, 'compare': compare, 'reel': reel}[job]()
