# Operation Changing Seasons · Assignment 16

[Draft #84](https://github.com/bladunk/Retriever-Run/pull/84) goes directly to main. Codex owns `codex/changing-seasons-16` from `325189ee7a0df0dd9c57270f44891c72e52772b5`, the merge of #83. Final runtime and tests at `65b66fe`, initial capture and survey tooling at `239e480`. The package remains RC.14.0. [Provenance](ASSET_LICENSES.md#assignment-16--operation-changing-seasons)

## Review footage

[90-second highlights](evidence/changing-seasons/highlights.mp4) · [Full migration](evidence/changing-seasons/migration.mp4) · [All 15 crossings side by side](evidence/changing-seasons/comparison.mp4) · [Weather](evidence/changing-seasons/weather.mp4) · [Extended Endless](evidence/changing-seasons/endless.mp4)

[Route overview](evidence/changing-seasons/passage.jpg) · [Nine bands and the return](evidence/changing-seasons/bands.jpg) · [Art passes](evidence/changing-seasons/iterations.jpg) · [Iteration costs](evidence/changing-seasons/iterations.json) · [Low through Auto](evidence/changing-seasons/tiers.jpg) · [Corrected Ozark approaches](evidence/changing-seasons/ozark.mp4)

The full film follows seed 31 from launch to 460 seconds. The extended film continues the same take from 450 to 635 seconds, overlapping by ten seconds. At 449.9, 450.0 and 450.1 seconds the score advances 23,504 → 23,506 → 23,509. Stage 30 becomes Endless over the same snow, advancing trail and glacial lake. The highlight reel takes six seconds from each territory. The uncut run precedes a [four-tile woodland correction](#revision-boundary-and-verification). The separate Ozark film shows those two approaches on the corrected runtime.

The runner remains active at 16,964.56 m with a displayed score of 29,554. The fixture dispatched 558 of 558 guided key inputs and recorded 76,200 ticks without discarded time. The nine-band sequence turns over near 626.6 s. High-country snow spans the first and second glacial shore on this seed, but the first opens on broad water and the second on a cliff, evergreens and a narrower channel. Drifting snow gives way to partly cloudy skies through much of the middle. The 57.8-second partly cloudy stretch and returning mountain profile show where repetition is still visible.

The comparison pairs 30 frames around each crossing. Main on the left starts locally at a neutral pose. The right side follows the continuous run. Every pair matches seed, route clock within 2 ms and distance within 5 cm. Score, discovery history, camera settling, signs and streamed resources can differ. [Matched windows and counters](evidence/changing-seasons/matched.json) record both sides.

## Review method

Chromium WebGL2 using Mesa llvmpipe in local Guest practice, portrait 320 × 568 at DPR 1. The HUD, live course, Labrador and original chase camera are enabled. The harness hides diagnostic overlays, callouts and patch toasts. Every 12 fixed ticks yield one unique screenshot. The silent films play at simulation pace, ten frames per second. Capture includes GPU readback and competes with other checks on a two-CPU machine. Presentation intervals here cannot establish phone frame rate, heat, touch response or sustained battery life.

## Transition register

Sorted by review priority. Clock values are route seconds. Terrain contacts and input-window checks supplement the camera review. The row time marks the announcement. The game continues through it.

| Priority | Crossing | Main observation | Treatment and residual risk |
| --- | --- | --- | --- |
| 1 | Platte → Sandhills → Potholes, 210 / 240 | Snow starts over dry yellow dunes and persists through the windmill. | The plains draw from clear, broken cloud, rain, wind and grey skies. The water channels can still run in parallel. |
| 1 | Parklands → Boreal, 360 | Gold gives way to a dark block of spruce. Oblique outer stands are especially heavy. | Aspen, black spruce and birch share the boundary. The forest remains dense on either side of its lake opening. Check the existing straight snowline encounter near 372. |
| 1 | Boreal → Foothills → Rockies, 390 / 420 | The atlas asserts itself quickly. The storm label persists into the glacial basin, with few drops when ground frost is high. | Slower sky transition, cloud-dependent separation and a closer wooded ridge. Watch the light cliff end near 405. Distant peaks are still identifiable artwork. |
| 2 | Gulf → Cypress → Delta, 30 / 60 | Water opens under tall trunks and the dark canopy ends quickly. | Retain the authored swamp stand and blend moisture, sun and reed color. The planting density still changes by tile. |
| 2 | Delta → Timber → Ozark, 90 / 120 | The river changes from dark woodland to bright gravel. Rain and damp ground can be hard to separate. | Longer ambient approach, mixed oak fringe, explicit ripple intensity from rain. Shiny shoulders need native review. |
| 2 | Ozark → Farm → Platte, 150 / 180 | A strong change in canopy height, then a sudden broad sky above harvested land. | Blend tree scale and seasonal color toward cottonwoods. Existing crop maturity and harvested rows remain intact. |
| 2 | Potholes → Dakota → Manitoba, 270 / 300 | Similar wetland silhouettes, sleet followed by a recurring sunrise. | Lake mist, wind and cool cloud can arrive independently of the signs. Reed patches follow the ground palette. |
| 2 | Manitoba → Parklands, 330 | Warm stands rise quickly beyond the cold open marsh. | Willow and aspen share the margin. Broken amber patches lead into the golden canopy. |
| 2 | Rockies → Endless, 450 | A familiar snow plate persists through repeated shorelines. | Carry the front through the handoff. Melt and ice now change frost and water color on the existing nine-band clock. |

## Rendering decisions

* The original eight-state cycle repeats every 272 seconds and the old alpine loop every 148. The running game now samples a visual hash of the hunt seed and a 27-second interval. Geographic weights favor fog and showers over wet lowlands, wind across open country and snow in the north. Adjacent cells crossfade for 11–17 seconds with staggered starts. The old unseeded weather function remains for historical surveys. Discovery probabilities, timing and awards for aurora and sunbreak are unchanged.
* A twelve-second transition carries light, water tint, the atlas and ambient sound across the existing seven-second soil transition. The original floor, signs and 30-second chapter boundaries remain. Plant heights, reed color and autumn tint sample planted metres. Five mixed woodland edges use the existing two stand batches. Crops, stream hazards and encounters retain their original generation.
* Cloud cover cools the sky and modulates the Labrador's shared directional light. The ground receives a moving pool of shade above Low. Existing wet albedo and roughness, vegetation flex, snow exposure and water normals do the surface work. Bank ripples respond to rain separately from soil moisture. Drift follows the current fall. Wave phase no longer accelerates with elapsed time when the wind changes. No rain or snow draw when dry.
* Rain was faint in the first Timber pass. The first mountain pass lost small flakes against the light rock and HUD. The second pass narrows the precipitation volume, raises opacity slightly and increases point size while retaining all particle caps. Review the near lanes before any further density increase.
* The nearer of the two existing ridge meshes moves to 72% of its original depth with a proportionate scale and fixed lateral world origin. Both meshes retain the terrain-driven exposure, and cloud now softens the plate and ridges. A third layer would add overdraw in precisely the narrow opening that was lost during Assignment 15. No third mesh, reflection pass, new texture, shadow map or weather program variant was added. Steering and camera code are unchanged.
* Endless retains nine 570 m bands, 1,370 m lake and 1,810 m outcrop intervals. The independent seeded fronts and local thaw break lockstep. A front can persist across successive bands, and relative band timing changes with pace. This is an optical treatment, with no simulated accumulation, drivable ice or weather penalties.

### Geographic weights

[4,096 seeds per checkpoint](evidence/changing-seasons/fronts.json) sample the incoming front by name before the blend and discovery overlays. At 27 s, 17.3% target morning fog. At 81 s, 32.7% target light rain and 15.6% heavy rain. At 162 s, 33.9% draw wind. There is no snow option in the plains. At 351 s, 16.7% draw light snow and 16.1% sleet. At 405 s, 24.7% draw mountain snow and 24.5% a sunbreak. These weights are art direction. Actual screen time also depends on the departing front and its duration.

## Performance investigation

The [previous record](NORTHERN_FRONTIER.md#what-changes-in-motion) shows 63 of 1,650 samples over review. The terrain integrator already slices packet installation and gates incomplete tiles. A wide bounding sphere still admits whole groves behind the runner. [Reference-camera isolation](evidence/changing-seasons/stands.json) reconstructs the same Balanced trees at the three suspect distances from main. It uses a centred Comfort camera and isolates submissions from the two stand batches. These values are separate from the actual moving-frame totals.

| Seed / seconds | Before | After visibility test | Avoided triangles |
| --- | ---: | ---: | ---: |
| 31 / 342.2 | 39,151 | 30,139 | 9,012 |
| 31 / 368.2 | 48,510 | 27,018 | 21,492 |
| 7 / 613 | 20,085 | 8,334 | 11,751 |

Each slot retains the original planted order and preallocated bounds. The frustum rejects individual off-camera crowns, crops, tuft and reed instances. Local boxes include the shader's maximum wind lean before rotation and scaling. A change in visible membership updates the compacted instance attributes. The tradeoff is extra bounded CPU memory, frustum tests and matrix/color uploads on turns. No model decimation, tier, drawing-buffer or residency limit changed. Recheck the tradeoff with a GPU trace on hardware.

### Moving cost comparison

[Peak chart](evidence/changing-seasons/budget.png) · [Inputs and regional totals](evidence/changing-seasons/run.json) · [Every frame](evidence/changing-seasons/frames.csv)

| Seed 31 Balanced | Main triangles | Changing Seasons triangles |
| --- | ---: | ---: |
| Parklands at 342.2 s | 193,690 | 167,403 |
| Boreal at 368.2 s | 199,700 | 158,398 |
| Samples above 180,000 in 293.1–458.0 s | 63 / 1,650 | 0 / 1,650 |

Across all 6,350 frames the median is 62 draws and 129,584.5 triangles. Peaks are 87 draws, 185,269 triangles, 116 geometries, 26 textures and 33 programs. Zero samples crossed 100 draws or the 130-geometry and 34-texture limits. The 1,850 Endless frames peak at 167,449 triangles near 580.1 s. The instrumented capture averaged 1.1 FPS wall-clock with per-frame readback, other CPU work and intentional holds. The video plays at simulation speed.

Boreal now peaks at 164,407 at 367.1 s. In the repeated northern window, calls peak at 78, geometries at 116, textures at 24 and programs at 33. Assignment 15 started locally at 293 s and peaked at 100 geometries and 18 textures. This run carries the prior migration's resident resources. The sky, earlier inputs, animation phase and asynchronous uploads also differ. The stand isolation above controls for those differences.

Over the 450 matched frames, main exceeded review 30 times, the candidate zero. These short clips miss other peaks. Earlier in the route **26 samples still exceed 180,000**. The Gulf accounts for 14 with a peak of 185,269 at 9.7 s, Cypress for one at 180,279 at 43.7 s and Ozarks for 11 with a peak of 184,643 at 129.9 s. Those times are outside the late woodland correction. Leave the review threshold in place.

## Physical iPhone and release acceptance

- [ ] Keep a recoverable build and a test-save backup. Record model, OS, browser or installed mode, manifest, free space, battery and starting temperature. Repeat a cold download, warm offline return, interrupted update, old-save upgrade and rollback.
- [ ] Compare Low, Balanced, High and Auto on the same route. Use touch in all lanes, with Comfort and reduced motion. Check geese, slide clearance, branch cues, puddles and wet shoulders through mist, rain, snow and aurora before the final viable input.
- [ ] Watch tree contact, bank joins, edge shimmer, the 372 s drifts, 405 s cliff and the atlas on sharp bends. Verify 450 s score, sound, announcement and lane continuity.
- [ ] Record p50/p95/p99 intervals, compilation stalls, texture uploads, memory pressure, draws, geometry and heat near 342.2, 368.2 and 613 s. Repeat after ten restarts, background recovery and multiple Endless loops. Keep the 130 geometry and 34 texture ceilings and the Balanced review thresholds.

## Handoff

No merge, deployment, public release, live account, backend writes or competition activation. GitHub accepted the 55.83 MiB migration file with a size advisory. All review media stay under documentation, outside the game build. Leave the draft unmerged to withdraw. If accepted and later reverted, revert the change as one unit on a new branch, rebuild and repeat manifest, offline, save and deterministic replay checks. There is no server or data rollback. Recheck main and combined evidence before integration.

## Weather and graphics review

[Five weather passages](evidence/changing-seasons/weather.mp4) · [Daylight and aurora](evidence/changing-seasons/weather.jpg) · [Four presets](evidence/changing-seasons/tiers.jpg) · [Inputs, resource peaks and WebGL calls](evidence/changing-seasons/tiers.json)

Each passage in the short edit lasts three seconds. Clear Timber (seed 9, 98 s), foggy Cypress (31, 43.5 s), Timber downpour (1, 103 s), alpine snow (31, 438 s) and the aurora discovery (6, 436 s) are running HUD captures. The Cypress segment comes from the continuous run. The others begin at neutral local starts. These are seeded conditions, with different lane layouts across seeds. The preset comparisons repeat exactly the same time and seed within each row.

| Peak of 30 frames | Low | Balanced | High | Auto |
| --- | ---: | ---: | ---: | ---: |
| Heavy rain, draws / triangles | 68 / 141,958 | 75 / 170,912 | 80 / 207,377 | 75 / 170,912 |
| Mountain snow, draws / triangles | 55 / 104,990 | 60 / 126,788 | 64 / 139,613 | 60 / 126,788 |

High submits more than 180k in Timber. Auto tracked Balanced on these short shots. All eight clips peak at or below 73 geometries and 23 textures. Rain and snow use one line or point draw per active type, with two possible during sleet. Neither contributes triangles. For the .36/.68/.95 weather budgets, full rain caps are 151/285/399 streaks. A .83 alpine shower caps at 65/124/173 points. Reduced motion keeps the .34 budget. Geometry and overdraw elsewhere still dominate. Different regional scenes do not isolate weather GPU time.

The rain trace includes startup. Balanced issued 52 shader compilations, 26 links and 100 texSubImage2D calls including dynamic updates. The longest observed program-log wait was 2,118 ms and a texture update took 1,817 ms. High reached 5,080 ms on a program query. The traced software driver was contending with other work. A blocking call can include pending GPU work. Do not infer shader execution time, bytes resident or a comparable iPhone stall. Preserve asynchronous preparation and worker integration. Review first-use waits on device before adding any new material or render pass.

## Revision boundary and verification

The uncut capture began on `0426133`, build `66c529e`, manifest `1e71734c5e77bea153b8`. While it ran, the Ozark hardwood test caught an out-of-region tree in the incoming stand. It was the sole failure among 70 test files. The final runtime `65b66fe` restricts the mixed bottomland oak stand to the Timber side and cottonwood to the Farm side, restoring the original 400-triangle cap on Ozark outer crowns. Only templates on tiles 79, 80, 102 and 103 differ in the running scene. Neither the recording nor its counter series has been spliced to hide that distinction.

[Corrected Ozark entry and exit](evidence/changing-seasons/ozark.mp4) · [Correction inputs and counters](evidence/changing-seasons/ozark.json). These two ten-second HUD runs at 116 and 144 s use the final runtime. They peak at 157,055 and 152,590 triangles respectively. Both keep the existing three lane floor and signed course. The new test covers both sides of the valley. The original valley test remains unchanged.

The clean full rerun of `npm test` passed all 70 test files with no failures, skips or cancellations. Node 24.22.3, Chromium and locked npm install. `npm run build` retained the existing Vite chunk-size warning. `npm run verify:production` passed for build `5bd72d3`, manifest `e7272430936166b039c2`, 326 files, 80,202,831 bytes. The required pack is 321 files and 30,808,961 bytes. The shell is 146,809 bytes.

* [Regression results](evidence/changing-seasons/regression.json) include 10,000 seeded sessions and 100,020 obstacle windows spanning 3,334 seeds. Both stress commands passed. These are local simulations.
* [Lane survey](evidence/changing-seasons/rays.json) compared seeds 7, 17 and 31 using both tree settings, each Comfort lane, 390 × 844 and the first 480 seconds. Both builds returned 178,866 samples, zero clipped and 168 blocked. The 12 never-clear observations are two seed-17 creeks in Platte repeated in each lane and detail setting. The test includes solid and detail packets and the transparent areas of leaf cards. It excludes diving geese, moving animations and weather contrast.
* [Creek follow-up](evidence/changing-seasons/streams.json) retains those original flags. Rows 126 and 139 at 182.98 and 198.72 s intersect flat layer-9 litter cards 7.25 and 7.46 cm above the datum. The survey's fixed 7 cm targets were under them. A second pass projects the same lane point onto the actual water triangles at 9.87 and 10.25 cm. All 498 observations of the six Platte creeks were clear on each checkout, with at least 0.860 s modeled input margin. [Approach frames](evidence/changing-seasons/streams.jpg) · [Both jumps](evidence/changing-seasons/streams.mp4). This cross-check does not alter collision or discard the original measurements.
* [Contact rays](evidence/changing-seasons/contact.json) used seeds 7, 17 and 31 over 225 tiles. All 19,045 sampled roots hit packed terrain, with at most 4.14 mm positive gap and 46.21 mm embed. The samples include trees, crops, rushes and reeds. [Terrain survey](evidence/changing-seasons/terrain.json) covers the 15 regions separately. Neither measures individual stones or moving feet.
* [Gauntlet parity](evidence/changing-seasons/parity.json) matched main in a separate checkout, including row and input digests, contacts at the 425 and 451 s coast tests and 30/60/120-minute simulations. All checks used local fixtures. No signed submission or two-hour GPU test.
* [Restart series](evidence/changing-seasons/restarts.json) peaked at 55, 58 and 59 geometries with zero discarded time. Programs finished at 21, 23 and 23. [WebGL loss](evidence/changing-seasons/context.json) stayed paused at tick 0 through restoration, resumed at tick 62. [Offline Auto](evidence/changing-seasons/auto.json) held the full atlas through scripted Balanced → Low → Balanced → High. The 20.01 s test peaked at 76 geometries, 28 textures, seven tiles and three packs. The largest reported terrain integration slice reached 127.7 ms under software contention. These opening tests and the short weather pairs used the uncut recording build.
* [Studio image](evidence/changing-seasons/studio.png) and [counters](evidence/changing-seasons/studio.json) use the final runtime in a separate art-studio build. Seed 7 at 613 s, seven tiles, 320 × 568, Balanced, drifting snow. Draws fell from 74 to 69 and triangles from 186,930 to 163,239. There were 62 geometries and 19 textures. Weather differs from the old alpine sunbreak. The camera here is a fixed diagnostic position, independent of the seed-31 film.
* [Offline recovery](evidence/changing-seasons/offline.json) deliberately interrupted labrador.glb and retried, repaired a corrupt cached asset, launched disconnected, backgrounded and resumed a hunt and reached the last Kennel card. Passed on the recording build. On the corrected build the first retest timed out tapping Skip after the intro closed. An unchanged retry in a fresh context passed. The harness's visibility check and tap can race. The automated suite covers 3.3 and 4.0 save fixtures, interrupted-save recovery and historical replay. A save-backed cross-version upgrade and rollback still need device review.

## Assignment 17 priorities

[Six review frames](evidence/changing-seasons/inspection.jpg) locate the remaining southern peaks and northern visual issues. The left cabin around 575.8 s is a pre-existing landmark. Both checkouts produce `mountain:509:31` at 15,284.25 m, with the `cairn` lodge on a plinth over a bed at −1.167 m. It looks isolated in the water. Inspect `dressMigrationLandmark` before revising siting. Keep the scenery random stream, interaction distances and signed route intact.

1. Record the full corrected route on a physical iPhone. Compare sustained frame timing, heat and upload stalls with the culling CPU cost, especially in wind, rain and rapid turns. Repeat offline update, real-save recovery and rollback before release.
2. Inspect the three remaining Balanced peaks at 9.7, 43.7 and 129.9 seconds with visible draw attribution. Check the High Timber rain peak independently. Retain quality, vegetation density and the established limits.
3. Investigate the straight snow banks near 372 s and the light cliff faces near 405 and 423 s. The exposed mountain art still repeats on long turns. Compare ridge-edge shading and variation in paired shore profiles before adding geometry. Keep route controls and collision fixed.
4. Extend the separate water-surface sightline check to other regions and correlate center rays with touch inspection of full silhouettes in fog and sleet. Retain the original survey for historical comparison.

## Reproduction

Use a disposable checkout for new media. The assembly script writes under this report. Keep the baseline at `../main` with its own locked install and production build. Changing Seasons owns the modules for field lighting, weather, horizon, forest templates, vegetation visibility and terrain, the added tests, local survey and film tools, this report and evidence, license note and ledger. Check overlapping changes in these paths before integration. No generated assets enter the game pack.

```bash
npm ci
npm test
npm run build
npm run verify:production
npm run stress:master
npm run stress
node scripts/terra-survey.mjs
node scripts/heartland-contact.mjs --migration
node scripts/season-cost.mjs ../main
node scripts/forest-rays.mjs ../main 17 --migration --platte-streams
node scripts/frontier-parity.mjs ../main
for seed in 31 7 17; do node scripts/forest-rays.mjs ../main "$seed" --migration; done
```

For the local Mesa fixture, use a working X display with WebGL2, system Chromium, Playwright, FFmpeg, Pillow and DejaVu Sans. The original session used display `:78`. Rebuild each desired runtime before starting a take. Use this branch's diagnostic scripts for both checkouts.

```bash
export FIELD_CHROMIUM=/usr/bin/chromium LP_NUM_THREADS=2
review=$(mktemp -d)
season_capture() {
  FIELD_QA_OUTPUT="$review/$1" node scripts/phase-three-browser.mjs wildcard small film-capture mesa "${@:2}"
}
film=(hud cinematic-motion motion-costs film-fps=10)
season_capture migration16 balanced "${film[@]}" seed=31 from-seconds=0 seconds=635
for t in 26 56 86 116 141 176 206 236 266 296 321 356 386 416 445; do
  seconds=6
  case "$t" in 141|321|416) seconds=10 ;; 445) seconds=7 ;; esac
  FIELD_SOURCE=../main FIELD_BUILD=../main/dist season_capture "b$t" balanced "${film[@]}" seed=31 from-seconds="$t" seconds="$seconds"
done
for t in 116 141; do
  season_capture "edge$t" balanced "${film[@]}" seed=31 from-seconds="$t" seconds=10
done
season_capture platte17 balanced "${film[@]}" seed=17 from-seconds=179.5 seconds=21
season_capture sun balanced "${film[@]}" seed=9 from-seconds=98 seconds=3
season_capture aurora balanced "${film[@]}" seed=6 from-seconds=431 seconds=3
for tier in low balanced high auto; do
  season_capture "rain$tier" "$tier" "${film[@]}" seed=1 from-seconds=98 seconds=3 gl-trace
  season_capture "snow$tier" "$tier" "${film[@]}" seed=31 from-seconds=429 seconds=3
done
season_capture restarts balanced restart-cycle cycles=3
season_capture context balanced context-check
season_capture pressure auto soak offline precise fast clarity-auto seconds=20 seed=7
FIELD_QA_OUTPUT="$review/offline" FIELD_QA_TRACE=1 node scripts/production-browser.mjs mesa small offline-only repair
node_modules/.bin/vite build --mode art-studio --outDir "$review/studio"
FIELD_BUILD="$review/studio" season_capture studio613 balanced frontier-pairs studio-passes only=alpine-8
python scripts/seasons-review.py "$review" weather edges streams passage run inspect
```

The optional `iterations` edit also uses the historical three-second `p98`, `p429`, `first98` and `first429` takes from main and the first working build. Those intermediate frames are represented in the sheet. Rebuilding the corrected branch alone will not recreate the intermediate treatment. Capture starts can advance up to nine seconds to a neutral pose. Use the actual times in each take.
