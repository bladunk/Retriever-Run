"""Capture only from the loopback development server. No game save or backend."""
import argparse
import os
import base64
import json
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('output', type=Path)
parser.add_argument('--tier', nargs='+', default=['ultra'])
parser.add_argument('--mode', nargs='+', default=['auto'])
parser.add_argument('--width', type=int, default=960)
parser.add_argument('--height', type=int, default=540)
parser.add_argument('--frames', type=int, default=1)
parser.add_argument('--start', type=float, default=1.65)
parser.add_argument('--fps', type=int, default=20)
parser.add_argument('--scenes', nargs='+', default=['marsh','cypress','ozark','rockies'])
parser.add_argument('--shots', nargs='+', default=['follow','shore','open'])
parser.add_argument('--bench', action='store_true')
parser.add_argument('--study',action='store_true',help='Three tiers plus two controlled reflection swaps')
args = parser.parse_args()
out = args.output
out.mkdir(exist_ok=True, parents=True)
os.environ.setdefault('EGL_PLATFORM','surfaceless')


def take(browser, key, tier, mode):
    page = browser.new_page()
    errors = []
    def error(msg):
        print(str(msg)[:2500],flush=True)
        errors.append(str(msg))
    page.on('pageerror',error)
    page.on('console',lambda msg: error(msg.text) if msg.type=='error' or 'Shader Error' in msg.text else None)
    label = f'{key}-{tier}-{mode}'
    page.goto(f'http://127.0.0.1:5197/tools/waterworks/?scene={key}&tier={tier}&mode={mode}&capture')
    page.wait_for_function('!!window.waterworks || !!window.failure',timeout=120000)
    assert not errors, label
    start = time.monotonic()
    for shot in args.shots:
        if shot == 'paws' and key != 'marsh':
            continue
        for frame in range(args.frames):
            img = page.evaluate('a=>waterworks.frame(...a)',[args.start+frame/args.fps,shot])
            (out/f'{label}-{shot}-{frame:04}.jpg').write_bytes(base64.b64decode(img.split(',')[1]))
        print(label,shot,round(time.monotonic()-start,2),flush=True)
    info = page.evaluate('waterworks.bench()' if args.bench else 'waterworks.info()')
    assert not errors and not info['error'],info
    (out/(label+'.json')).write_text(json.dumps(info,indent=2)+'\n')
    print(info['renderer'],info['triangles'],info.get('samples'),flush=True)
    page.close()


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium',
        args=['--use-gl=angle','--use-angle=gl-egl','--ozone-platform=headless',
              '--ignore-gpu-blocklist','--disable-software-rasterizer'])
    context = browser.new_context(viewport=dict(width=args.width,height=args.height),service_workers='block')
    for name in args.scenes:
        if args.study:
            for quality in ['experimental','mobile','ultra']:
                take(context,name,quality,'auto')
            if name in ['cypress','rockies']:
                take(context,name,'ultra','planar' if name=='cypress' else 'probe')
            continue
        for quality in args.tier:
            for reflection in args.mode:
                take(context,name,quality,reflection)
    browser.close()
