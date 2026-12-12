"""Read GLB 2 metadata or raster headers without extracting any assets."""
import hashlib
import io
import json
from pathlib import Path
import struct
import sys

from PIL import Image


def texture(data):
    if data.startswith(b'\xabKTX 20\xbb\r\n\x1a\n'):
        w, h = struct.unpack_from('<II', data, 20)
    else:
        with Image.open(io.BytesIO(data)) as im:
            w, h = im.size
    return dict(width=w, height=h, rgba8_bytes=w*h*4)


def inspect(path):
    data = path.read_bytes()
    result = dict(file=str(path), sha256=hashlib.sha256(data).hexdigest(),
                  bytes=len(data), license_review="verify against docs/production/ASSET_LICENSES.md")
    images, tips = [], set()
    if path.suffix.lower() != '.glb':
        images.append(texture(data))
    else:
        magic, version, size, length, kind = struct.unpack_from('<4sIII4s', data)
        if (magic, version, size, kind) != (b'glTF', 2, len(data), b'JSON'):
            raise ValueError("expected GLB 2")
        doc = json.loads(data[20:20+length])
        binary = data[28+length:]
        for img in doc.get('images', []):
            if 'bufferView' not in img:
                images.append(dict(unresolved=True))
                continue
            view = doc['bufferViews'][img['bufferView']]
            if view['buffer'] != 0 or doc['buffers'][0].get('uri'):
                images.append(dict(unresolved=True))
                continue
            start = view.get('byteOffset', 0)
            images.append(texture(binary[start:start+view['byteLength']]))
        parts = []
        acc = doc.get('accessors', [])
        for i, mesh in enumerate(doc.get('meshes', [])):
            for p in mesh['primitives']:
                pos = acc[p['attributes']['POSITION']]
                n = acc[p['indices']]['count'] if 'indices' in p else pos['count']
                mode = p.get('mode', 4)
                triangles = n//3 if mode == 4 else max(n-2, 0) if mode in (5,6) else 0
                dims = None
                if 'max' in pos and 'min' in pos:
                    dims = [a-b for a,b in zip(pos['max'], pos['min'])]
                parts.append(dict(mesh=i, vertices=pos['count'], triangles=triangles,
                                  local_dimensions=dims))
        result.update(parts=parts, materials=len(doc.get('materials', [])),
                      clips=[a.get('name', f'#{i}') for i,a in enumerate(doc.get('animations', []))],
                      copyright=doc['asset'].get('copyright'),
                      extensions=doc.get('extensionsUsed', []),
                      triangles=sum(p['triangles'] for p in parts))
        if result['triangles'] > 50000:
            tips.add("compare a lower detail mesh at gameplay distance")
        if len(parts) > 8:
            tips.add("check compatible primitive batching")
    if any(max(t.get('width',0), t.get('height',0)) > 2048 for t in images):
        tips.add("test a smaller map against matched captures")
    return dict(**result, images=images, known_rgba8_bytes=sum(t.get('rgba8_bytes',0)
                for t in images), suggestions=sorted(tips))


if __name__ == '__main__':
    if not sys.argv[1:]:
        sys.exit('supply GLB or image paths')
    print(json.dumps([inspect(Path(p)) for p in sys.argv[1:]], indent=2))
