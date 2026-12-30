# Assignment 12 · Southern Wilderness

[Draft #80 → main](https://github.com/bladunk/Retriever-Run/pull/80) · [Continuous Hunt with HUD](evidence/southern-wilderness/hunt.mp4) · [Matched comparison](evidence/southern-wilderness/comparison.mp4) · [64-second highlights](evidence/southern-wilderness/southern-wilderness.mp4)

## What to watch

The coast opens into a sunlit sound, the swamp closes over the water, the Delta opens onto working fields, then the route narrows between flooded oaks. The strongest change from the running camera is in Cypress. The water finally reads as shade under trees. The Delta still needs a stronger distant skyline.

| Start in continuous Hunt | Low, Balanced and High comparisons | What changed from Confluence |
| --- | --- | --- |
| 0:00 | [Gulf Coast Marsh](evidence/southern-wilderness/gulf.jpg) | Scattered repeated clumps gave way to wind-bent golden reed beds on irregular elevations. Banks recede from 135 to 185 m. Watch for an uneven fishing pier, open sunrise reflection and passing birds around 14–17 s. Banks build back up by 289 m. |
| 0:30 | [Southern Cypress Swamp](evidence/southern-wilderness/cypress.jpg) | Open sky used to tint almost every gap pink. Cover, trunk projections and cloud breaks now leave green-black pools and occasional bright strips. Fluted bases, knees, hanging moss, floating leaf rafts and cool haze add several depths between trunks. |
| 1:00 | [Mississippi Delta](evidence/southern-wilderness/flyway.jpg) | Low levees, meandering drainage cuts, brown silt, field edges, groups of mature trees and grain bins break up the former wetland corridor. This region uses the internal key `flyway`. |
| 1:30 | [Arkansas Flooded Timber](evidence/southern-wilderness/timber.jpg) | Water now reaches between exposed oak roots, broken limbs, submerged snags and small vegetated islands. Patches of open water and changing bank width let you see back into the trees. |

[Enlarged shoreline crops](evidence/southern-wilderness/banks.jpg) show the same moving frames side by side. The narrow road stays readable at the expense of occasional ruler-straight margins. Some reeds still look coarse up close, compact Cypress tops can read as spires, and the distant grain bins are small at phone scale. Swamp reflections can miss individual roots. The birds are distant scenery with no observation or scoring effect.

## Why Waterworks looks different

[Laboratory and game side by side](evidence/southern-wilderness/study.jpg) · [Original laboratory film](../../tools/waterworks/evidence/Waterworks.mp4) · [Study and costs](../../tools/waterworks/REPORT.md)

The landscape lab fills the foreground with water and silhouettes against a low sun. A shallow shelf, a controlled depth field, grouped reeds and a low open view give the eye a continuous path from near detail to the horizon. Its Ultra reference stills are 800 × 450. The study sheet samples its film at 4 and 22 seconds. The two portrait columns use the actual follow camera and Balanced renderer at 320 × 568. This is a composition comparison across different scenes. In the game the central trail, hazards, dog and pickups claim much of the screen. Thin banks and a reflected sky that ignored canopy closure made the old water look exposed even in a swamp.

The lab's planar Cypress reflection added 12 draws and 297,020 triangles over its probe. We kept one water pass and the existing maps. New bank profiles create visible shallow-to-deep transitions, woodland aperture limits reflected skylight, sediment changes with optical path, and lighting blends across regional boundaries. Ground-sampled, opaque blade groups and low masses fill the banks. Seeded geometry joins the worker's existing detail and solid batches. Wind acts on marked blade tips. The flock shares the landmark batch. No extra particle pool, texture pack, network dependency or full-scene reflection was added.

## Review passes and evidence

1. Compared the lab and Confluence footage, then filmed the first bank shapes, canopy response and reduced peripheral geometry. The pools read better but the coast still lacked a focal point, with disconnected clumps and too little scale.
2. Added the pier, flocks, layered marsh margins, cultivated banks and woodland details. Reviewed moving passes at the pier and knees. Tuned the edge distribution, water breaks and vegetation cost. The added volume cost triangles relative to pass one. For example Gulf rose from 149,459 to 157,917 during this pass.
3. Rechecked the final framing, silhouettes and costs. The continuous test exposed a shared material issue on a later crop batch and a stand fixture caught an extra recruit in Timber. Restricted wind to the bank detail material, kept the original 24-tree cap, added a regression and repeated the affected captures and full run. [Per-pass counters](evidence/southern-wilderness/performance.json) include the reference and intermediate poses.

All three silent films use guided Wildcard inputs, seed 17, Chromium software WebGL and the game renderer. The continuous film shows a single uninterrupted 120 seconds, 14,400 simulation ticks, 84 actions, 2,374.74 m and a still-running dog. It includes the HUD and uses 1,440 browser captures at 12 frames per simulated second. The [control trace](evidence/southern-wilderness/hud.json) records every action. Highlights show two eight-second stretches per region. The comparison pairs one stretch per region, Confluence on the left. Both edits use 15 unique samples per simulated second, no HUD, no interpolation, and title strips outside the 320 × 568 scene. All run at normal game speed. Software capture took longer than playback. The HUD readback averaged 754 ms between callbacks, so these films cannot demonstrate native pacing.

[Matched shot records](evidence/southern-wilderness/takes.json) check inputs, executed actions, obstacle appearances, final state and recent camera samples. [Preset sheets](evidence/southern-wilderness/presets.json) match seed 7 at 13, 43, 73 and 103 s including weather, hazards and movement state. Confluence controls come from the identical tree at `062a6b0`. The initial candidate `5cdabf5` supplies the stills, cold probe, Auto exercise and first three edited regions. The two Timber edits and full HUD film use the corrected `8de3f54` runtime. Preset examples are individual frames, not peak loads. Evidence lives outside the installed game.

## Performance and verification

| Balanced, seed 7 | Calls before → after | Triangles before → after |
| --- | ---: | ---: |
| Gulf | 73 → 70 | 158,959 → 157,545 |
| Cypress | 66 → 65 | 174,683 → 171,137 |
| Delta | 75 → 78 | 177,722 → 172,541 |
| Timber | 75 → 74 | 183,076 → 168,682 |

All four poses meet the 100-call and 180,000-triangle review lines at unchanged resolution. High still reaches 185,141 in Cypress, 201,149 in Delta and 209,564 in Timber. Low Gulf rose from 124,418 to 128,343. Cypress reserves full crowns for the inner 8.35 m, and Timber uses the slope form beyond 10.4 m. Both selections are fixed in the terrain, avoiding a camera-distance switch. [Projected non-bark area](evidence/southern-wilderness/cypress-cover.json) for Cypress fell from 1.499 to 0.895 screen areas on seed 7 and 1.456 to 0.872 on 17. This samples clipped, two-sided triangles once per second during 30–59 s at rest, before depth and alpha rejection. Actual fragment cost needs a GPU trace.

**Gulf startup.** The historical 994.5 ms interval lacks a GL trace. A [fresh instrumented run](evidence/southern-wilderness/cold.json) reproduced an 843.2 ms callback at tick 54. Program and shader info queries waited 489.2 and 346.9 ms. Disabling error checks shifted the wait to another query, so checks stay enabled. The spray mesh previously gained an instanced color attribute at first use. We allocate that fixed layout before the covered title draw and opportunistically prepare the first colored grove with parallel compilation when supported. GPU invalidation rearms preparation. No synchronous compilation barrier was added to Hunt.

In [one runner's four cold launches](https://github.com/bladunk/Retriever-Run/actions/runs/52569021643) the two controls logged 926.2 and 664.0 ms at tick 54. Neither candidate logged that callback above the 25 ms threshold. Worst running callback was still 503.7 and 511.9 ms. Worst presentation intervals were 930.9 and 671.1 ms for controls, 582.4 and 621.8 ms for candidates. Title work, uploads and later program waits remain. These observations do not establish a single cause for the original frame.

[Resource and recovery evidence](evidence/southern-wilderness/performance.json) · [Confluence C](evidence/confluence/performance.json)

* Low offline seed 7 ran through 635.17 simulated seconds, all 15 territories and Endless, then title and a new hunt. Both runs used the same accelerated clock, 102 × 181 buffer, 550 actions and 2,823 intervals. Whole-hunt peaks were 109/130 geometries and 19 textures in both. Sampled maxima were 90 calls, 195,772 triangles, seven tiles and two packs in both. End programs went from 32 to 31. Zero discarded samples. Mean CPU work was 5.24 → 4.13 ms, mean presentation 145.47 → 110.75 ms and worst 994.5 → 602 ms. Different runner sessions prevent attributing the timing difference to this patch alone.
* The 20-second forced Auto exercise changed quality three times. Geometry and texture peaks fell from 81/34 to 76/28. **Pacing regressed in this sample.** Mean presentation was 243.11 → 339.41 ms, worst 1,027.9 → 1,329.6 ms, mean CPU 5.04 → 5.75 ms. Retest on hardware before approval. Texture counts do not establish resident bytes or thermal cost.
* Ten restart endpoints held at 47 geometries, 17 textures and 21 programs. Context loss paused play, restoration stayed paused, and explicit resume advanced simulation. Chromium recovered an interrupted Labrador download, completed installation and played offline. This was a clean install and retry exercise. It did not exercise an upgrade of an owner's device.
* [Terrain survey](evidence/southern-wilderness/terrain.json) found zero positive gap at 212 sampled southern tree pivots. [Sightlines](evidence/southern-wilderness/sightlines.json) covered seeds 7 and 17, all lanes and both tree detail settings. Each checkout had 20,988 observations including solid and detail meshes. Zero blocked, clipped or never-clear targets. Minimum modeled margin was unchanged at 0.804 s. This cannot measure human recognition against glare or moving reeds.
* All **329 automated tests passed** after correction, including historical contracts. [Independent Gauntlet comparison](evidence/southern-wilderness/gauntlet.jsonl) matched rows, input traces and outcomes in two coast-to-collision runs and 30, 60 and 120 minute simulations. No hosted services exercised. The verified local build has 326 files, 80,162,064 bytes and 30,768,194 required bytes, up 15,345 required bytes from Confluence. Local manifest `7794fe2361d23a3cd447`. The public configuration affects build identifiers.

## Reproduce and hand off

Use Node 22.12+ and `npm ci` in both this checkout and a sibling `../main` at `2111dd9`. Use the existing Chromium QA setup with separate empty output directories. See [Confluence](CONFLUENCE.md) for context, Auto and restart commands.

```sh
npm test
npm run build
npm run verify:production
node scripts/terra-survey.mjs
node scripts/frontier-parity.mjs ../main
node scripts/forest-rays.mjs ../main 7 --southern
node scripts/forest-rays.mjs ../main 17 --southern
node scripts/southern-cover.mjs ../main
FIELD_QA_OUTPUT=qa-output/install node scripts/production-browser.mjs offline-only
FIELD_QA_OUTPUT=qa-output/endurance node scripts/phase-three-browser.mjs wildcard low small soak offline precise fast fast-long seconds=635 seed=7 return-check
FIELD_QA_OUTPUT=qa-output/cold node scripts/phase-three-browser.mjs wildcard low small soak offline precise fast fast-long seconds=15 seed=7 gl-trace
FIELD_QA_OUTPUT=qa-output/final-balanced node scripts/phase-three-browser.mjs wildcard balanced small film-capture frontier-pairs only=gulf only=cypress only=flyway only=timber
FIELD_QA_OUTPUT=qa-output/opening node scripts/phase-three-browser.mjs wildcard balanced small film-capture hud cinematic-motion seed=17 from-seconds=0 seconds=120 film-fps=12
ffmpeg -framerate 12 -i qa-output/opening/%04d.jpg -pix_fmt yuv420p -c:v libx264 -crf 21 -movflags +faststart hunt.mp4
FIELD_QA_OUTPUT=qa-output/motion-gulf node scripts/phase-three-browser.mjs wildcard balanced small film-capture frames cinematic-motion seed=17 from-seconds=6 seconds=10 film-fps=15
```

For the comparison, repeat the last command using the offsets and shot keys in `takes.json`. Use `ref-` for controls and `motion-` for candidates. Repeat the preset command for all three tiers with `ref-` and `final-`. Run `python3 scripts/southern-film.py qa-output qa-edit` with Pillow, DejaVu and FFmpeg. Compare the baseline using the same capture harness. The first-use probe requires the revised harness on both runtime trees.

Codex owns the bank shader and palettes, landforms, southern scatter, terrain packing and materials, Cypress stands, spray setup, browser tools, tests, review evidence and ledger on `codex/12-southern-wilderness`. [Provenance and photo references](ASSET_LICENSES.md#assignment-12--southern-wilderness). Worker output uses existing batches. No change to movement, controls, camera, hazards, scoring, saves, menus or services. The workspace volume was nearly full, so the independent worktree and captures used the larger scratch volume. No source or previous evidence was removed.

Review only #80 against main `2111dd9`. The temporary portrait QA branch is for capture only. Leave the draft unmerged to retain current production. For rollback after a future approved merge, revert its change as a unit in a new review branch and rerun the checks above. For selective review, `8565248` owns first-use spray, `86ab3e0` optics, `6290e74` bank contours and density, `49ae621` regional dressing and preparation. Keep `4f0a3d2` with the latter changes. Do not drop the guard alone. Owner approval is required before a main update, which triggers Pages.

## Physical iPhone acceptance

1. On an approved isolated build, open Safari with `?perf=1`. Start cold on Auto without recording. Check Skip, immediate Hunt and the first pickup, splash, grove and pier.
2. Repeat warm on Balanced and High. Run outer lanes into cloud gaps, dark Cypress pools, the open Delta and shaded Timber. Check signs, safe channels, bird motion, root contact and reflections during turns.
3. Try Low, then Auto. Background and resume, restart several times, play offline after installation, and note heat. Export diagnostics with build ID and any troublesome timestamp. Check long frames, discarded time, level changes and texture peaks.
4. Compare with live Confluence on the same phone. Physical pacing and artistic acceptance remain open.

**Assignment 13 recommendation.** Resolve any reproducible Auto stalls first. Then carry the bank and silhouette approach into Ozark limestone and river edges, with a separate mobile cost check before increasing Farm density.
