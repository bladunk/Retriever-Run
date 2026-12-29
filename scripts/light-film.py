"""Edit genuine fixed-tick Hunt captures. PIL is used only for the presentation border."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import subprocess, json, shutil, sys
from forest_review import show
encoder_path = shutil.which("ffmpeg")
if not encoder_path:
    import imageio_ffmpeg
    encoder_path = imageio_ffmpeg.get_ffmpeg_exe()
root=Path(sys.argv[1])
dest=root/'films'
dest.mkdir(exist_ok=True)
font=ImageFont.truetype('DejaVuSans-Bold.ttf',14)
sub=ImageFont.truetype('DejaVuSans.ttf',13)
takes={'gulf':'Gulf Coast Marsh','cypress':'Southern Cypress Swamp','timber':'Arkansas Flooded Timber','ozark':'Ozark River Country',
       'park':'Saskatchewan Parklands','boreal':'Canadian Boreal Forest','alpine':'Canadian Mountain Wilderness'}

def read(folder,name):
    return json.loads((folder/(name+'.json')).read_text())

def edit(paired):
    pad=324 if paired else 0
    name='comparisons' if paired else 'natural-light'
    encoder=subprocess.Popen([encoder_path,'-v','error','-y','-f','rawvideo','-pix_fmt','rgb24',
        '-video_size',str(320+pad)+'x626','-framerate','15','-i','-','-c:v','libx264','-threads','2',
        '-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',str(dest/(name+'.mp4'))],stdin=subprocess.PIPE)
    shots=[]
    for key,label in takes.items():
        folder=root/key
        if paired and key not in ('cypress','ozark','boreal'): continue
        if not (folder/'take.json').exists(): continue
        take=read(folder,'take')
        record=read(folder,'motion')
        assert take['fps']==15 and take['seconds']==10
        before=root/('base-'+key)
        if paired:
            assert take==read(before,'take')
            baseline=read(before,'motion')
            for field in ['inputs','executed','state','appearances']:
                assert baseline[field]==record[field],(field,key)
            a,b=[x['cameraMotion']['recent'] for x in [baseline,record]]
            assert len(a)==len(b)>0
            for x,y in zip(a,b):
                for field in ['time','distance','yawDeg','lateralM']:
                    assert abs(x[field]-y[field])<1e-8
            print('MATCH',key,*(str(x['hunt'])[:900] for x in [baseline,record]))
            (dest/(key+'-counters.json')).write_text(json.dumps([baseline['hunt'],record['hunt']],indent=2))
            crop=Image.new('RGB',(6*135,2*180))
            for i in range(6):
                path=f"frames/{8*(13+24*i):07d}.jpg"
                for y,folderPath in enumerate([before,folder]):
                    crop.paste(Image.open(folderPath/path).crop((93,280,228,460)),(135*i,180*y))
            crop.save(dest/(key+'-contact.jpg'),quality=94)
            show(crop,'FEET_'+key)
        print('SHOT',key,take)
        shots.append(dict(label=label,key=key,**take))
        sheet=Image.new('RGB',(750,532))
        for i in range(150):
            frame=Image.new('RGB',(320+pad,626),'#112620')
            d=ImageDraw.Draw(frame)
            d.text((10,6),label,font=font,fill='#fff6d6')
            path=f"frames/{8*(i+1):07d}.jpg"
            if paired:
                frame.paste(Image.open(before/path),(0,29))
                d.text((10,603),'09    LIVING FOREST',font=sub,fill='#e0d6b8')
            image=Image.open(folder/path)
            assert image.size==(320,568)
            frame.paste(image,(pad,29))
            d.text((pad+10,603),'10    NATURAL LIGHT' if paired else 'NATURAL LIGHT    /    Guided Hunt  ·  Balanced',font=sub,fill='#e0d6b8')
            if not paired and i%15==7:
                j=i//15
                sheet.paste(image.resize((150,266)),(j%5*150,j//5*266))
            encoder.stdin.write(frame.tobytes())
        if not paired:
            sheet.save(dest/(key+'.jpg'),quality=88)
            show(sheet,'PLAY_'+key)
    encoder.stdin.close()
    assert encoder.wait()==0
    assert len(shots)>=(3 if paired else 6)
    (dest/(name+'.json')).write_text(json.dumps(shots,indent=2))
edit(False)
edit(True)
