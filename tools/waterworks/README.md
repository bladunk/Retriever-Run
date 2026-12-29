# Operation Waterworks

[Development report](REPORT.md) · [65-second reel](evidence/Waterworks.mp4) · [Photographs and credits](ASSETS.md) · [Measurements](evidence/measurements.json)

This standalone WebGL 2 lab lives outside the app build. Use Node 22.12 or later. From the repository root in an isolated checkout, run

```sh
npm ci
node tools/waterworks/check.mjs
node test/high-water.test.js
npm run dev -- --host 127.0.0.1 --port 5197 --strictPort
```

Open [the local trail](http://127.0.0.1:5197/tools/waterworks/) or [the lake](http://127.0.0.1:5197/tools/waterworks/?scene=rockies&tier=ultra&shot=open). Controls reload a single site, tier, reflection method or camera at a time. The splash camera is available in Coastal Marsh. Pause or press Space, scrub five seconds, drag to reframe, double-click to reset, and press H to hide the controls. Reduced motion starts paused. A context restore reloads the scene. No telemetry, hosted backend, player accounts, local storage or service workers are required.

**Tier default** selects the method under test. **Main water** uses the bank branch of the existing shader on the lab water plane. **Probe** captures the environment once and adds projected swamp trunks. **Reduced planar** redraws the banks while omitting small cover and stone batches. **Full planar** reflects the scenery, including cutouts. The player is excluded from both reflected views. In the console, `waterworks.info()` returns the most recent frame counters. `waterworks.bench()` performs blocking readbacks and can freeze the tab for several seconds.

## Reproduce the evidence

Run from the repository root with Vite running. Use Python 3, Playwright for Python, Pillow, /usr/bin/chromium, Mesa EGL, Liberation fonts and FFmpeg with libx264. Choose a fresh capture directory outside the repository. The film uses 975 individually rendered frames. All matching stills use the default capture time of 1.65 seconds.

```sh
out=../waterworks-captures
lab=tools/waterworks
python "$lab/capture.py" "$out/film" --width 800 --height 450 --frames 75 --fps 15 --start 0 --shots follow shore open paws --bench
python "$lab/capture.py" "$out/stills" --width 800 --height 450 --mode main
python "$lab/capture.py" "$out/stills" --width 800 --height 450 --study --bench
python "$lab/assemble.py" "$out" "$out/evidence" --reel
python "$lab/assemble.py" "$out" "$out/evidence"
python "$lab/benchmarks.py" "$out/evidence/measurements.json"
sha256sum --check "$lab/sources.sha256"
```

Capture only one local study at a time for cleaner timing on a dedicated machine. The recorded Cloud runs shared CPU with other capture work. The study sweep reuses a browser context. To investigate a single method, pass e.g. `--scenes cypress --mode planar --bench` without `--study`. A blank or failed shader, failed main asset load, or GL error should stop the sweep. Do not run a production deployment or upload the capture directory.
