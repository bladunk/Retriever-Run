# Assignment 11B · Confluence

[90-second Hunt reel](evidence/confluence/confluence.mp4) · [42-second A/B/C comparison](evidence/confluence/compare.mp4) · [Draft #79 to main](https://github.com/bladunk/Retriever-Run/pull/79)

## What reaches the game

Main at `61d5aad` contains [Living Forest #76](https://github.com/bladunk/Retriever-Run/pull/76) and the [Waterworks laboratory #78](https://github.com/bladunk/Retriever-Run/pull/78). [Natural Light #77](https://github.com/bladunk/Retriever-Run/pull/77) had merged into `codex/09-living-forest-integration`. Its runtime was absent from main. The live [Pages manifest](https://bladunk.github.io/Retriever-Run/content-manifest.json) at review was RC.14.0, build `5d04286`, manifest `5b04b2d2acade01f84a1`.

1. `1936f59` restores the full 45-file Natural Light change, including original evidence and tests. Compared to #77 head `79052a3`, only the already merged lab differs.
2. `516d5b4` integrates Waterworks into the streamed banks, connects Natural Light and adjusts the existing spray pool.
3. `c4dc1c3` trims invisible water faces and distant crop geometry and reduces canopy transfer cost.
4. `7e5a23a` finishes the optimization by removing two texture slots after a measured Auto overrun.
5. The final review commit adds verification, evidence, a Wildcard Auto test-clock correction and the handoff. It changes no runtime files.

Review **#79 only**, directly against main. Do not merge the capture branch or the old stack. The Pages workflow would deploy on a push to main. No merge or deployment was performed. To withdraw now, leave this draft unmerged. For a later rollback, prepare a reviewed revert of the integration on a fresh branch. To isolate a runtime issue, undo the two optimization commits in reverse order before water, and water before lighting. Reconcile the dependent tests and ledger too. Preserve #76, #78 and player storage. Run the checks below and require owner approval before changing main.

## Actual gameplay

The three columns use the same game source as production (A), that source with Natural Light (B), and the combined, optimized renderer (C). All use local practice and no live services. The application hashes public Camp configuration into its ID. The offline-capable QA binaries were `5df4d02`, `88e4ed4` and `0643014`. A includes reused controls from the identical runtime at `eaf50d8` and B includes original Natural Light captures. No standalone laboratory frames appear in either movie.

| Matched Balanced sheets | What to inspect |
| --- | --- |
| [Gulf, Cypress, Delta](evidence/confluence/region-1.jpg) | Bright broken sky on tidal water, vertical breaks at flooded trunks and muddy backwaters |
| [Flooded Timber, Ozarks, Farm](evidence/confluence/region-2.jpg) | Half-light under the crowns, gravel margins, crop handoff beside the barn |
| [Platte, Sandhills, prairie](evidence/confluence/region-3.jpg) | Shallow bars and open grass banks with little overhead cover |
| [Northern Dakota, Manitoba, Parklands](evidence/confluence/region-4.jpg) | Cold sloughs, crossing readability and aspen shade |
| [Boreal, Foothills, Rockies](evidence/confluence/region-5.jpg) | Coat contrast, atmospheric separation and snowline reflections |
| [Two Endless views](evidence/confluence/region-6.jpg) | Alpine light across the continuing course |
| [Low / Balanced / High](evidence/confluence/quality-1.jpg) · [Prairie and mountain tiers](evidence/confluence/quality-2.jpg) | Identical pixel scale isolates detail changes |

Both movies show guided Wildcard in Chromium, seed 17, Balanced, 320 × 568 canvas, HUD hidden. The presentation border holds labels. The comparison uses six seconds from each of seven shared locations. The reel uses nine ten-second takes including Platte and Endless. The driver advanced eight 120 Hz simulation ticks per captured frame. Both edits play 15 distinct frames per second with no interpolation or audio. Wall-clock rendering was much slower. The editor checks input lists, executed counts, end states, appearances and sampled camera transforms across the three versions. [Shot times and counters](evidence/confluence/takes.json). All 17 stills use seed 7 with matching hazard, motion, position, weather and time checks.

## Rendering decisions

- The [laboratory](../../tools/waterworks/REPORT.md) found that a full mirror view added 297,020 submitted triangles and 12 draws in the Cypress Ultra comparison. Confluence uses no reflection camera, cube capture, offscreen depth target or extra scene pass. The existing sky cylinder supplies the reflected bearing. Four short strip lookups approximate actual planted stems and crowns within 14 m along a ray. The ring holds one representative per bank per five metres. It updates at tile installation, outside the per-frame loop.
- The terrain worker samples the underlying Terra Nova bed and sends normalized sediment color and a flow vector in place of unused normals and generic UVs. Depth and wavelength-dependent attenuation reveal the bed. Refraction offsets surface detail while the actual shoreline remains fixed. The current follows the bend and responds to shelf slope. Regional turbidity, ice, rain, wind, horizon, sun vector, direct light, fog and the same canopy mask used by the trail drive the result. The standalone lab's perpendicular camera, obstacle wake fields and toe ripple simulation stay in the lab.
- Low retains depth, drift, wet-weather roughness and analytic stand cover. Gulf and alpine vistas retain the horizon plate. Balanced adds advected dual-phase detail, close gravel and projected stems. High adds finer wave slopes. Close detail fades by distance and projected footprint. Auto uses these same tiers and the existing atlas policy. Terrain, foliage, hazard silhouettes, Wildcard inputs and High Water depth codes remain shared. Shallow footfall spray uses the existing 32 instances with ballistic lift and skylight tint. No collision or score event was added.
- One 64² mipmapped RGBA8 texture (21,844 bytes) holds wave slopes and height in RGB and the pre-existing contact mask in alpha. The constant contact color moved to the shader. A fixed table of 84 vec4 uniforms (1,344 bytes) holds selected stems. The renderer no longer needs two separate textures for the water. The shared seven-page R8 shadow field falls from 241,920 to 136,080 bytes per full update, a 43.75% reduction, with the same world footprint. These are raw payloads, excluding driver allocations. The worker keeps all partly wet triangles and drops only faces with three nonpositive depths. Distant corn uses 19 triangles per stalk instead of 55. Near stalks are unchanged. No additional asset downloads or external dependencies. [Asset register](ASSET_LICENSES.md).

## Measurements

[Balanced counters](evidence/confluence/poses.json) · [Tier counters](evidence/confluence/tiers.json) · [Offline and performance evidence](evidence/confluence/performance.json)

| Measure | A | B | C |
| --- | ---: | ---: | ---: |
| Balanced poses over 180,000 triangles / 17 | 8 | 8 | 4 |
| Median triangles | 178,315 | 178,317 | 174,683 |
| Peak triangles | 239,848 | 239,850 | 225,983 |
| Peak draws | 93 | 94 | 94 |
| Peak textures at these poses | 24 | 24 | 24 |
| Offline Low peak geometries / 130 | 109 | 109 | 109 |
| Offline peak textures / end programs | 18 / 30 | 19 / 31 | 19 / 32 |
| Offline sampled peak triangles / draws | 215,372 / 90 | 215,374 / 90 | 195,772 / 90 |
| Mean presentation interval, ms | 140.42 | 190.98 | 145.47 |
| Worst presentation interval, ms | 719.9 | 1,041.2 | 994.5 |
| Intervals over 50 ms / 2,823 | 2,357 | 2,446 | 2,405 |
| Mean main-thread work, ms | 5.15 | 6.46 | 5.24 |
| Last 720 CPU samples p95, ms | 6.0 | 8.0 | 6.1 |

The Low endurance runs used separate Linux software hosts, an accelerated clock, a 102 × 181 drawing buffer and 1,270 resource snapshots per run. Every run executed 550 inputs across 635.17 simulated seconds offline with zero discarded time, seven or fewer tiles and two or fewer packs. C entered Endless at 450 seconds. After returning to title then starting again, resident geometries went 98 → 98 → 93. In ten separate short offline hunts the final snapshots stabilized at 51 geometries and 20 textures by hunt three.

Both the mean and the worst interval increased against A. A 994 ms browser long task started at 5.66 seconds of wall time, just after entering the Gulf. The earlier C prototype reached 1,122.5 ms. The bounded slow-frame log did not retain the initiating operation. GPU execution time was unavailable. A second scene pass would compound risk. Check shader first use and uploads on hardware before any further expansion.

Farm (225,983), Parklands (195,081), Boreal (193,018) and Flooded Timber (183,076) still exceed the Balanced review line. Highest draw count stays under 100. Cypress is at 174,683, but alpha-tested foliage overdraw remains unmeasured. Foothills and Mountain fall to 179,411 and 176,798. High can still exceed 200k. Keep the 130 geometry gate and both review thresholds.

## Verification and limits

- Node 24 local suite passed 325/325, including historical signed replays, isolation, saves and progression. The separate Waterworks lab passed 5/5. The [independent Gauntlet comparison](evidence/confluence/gauntlet.jsonl) matches the baseline for two coast-to-contact runs and 30, 60 and 120 simulated minutes. The renderer tests use ordinary solo Wildcard. No hosted competitive operations were run.
- The local production build and verification passed. Manifest `bcdc3d32e57acdaf97bf`, 326 build files, 80,146,719 bytes including metadata, 30,752,849 required bytes. The manifest lists 313 of 324 hashes reusable from the live release by asset match. Changed payloads total 2,029,114 bytes before transfer compression, including configuration-dependent bundles. Actual network and device cache sizes vary. The review media live outside the build.
- Chromium recovered from a deliberate Labrador download failure, reused verified audio, launched offline, paused in background, resumed, completed a Hunt, incremented the practice save and reached the final Kennel option. [WebGL context loss](evidence/confluence/context.json) kept the run paused at tick zero until recovery. It resumed to tick 67. Service, save and renderer checks use isolated browser storage.
- The [ground survey](evidence/confluence/terrain.json) sampled 597 tree pivots over 60 tiles, with a maximum positive gap of 1 mm. The independent terrain check compared 105 tiles including tree and plant placement, positions, wet depths, mixed shoreline faces and all dry-land indices. Seed 7 produced 57,900 conservative near-tree visibility rays per build across all regions, two detail levels and three lane approaches. Zero clipped, blocked or never-clear results. Minimum modeled margin was 0.804 s. This cannot establish human recognition under glare or guarantee visibility for every seed.
- The atmosphere sweep exercised the 15 regions at three budgets with eight weather or light settings, including synthetic combinations. Fog transmission at 30 m was 85.08–97.60%. During review a first-pass white riverbed was traced to the packed color normalization flag. The final worker preserves the flag. New tests also cover wraparound, shared sunlight and weather inputs, every wet face in the sampled grids and adjacent-tile seams.

### Adaptive quality investigation

The original browser test used the generic accelerated replay cadence for Wildcard instead of the quality test schedule. On all three builds the clock could also stop at 2,400 ticks with the interpolated pose at 19.992 seconds. The [corrected harness](../../scripts/phase-three-browser.mjs) runs the scripted pressure and recovery, then waits on displayed time. No gameplay clock or Auto policy changed.

[The first valid tier test](https://github.com/bladunk/Retriever-Run/actions/runs/52512449669) passed on A and B but rejected the initial C build at 36 textures against the original 34 limit. The shared contact texture and uniform table remove two fixed slots without reducing coverage. The 130 geometry, 34 texture and seven-tile checks remain intact. Counts also vary with streamed wildlife and pack readiness. The [final Auto rerun](https://github.com/bladunk/Retriever-Run/actions/runs/52513607088/job/162465178560) passed at 34 textures and 81 geometries. The full atlas stayed bound throughout the 20-second exercise. All three builds sampled Balanced → Low → Balanced → High at about 0, 4, 10 and 15 seconds. This tests switching under scripted pressure. It cannot predict the preset selected on a phone.

### Reproduction

Use separate checkouts of `61d5aad`, `1936f59` and this PR. Use Node 22.12+, npm ci, Chrome, Python with Pillow, DejaVu Sans and FFmpeg. Run the browser harness locally against each checkout's own build. [Fixed-step controls](https://github.com/bladunk/Retriever-Run/actions/runs/52509449037) and [integrated captures, context recovery, restarts and endurance](https://github.com/bladunk/Retriever-Run/actions/runs/52513607088) provide temporary raw artifacts. The checked-in movies, sheets and counters are permanent.

```sh
npm test
npm run build
npm run verify:production
node tools/waterworks/check.mjs
node scripts/terra-survey.mjs
node scripts/light-survey.mjs ../main
node scripts/forest-rays.mjs ../main 7
node scripts/frontier-parity.mjs ../main
export FIELD_CHROMIUM="$(command -v chromium)"
FIELD_QA_OUTPUT=qa-output/install node scripts/production-browser.mjs offline-only
FIELD_QA_OUTPUT=qa-output/context node scripts/phase-three-browser.mjs wildcard balanced small context-check
FIELD_QA_OUTPUT=qa-output/endurance node scripts/phase-three-browser.mjs wildcard low small soak offline precise fast fast-long seconds=635 seed=7 return-check
FIELD_QA_OUTPUT=qa-output/restarts node scripts/phase-three-browser.mjs wildcard low small restart-cycle offline cycles=10
FIELD_QA_OUTPUT=qa-output/auto node scripts/phase-three-browser.mjs wildcard auto small soak offline precise fast clarity-auto seconds=20 seed=7
FIELD_QA_OUTPUT=qa-output/balanced node scripts/phase-three-browser.mjs wildcard balanced small film-capture frontier-pairs
FIELD_QA_OUTPUT=qa-output/c-gulf node scripts/phase-three-browser.mjs wildcard balanced small film-capture frames cinematic-motion seed=17 from-seconds=6 seconds=10 film-fps=15
```

For the gallery, repeat the pairs command at Low and High into their respective folders with `only=cypress only=ozark only=prairie only=mountain`. Use the shot keys and start seconds in takes.json, with a-, b- and c- folders under one capture root. Only C needs Platte and lake. Run `python3 scripts/confluence-film.py captures output` and `python3 scripts/confluence-pairs.py ../main/qa-output/balanced ../light/qa-output/balanced qa-output/balanced output`. The corrected Auto harness must be used for all three builds. The other captures use the original non-Auto clock.

## Owner review on iPhone

After an authorized test build is available, check its ID in `?perf=1` before comparing it to the live release.

1. Start cold in Safari on Auto without recording. Skip the film, start immediately and check the first Gulf crossing. Repeat warm and export both diagnostics.
2. Turn through Cypress and Flooded Timber. Watch for trunks detaching from reflections, abrupt shadow changes, pink glare, lane-edge confusion or an unreadable jump. Check wet steps and landings.
3. Try Low, Balanced and High around Ozark shallows and Farm. Compare stutter, heat, visibility and battery use through Boreal, the alpine snowline and a chapter change.
4. Background, resume and restart several times. Reopen the installed game offline. Check progression, appearance, audio and Watch Intro. Save diagnostics with device, iOS, build, preset, seed and approximate event times.

**Art review.** The strongest changes are the broken sunrise across the Gulf and moving light under the Boreal canopy. Cypress can still take on too much pink from open sky. Reflections omit some stems, exact branching and moving animals. A terrain-color proxy cannot resolve individual submerged stones. The difference is smaller on dry trail segments. No native GPU, thermal, sustained frame-rate or owner acceptance claim.

**Recommended next assignment.** Profile cold Gulf shader and texture work, Cypress fill cost and dense Farm, Timber, Parklands and Boreal batches on a physical phone. Use the same Hunt before deciding on any new regional artwork.
