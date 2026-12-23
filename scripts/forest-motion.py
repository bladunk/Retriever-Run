from forest_review import show
from PIL import Image
from pathlib import Path
import sys
frames=sorted((Path(sys.argv[1])/'frames').glob('*.jpg'))
sheet=Image.new('RGB',(800,710))
for i in range(8):
    sheet.paste(Image.open(frames[int(len(frames)*(i+.5)/8)]).resize((200,355)),(200*(i%4),355*(i//4)))
show(sheet,'MOTION')
