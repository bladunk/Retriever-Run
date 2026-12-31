# Operation Changing Seasons · Assignment 16

[Draft #84](https://github.com/bladunk/Retriever-Run/pull/84) goes directly to main. Codex owns `codex/changing-seasons-16` from `325189ee7a0df0dd9c57270f44891c72e52772b5`, the merge of #83. Runtime and tests at `0426133`, review tooling at `239e480`. The package remains RC.14.0. [Provenance](ASSET_LICENSES.md#assignment-16--operation-changing-seasons)

## Review method

Chromium WebGL2 using Mesa llvmpipe in local Guest practice, portrait 320 × 568 at DPR 1. The HUD, live course, Labrador and original chase camera are enabled. The harness hides diagnostic overlays, callouts and patch toasts. Every 12 fixed ticks yield one unique screenshot. The silent films play at simulation pace, ten frames per second. Capture includes GPU readback and competes with other checks on a two-CPU machine. Presentation intervals here cannot establish phone frame rate, heat, touch response or sustained battery life.

## Transition register

Sorted by review priority. Clock values are route seconds. Terrain contacts and input-window checks supplement the camera review. The row time is the announcement boundary, not a cut in the world.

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

## Performance investigation

The [previous record](NORTHERN_FRONTIER.md#what-changes-in-motion) shows 63 of 1,650 samples over review. The terrain integrator already slices packet installation and gates incomplete tiles. A wide bounding sphere still admits whole groves behind the runner. [Reference-camera isolation](evidence/changing-seasons/stands.json) reconstructs the same Balanced trees at the three suspect distances from main. It uses a centred Comfort camera and isolates submissions from the two stand batches. These values are separate from the actual moving-frame totals.

| Seed / seconds | Before | After visibility test | Avoided triangles |
| --- | ---: | ---: | ---: |
| 31 / 342.2 | 39,151 | 30,139 | 9,012 |
| 31 / 368.2 | 48,510 | 27,018 | 21,492 |
| 7 / 613 | 20,085 | 8,334 | 11,751 |

Each slot retains the original planted order and preallocated bounds. The frustum rejects individual off-camera crowns, crops, tuft and reed instances. Local boxes include the shader's maximum wind lean before rotation and scaling. A change in visible membership updates the compacted instance attributes. The tradeoff is extra bounded CPU memory, frustum tests and matrix/color uploads on turns. No model decimation, tier, drawing-buffer or residency limit changed. Recheck the tradeoff with a GPU trace on hardware.

## Physical iPhone and release acceptance

- [ ] Keep a recoverable build and a test-save backup. Record model, OS, browser or installed mode, manifest, free space, battery and starting temperature. Repeat a cold download, warm offline return, interrupted update, old-save upgrade and rollback.
- [ ] Compare Low, Balanced, High and Auto on the same route. Use touch in all lanes, with Comfort and reduced motion. Check geese, slide clearance, branch cues, puddles and wet shoulders through mist, rain, snow and aurora before the final viable input.
- [ ] Watch tree contact, bank joins, edge shimmer, the 372 s drifts, 405 s cliff and the atlas on sharp bends. Verify 450 s score, sound, announcement and lane continuity.
- [ ] Record p50/p95/p99 intervals, compilation stalls, texture uploads, memory pressure, draws, geometry and heat near 342.2, 368.2 and 613 s. Repeat after ten restarts, background recovery and multiple Endless loops. Keep the 130 geometry and 34 texture ceilings and the Balanced review thresholds.

## Handoff

No merge, deployment, public release, live account, hosted writes or competition activation. Leave the draft unmerged to withdraw. If accepted and later reverted, revert the change as one unit on a new branch, rebuild and repeat manifest, offline, save and deterministic replay checks. There is no server or data rollback. Recheck main and combined evidence before integration.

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

* [Contact rays](evidence/changing-seasons/contact.json) used seeds 7, 17 and 31 over 225 tiles. All 19,045 sampled roots hit packed terrain, with at most 4.14 mm positive gap and 46.21 mm embed. The samples include trees, crops, rushes and reeds. [Terrain survey](evidence/changing-seasons/terrain.json) covers the 15 regions separately. Neither measures individual stones or moving feet.
* [Gauntlet parity](evidence/changing-seasons/parity.json) matched main in a separate checkout, including row and input digests, contacts at the 425 and 451 s coast tests and 30/60/120-minute simulations. All checks used local fixtures. No signed submission or two-hour GPU test.
* [Restart series](evidence/changing-seasons/restarts.json) peaked at 55, 58 and 59 geometries with zero discarded time. Programs finished at 21, 23 and 23. [WebGL loss](evidence/changing-seasons/context.json) stayed paused at tick 0 through restoration, resumed at tick 62. [Offline Auto](evidence/changing-seasons/auto.json) held the full atlas through scripted Balanced → Low → Balanced → High. The 20.01 s test peaked at 76 geometries, 28 textures, seven tiles and three packs. The largest reported terrain integration slice reached 127.7 ms under software contention. These opening tests and the short weather pairs used the uncut recording build.
* [Studio image](evidence/changing-seasons/studio.png) and [counters](evidence/changing-seasons/studio.json) use the final runtime in a separate art-studio build. Seed 7 at 613 s, seven tiles, 320 × 568, Balanced, drifting snow. Draws fell from 74 to 69 and triangles from 186,930 to 163,239. There were 62 geometries and 19 textures. Weather differs from the old alpine sunbreak. The camera here is a fixed diagnostic position, independent of the seed-31 film.
* [Offline recovery](evidence/changing-seasons/offline.json) deliberately interrupted labrador.glb and retried, repaired a corrupt cached asset, launched disconnected, backgrounded and resumed a hunt and reached the last Kennel card. Passed on the recording build. On the corrected build the first retest timed out tapping Skip after the intro closed. An unchanged retry in a fresh context passed. The harness's visibility check and tap can race. A save-backed cross-version upgrade and rollback still need device review.
