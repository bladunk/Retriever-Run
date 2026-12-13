"""Pair unedited portrait review portals. Run from the repo root with raw QA output.

python3 scripts/untamed-gallery.py --before <WF pairs> <WF late> ... --after <Untamed pairs> <Untamed late> ...
Include every region and all nine alpine times once on each side.
"""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

from PIL import Image

sys.path.insert(0, str(Path('tools/forge').resolve()))
from visual import probe

parser = argparse.ArgumentParser(description=__doc__)
for side in ('before', 'after'):
    parser.add_argument('--' + side, type=Path, nargs='+', required=True)
parser.add_argument('--output', type=Path, default=Path('docs/production/evidence/untamed'))
parser.add_argument('--photoreal', action='store_true', help='Compare Untamed with Operation Photoreal')
args = parser.parse_args()
if args.photoreal and args.output.name!='photoreal':
    raise ValueError('Pass --output pointing to a separate photoreal directory')
old, new = ('Untamed','Photoreal') if args.photoreal else ('Wild Frontier','Untamed')
out = args.output
raw = {}
keys = ('label','seed','seconds','distance','weather','lane','lateral','speed','jump','slide','hazards')
viewport = {'width':390, 'height':844}
regions = json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import { expeditionRegions } from './src/expedition.js'
import { alpineView } from './src/alpine-landscape.js'
import { distanceAtTime,challengeDirector } from './src/difficulty.js'
const data=expeditionRegions.map(r=>[r.key,r.name,r.seconds])
for(let i=0;i<9;i++) data.push(['alpine-'+i,alpineView(distanceAtTime(461+i*19,challengeDirector)).to.name,null])
console.log(JSON.stringify(data))
"""]))
expected = {row[0] for row in regions}
for side in ('before','after'):
    captures = {}
    for path in getattr(args,side):
        report = json.loads((path/'report.json').read_text())
        if report['engine']!='webkit' or report['quality']!='high' or report['viewport']!=viewport:
            raise ValueError('Unexpected capture conditions in '+str(path))
        for row in report['results']:
            key = row['label']
            if key in captures:
                raise ValueError('Duplicate '+side+' '+key)
            captures[key]=(row,path)
    if set(captures)!=expected:
        raise ValueError('Incomplete '+side+' '+str(expected.symmetric_difference(captures)))
    raw[side]=captures

samples=[]
for key,name,at in regions:
    a,b = (raw[side][key][0] for side in ('before','after'))
    for k in keys:
        if a[k]!=b[k]:
            raise ValueError('Unmatched '+key+' '+k)
    samples.append(dict(**{k:a[k] for k in keys},beforeTiles=a['tiles'],afterTiles=b['tiles'],
                        beforeGeometries=a['geometries'],afterGeometries=b['geometries']))

# Exclude hero and skyline. These are variance probes, not perceptual scores.
box=(62,670,328,746)
diagnostics=[]
with tempfile.TemporaryDirectory() as scratch:
    work=Path(scratch)
    for side, table in raw.items():
        dest=out/side
        dest.mkdir(parents=True,exist_ok=True)
        cache=work/side
        cache.mkdir()
        (cache/'report.json').write_text(json.dumps({'results':samples}))
        for key,(row,path) in table.items():
            for suffix in ('.jpg','-clean.jpg'):
                source=path/(key+suffix)
                with Image.open(source) as img:
                    if img.size!=(390,844):
                        raise ValueError(str(source)+' size '+str(img.size))
                    if suffix=='-clean.jpg':
                        # The existing comparison utility recognizes content by signature.
                        (cache/(key+'.png')).symlink_to(source.resolve())
                        crop=work/(side+'-'+key+'.png')
                        img.crop(box).save(crop)
                        metrics=probe(crop)
                        metrics.pop('file')
                        diagnostics.append(dict(side=side,key=key,**metrics))
                shutil.copyfile(source,dest/source.name)
    subprocess.run([sys.executable,'scripts/art/compare-views.py',str(work/'before'),str(work/'after'),
                    str(out/'pairs'),'--before-label',old,'--after-label',new],check=True)
(out/'matches.json').write_text(json.dumps(samples,indent=2)+'\n')
(out/'terrain-probes.json').write_text(json.dumps(dict(box=box,results=diagnostics),indent=2)+'\n')

lines = ['# Untamed · Field review','',
    '[Highlights](highlights.mp4) · [Turns, side by side](turns.mp4) · [Solo Endless](endless.mp4) · [Continuous migration](migration.mp4) · [Report](../../UNTAMED_REPORT.md)','',
    'The left image shows Wild Frontier. The right shows Untamed. Select a frame for a larger view. Each pair uses the same Gauntlet course, seed 7, time, lane, hazards, weather and gameplay camera, with the interface hidden. The two links below each location show its original HUD. These are frozen review positions, so title timing belongs to the separate moving run.','',
    'WebKit High at 390 × 844 CSS pixels, DPR 0.70. The later seven passes use the local Art Studio to reach beyond the production diagnostic distance. The actual running Low views and chapter samples are from the new course. The first chapter shown during migration is Cypress. Endless follows the Rockies.','',
    '[Pair conditions and hazards](matches.json) · [Ground strip probes](terrain-probes.json) · [Arrival samples](chapters/times.jsonl) · [Sightlines](visibility.md) · [Course distribution](course.md) · [Asset inventory](inventory.md)','']
for key,name,at in regions:
    if key=='alpine-0':
        lines+=['## Alpine passes','',
                'Nine consecutive views. Wild Frontier cycles its first six passes at the last three positions. [Into the Endless](chapters/arrival-450.jpg) · [15 seconds in](low/endless-15.png) · [150 seconds in](low/endless-150.png)','']
    entry='### '+name
    pair='pairs/'+key+'.webp'
    links=['[Wild Frontier HUD](before/'+key+'.jpg)', '[Untamed HUD](after/'+key+'.jpg)']
    if at is not None:
        links.append('[Low, running](low/journey-'+key+'.png)')
        if at:
            links.append('[Chapter](chapters/arrival-'+str(at)+'.jpg)')
    lines.extend([entry,'',' · '.join(links),'','[!['+name+' comparison]('+pair+')]('+pair+')',''])
if args.photoreal:
    lines.insert(3, '[Ozark in motion](ozark.mp4) · [Low and High](presets.mp4) · [Material, tree and animal details](details.md) · [Audit](../../PHOTOREAL_AUDIT.md) · [Performance](bench/summary.md)\n')
    lines=[line.replace('Untamed','Photoreal').replace('Wild Frontier','Untamed')
           .replace('UNTAMED_REPORT','PHOTOREAL_REPORT')
           .replace('Untamed cycles its first six passes at the last three positions. ','')
           .replace('from the new course','from the existing solo Untamed course')
           .replace('[Sightlines](visibility.md) · [Course distribution](course.md)', '[Sightlines](bench/sightlines.json) · [Parity](bench/parity.jsonl)')
           for line in lines]
(out/'README.md').write_text('\n'.join(lines))
print('Matched',len(samples),'places and checked',len(diagnostics),'ground strips')
