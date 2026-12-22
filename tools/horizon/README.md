# Operation Horizon

Four standalone WebGL 2 studies for Retriever Run. See the [findings and evidence](../../docs/production/HORIZON.md). Use Node 22.12 or later. From a fresh checkout run

```sh
npm ci --ignore-scripts
npm run dev -- --host 127.0.0.1 --port 5181
```

Visit [the lab](http://127.0.0.1:5181/tools/horizon/). Try [the lake](http://127.0.0.1:5181/tools/horizon/?scene=rockies&tier=ultra) and [the swamp](http://127.0.0.1:5181/tools/horizon/?scene=cypress&tier=experimental). The two selectors reload one habitat at a time, releasing its WebGL context on page teardown. Drag the view, double-click to face forward, pause and scrub the 60 m pass, or press H to hide the controls. Space toggles motion with focus on the page. Reduced motion starts paused. A hard cut restarts the take. There is no game session, input simulation, storage or score.

Three.js r180 renders procedural terrains, opaque and alpha-tested instances and the game's animated Lab. No prerendered scene plates. The lab reads the pace integral, trail centre, follow framing and rig from main. Nothing in main imports the lab. Entry, maps and tools stay outside public and the production build inputs. The normal Vite production build intentionally omits this page.

## Reproduce

Use two shells. Leave Vite running unchanged during capture because hot reload can interrupt a take. The Linux capture helper uses Python 3.12, Playwright, /usr/bin/chromium, Pillow, Mesa EGL for the lab and SwiftShader for Art Studio. System FFmpeg needs libx264 and drawtext. Use a new scratch directory outside the repo. From the repository root run

```sh
node tools/horizon/check.mjs
python -B tools/forge/check.py
python tools/forge/assets.py tools/horizon/homestead.glb tools/horizon/maps/*.webp tools/horizon/compact/*.webp
D=$(mktemp -d)
python tools/horizon/record.py "$D/base" production --width 960 --height 540
python tools/horizon/record.py "$D/film" ultra --width 768 --height 432 --fps 18 --frames 45 --scenes rockies cypress prairie ozark
bash tools/horizon/reel.sh "$D/film" "$D/review"
for tier in experimental mobile ultra
do
  python tools/horizon/record.py "$D/lab" "$tier" --width 960 --height 540 --bench
done
python tools/horizon/compare.py "$D/base" "$D/lab" "$D/review"
```

The framebuffer readback benchmark is intentionally synchronous. Use a fresh page with the query parameter `capture=1` for scripted work. In the console `horizon.frame(seconds)` draws the requested instant and returns a JPEG, `horizon.info()` returns counters and `horizon.bench()` times two warmups followed by eight draws with a one-pixel readback. Run the latter on a physical phone only as a diagnostic. Measure real frame pacing separately in normal playback.

## Asset lineage

[Poly Haven](https://polyhaven.com/license) asset files, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), retrieved 2026-12-22 by the workspace clock. See [source records](sources.json) for per-file URLs, original SHA-256, author roles and measured spans. Forest Ground 04 by Rob Tuytel and Rico Cilliers covers 3.15 m, Gravelly Sand by Dario Barresi 2.48 m, Bark Willow 02 by Charlotte Baglioni 2.15 m and Rock Face 03 by Dario Barresi and Rico Cilliers 2.70 m. Bark and stone are material studies, including non-botanical substitutions. Large cliff UVs deliberately stretch to 3.6 m. The branch and stone UVs are approximate.

For a rebake, obtain the 1K JPEGs from the four publisher records and place them in a scratch directory as ID followed by the channel key and .jpg. Save publisher files and info metadata as ID.json and ID.json.info respectively. Review publisher API terms for automated access. In this directory run `python pack.py /path/to/scratch`, `python sprays.py` and `python compact.py` with Pillow 13. The first script verifies publisher digests, packs sRGB color plus linear height, then OpenGL normal XY, AO and roughness into a second lossless linear map. The second draws original, seeded cutout masks for leaf fans, needles, hanging moss and grass. The third halves each dimension, treating data channels independently. No stock vegetation or generated backdrops.

`blender -b --factory-startup --disable-autoexec -P farm.py` builds and reimports the original barn and silo. Blender 4.3.2, metres, ground pivot, facade toward -Y before export, +Z in Three.js. One static mesh, 5,292 triangles and no actions. Geometry is combined by vertex color on load. The unchanged Labrador uses the project's existing Meshopt and coat assets under [existing terms](../../docs/production/ASSET_LICENSES.md). No new dog derivative is included.
