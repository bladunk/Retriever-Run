from PIL import Image,ImageDraw
from pathlib import Path
import base64,sys,io
def show(img,tag):
    buf=io.BytesIO()
    img.save(buf,'JPEG',quality=86)
    b=base64.b64encode(buf.getvalue()).decode()
    for i in range(0,len(b),6000):print(tag,b[i:i+6000])
if __name__=='__main__':
    root=Path('qa-output')
    p=root/'trees'
    for species in sys.argv[1:]:
        sheet=Image.new('RGB',(912,810))
        for j,pose in enumerate(['000','001','002','fork','stem','000']):
            file=p/f'{species}-{pose}.jpg'
            if not file.exists():break
            sheet.paste(Image.open(file).resize((456,270)),(456*(j%2),270*(j//2)))
        else:show(sheet,'MODEL_'+species)
