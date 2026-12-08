"""Review the two encoded cuts from their actual frame pixels."""
from io import BytesIO
from pathlib import Path
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

CASES = [
    ('Marsh',1.95,2.9), ('Labrador',6.28,7.05),
    ('Wildlife',10.38,16.10), ('Migration map',16.28,22.80),
    ('Lodge',22.37,29.62), ('Northern wilderness',24.54,33.5),
    ('Gauntlet',28.30,36.13), ('Title reveal',33.1,42.0),
]


def still(video, moment):
    return Image.open(BytesIO(subprocess.check_output([
        'ffmpeg','-nostdin','-v','error','-ss',str(moment),'-i',str(video),
        '-vf','scale=240:426','-frames:v','1','-c:v','mjpeg','-f','image2pipe','-'
    ]))).convert('RGB')


def compare(previous, current, destination):
    destination.mkdir(parents=True, exist_ok=True)
    typeface = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',19)
    small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
    for page in range(4):
        plate=Image.new('RGB',(1024,486),'#182620')
        draw=ImageDraw.Draw(plate)
        for panel,(subject,before,after) in enumerate(CASES[page*2:page*2+2]):
            for side,(caption,clip,time) in enumerate([('Published RC.12.3',previous,before),('Wilderness Awaits',current,after)]):
                x = 8+panel*512+side*249
                plate.paste(still(clip,time),(x,44))
                draw.text((x,5),subject,font=typeface,fill='#f5e9d4')
                draw.text((x,28),caption,font=small,fill='#c9c7aa')
        plate.save(destination/f'{page+1:02d}.jpg',quality=91,subsampling=0)


if __name__=='__main__':
    compare(*map(Path,sys.argv[1:]))
