"""Run after starting Vite. Writes only to the selected evidence folder."""
import argparse
import os
import base64
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('output', type=Path)
parser.add_argument('mode', choices=['production', 'experimental', 'ultra', 'mobile'])
parser.add_argument('--width', type=int, default=1280)
parser.add_argument('--height', type=int, default=720)
parser.add_argument('--frames', type=int, default=1)
parser.add_argument('--start', type=float, default=0)
parser.add_argument('--fps', type=float, default=24)
parser.add_argument('--scenes', nargs='+', default=['ozark','cypress','rockies','prairie'])
parser.add_argument('--bench', action='store_true')
args = parser.parse_args()
out = args.output
out.mkdir(exist_ok=True, parents=True)
os.environ.setdefault('EGL_PLATFORM','surfaceless')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium',
        args=(['--use-angle=swiftshader','--enable-unsafe-swiftshader'] if args.mode=='production' else ['--use-gl=angle','--use-angle=gl-egl','--ozone-platform=headless','--ignore-gpu-blocklist','--disable-software-rasterizer']))
    for key in args.scenes:
        page = browser.new_page(viewport=dict(width=args.width,height=args.height), service_workers='block')
        page.set_default_timeout(160000)
        errors = []
        page.on('pageerror', lambda err: (errors.append(str(err)), print(err)))
        page.on('console',lambda msg: (errors.append(msg.text),print(msg.text)) if 'Shader Error' in msg.text else print(msg.text) if msg.type=='error' else None)
        url = 'http://127.0.0.1:5181/'
        label = args.mode + '-' + key
        if args.mode == 'production':
            page.set_viewport_size(dict(width=320,height=180))
            number = dict(ozark=5,cypress=2,rockies=15,prairie=6)[key]
            page.goto(url+f'?studio=1&frames=0&camera=trail&quality=high&perf=1&territory={number}&offset=8&seed=7')
            page.wait_for_selector('#art-studio', state='attached')
            page.add_style_tag(content='body *:not(:has(canvas)):not(canvas){visibility:hidden!important} canvas{visibility:visible!important}')
            page.wait_for_function('retrieverPerformance().residentTiles === 7',timeout=180000)
            page.set_viewport_size(dict(width=args.width,height=args.height))
            page.wait_for_timeout(1400)
            page.screenshot(path=out / (label+'.jpg'),quality=95,timeout=180000)
            info = page.evaluate('window.retrieverPerformance?.()')
        else:
            page.goto(url+f'tools/horizon/?scene={key}&tier={args.mode}&capture=1')
            page.wait_for_function('!!window.horizon', timeout=150000)
            for frame in range(args.frames):
                img = page.evaluate('t=>horizon.frame(t)', args.start + frame/args.fps)
                (out / f'{label}-{frame:04}.jpg').write_bytes(base64.b64decode(img.split(',')[1]))
            if args.bench:
                page.set_viewport_size(dict(width=640,height=360))
                page.wait_for_function("document.querySelector('canvas').width===640")
            info = page.evaluate('horizon.bench()' if args.bench else 'horizon.info()')
        assert not errors, errors
        assert not info.get('error'),info
        (out / (label+'.json')).write_text(json.dumps(info,indent=2)+'\n')
        print(label,str(info)[:350],flush=True)
        page.close()
    browser.close()
