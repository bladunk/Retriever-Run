"""Make matched, unretouched pairs for the bank and lighting reviews.

Both bank inputs are chronological 320x568 canvas takes. The Art Studio
inputs are fixed-time inspections. Never splice those into the hunt.
"""
import argparse
from pathlib import Path
import json
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('before', type=Path, help='High Untamed Art Studio takes')
parser.add_argument('after', type=Path, help='High Photoreal Art Studio takes')
parser.add_argument('trial', type=Path, help='First Low pass frame directory')
parser.add_argument('candidate', type=Path, help='Final Low pass frame directory')
parser.add_argument('output', type=Path)
parser.add_argument('--revised', type=Path, help='Replacement takes with corrected crown coordinates')
args = parser.parse_args()
args.output.mkdir(exist_ok=True, parents=True)
record = {'studio': {}, 'banks': []}


def pair(first, second, name):
    with Image.open(first) as left, Image.open(second) as right:
        if left.size != right.size:
            raise ValueError('Mismatched image sizes')
        canvas = Image.new('RGB', (2 * left.width, left.height))
        canvas.paste(left)
        canvas.paste(right, (left.width, 0))
        canvas.save(args.output / (name + '.webp'), lossless=True)


def bank(path):
    with Image.open(path) as image:
        if image.size != (320, 568):
            raise ValueError('Expected the 320x568 gameplay camera')
        # A fixed band below the horizon, including both banks and the path.
        # Counts include props. This is not a semantic material mask.
        histogram = image.crop((0, 180, 320, 337)).convert('L').histogram()
        return sum(histogram[240:])


for tick in [15003, 15381, 16704, 17649]:
    name = f'{tick:07}.jpg'
    a, b = args.trial / name, args.candidate / name
    pair(a, b, f'bank-{tick}')
    record['banks'].append(dict(tick=tick, seconds=tick / 120,
                                beforeBright=bank(a), afterBright=bank(b)))

for file in sorted(args.before.glob('*/take.json')):
    name = file.parent.name
    right = args.after / name
    if args.revised and (args.revised / name / 'take.json').exists():
        right = args.revised / name
    study = json.loads(file.read_text())
    if study != json.loads((right / 'take.json').read_text()):
        raise ValueError('Take settings differ for ' + name)
    record['studio'][name] = study
    for i in range(round(study['fps'] * study['seconds'])):
        frame = f'{i:04}.jpg'
        pair(file.parent / frame, right / frame, name + '-' + str(i))
(args.output / 'settings.json').write_text(json.dumps(record, indent=2) + '\n')
print(record['banks'])
