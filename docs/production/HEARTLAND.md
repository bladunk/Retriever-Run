# Operation Heartland · Assignment 14

**Combined revision** · [Ozark to Farm, 12 seconds](evidence/operation-heartland/handoff.mp4) · [Integration checks](#integration-with-ozark-majesty)

Draft #81 includes merged #82 from main `4676cde`. The new handoff capture and integration checks use combined build `74095e0`. The longer films and matched three-tier comparison below isolate the original Heartland change before #82, with Southern Wilderness as the control.

[75-second highlight reel](evidence/operation-heartland/heartland.mp4) · [Continuous 162-second run](evidence/operation-heartland/hunt.mp4) · [Run trace](evidence/operation-heartland/hunt.json)

The uninterrupted seed 31 run begins at route time 144 s on the Ozark approach and ends at 306 s in Manitoba. Watch the transition from corn to water at 00:36, open Platte bars around 00:49, the ranch wheel around 01:07, the potholes at 01:36 and northern wetlands at 02:06. The HUD and chase camera are enabled throughout. This is a locally guided Wildcard replay. The highlights use 13, 16, 21, 12 and 13 seconds respectively in territory order.

[Matched running views](evidence/operation-heartland/overview.jpg) show main, the first pass and the final composition. Read down the page in travel order. These are seed 7 Wildcard views 13 seconds into each territory, Balanced, portrait 320 × 568, HUD on. The clock is fixed for each comparison with seven terrain slots attached.

Codex owns `codex/heartland-14`, [draft #81](https://github.com/bladunk/Retriever-Run/pull/81), originally based on `184a7f734345f048a87234730d6f7ca002328ce8` (Southern Wilderness #80). Runtime and QA commit `73a8d09`, RC.14.0, local builds `8de3f54` and `fcaa622`. The workspace started with 7.5 GiB available, 8 GiB memory and two CPU equivalents. The baseline clone and independent Heartland worktree use separate installs and build directories.

[Moving comparison](evidence/operation-heartland/comparison.mp4) · [Input trace and matched times](evidence/operation-heartland/pairs.json). The left side is main at `184a7f7`. The right side is Heartland. Seed 17, Balanced with HUD and normal chase camera, four simulated seconds per territory. The same guided inputs led to identical end states. The fixed-step driver selected neutral starts at 150, 191.5, 222, 249 and 279 seconds. These captures are silent and sampled at 10 fps. They show motion and sightlines, not native frame pacing.

## What to watch from the running camera

| Territory | Main and first review | Final pass and remaining limits |
| --- | --- | --- |
| Midwest Farm Country | A second red barn repeats behind the first. Corn is expensive even in heavy rain. The first revision made the far crop edges look like solid green triangles. | Four 30-inch outer rows resolve into darker, broken leaf ridges, opposite soybeans and harvested parcels. Gravel approaches cross drainage cuts. Seeded bale groups, farmyard gaps, bins and fewer red barns give different views around bends. The game still uses its existing equipment, barn and round-bale models. The tall crop is a visual sample of a field, with wider in-row spacing than a planted stand. |
| Platte River Valley | Sandy banks and trees crowded the view. Moving the cottonwoods back opened the valley but the water read as a single reservoir. | Watch the gallery part at roughly 4.24 km. Two staggered bars now intercept the channels, with pale sediment and gravel above the existing rippled, shallow water. The broad-winged flock is decorative. The separate rare crane passage retains its eligibility, encounter and discovery code. The water uses the existing one-pass approximation. |
| Nebraska Sandhills | The two high walls concealed the folds behind them. | Oblique grass backs rise behind a low toe and wet swales. Green shelter, straw crests, isolated light blowouts, grazing silhouettes, stock fencing and a turning wheel above a tank replace the canyon impression. The second pass broke up the far ridge further. Cattle are distant, stationary silhouettes. Under snow lighting the far ridges still read smoother than the hummocks in the Seneca photographs. |
| Dakota Prairie Potholes | Straight verges and repeated fixed-height muddy patches made the pools look planted. | Intersecting, offset basins cut into cultivated uplands. Shore plants seek shallow water, with warm emergent heads, scattered stones and breaks for open mud. Some banks disappear behind the foreground barn and reeds at dog height. |
| Northern Dakota Wetlands | Open water stopped at sparse, abrupt edges. | Broader sloughs wrap low points. Cool sky and water, denser reed tips and far migrating groups separate the landscape from the warmer potholes. Deciduous trees remain on the drier banks. Watch for bright shore glare at sunrise. |

The terrain still uses the Terra Nova crown and margin functions. Both copies of each seam sample the same landform and color field. Living Forest projects the retained stands into the Natural Light mask. Confluence and Southern Wilderness provide shallow bed and water motion. The Waterworks laboratory's second reflection camera would repeat scene submission. Heartland keeps the existing pass, texture inventory and adaptive controls. It reuses the wind clock for stalks, grass tips, distant wings and the ranch rotor. A new moving cloud-shadow pass and animated cattle were deferred to avoid extra motion and shared shader changes.

## Reference studies and licensing

These are links to photographs used for visual research. No reference image, third-party mesh, texture, audio, dependency or new download entered the project. The new geometry, placement logic and colors in `src/heartland/` are original procedural work for Retriever Run. Existing models, surface scans and libraries retain their [project credits and terms](ASSET_LICENSES.md). Comparison media are captures of local game builds. The diagnostic environment uses Chromium, Mesa, Xvfb, DejaVu, Pillow and FFmpeg outside the game.

* [Iowa Loess Hills](https://commons.wikimedia.org/wiki/File:Loess_hills.jpg), [Nebraska crop rows](https://commons.wikimedia.org/wiki/File:Nebraska_cropduster_1.jpg) and [grain bins](https://commons.wikimedia.org/wiki/File:Nebraska_grain_silo_RAAM_2015_by_Don_Ramey_Logan.jpg) show dark low crop edges, longer gentle slopes, silver bin groups and isolated tree lines.
* [Central Nebraska Platte](https://commons.wikimedia.org/wiki/File:Platte_River_in_Central_Nebraska.jpeg), [March roost](https://commons.wikimedia.org/wiki/File:11th_Place_-_March_Morning_on_the_Platte_River_(7371879846).jpg) and [crane migration](https://commons.wikimedia.org/wiki/File:Sandhill_Crane_Migration_(8156340258).jpg) informed the exposed bars, low skyline and staggered flight.
* [Seneca grassland](https://commons.wikimedia.org/wiki/File:Sand_Hills_Grassland_Near_Seneca,_Nebraska_07.jpg), [alkaline lake country](https://commons.wikimedia.org/wiki/File:Alkaline_Lakes_Area,_Nebraska_Sandhills_18.jpg), [a blowout](https://commons.wikimedia.org/wiki/File:Blowout_lg.jpg) and [the Niobrara at NE 7](https://commons.wikimedia.org/wiki/File:Niobrara_River_at_NE7_bridge.JPG) distinguish grass-covered folds and small pale scars from the more wooded river corridor.
* [South Dakota potholes](https://commons.wikimedia.org/wiki/File:Prairie_Pothole_Landscape_South_Dakota_-_53106527617.jpg), [glacial basins](https://commons.wikimedia.org/wiki/File:Barringer-Arial.jpg) and [Chase Lake, North Dakota](https://commons.wikimedia.org/wiki/File:Pelican_peninsula.jpg) show agricultural boundaries, narrow necks and vegetated spits interrupting open water.

## Rendering cost

Chromium 156 on Linux with Mesa llvmpipe via ANGLE. The table uses the renderer's submitted triangles and draws in the matched Balanced views. No change to resolution, FOV, camera path, fog culling distance, quality selection or simulation. Counts can vary while assets settle. Timing in this two-core software environment is unsuitable for device FPS or thermal claims.

| Seed 7 | Triangles on main | Heartland | Draws on main | Heartland |
| --- | ---: | ---: | ---: | ---: |
| Farm | 225,983 | 169,581 | 94 | 92 |
| Platte | 156,010 | 125,475 | 71 | 63 |
| Sandhills | 124,077 | 113,630 | 53 | 49 |
| Prairie | 143,887 | 137,825 | 72 | 70 |
| Dakota | 145,349 | 143,374 | 68 | 67 |

All five are below the 180,000 triangle and 100 draw review lines for these Balanced poses. Farm fell 25%. Its first pass reached 163,715. The final pass spent some of that saving on the leaf edges. These snapshots do not bound every frame. Near standing corn went from 126 to 36 triangles per stalk, far corn from 19 to 13, with unchanged 112-instance capacity. Heavy seed-head or rush clumps fall from at most 30 to 10 per Heartland tile. Smaller blades, cattle, wires, waterline cover and flights use the existing worker detail and opaque batches. No extra render target or per-frame scene allocation.

### Quality and close-ups

Each sheet shows the same running pose on Low, Balanced and High. The bottom row magnifies the same 160 × 155 pixel crop from main, the first revision and the final build. See [Farm](evidence/operation-heartland/farm.jpg), [Platte](evidence/operation-heartland/platte.jpg), [Sandhills](evidence/operation-heartland/sandhills.jpg), [Prairie](evidence/operation-heartland/prairie.jpg), [Dakota](evidence/operation-heartland/dakota.jpg) and the [full pose records](evidence/operation-heartland/poses.json). All 15 matched poses submitted fewer triangles. Low Farm went from 201,059 to 146,873. High Farm went from 251,194 to **183,045**, still a heavy view to check on hardware.

## Validation

* Node 24.22.3 with fresh `npm ci` installs. `npm test` passed all 67 test files. `npm run build` passed with the large-chunk warning. `npm run verify:production` checked all 326 files, 80,178,705 bytes, including 321 required files at 30,784,835 bytes. Manifest `bdf6f49e80466d2ef26f`.
* [Gauntlet parity](evidence/operation-heartland/parity.jsonl) from `node scripts/frontier-parity.mjs ../baseline` matched row and input digests and outcomes for two controlled coast-to-collision runs and 30, 60 and 120 minute simulations.
* [Terrain](evidence/operation-heartland/terrain.json) from `node scripts/terra-survey.mjs` measures all 15 territories. The additional [planting survey](evidence/operation-heartland/contacts.json) from `node scripts/heartland-contact.mjs` checked 75 Heartland tiles across seeds 7, 17 and 31. Downward rays from 129 trees, 1,998 crop instances, 573 clumps and 4,577 reeds all hit the rendered mesh. The largest positive gap was 4.14 mm, deepest insertion 41.1 mm. This checks pivots, not every leaf, wire or animal foot.
* The regional tests compare seam normals and colors, lane heights, crop density and triangle limits, deterministic packets, motion coordinates and index bounds. An initial assertion omitted the existing 8 mm render offset under the collision floor. The corrected test explicitly preserves that offset.
* [Lane survey](evidence/operation-heartland/rays.json) from `node scripts/forest-rays.mjs ../baseline 7 --heartland` tested 22,896 observations per checkout across both tree detail levels and left, center and right camera lanes. No blocked, clipped or never-visible hazard centers. Minimum modeled margin 0.804 s on both builds. Rays test tree triangles and the solid and detail batches. They exclude dive geese, independent animated instances and human contrast recognition.
* [WebGL context loss](evidence/operation-heartland/context.json) paused at the same tick through restoration. The resumed hunt reached seven slots. [Offline check](evidence/operation-heartland/offline.json) passed the simulated interruption, verified-file retry, corrupt-cache repair, disconnected launch, background pause, restart and local hunt persistence. The first SwiftShader attempt hit the 95-second wait for a field report. A scratch copy of the same runner used headed Mesa, default 150 s waits, 150 s readiness and 360 s report waits. Assertions and game code were unchanged. The recorded 3.78 s software restart exceeds the device target. This test does not exercise a hosted update or establish iPhone timing.

* Seed 31 reached 19,440 ticks and 7,419 m in running mode, executing 145 inputs. The last queued input fell just beyond the end of the clip. The recording peaked at 104 geometries and 21 textures, below 130 and 34. Zero simulation time was discarded under the stepped driver. Wall presentation averaged 956 ms with concurrent CPU rendering and screenshot capture. The 10 fps movie plays at simulated speed. The first recording stopped during a Cloud interruption. The delivered run was recaptured from the start in one session. This is a regional resource check, not a new full-route offline endurance measurement.

### Reproduction

Use sibling baseline and candidate directories with Node 24, Chromium and `FIELD_CHROMIUM` set, Vite production builds, and a local X display for Mesa. The following commands use local Guest fixtures. Use clean output directories. Repeat each pose capture for low, balanced and high on both builds. Repeat motion on both builds at requested offsets 150, 191, 218, 249 and 278.

```sh
FIELD_QA_OUTPUT=../final-balanced node scripts/phase-three-browser.mjs mesa wildcard balanced small film-capture frontier-pairs only=farm only=platte only=sandhills only=prairie only=dakota
FIELD_QA_OUTPUT=../after150 node scripts/phase-three-browser.mjs mesa wildcard balanced small film-capture hud cinematic-motion seed=17 from-seconds=150 seconds=4 film-fps=10
FIELD_QA_OUTPUT=../hunt node scripts/phase-three-browser.mjs mesa wildcard balanced small film-capture hud cinematic-motion seed=31 from-seconds=144 seconds=162 film-fps=10
FIELD_QA_OUTPUT=../context node scripts/phase-three-browser.mjs mesa wildcard balanced small context-check
FIELD_QA_OUTPUT=../install node scripts/production-browser.mjs offline-only small repair
python scripts/heartland-review.py .. docs/production/evidence/operation-heartland compare reel
```

Use `before-<tier>` and `final-<tier>` for poses. The optional `views` argument also reads the intermediate `pass1` Balanced captures. The intermediate images are preserved in the overview. The comparison reads `ref17` for the farm control, `ref<offset>` for the other controls and `after<offset>` for Heartland.

## Integration with Ozark Majesty

[Assignment 13, PR #82](https://github.com/bladunk/Retriever-Run/pull/82) landed on main at `4676cde4c2a43cbc17735f59c8aabf75547362f1`. The Heartland worktree incorporated that parent in `77c1e8f`. No peer checkout or branch was modified. The landing affected six common files and produced three conflicts, all resolved on the draft branch.

| File | Combined behavior |
| --- | --- |
| `src/landforms.js` | Limestone calls Ozark's valleyFloor. The five central cases call plainsHeight. |
| `src/terrain-geometry.js` | Ozark gravel and bluffs and the Heartland banks use their own region guards. Both run before the packet merge. Both stand selections are retained. |
| `scripts/forest-rays.mjs` | Preserved Ozark's 114–156 s and Heartland's 150–300 s survey windows and their row filters. Both test the solid and detail batches. The southern survey remains available independently. |
| `src/terrain.js`, `src/migration-landscapes.js`, `scripts/phase-three-browser.mjs` | Clean text integration retained the program warmup, palettes and capture telemetry. |

### Checks on the combined build

* GitHub's Node 22 build job passed on `77c1e8f` including a clean install, full tests, production build and manifest check. Deployment was skipped. Local `npm test` on Node 24 passed all 68 test files with zero skipped or cancelled. Local production build `74095e0` verified 326 files, 80,187,889 bytes, 321 required files, 30,794,019 required bytes, manifest `b90e14205ed52422667d`.
* Compared each property of `buildTile(i,7)` with a separate source copy of merged main from `ceil(ozark.marker/30)` while the tile center preceded the farm marker. All 24 packets matched exactly. [Planting checks](evidence/operation-heartland/combined-contact.json) passed across the same 75 tiles on three seeds. After the new transition there were two more samples, 7,279 total. All hit the ground and the maximum gap was 4.14 mm.
* Rechecked all three lanes and both canopy settings with seed 7 against merged main. [Ozark window](evidence/operation-heartland/combined-ozark-rays.json) had 6,744 observations per checkout. [Heartland window](evidence/operation-heartland/rays.json) had 22,896, with identical results to the original run. No blocked, clipped or never-visible centers. To reproduce, run `node scripts/forest-rays.mjs ../oz-main 7 --ozark` and repeat with `--heartland`. The local rerun used a scratch acceleration that grouped triangles in cells with exact bounding boxes before the same double-sided ray tests.
* [Combined transition](evidence/operation-heartland/handoff.mp4) and [trace](evidence/operation-heartland/handoff.json) repeat seed 31 in Balanced portrait at 144–156 s. The run executed 11 inputs across 1,440 ticks and continued through the first tractor. It reached 80 geometries and 20 textures with zero discarded simulation time. Reproduce with the continuous capture command above and `seconds=12`.
* The [combined Farm view](evidence/operation-heartland/combined-farm.png) at 163 s on seed 7 [measured](evidence/operation-heartland/combined-farm.json) 168,213 triangles and 91 draws at Balanced, 320 × 568 with all seven tiles. The left log and right rock frame a clear center lane in heavy rain. The next row is harder to distinguish through the haze.
* [Combined offline check](evidence/operation-heartland/combined-offline.json) passed with the same Mesa setup and extended waits. Interrupting the Labrador download triggered retry. The game reused verified files, replaced a damaged cache entry, launched disconnected on build `74095e0`, paused in the background and preserved the local hunt count. Software restart took 2.20 s and disconnected launch took 9.53 s. These times still require physical hardware comparison.

## Ownership and recovery

* Shared hooks are in `landforms.js`, `terrain-geometry.js`, `terrain.js`, `migration-landmarks.js`, `migration-landscapes.js` and `corn.js`. Region-only work lives in `src/heartland/`. Two QA scripts gain a bounded regional survey or a longer capture limit. No change to camera, lanes, challenge director, collision, ranked data, saves, service worker, backend or release ledger.
* Leave the draft unmerged to keep production unchanged. If a later approved integration needs rollback, revert the entire Heartland change set on a fresh branch, rebuild and verify the offline pack, then rehearse save restoration and cache recovery before release. No account, reset or migration is required.

## Physical iPhone acceptance still required

1. Back up a disposable local save. Record model, iOS, battery, thermal state and build. Start Safari cold on Auto with diagnostics and repeat warm without recording.
2. Swipe through all lanes, jump and slide around gate, tractor, stream, goose and low timber cues, especially during the Platte opening, windmill approach and wetland glare. Check the dog, hooves, tank, fence, crop bases and emergent plants against the ground.
3. Compare Low, Balanced and High, then Auto under sustained heat. Inspect weak frames at the first farm, crane entry, Sandhills ridges and Canada handoff. Record frame percentiles, long tasks, discarded time, draw, texture and geometry peaks.
4. Finish a hunt, restart, background and resume, download and reopen offline, test interrupted update recovery on a private fixture and verify old progression survives. Compare with the same route on main. Owner artistic and device approval are separate gates.
