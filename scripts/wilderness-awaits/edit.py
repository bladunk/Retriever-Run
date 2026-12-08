"""Author the 44-second portrait timeline at a fixed 30 FPS."""
from argparse import ArgumentParser
from pathlib import Path
from functools import lru_cache
import json
import math
import subprocess
from bisect import bisect_right

from PIL import Image, ImageDraw, ImageOps

from plates import (W, H, atlas, coast, cypress, ease, label, legacy, mountain,
                    prairie, summit)

FPS = 30
CUTS = [0,4.8,10.4,13.2,18.5,23.7,30.6,34.7,38.6,44]
NAMES = ['marsh','companion','cypress-run','cranes','atlas','legacy','boreal','gauntlet','summit']
DISSOLVE = {1:.28,6:.36,8:.29}


@lru_cache(maxsize=2)
def take(folder):
    frames=sorted(folder.glob('*.jpg'))
    if not frames:
        raise FileNotFoundError(f'Capture the guided take into {folder}')
    info=json.loads((folder/'take.json').read_text())
    if len(frames)!=round(info['fps']*info['seconds']):
        raise ValueError(f'Unexpected frame count for {folder}')
    return frames,info


def gameplay(folder,t):
    frames,meta=take(folder)
    index=min(len(frames)-1,math.floor(max(0,t)*meta['fps']+1e-5))
    frame=ImageOps.fit(Image.open(frames[index]).convert('RGB'),(W,H),Image.Resampling.LANCZOS)
    # The caption remains readable against both snow and dark canopy. It
    # identifies the in-engine excerpts at a glance without app chrome.
    caption=Image.new('RGBA',(475,62))
    ImageDraw.Draw(caption).rounded_rectangle((0,0,474,61),radius=19,fill=(16,30,27,185))
    frame.paste(caption,((W-475)//2,286),caption)
    return label(frame,'ACTUAL GAMEPLAY',317,1,37,4)


def segment(index,t,art,takes):
    names={0:coast,1:cypress,3:prairie,4:atlas,6:mountain,8:summit}
    length=CUTS[index+1]-CUTS[index]
    fraction=min(1,max(0,t/length))
    if index in names:
        return names[index](art,t,fraction)
    if index==5:
        return legacy(t)
    return gameplay(takes/('run' if index==2 else 'gauntlet'),t)


def compose(time,art,takes):
    scene=min(len(NAMES)-1,bisect_right(CUTS,time+1e-6)-1)
    offset=time-CUTS[scene]
    frame=segment(scene,offset,art,takes)
    transition=DISSOLVE.get(scene,0)
    if offset<transition:
        previous=segment(scene-1,CUTS[scene]-CUTS[scene-1]+offset,art,takes)
        frame=Image.blend(previous,frame,ease(offset/transition))
    if time<.35:
        frame=Image.blend(Image.new('RGB',(W,H),'#171f21'),frame,ease(time/.35))
    return frame


def representative(art,takes,destination):
    destination.mkdir(parents=True,exist_ok=True)
    moments=(2.9,7.05,11.67,16.1,22.8,29.62,33.5,36.13,42.0)
    for stamp,name in zip(moments,NAMES):
        compose(stamp,art,takes).save(destination/(name+'.jpg'),quality=96,subsampling=0)
    for room_number,stamp in enumerate((25.49,26.40,27.28,28.18,29.58),1):
        compose(stamp,art,takes).save(destination/f'lodge-{room_number}.jpg',quality=95,subsampling=0)


def render(art,takes,score,output,mode):
    scale=.5 if mode=='rough' else 1
    fps=15 if mode=='rough' else FPS
    width,height=round(W*scale),round(H*scale)
    encoder=subprocess.Popen([
        'ffmpeg','-nostdin','-y','-loglevel','warning',
        '-f','rawvideo','-pixel_format','rgb24','-video_size',f'{width}x{height}',
        '-framerate',str(fps),'-i','pipe:0','-i',str(score),
        '-vf','scale=out_color_matrix=bt709,format=yuv420p','-filter_threads','1',
        '-af','loudnorm=I=-16.6:LRA=8:TP=-2.8:linear=true','-c:v','libx264',
        '-threads','2','-preset','fast' if mode=='rough' else 'medium',
        '-crf','22' if mode=='rough' else '15' if mode=='master' else '18',
        '-profile:v','high','-level:v','4.0','-maxrate','16M' if mode=='master' else '10M',
        '-bufsize','24M','-g',str(fps*2),'-colorspace','bt709','-color_primaries','bt709',
        '-color_trc','bt709','-color_range','tv','-c:a','aac','-b:a','224k','-ar','48000',
        '-movflags','+faststart','-t',str(CUTS[-1]),str(output)
    ],stdin=subprocess.PIPE)
    try:
        for index in range(round(CUTS[-1]*fps)):
            frame=compose(index/fps,art,takes)
            if scale!=1:
                frame=frame.resize((width,height),Image.Resampling.LANCZOS)
            encoder.stdin.write(frame.tobytes())
            if index%fps==0:
                print(f'{index/fps:.0f}s / {CUTS[-1]:.0f}s',flush=True)
    finally:
        encoder.stdin.close()
        if encoder.wait()!=0:
            raise SystemExit('FFmpeg could not finish the film')


if __name__=='__main__':
    options=ArgumentParser(description=__doc__)
    options.add_argument('art',type=Path)
    options.add_argument('takes',type=Path)
    options.add_argument('audio',type=Path)
    options.add_argument('output',type=Path)
    options.add_argument('--mode',choices=['delivery','master','rough','stills'],default='delivery')
    setup=options.parse_args()
    if setup.mode=='stills':
        representative(setup.art,setup.takes,setup.output)
    else:
        render(setup.art,setup.takes,setup.audio,setup.output,setup.mode)
