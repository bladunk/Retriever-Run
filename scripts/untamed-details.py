"""Unscaled game camera crops used for the Untamed review. No synthetic art."""
import argparse
from pathlib import Path
from PIL import Image

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('before',type=Path)
parser.add_argument('after',type=Path)
parser.add_argument('--root',type=Path,default=Path('docs/production/evidence/untamed'))
args=parser.parse_args()
root=args.root
out=root/'details'
out.mkdir(exist_ok=True)

def crop(path, box):
    with Image.open(path) as frame:
        return frame.convert('RGB').crop(box)

def row(images):
    w,h=images[0].size
    panel=Image.new('RGB', ((w+2)*len(images)-2,h))
    for i,image in enumerate(images):
        assert image.size==(w,h)
        panel.paste(image,((w+2)*i,0))
    return panel

def stack(images,name):
    w,h=images[0].size
    panel=Image.new('RGB',(w,(h+2)*len(images)-2))
    for i,image in enumerate(images):
        assert image.size==(w,h)
        panel.paste(image,(0,(h+2)*i))
    panel.save(out/name,optimize=True)

# Tick times are identical on the two courses throughout the migration.
def strip(ticks,box,filename):
    stack([row([crop(d/(str(i).zfill(7)+'.jpg'),box) for i in ticks])
           for d in (args.before,args.after)],filename)

strip(range(10,101,10),(121,346,201,482),'stride.png')
strip([17973,18010,18549,19656],(51,231,269,473),'crossings.png')
strip([25065,25119,25587,25641],(29,112,291,327),'flyway.png')
for name,keys in [('soil',['gulf','cypress','flyway','farm','sandhills']),
                  ('stone',['boreal','foothills','mountain','alpine-4','alpine-8'])]:
    stack([row([crop(root/side/(k+'-clean.jpg'),(5,485,174,755)) for k in keys])
           for side in ['before','after']],name+'.png')
