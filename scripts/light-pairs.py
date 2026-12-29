"""Build labelled matched galleries and a compact render-counter export."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

before, after, out = map(Path, sys.argv[1:])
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

a, b = read(before), read(after)
assert len(a) == len(b) == len(names)
numbers = []
for i, (old, new) in enumerate(zip(a,b)):
    for key in ['label','seed','seconds','weather','lane','jump','slide','ticks','distance','hazards']:
        assert old[key] == new[key], (i,key)
    row = {key: old[key] for key in ['label','seed','seconds','weather']}
    for field in ['geometries','draws','triangles','programs','textures']:
        row[field]=[old['perf'][field],new['perf'][field]]
    numbers.append(row)
    j=i%3
    if not j:
        sheet=Image.new('RGB',(660,638*min(3,len(a)-i)),ink)
        pen=ImageDraw.Draw(sheet)
    y=j*638
    pen.text((8,y+8),f"{i+1:02d}   {names[i]}   /   {row['weather']}",fill=cream,font=font)
    for k,folder in enumerate([before,after]):
        photo=Image.open(folder/(row['label']+'-clean.jpg'))
        assert photo.size==(320,568)
        sheet.paste(photo,(8+324*k,y+34))
        pen.text((9+324*k,y+609),['09    LIVING FOREST','10    NATURAL LIGHT'][k],fill=gold,font=small)
    if j==2 or i==len(a)-1:
        sheet.save(out/f"pair-{1+i//3}.jpg",quality=93)
(out/'poses.json').write_text(json.dumps(numbers, indent=2)+'\n')
