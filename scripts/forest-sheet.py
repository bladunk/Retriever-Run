"""Reduce the 15 gameplay captures to a review sheet. Never include profiles."""
import base64, io, sys, json
from pathlib import Path
from PIL import Image, ImageDraw
root=Path(sys.argv[1])
keys="gulf cypress flyway timber ozark farm platte sandhills prairie dakota manitoba parklands boreal foothills mountain".split()
sheet=Image.new('RGB',(900,1026),'#12221d')
for i,k in enumerate(keys):
    p=root/(k+'-clean.jpg')
    if p.exists():
        sheet.paste(Image.open(p).resize((180,320)),(i%5*180,i//5*342))
    ImageDraw.Draw(sheet).text((i%5*180+4,i//5*342+322),k,fill='white')
sheet.save(root/'overview.jpg',quality=88)
if (root/'report.json').exists():
    data=json.loads((root/'report.json').read_text())
    if isinstance(data,dict):data=data.get('results',[])
    for x in data:
        p=x['perf']
        print('COUNTS',x['label'],p.get('geometries'),p.get('triangles'),p.get('textures'),p.get('draws'))
raw=base64.b64encode((root/'overview.jpg').read_bytes()).decode()
for i in range(0,len(raw),6000):print('REVIEW_JPG',raw[i:i+6000])
