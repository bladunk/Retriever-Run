# Operation Northern Frontier · Assignment 15

[Draft 83](https://github.com/bladunk/Retriever-Run/pull/83) targets main directly. Codex owns the changes on `codex/northern-frontier-15`. Base `7424bc944f0de39f57399a36e42def2c915152dc` includes Ozark Majesty and Heartland. Runtime `bb29bad` retains RC.14.0. No version bump, release, hosted writes or competitive changes.

## What to review

[Moving comparisons](evidence/northern-frontier/comparison.mp4) · [Matched inputs](evidence/northern-frontier/matched.json) · [Detail crops](evidence/northern-frontier/detail.jpg) · [Evergreen close-ups](evidence/northern-frontier/canopy.jpg) · [Basin in motion](evidence/northern-frontier/basin.jpg) · [Alpine studies](evidence/northern-frontier/labs.jpg)

Except for explicitly marked studies, these are production Vite builds, Chromium WebGL2 on Mesa llvmpipe in a private localhost Guest fixture. The portrait camera, running Labrador, three lanes, HUD and the live hazard director are in use. Diagnostic overlays and callout toasts are suppressed. Inputs are scripted at 120 Hz, with one screenshot after each 12 ticks. Playback at 10 unique frames per second shows simulation pace. Capture requires much longer in software and cannot establish device frame rate or touch latency.

### Regional study and decisions

| Reach | Photographic observation | Check in the chase camera |
| --- | --- | --- |
| Manitoba | [Delta Marsh](https://en.wikipedia.org/wiki/Delta_Marsh) and [Oak Hammock](https://en.wikipedia.org/wiki/Oak_Hammock_Marsh) have long, low horizons, reed islands and broken lines of migrating birds. | Past Dakota, the shallow pockets merge into broader sky reflections. Two goose groups fly over open water near 316 s. The formation uses the existing migration slot and triggers no discovery, call or reward. The reed heads and floating leaves are simplified. |
| Saskatchewan | The [aspen parkland](https://en.wikipedia.org/wiki/Aspen_parkland) and [Prince Albert](https://en.wikipedia.org/wiki/Prince_Albert_National_Park) views show closed stands on rolls with grass openings, contrasting trunks and small, still lakes. | Raised rolls and warm aspen crowns alternate with cooler birch. The strongest change is the long view between stands. Meadow margins can still look evenly planted. Existing rural buildings remain. |
| Boreal | [Canadian boreal forest](https://en.wikipedia.org/wiki/Boreal_forest_of_Canada) shows uneven needles and narrow dark crowns standing above nearly black water. | Walk the eye from the fern and moss shoulder to spruce, pale birch and the lake. The shore opens first on the right, then on the left. Retained the existing moose, eagle and waterfowl encounter tables. Fog can flatten the back row. |
| Foothills | [Alberta mountain forests](https://en.wikipedia.org/wiki/Alberta_Mountain_forests) and [Kananaskis](https://en.wikipedia.org/wiki/Kananaskis_Country) show lower timbered benches against much taller bedded faces. | A fast channel shifts between gravel shelves. The rolling shoulder rises toward a western exposure about 535 m into this reach. Tree height falls off with elevation. The first distant range remains visible on bends. |
| Mountain | [Banff](https://en.wikipedia.org/wiki/Banff_National_Park), [Jasper](https://en.wikipedia.org/wiki/Jasper_National_Park), [Lake Louise](https://en.wikipedia.org/wiki/Lake_Louise_(Alberta)), [Moraine Lake](https://en.wikipedia.org/wiki/Moraine_Lake) and the [Icefields Parkway](https://en.wikipedia.org/wiki/Icefields_Parkway) show pale opaque water, long structural ledges, dark cliff bands and snow concentrated in gullies. | At 429–432 s a rock wall and lake frame opposite sides. The later exposure changes sides, then a second open shore carries the view toward 450 s. No camera script, pause or finish trigger. The gravel shallows give way to glacial color, with the existing reflected horizon shared between sky and water. |

### What survived the experiments

[Horizon](HORIZON.md) shows the power of deep cover against a bright lake. It submitted 1,810,123 triangles in the experimental alpine scene. [Waterworks](../../tools/waterworks/REPORT.md) reached 1,288,003 with a planar mirror and 159,071 in its mobile probe study before live gameplay. The lab sheet labels these landscape cameras separately. Their composition and resolution differ from the narrow portrait view. The production approach keeps the lake color, depth extinction, shoreline refraction, flow normals, reflected sky and layered snow. It cannot reproduce a live planar reflection of every cliff, tree or moving animal. No additional mirror pass or waterfall was introduced.

The baseline showed flat forest cards, twin water strips, sharp white rock props and repeated chains of firs. The first pass widened the water, added paired shelf and cliff geometry and replaced the conspicuous conifer cards with stable three-dimensional stands. The moving view at 430 s exposed an unintended result. Tall smooth white ridges hid the best part of the alpine plate, and a cabin projected into the basin. The second pass lowered the middle ridges, sampled rock detail from the loaded horizon atlas, reduced the tall rockslide props, kept winter cabins off flooded ground and separated water from the snow shelf. The snow now favors flatter ledges and the bank retains more exposed vegetation. Shaded silhouettes and ambient haze can still obscure rock grain, particularly during aurora weather. The large background is still a plate with limited parallax. The world-ray bearing does not rotate with steering.

### Runtime contracts

* Landforms, Northern Relief, Northern Banks, the terrain worker packet builder and field materials use absolute metre coordinates at both copies of a tile boundary. The collision floor through ±3.08 m is unchanged. Tilted strata and local wet-edge details merge into existing opaque and fading batches.
* Forest Models, Living Tree and Terrain keep two instanced stands per tile, with the outer form chosen once. The same tree is never swapped mid-turn. The crown cap and depth-writing cutouts remain. No new terrain textures, packet fields or service-worker schema.
* Frontiers use existing per-tile seeded streams. Nine historical Endless climates last 570 m each and repeat after 5,130 m, roughly three minutes at entry speed. The newly independent 1,370 m lake and 1,810 m outcrop intervals shift the compositions across this repeat. Some combinations recur and the distant source art remains recognizable. The existing score clock, controls and course continue across the boundary.
* No changes to Labrador assets, inputs, course RNG, score, competitive replay, accounts, backend services, save schema, adaptive thresholds or release settings. [Asset register](ASSET_LICENSES.md#assignment-15--operation-northern-frontier).

## Verification

Node 24.22.3, locked npm install, `npm test` passed all 69 test files with no skips, cancellations or failures. `npm run build` and `npm run verify:production` passed for build b78ac8a, manifest `52f05a100dbf39d93773`. There are 326 files totaling 80,198,688 bytes, with 321 required files totaling 30,804,818 bytes and a 146,809-byte shell. The existing Vite chunk warning remains. The local build label comes from the project configuration. Use the manifest and source SHA to distinguish captures.

* [Three-lane survey](evidence/northern-frontier/rays.json) sampled seed 7, 295–480 s, Comfort, 390 × 844, both canopy settings. Each checkout had 25,326 projected samples, zero blocked centers, zero clipped and zero never visible. This is a conservative ray test through tree triangles and opaque and detail bank packets, including alpha-card rectangles. It excludes moving goose hazards and does not certify the complete animated silhouette or detached encounter props.
* [Contact](evidence/northern-frontier/contact.json) sampled 75 tiles, seeds 7, 17 and 31. All 6,217 trees, reeds and shore grass roots hit packed ground, maximum positive gap 1.34 mm and deepest embed 46.21 mm. This does not measure each individual loose stone, leaf or wildlife foot.
* Northern tests cover the playable floor, wet shelf, shared cliff seams, interval continuity, seeded packets and bounded outer crowns. Each regional still is a warmed, seven-tile pose. Counts in motion include streaming and differ from fixed views.
* [Gauntlet replay parity](evidence/northern-frontier/parity.json) compared the SHA-256 row and input trace digests, spawns, final pose, contact, score, results and metrics to a separate checkout of main. Coasting at 425 and 451 seconds produced matching terminal contacts. The 30, 60 and 120 minute simulations matched through their requested duration. The two-hour run covered 209,511 m with score 274,035. These are local deterministic simulations. No signed submission, hosted write or two-hour GPU claim.
* [Offline recovery](evidence/northern-frontier/offline.json) deliberately interrupted labrador.glb, retried from verified files, corrupted one cached audio file and repaired only that file. The fixture relaunched offline, backgrounded, resumed, recorded exactly one run and reached the final Kennel item. Local Mesa needs extended startup waits. The test's assertions and runtime budgets remain in force.
* [Three consecutive short hunts and context restoration](evidence/northern-frontier/restart.json) used the ordinary opening, seed 7 and Balanced. Geometry peaks were 57, 58 and 60 with no discarded ticks. Final program counts rose from 22 to 24 as wildlife residency grew from one rig to two. All remained bounded in this sample. A longer soak is needed to establish a plateau. Context loss and restoration held the hunt paused at tick zero until explicit resume. The next sample was running at tick 62 with seven tiles.

### Matched rendering costs

[Original counters](evidence/northern-frontier/poses.json) · [Low, Balanced and High](evidence/northern-frontier/tiers.jpg). Each link in the table shows the same point, seed 7, weather, gear and preset. Values are draws / submitted triangles. The first pass was a working build, recorded as `1b72048`. Its focus was the lake and tree treatments. The second pass concentrated on the mountains. The last two rows check the beginning of Endless.

| Balanced, 320 × 568 | Main | First pass | Final | Final geometries / textures |
| --- | ---: | ---: | ---: | ---: |
| [Manitoba 313 s](evidence/northern-frontier/manitoba.jpg) | 62 / 149,443 | 56 / 137,365 | 56 / 137,365 | 51 / 22 |
| [Parklands 343 s](evidence/northern-frontier/parklands.jpg) | 69 / 195,081 | 68 / 168,762 | 68 / 168,762 | 62 / 19 |
| [Boreal 373 s](evidence/northern-frontier/boreal.jpg) | 63 / 193,018 | 59 / 130,069 | 59 / 129,652 | 58 / 17 |
| [Foothills 403 s](evidence/northern-frontier/foothills.jpg) | 64 / 179,411 | 61 / 143,799 | 61 / 142,213 | 58 / 17 |
| [Mountain 433 s](evidence/northern-frontier/mountain.jpg) | 76 / 176,798 | 70 / 147,564 | 69 / 146,236 | 56 / 16 |
| Endless 461 s | 62 / 160,513 | — | 60 / 137,304 | 57 / 24 |
| Endless 480 s | 60 / 159,614 | — | 53 / 123,378 | 55 / 21 |

The most expensive fixed pose is now Parklands, 11,238 triangles below review. Boreal falls by 32.8% and Mountain by 17.3%. The strongest visual tradeoff in Boreal is a flatter back row in fog. At the first Endless pose textures rose from 21 to 24. Counts can change with asynchronous wildlife residency and do not measure VRAM. All captures retained a 320 × 568 drawing buffer at DPR 1. No quality preset was modified.

| Scene | Low | Balanced | High |
| --- | ---: | ---: | ---: |
| Boreal 373 s | 53 / 104,618 | 59 / 129,652 | 61 / 144,829 |
| Mountain 433 s | 64 / 128,469 | 69 / 146,236 | 74 / 162,623 |

The six moving pairs use seed 17. Each lasts three seconds. Start times were 314.5, 347, 379.5, 409.5, 429 and 453 s. Matching includes inputs, executed count and terminal simulation state. The candidate's 180 samples peak at 70 draws, 155,642 triangles, 70 geometries and 20 textures. Both builds peaked at 70 geometries in these six clips. In the Boreal clip textures rose from 16 to 20. Only the candidate recorded per-frame draws and triangles in these short takes.

## Physical iPhone acceptance and Assignment 16

- [ ] Record phone model, iOS, Safari or installed mode, available space, build and manifest. Keep a recoverable build and backup of a test save. Verify cold setup, warm return, offline update, an older save and rollback before any release.
- [ ] Check all three lanes during the Dakota handoff, first flock, approach to the spruce lake, foothills bend, bright shore and 450 s changeover. Include big geese, low logs, jumps and slides in rain, fog and aurora. Check reduced motion, touch and portrait safe areas.
- [ ] Inspect thin branch edges, snow shimmer, reflected shoreline alignment, cliff seams, trees meeting the ground and the stability of distant ranges while steering. Compare Low, Balanced, High and Auto under the same seed and weather.
- [ ] Repeat with Safari diagnostics after warmup and a sustained Endless session. Record frame intervals, shader waits, texture and geometry peaks, thermal changes, tier changes, memory pressure, background recovery and ten restarts.

For Assignment 16, prioritize device stalls and costly streamed frames. Use the recorded timestamps before changing detail budgets. Inspect oblique views of the far forest and the limited mountain parallax. Consider an occlusion-aware distant ridge and a localized cascade only with measured headroom. Preserve the accepted shoreline, tree and worker contracts. No progression or Endless rewrite is needed.

The runtime is confined to the terrain, bank, forest, horizon and incidental scenery modules in src. Tests, capture utilities, this report, licensing and the production ledger are the other owned paths. If rejected, leave the draft unmerged. For integration rollback revert the feature as one unit to the reviewed main revision, rebuild, verify the manifest and repeat the offline and replay checks. No data migration or server rollback is required.

## Reproduction

Use separate locked installs for the candidate and main `7424bc9`. The commands below use a Bash shell, Chromium, Mesa with an X display, Python with Pillow and NumPy, DejaVu Sans and FFmpeg with H.264 and AAC. Set `main` to the other checkout. Keep outputs separate. Use only local fixture data.

```bash
npm ci
npm test
npm run build
npm run verify:production
main=../main
node scripts/frontier-parity.mjs "$main"
node scripts/forest-rays.mjs "$main" 7 --northern
node scripts/heartland-contact.mjs --northern
export FIELD_CHROMIUM=/usr/bin/chromium LP_NUM_THREADS=2
review=$(mktemp -d)
northern_capture() {
  FIELD_QA_OUTPUT="$review/$1" node scripts/phase-three-browser.mjs mesa wildcard small film-capture "${@:2}"
}
views=(frontier-pairs only=mountain only=foothills only=boreal only=parklands only=manitoba only=alpine-0 only=alpine-1)
FIELD_SOURCE="$main" FIELD_BUILD="$main/dist" northern_capture main balanced "${views[@]}"
northern_capture final balanced "${views[@]}"
for tier in low high; do northern_capture "$tier" "$tier" frontier-pairs only=mountain only=boreal; done
film=(balanced hud cinematic-motion motion-costs film-fps=10)
for pair in 310/314.5 340/347 379/379.5 409/409.5 428/429 452/453; do
  start=${pair#*/}
  args=("${film[@]}" seed=17 seconds=3 from-seconds="$start")
  FIELD_SOURCE="$main" FIELD_BUILD="$main/dist" northern_capture "b${pair%/*}" "${args[@]}"
  northern_capture "a$start" "${args[@]}"
done
northern_capture fullrun "${film[@]}" seed=31 from-seconds=293 seconds=165
northern_capture restarts balanced restart-cycle cycles=3
northern_capture context balanced context-check
FIELD_QA_OUTPUT="$review/recover" node scripts/production-browser.mjs mesa small offline-only repair
git show HEAD:docs/production/evidence/horizon/rockies.webp > "$review/horizon.webp"
python scripts/northern-review.py "$review" compare score hunt journey
```

The assembly script writes into this report's evidence directory. Use a disposable checkout for regeneration. `poses` and `studies` also consume the first working build's archived views (`pass` and `cycle`). The checked-in tables and sheets preserve those measurements and images. They are historical development samples and cannot be regenerated from the final code alone. A neutral start may be selected up to nine seconds past a request. Confirm the exact start in each take before comparing.
