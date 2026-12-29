"""Build labelled matched galleries and a compact render-counter export."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

before, light, after, out = map(Path, sys.argv[1:])
out.mkdir(parents=True, exist_ok=True)
font = ImageFont.truetype('DejaVuSans-Bold.ttf', 15)
small = ImageFont.truetype('DejaVuSans.ttf', 13)
ink, gold, cream = '#112620', '#d6b773', '#fff8e2'
names = [
    'Gulf Coast', 'Cypress', 'Mississippi Delta', 'Flooded Timber', 'Ozarks',
    'Farm Country', 'Platte', 'Sandhills', 'Prairie', 'Northern Dakota',
    'Manitoba', 'Parklands', 'Boreal', 'Foothills', 'Rockies',
    'Endless I', 'Endless II',
]

def read(folder):
    report = json.loads((folder/'report.json').read_text())
    assert report['quality'] == 'balanced' and report['viewport']==dict(width=320,height=568)
    return sorted(report['results'], key=lambda row: row['seconds'])

a, b, c = read(before), read(light), read(after)
assert len(a) == len(b) == len(c) == len(names)
numbers = []
for i, (old, mid, new) in enumerate(zip(a,b,c)):
    for key in ['label','seed','seconds','weather','lane','jump','slide','ticks','distance','hazards']:
        assert old[key] == mid[key] == new[key], (i,key)
    row = {key: old[key] for key in ['label','seed','seconds','weather']}
    for field in ['geometries','draws','triangles','programs','textures']:
        row[field]=[old['perf'][field],mid['perf'][field],new['perf'][field]]
    numbers.append(row)
    j=i%3
    if not j:
        sheet=Image.new('RGB',(984,638*min(3,len(a)-i)),ink)
        pen=ImageDraw.Draw(sheet)
    y=j*638
    pen.text((8,y+8),f"{i+1:02d}   {names[i]}   /   {row['weather']}",fill=cream,font=font)
    for k,folder in enumerate([before,light,after]):
        photo=Image.open(folder/(row['label']+'-clean.jpg'))
        assert photo.size==(320,568)
        sheet.paste(photo,(8+324*k,y+34))
        pen.text((9+324*k,y+609),['A    LIVE SOURCE','B    NATURAL LIGHT','C    CONFLUENCE'][k],fill=gold,font=small)
    if j==2 or i==len(a)-1:
        sheet.save(out/f"region-{1+i//3}.jpg",quality=93)
(out/'poses.json').write_text(json.dumps(numbers, indent=2)+'\n')

def presets(level):
    folder=after.parent/level
    info=json.loads((folder/'report.json').read_text())
    assert info['quality']==level and info['viewport']==dict(width=320,height=568)
    return {r['label']:r for r in info['results']}
tiers = ['low','balanced','high']
rows=[presets(k) for k in tiers]
values=[]
for i, key in enumerate(['cypress','ozark','prairie','mountain']):
    levels=[r[key] for r in rows]
    for field in ['seed','seconds','weather','lane','jump','slide','ticks','distance','hazards']:
        assert levels[0][field]==levels[1][field]==levels[2][field]
    if not i%2:
        sheet=Image.new('RGB',(984,638*2),ink)
        pen=ImageDraw.Draw(sheet)
    y=(i%2)*638
    pen.text((8,y+8),f"{names[c.index(levels[1])]}    /    {levels[1]['weather']}",fill=cream,font=font)
    values.append(dict(label=key,**{k:[l['perf'][k] for l in levels] for k in ['geometries','draws','triangles','textures','programs']}))
    for j, level in enumerate(tiers):
        photo=Image.open(after.parent/level/(key+'-clean.jpg'))
        sheet.paste(photo,(8+324*j,y+34))
        pen.text((9+324*j,y+609),level.upper(),fill=gold,font=small)
    if i%2:
        sheet.save(out/f'quality-{1+i//2}.jpg',quality=93)
(out/'tiers.json').write_text(json.dumps(values,indent=2)+'\n')
