"""Join actual game canvases from phase-three-browser, checking the guided inputs first."""
from pathlib import Path
import json
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFont

root, out, mode = sys.argv[1:]
root, out = Path(root), Path(out)
out.mkdir(parents=True, exist_ok=True)
if mode == 'camera':
    editions = [('base', 'Original'), ('nref', 'Steadycam'), ('ncam', 'True North')]
    scenes = [('0', 'Gulf Coast'), ('38.5', 'Cypress'), ('120', 'Ozark'), ('435.5', 'Rockies')]
elif mode == 'water':
    editions = [('dry', 'Wildcard'), ('wet', 'High Water')]
    scenes = [('0', 'Gulf Coast'), ('38.5', 'Cypress')]
else:
    raise ValueError(mode)
width = len(editions)*320
font = ImageFont.truetype('DejaVuSans-Bold.ttf', 17)
small = ImageFont.truetype('DejaVuSans.ttf', 14)
manifest = []
cmd = ['ffmpeg','-v','error','-y','-f','rawvideo','-s',f'{width}x640','-pix_fmt','rgb24',
       '-r','15','-i','-','-c:v','libx264','-threads','2','-preset','veryfast','-crf','23',
       '-pix_fmt','yuv420p','-movflags','+faststart', str(out/(mode+'.mp4'))]
with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
    for start, title in scenes:
        folders = [root/(key+'-'+start) for key,_ in editions]
        shots = [json.loads((d/'take.json').read_text()) for d in folders]
        logs = [json.loads((d/'motion.json').read_text()) for d in folders]
        shot, log = shots[0], logs[0]
        assert shot['from']==float(start) and shot['fps']==15
        assert all(s==shot for s in shots)
        assert all(m['state']==log['state'] and m['executed']==log['executed']
                   and m['inputs']==log['inputs'] for m in logs)
        assert log['state']['ticks']==120*shot['seconds'] and log['state']['mode']=='running'
        assert all(m['hunt']['peakGeometries']<=130 for m in logs)
        manifest.append(dict(scene=title, take=shot, inputs=log['inputs'], executed=log['executed'],
                             state=log['state'], samples={label:dict(build=m['build'],hunt=m['hunt'])
                             for (_,label),m in zip(editions,logs)}))
        for tick in range(8,log['state']['ticks']+1,8):
            image=Image.new('RGB',(width,640),'#102922')
            draw=ImageDraw.Draw(image)
            time=float(start)+tick/120
            for i,(folder,(_,label)) in enumerate(zip(folders,editions)):
                with Image.open(folder/'frames'/f'{tick:07}.jpg') as canvas:
                    assert canvas.size==(320,568)
                    image.paste(canvas,(320*i,38))
                color='#f2c880' if i==len(editions)-1 else '#fff6dc'
                draw.text((320*i+12,9),label,font=font,fill=color)
                draw.text((320*i+307,10),title,font=small,fill='#d1dfd4',anchor='ra')
                keys=[m['key'][5:] for m in log['inputs'] if time-.55<m['at']<=time]
                draw.text((320*i+12,614),f"Guided   /   {int(time//60)}:{time%60:04.1f}",font=small,fill='#c1d7c8')
                draw.text((320*i+307,614),'  '.join(keys),font=small,fill=color,anchor='ra')
            encoder.stdin.write(image.tobytes())
    encoder.stdin.close()
    assert encoder.wait()==0
(out/(mode+'.json')).write_text(json.dumps(manifest,indent=2)+'\n')
