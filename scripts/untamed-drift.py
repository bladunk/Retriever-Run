"""Measure horizontal shifts of textured sky bands in the two original canvas sequences.
Requires the same frames as untamed-film.sh. This is a diagnostic, not an approval threshold.
"""
from pathlib import Path
from argparse import ArgumentParser
import json
import numpy as np
from PIL import Image

parser=ArgumentParser(description=__doc__)
parser.add_argument('before', type=Path)
parser.add_argument('after', type=Path)
args=parser.parse_args()

def sample(image, top, bottom):
    with Image.open(image) as im:
        assert im.size==(320,568)
        # Remove vertical brightness profile. Clouds and snow contrast matter more than sky gradient.
        a=np.asarray(im.crop((0,top,320,bottom)).convert('L'),dtype=np.float32)
        return a-a.mean(axis=1,keepdims=True)

def flow(prev,frame):
    # Track one patch away from trees at the two edges. No synthetic interpolation.
    x=prev[:,88:232]
    if x.std()<3:
        return None
    windows=np.lib.stride_tricks.sliding_window_view(frame[:,24:296],144,axis=1)
    norm=np.einsum('ijk,ijk->j',windows,windows)
    score=np.einsum('ik,ijk->j',x,windows)/np.sqrt(np.maximum(.001,norm*(x*x).sum()))
    j=int(np.argmax(score))
    # Ignore ambiguous frames or a best match at the boundary of the search.
    if j==0 or j==128 or score[j]<.78:
        return None
    return dict(dx=j-64,ncc=round(float(score[j]),3))

groups=[]
for name,lo,hi,top,bottom in [('Gulf',0,12,81,198),('Rockies',421,445,16,112)]:
    before=sorted(p for p in args.before.glob('*.jpg') if lo*120<=int(p.stem)<hi*120)
    after=sorted(p for p in args.after.glob('*.jpg') if lo*120<=int(p.stem)<hi*120)
    assert [f.stem for f in before]==[f.stem for f in after]
    results=[]
    for left,right in zip(before,after):
        a,b=sample(left,top,bottom),sample(right,top,bottom)
        tick=int(left.stem)
        if results:
            results.append(dict(tick=tick,seconds=(tick-last)/120,before=flow(prev_a,a),after=flow(prev_b,b)))
        else:
            results.append(None)
        last,prev_a,prev_b=tick,a,b
    valid=[row for row in results[1:] if row['before'] and row['after']]
    summary={}
    for key in ('before','after'):
        rate=[abs(row[key]['dx'])/row['seconds'] for row in valid]
        summary[key]=dict(medianAbsPxPerSecond=round(float(np.median(rate)),2) if rate else None,
                          meanAbsPxPerSecond=round(float(np.mean(rate)),2) if rate else None)
    groups.append(dict(region=name,band=[top,bottom],total=len(results)-1,matched=len(valid),summary=summary,samples=results[1:]))
print(json.dumps(groups))
