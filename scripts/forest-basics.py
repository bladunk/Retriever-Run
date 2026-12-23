"""Optional research only. Accept CC0 photos for a transient contact sheet. No runtime dependency."""
import io,time,json
from pathlib import Path
from urllib.request import urlopen,Request
from urllib.parse import urlencode,urlparse
from PIL import Image,ImageOps,ImageDraw
from forest_review import show
names=['Spartina alterniflora','Taxodium distichum','Nyssa aquatica','Quercus alba','Carya ovata','Platanus occidentalis','Populus deltoides','Salix nigra','Andropogon gerardii','Typha latifolia','Populus tremuloides','Picea mariana','Pinus banksiana','Abies lasiocarpa','Picea engelmannii']
sheet=Image.new('RGB',(950,645),'#17332e')
lookup=[]
def read(url):
    with urlopen(Request(url,headers={'User-Agent':'RetrieverRun-ReferenceSheet/1.0'}),timeout=9) as s:
        return s.read(5000000)
for i,name in enumerate(names):
    time.sleep(1.15)
    try:
        q=urlencode(dict(taxon_name=name,quality_grade='research',photo_license='cc0',photos='true',per_page=10))
        rows=json.loads(read('https://api.inaturalist.org/v1/observations?'+q))['results']
        valid=[(p,r['taxon']['name']) for r in rows for p in r['photos']
          if p.get('license_code')=='cc0' and urlparse(p['url']).hostname=='inaturalist-open-data.s3.amazonaws.com']
        for p,taxon in valid[:1]:
            url=p['url'].replace('/square.','/medium.')
            j=ImageOps.fit(Image.open(io.BytesIO(read(url))).convert('RGB'),(190,191))
            sheet.paste(j,(190*(i%5),215*(i//5)))
            ImageDraw.Draw(sheet).text((190*(i%5)+4,215*(i//5)+193),taxon,fill='white')
            lookup.append([taxon,url,'CC0'])
    except Exception as e:print(name,str(e)[:80])
print('SOURCES',json.dumps(lookup))
if lookup:show(sheet,'BOTANY')
