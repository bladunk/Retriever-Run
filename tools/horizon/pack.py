"""Pack Poly Haven 1k JPG originals from a scratch directory. See README."""
import hashlib
import json
import sys
from pathlib import Path

from PIL import Image

source = Path(sys.argv[1])
target = Path('maps')
target.mkdir(exist_ok=True)
records = {}
for name in ['forest_ground_04', 'gravelly_sand', 'bark_willow_02', 'rock_face_03']:
    files = json.loads((source / (name + '.json')).read_text())
    info = json.loads((source / (name + '.json.info')).read_text())
    records[name] = {
        'source': 'https://polyhaven.com/a/' + name,
        'license': 'CC0-1.0',
        'authors': info['authors'],
        'widthMeters': round(info['dimensions'][0] / 1000, 2),
        'inputs': {},
    }
    layers = {}
    for key in ['Diffuse', 'nor_gl', 'arm', 'Displacement']:
        path = source / (name + key + '.jpg')
        original = files[key]['1k']['jpg']
        data = path.read_bytes()
        if hashlib.md5(data).hexdigest() != original['md5']:
            raise ValueError(path)
        records[name]['inputs'][key] = [original['url'], hashlib.sha256(data).hexdigest()]
        layers[key] = Image.open(path).convert('RGB')
    color = layers['Diffuse'].convert('RGBA')
    color.putalpha(layers['Displacement'].getchannel(0))
    color.save(target / (name + '.webp'), quality=89)
    surface = Image.merge('RGBA', (*layers['nor_gl'].split()[:2], *layers['arm'].split()[:2]))
    surface.save(target / (name + '-surface.webp'), lossless=True)
Path('sources.json').write_text(json.dumps(records, indent=2) + '\n')
