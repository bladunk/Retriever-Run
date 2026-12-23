"""Record the same seek and seed with each course's own guided inputs.
Usage: python3 scripts/fair-film.py SCRATCH
Provide base06 and fair06 source trees, baseBuild06 and fairBuild06 production
builds, and the output of fair-takes.mjs as takes06.json under SCRATCH.
"""
from pathlib import Path
import os,sys,json,subprocess
from PIL import Image,ImageDraw,ImageFont
w=Path(sys.argv[1]).resolve()
out=Path('docs/production/evidence/fair-chase')
choices=json.loads((w/'takes06.json').read_text())
titles={'opening':'First crossings','middle':'Timber to Ozarks','advanced':'Northern approach','endless':'Early Endless'}
shots=[]
def record(key,n,take,build):
    folder=w/f'pair-{key}-{n}-{build}'
    if not (folder/'valid').exists():
        if folder.exists(): return
        env=dict(os.environ,FIELD_BUILD=str(w/(build+'Build06')),FIELD_QA_OUTPUT=str(folder),LP_NUM_THREADS='2')
        cmd=['node','scripts/phase-three-browser.mjs','wildcard','webkit','balanced','small','film-capture','frames',
             'cinematic-motion','seed='+str(take['seed']),'from-seconds='+str(take['start']),'seconds=6','film-fps=15']
        result=subprocess.run(cmd,env=env,cwd=w/(build+'06'))
        if result.returncode:return
        (folder/'valid').touch()
    state=json.loads((folder/'motion.json').read_text())
    if state['state']['ticks']!=720 or state['state']['mode']!='running':return
    info=json.loads((folder/'take.json').read_text())
    if info['from']!=take['start']:return
    print(key,build,info,flush=True)
    camera=state['cameraMotion']
    # The QA trace looks slightly past the cut. Keep only the recorded ticks.
    inputs=[i for i in state['inputs'] if info['from']<=i['at']<info['from']+info['seconds']]
    return folder,dict(build=state['build'],inputs=inputs,state=state['state'],
                       peakGeometry=state['hunt']['peakGeometries'],peakTextures=state['hunt']['peakTextures'],
                       turnSamples=camera['turnTargetSamples'],outsideFrame=camera['outsideFrame'],
                       encounters=state['wilderness'],appearances=state['appearances'])

for key in titles:
    for n,take in enumerate(choices[key]):
        a=record(key,n,take,'base')
        if a is None:continue
        b=record(key,n,take,'fair')
        if b is None:continue
        shots.append((key,a[0],b[0],dict(phase=key,seed=take['seed'],start=take['start'],before=a[1],after=b[1])))
        break
    else:raise RuntimeError('No paired take for '+key)
(out/'takes.json').write_text(json.dumps([s[3] for s in shots],indent=2)+'\n')
proc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-s','660x736','-pix_fmt','rgb24',
    '-framerate','15','-i','-','-an','-c:v','libx264','-threads','2','-preset','veryfast',
    '-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',str(out/'fair-chase.mp4')],stdin=subprocess.PIPE)
for key,a,b,info in shots:
    card=Image.new('RGB',(660,736),'#0e2321')
    d=ImageDraw.Draw(card)
    def label(x,y,s,size,serif=False):
        font=ImageFont.truetype('DejaVuSerif.ttf' if serif else 'DejaVuSans-Bold.ttf',size)
        d.text((x,y),s,font=font,fill='#fff5df' if serif else '#ebbd75')
    label(10,6,titles[key],29,True)
    label(9,51,'05    /    WILDERNESS ENCOUNTERS',14)
    label(334,51,'06    /    FAIR CHASE',14)
    label(384,18,'RETRIEVER RUN     /     SOLO HUNT',13)
    label(9,705,'GUIDED   /   BALANCED   /   15 FPS',14)
    label(334,705,f"SEED {info['seed']}   /   {info['start']} s",14)
    arrow=ImageFont.truetype('DejaVuSans-Bold.ttf',22)
    directions={'ArrowLeft':'←','ArrowRight':'→','ArrowUp':'↑','ArrowDown':'↓'}
    for tick in range(8,721,8):
        for slot,folder in enumerate([a,b]):
            with Image.open(folder/'frames'/f'{tick:07d}.jpg') as frame:
                assert frame.size==(320,568)
                card.paste(frame,(7+326*slot,76))
            # Guide commands in order, outside the game frame. Only light
            # a swipe once its tick has been submitted by the QA clock.
            inputs=info[('before','after')[slot]]['inputs']
            left=7+326*slot
            d.rectangle((left,644,left+319,695),fill='#153430')
            label(left+9,662,'SWIPES',13)
            step=min(31,244/max(len(inputs),1))
            for i,command in enumerate(inputs):
                age=tick-round((command['at']-info['start'])*120)
                x=round(left+68+(i+.5)*step)
                ink='#89aaa4' if age<=0 else '#faf1d7'
                if 0<age<=42:
                    radius=min(14,int(step/2))
                    d.rounded_rectangle((x-radius,655,x+radius,683),5,fill='#ebbd75')
                    ink='#0e2321'
                d.text((x,668),directions[command['key']],font=arrow,fill=ink,anchor='mm')
        proc.stdin.write(card.tobytes())
proc.stdin.close()
sys.exit(proc.wait())
