"""Prepare controlled gameplay-camera pairs using the project's comparison tool."""
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image

base, lab, output = map(Path, sys.argv[1:])
output.mkdir(parents=True,exist_ok=True)
stats = {}
rows = []
with TemporaryDirectory() as temp:
    before, after = (Path(temp) / name for name in ['before','after'])
    before.mkdir()
    after.mkdir()
    for name, elapsed in dict(ozark=128, cypress=38, rockies=428, prairie=158).items():
        prod = json.loads((base / f'production-{name}.json').read_text())
        assert prod['preset']=='high' and prod['residentTiles']==7
        assert prod['fairness']['seed']==7 and prod['fairness']['elapsed']==elapsed
        record = {key:prod[key] for key in ('territory','preset','residentTiles','triangles',
                                           'draws','textures','geometries','programs')}
        record.update(seed=7,elapsed=elapsed,viewport=[960,540])
        stats[name] = {'production':record}
        for tier in ['experimental','ultra','mobile']:
            data = json.loads((lab / f'{tier}-{name}.json').read_text())
            assert not data['error'] and data['seed']==7 and data['viewport']==[640,360]
            assert len(data['samples'])==8
            stats[name][tier] = data
        dist = subprocess.check_output(['node','--input-type=module','-e',
            f"import {{distanceAtTime}} from './src/difficulty.js';console.log(distanceAtTime({elapsed}))"])
        assert abs(float(dist)-data['distance'])<.01
        rows.append(dict(label=name,seed=7,distance=float(dist)))
        Image.open(base / f'production-{name}.jpg').save(before / (name+'.png'))
        Image.open(lab / f'experimental-{name}-0000.jpg').save(after / (name+'.png'))
    for side in [before,after]:
        (side/'report.json').write_text(json.dumps(dict(results=rows)))
    subprocess.run([sys.executable,'scripts/art/compare-views.py',before,after,output,
                    '--before-label','MAIN    /    High    ·    be917d8',
                    '--after-label','HORIZON    /    Experimental'],check=True)
(output/'measurements.json').write_text(json.dumps(stats,indent=2)+'\n')
