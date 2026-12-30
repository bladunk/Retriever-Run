# Assignment 13 · Operation Ozark Majesty

[Draft #82 against main](https://github.com/bladunk/Retriever-Run/pull/82) · [41-second HUD run](evidence/ozark-majesty/hunt.mp4) · [62-second highlights](evidence/ozark-majesty/highlights.mp4) · [Three matched runs](evidence/ozark-majesty/comparison.mp4) · [Close views](evidence/ozark-majesty/detail.jpg) · [Prototype and game](evidence/ozark-majesty/waterworks.jpg)

The continuous [Hunt and input record](evidence/ozark-majesty/hud.json) follows seed 17 from 113 to 154 s. Watch the opening at 7 s and the Farm transition at 37 s. One 4,920-tick run, 36 inputs executed, 410 portrait captures, still running at 3,220.28 m. Peaks were 95 geometries and 22 textures. HUD readback averaged 1,371 ms between callbacks on this software renderer. The silent highlight reel opens with that uninterrupted run and then reprises the three candidate passages without the HUD, including two other seeds. The HUD portion uses 10 frames per simulated second and the three cuts use 12, with no interpolated movement.

In the matched film, watch the far bank at 0–7 s, then the left-hand gravel margin at 7–14 s and the opening into Farm Country at 14–21 s. The left column is Southern Wilderness, the right column is this draft. The most successful change is the scale of the valley. A narrow grey strip between evenly spaced trees has become a pool under pale cliffs. A second tier of trees sits above the river. Limestone still reads as squared blocks in places, especially along the bottom of the right wall. The wet trail can look straight and the green pools can show broad patches of reflection.

## Reference study

| Distance from trail | Photographic evidence and decision |
| --- | --- |
| Near, 4–10 m | [Buffalo gravel](https://www.nps.gov/common/uploads/grid_builder/buff/crop16_9/D52CB9FE-B289-AD70-CBE4C641429EA677.jpg) and [Current River](https://www.nps.gov/common/uploads/structured_data/3C818ACD-1DD8-B71B-0B91F9B923E1E7A7.jpg). Warm submerged shingle gives way to blue-green pools. Keep a dark wet toe, clusters of larger stones, roots draped over stones and broken foam where current passes across shallow ground. |
| Middle, 8–30 m | [Buffalo Point](https://www.nps.gov/common/uploads/grid_builder/buff/crop16_9/4A3A7BB9-C8F8-533F-C2BC7B315E1658DD.jpg) and [Skull Rock](https://www.nps.gov/common/uploads/structured_data/3C7AAF4E-1DD8-B71B-0B9952E34C998383.jpg). Dark vertical staining crosses beds of different thicknesses. Scrub colonizes seams and rounded debris collects below undercuts. |
| Woodland | [Arkansas forest](https://www.nps.gov/buff/learn/nature/images/vuajek83.jpg), [Current and Jacks Fork floating](https://www.nps.gov/common/uploads/structured_data/B31B4115-D6A6-D038-EEECBC5D84171EB0.jpg) and [Ozark fall trail](https://www.nps.gov/common/uploads/grid_builder/ozar/crop16_9/3C6D2942-A948-1472-58425DBF980D9E2B.jpg). Warm light, pale branches, yellow leaves and cool green understory coexist. Keep the darker side of the canopy and ferns at dry bank pivots. |
| Far, 30 m to skyline | [Riverways autumn bend](https://www.nps.gov/common/uploads/grid_builder/ozar/crop16_9/027280B7-DB83-44FC-2A1D1BD88A575205.jpg) and [Steel Creek](https://www.nps.gov/common/uploads/structured_data/3C7D6A90-1DD8-B71B-0BD085428D039686.jpg). Wooded hills overlap and flatten into cool haze, with intermittent views of pale rock at the water. |

[Buffalo National River](https://www.nps.gov/buff/index.htm) and [Ozark National Scenic Riverways](https://www.nps.gov/ozar/index.htm) photographs were used for visual research only. The Jacks Fork reference is the park's shared two-river caption. It does not identify the individual reach.

## Revision notes

1. Watched the [experimental Waterworks film](../../tools/waterworks/evidence/Waterworks.mp4) at 35–50 s. Its low, wide view and close pass along the water expose submerged rocks, broken reflections and a nearly uninterrupted foreground. The portrait camera has to reserve most of that area for the dog, treats and mandatory cues. First tried an open channel on both sides. During the recorded approach the trail became a causeway, green hills cut across the bluff and bright sky filled the river.
2. Raised the opposite bank and tucked the slope behind the folded stone surface. Seed 17 showed a much clearer opening, but exaggerated green-blue pools and tall, sharp crown cores competed with the crossing. Five seconds of Balanced motion peaked at 172,576 triangles.
3. Subdued the water and shortened the cores. The next seven-second pass peaked at 182,144 triangles. The first fracture treatment made a conspicuous masonry grid. A new mesh test also caught two overlapping exposures submitting 1,344 triangles in one tile.
4. Broke up and softened joints, shortened competing faces, added pockets of folded scrub and moved the closest stand back to give low branches space to spread. Rechecked moving frames at all three seeds. Seed 17 peaked at 178,562 triangles. A few narrow crowns and conspicuous cuts remain in silhouette. The green and copper rhythm is more convincing when moving than the isolated leaf shapes are close up.

The four exposures crest about 125, 295, 433 and 595 m into the region. Continuous elevations and cut geometry align across tile boundaries. Position and broad timing follow the existing curves. Seeded jointing, bars and trees vary around that profile. The habitat uses the existing worker batches, two forest instances per tile group, water grid and sun masks. The 3.08 m protected half-width, signed hazard water, chase camera, simulation, controls, save format and competition paths are unchanged.

The river shares Waterworks waves and the existing nearest-stem projections. Refraction samples the ground colour, with depth-dependent attenuation, directional crests and shallow riffles. Rock reflections approximate bank colours and can miss specific ledges. Foam follows depth and current, so individual boulders lack tracked wakes. Retained the existing fern, litter, brush, timber and young-tree systems. No planar render, new sampler or per-frame terrain rebuild. See the [license register](ASSET_LICENSES.md).

## Moving comparisons

[Matched traces and counters](evidence/ozark-majesty/matched.json) · [Contact, replay and lane surveys](evidence/ozark-majesty/surveys.json)

| Balanced · 320 × 568 | Peak calls, 12 → 13 | Median triangles | Peak triangles | Frames above 180k |
| --- | ---: | ---: | ---: | ---: |
| 17 · 126.5–133.5 s | 79 → 79 | 167,656 → 165,486 | 182,566 → 178,562 | 9 → 0 |
| 7 · 134–141 s | 75 → 74 | 164,443 → 161,042 | 183,900 → 178,065 | 4 → 0 |
| 31 · 144–151 s | 81 → 80 | 176,272 → 169,106 | 196,730 → 191,716 | 40 → 23 |

Captured 84 unique frames per side per seed, ticking from 10 to 840 at 120 Hz. Both builds received the same guided Wildcard input schedule and natural weather. Checked identical actions sent and executed, obstacle appearances, final ticks, distance and mode. Each pair matched 43 recent camera samples for time, distance, lateral position and yaw to 1e-10. Visibility counters for scenery may differ. Chromium software WebGL under Mesa, DPR 1, 12 captures per simulated second. This controls game speed during the recording. It provides no evidence of native frame rate. The Farm transition still deserves profiling.

## Preset review

[HUD comparisons](evidence/ozark-majesty/presets.jpg) · [Counters](evidence/ozark-majesty/presets.json)

Seed 7 in light rain at 133 s and 2,692.35 m. Every drawing buffer is 320 × 568. Baseline stills used SwiftShader, candidate stills used Mesa llvmpipe, so small colour differences and async residency are less reliable than the matched moving pairs. The main visual change at this pose is the view from the rocky passage to the distant ridge. The high bank still has an abrupt dark line at the base.

| Tier | Calls | Triangles | Geometries | Textures |
| --- | ---: | ---: | ---: | ---: |
| Low | 67 → 67 | 151,576 → 148,642 | 52 → 52 | 17 → 16 |
| Balanced | 74 → 74 | 179,908 → 176,945 | 57 → 58 | 21 → 22 |
| High | 79 → 79 | 216,276 → 204,728 | 60 → 62 | 22 → 22 |

## Verification and ownership

Codex owns the branch from main 184a7f7 through runtime 873278e. Browser build labels are 8de3f54 and 1241bce. [CI](https://github.com/bladunk/Retriever-Run/actions/runs/52764426152) passed 332 tests, build and production verification, with deployment skipped. Local manifest 99c08cb8137d3d75bf44 has 326 files and 30,777,420 required bytes. The deployment configuration changes build identifiers.

The two stress suites covered 10,000 sessions and 100,020 scenarios. Independent Gauntlet comparisons agreed through two hours. Terrain rays found no gap over 10 cm at 584 tree pivots including 45 Ozark samples. Both checkouts passed 16,530 observations across 114–156 s on three seeds in both detail settings, including 10,836 in Ozark itself. All three lane positions were modeled with comfort on. Zero blocked, clipped or never clear, minimum modeled margin 0.804 s. This includes solid and detail meshes plus nearby trees, excludes geese, and cannot establish player recognition, every root tip or device visibility.

## Endurance and recovery

[Counter summaries, GL waits and recovery](evidence/ozark-majesty/performance.json)

- Low, seed 7, one continuous offline run through all 15 territories and Endless. Reached 635.17 s, 550 actions and 2,823 intervals with zero discarded samples. Returned to title, then reached 2.02 s in a new hunt. Peaks of 109 geometries against the 130 gate and 19 textures match Southern Wilderness. Sampled maxima of seven tiles, two packs, 90 calls and 195,772 triangles were unchanged across the full run.
- Used the existing accelerated 102 × 181 Low diagnostic buffer for that comparison. The separate films and preset comparisons use 320 × 568. The full-run software presentation interval averaged 428.57 ms and peaked at 2,416.1 ms versus 110.75 and 602 ms in the earlier report. Browser work shared two CPUs with the tests and recording here. The clock, host and contention preclude attributing the slowdown to the visual changes or inferring iPhone performance.
- Ten offline restart endpoints each held at 47 geometries, 17 textures and 21 programs. Context loss paused the hunt. Restoration kept it paused until explicit resume advanced ticks. An interrupted Labrador transfer retried, a corrupted audio cache entry was repaired, and the installed app reopened and completed another hunt offline. No real account, owner save, hosted upgrade or rollback was exercised.
- Local Node 24 reported 67 passing test files. CI on Node 22 counted the individual tests. Browser capture used local Chromium and ANGLE with Mesa llvmpipe, including a scratch launch configuration for the production recovery fixture. All requested draft evidence is outside the installed application.

### Auto and first use

The 20 s seed 7 forced Auto exercise switches Balanced → Low → Balanced → High in both builds. The full landscape atlas remained active through the switches. The HUD instrumentation separates real presentation intervals from the scripted simulation clock.

| Chromium software trace | Main | Candidate |
| --- | ---: | ---: |
| Mean and worst presentation, 1,048 samples | 348 / 1,495 ms | 173 / 886 ms |
| Rolling p50 / p95 / p99, last 720 | 352 / 716 / 896 ms | 160 / 348 / 512 ms |
| Peak geometries / textures | 68 / 20 | 72 / 26 |
| Largest sampled terrain integration slice | 107 ms | 52 ms |
| Largest recorded running texture subimage call | 35 ms | 74 ms |

Program queries were the largest measured CPU waits. Main waited 1,306 ms on the unnamed 24,967-character water program at Hunt entry. The covered coast uses a different bank material from the first crossing. During an available title preparation slot, request parallel compilation of the crossing material on a regular mesh with borrowed geometry. Context restoration rearms preparation. Keep error checks and fall back to ordinary first use if the extension or idle time is unavailable. The corresponding named TrailWater query took 26 ms on the candidate. A different standard material still waited 1,058 ms. There were later waits at ticks 430 and 608 in both runs. Worker generation is asynchronous, while tile integration, plant setup, texture uploads and other programs can still compete during transitions. No evidence here justifies changing the streamer or lowering quality.

These traces used separate software browser sessions with different CPU contention and cache histories. Main shared the machine with other QA tasks. The change addresses one first-use opportunity. The timing difference cannot be attributed solely to it or used to explain the exact 1,329.6 ms historical Auto sample. Retest cold and warm on device. The higher Auto residency here remains inside 130 geometries and 34 textures. Counts alone cannot establish memory use.

## Reproducing this review

Use a separate main checkout at 184a7f7, with the same locked dependencies. Run the candidate harness against the corresponding source and build for each control. Use a fresh directory per output, a local browser and disposable guest data. On this two-core runner the harness used longer Playwright waits for slow software rendering. There were no changes to simulation rate, gates or render profiles.

```sh
npm ci
npm test
npm run build
npm run verify:production
npm run stress
npm run stress:master
node scripts/terra-survey.mjs
node scripts/frontier-parity.mjs ../main
for seed in 7 17 31; do node scripts/forest-rays.mjs ../main "$seed" --ozark; done
export FIELD_CHROMIUM=/usr/bin/chromium
capture() {
  FIELD_QA_OUTPUT="qa-output/$1" node scripts/phase-three-browser.mjs wildcard small mesa "${@:2}"
}
capture journey balanced film-capture hud cinematic-motion seed=17 from-seconds=113 seconds=41 film-fps=10
capture ozark17 balanced film-capture frames motion-costs cinematic-motion seed=17 from-seconds=124 seconds=7 film-fps=12
capture ozark7 balanced film-capture frames motion-costs cinematic-motion seed=7 from-seconds=134 seconds=7 film-fps=12
capture ozark31 balanced film-capture frames motion-costs cinematic-motion seed=31 from-seconds=140 seconds=7 film-fps=12
for tier in low balanced high; do capture "$tier" "$tier" film-capture frontier-pairs only=ozark; done
capture auto auto soak offline precise fast clarity-auto seconds=20 seed=7 gl-trace
capture long low soak offline precise fast fast-long seconds=635 seed=7 return-check
capture restarts low restart-cycle offline cycles=10
capture context balanced context-check
FIELD_QA_OUTPUT=qa-output/install npm run test:production -- small offline-only repair
```

Mesa mode needs an X display. Use Xvfb and llvmpipe for the local software setup. The motion harness finds the first neutral start near each request. Exclude the loading image at tick zero, match by positive tick and compare the same simulation timestamps. The new optional motion counter records one sample per saved tick. During development a scratch version recorded every callback and the film analysis kept the last observation at each saved tick.

## Physical iPhone acceptance still required

- [ ] Record model, iOS, Safari or Home Screen, battery, thermal state, preset, seed, comfort and build. Start cold, then replay warm.
- [ ] In portrait, check all three lanes through the Timber sign, cliff shadow, ford and Farm handoff. Try both comfort settings and last viable jumps, slides and lane changes. Look for clipped cues, pale leaf fringes and water mistaken for a playable hazard.
- [ ] Watch canopy and toe contact through turns at Low, Balanced and High. Check sun changes on the Labrador, auto-level transitions, frame percentiles, heat, sustained memory and battery over at least ten minutes.
- [ ] Back up local saves. Verify older progress, offline launch, background/resume, ten restarts, interrupted pack recovery and rollback on an approved build before release.

Assignment 14 should start with the Farm handoff counters and device traces. Profile the approach with crops, forest and encounter geometry before adding art. Revisit angular ledges, high-contrast leaves and proximity of river reflections to stones if the phone budget allows. Close the draft to retain main. No merge, deployment, external preview, service update or competition change.
