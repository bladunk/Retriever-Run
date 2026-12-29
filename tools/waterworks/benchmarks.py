"""Validate all capture records, then emit a compact Markdown timing table."""
import json
from pathlib import Path
from statistics import median
import sys

records=json.loads(Path(sys.argv[1]).read_text())
assert len(records)==18, 'Expect four main controls, twelve defaults and two swaps'
print('| Site | Tier | Reflection | Calls | Triangles | Extra passes | Maps MiB | Targets MiB | Uniforms | Init s | Median ms | p95 ms |')
print('|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
for name,d in records.items():
    assert not d['error'] and all(s['compiled'] and not s['log'] for s in d['shaders'])
    assert d['viewport']==[800,450]
    assert d['seed']==7
    if d['mode']=='main':
        continue
    samples=d['samples']
    assert len(samples)==12 and min(samples)>0
    assert d['extraPasses']==int(d['mode']!='probe')
    if d['tier']=='mobile':
        assert not d['reflectionCalls']
    row=[d['scene'],d['tier'],d['mode'],d['draws'],f"{d['triangles']:,}",d['extraPasses'],
         round(d['mapBytes']/2**20,1),round(d['targetBytes']/2**20,1),d['activeUniforms'],
         round(d['initMs']/1000,1),round(median(samples)),round(max(samples))]
    print('| '+' | '.join(map(str,row))+' |')
