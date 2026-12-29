"""Inspect Cine/Hunt gallery poses without logging player state or identifiers."""
import json, sys
from pathlib import Path
from PIL import Image
from forest_review import show
root=Path(sys.argv[1])
data=json.loads((root/'report.json').read_text())
if isinstance(data,dict):
    data=data['results']
rows=[]
for r in data:
    p=r['perf']
    rows.append([r['label'],r['distance'],r['weather'],p['geometries'],p['triangles'],p['textures'],p['draws'],p.get('programs')])
print('LIGHT_STATS',json.dumps(rows))
for i in range(0,len(data),4):
    page=Image.new('RGB',(320*min(4,len(data)-i),568))
    for j,r in enumerate(data[i:i+4]):
        page.paste(Image.open(root/(r['label']+'-clean.jpg')),(320*j,0))
    page.save(root/('sheet-'+str(i)+'.jpg'),quality=92)
    show(page,'LIGHT_'+str(i))
