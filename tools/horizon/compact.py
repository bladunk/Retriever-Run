from PIL import Image
from pathlib import Path

Path('compact').mkdir(exist_ok=True)
for file in Path('maps').glob('*.webp'):
    with Image.open(file) as raw:
        im=raw.convert('RGBA')
        # Preserve straight data channels for packed roughness and height.
        if file.stem=='sprays':
            small=im.resize((1024,1024),Image.Resampling.LANCZOS)
        else:
            small=Image.merge('RGBA',[c.resize((512,512),Image.Resampling.LANCZOS) for c in im.split()])
        small.save(Path('compact') / file.name,quality=85,lossless=file.stem.endswith('-surface'))
