# Assignment 04 · Operation Obstacle Forge

[Draft #69](https://github.com/bladunk/Retriever-Run/pull/69) builds on merged #68 (`2bdfb4f`). [Reel](evidence/obstacle-forge/highlights.mp4) · [Field guide](evidence/obstacle-forge/field.jpg) · [Low crossings](evidence/obstacle-forge/studio-1.jpg) · [Blockers](evidence/obstacle-forge/studio-2.jpg) · [Overhead and windfall](evidence/obstacle-forge/studio-3.jpg).

## What changes in play

Three obstacle families accounted for 53% of placements on the sampled routes. Fallen trees, rocks and low branches were particularly conspicuous in Canada. The same arch, stump and leaning trunk also turned up in very different habitats. The original rocks already have twelve shapes, so this pass targets the repeated timber, field equipment and fence silhouettes first.

There are **32 recognizable designs** across **15 gameplay types**. Ordinary solo Wildcard decorates already solved lanes during migration and Endless. A separate seeded stream chooses from a regional list and discourages the last look, including adjacent blockers. Three cuts per new design vary profiles, fractures, planking, ropes, vegetation or fittings. The root fans follow the existing three impact shapes by distance and lane. The fallen trunk and arch share their source models. Hardware, leaves and ice never acquire additional hitboxes. No extra maneuver, speed change, route change, competitive version or new source of pickup points.

The first art review found a comb-like fringe on the low limbs and stacked round blocks on rock shelves. The revision clustered and bent the twigs, split stone beds along a shared slope, broke up the snow line and grounded the lodged wood. The last sheet review added a tie ring, different ranch braces and open, slatted and canvas-covered wagon loads. Some small changes, especially ropes and cut faces, are easiest to see in the studio. Long stretches of rock and snowmobile blockers remain possible. The mechanical sequence for each seed deliberately stays the same.

## Inventory and measured encounter counts

[Raw per-region survey](evidence/obstacle-forge/survey.json) · [existing models, eligibility and actions](OBSTACLES.md) · [geographic mapping](../../src/obstacle-forms.js). The sample uses 32 matched seeds through 635 seconds each. Count each visible placement on every route, including unused lanes, with one per washout span. These are generated encounters, independent of where a human run would end.

| Original look and cue | Before | Original retained | New regional looks and counts |
|---|---:|---:|---|
| Fallen log · jump | 1,895 | 955 | Fractured rock shelf 694, buckled boardwalk 246 |
| Exposed root · jump | 1,702 | 1,484 | Cypress knees 218 |
| Lodged driftwood · jump | 730 | 377 | Reed wrack 210, fallen spruce top 143 |
| Fence · jump | 927 | 442 | Sagging stock gate 280, slatted snow fence 205 |
| Trunk · dodge or timed jump | 4,636 | 1,453 | Lightning snag 1,140, old mooring pile 382, broken ranch post 829, trail cairn 832 |
| Tractor · dodge | 462 | 146 | Loaded hay wagon 316 |
| Storm-bent timber · slide | 5,442 | 1,627 | Moss-draped oak 267, weeping willow 1,441, snowbound fir bough 2,107 |
| Uprooted tree · dodge | 6,355 | 1,943 | Torn willow crown 2,062, iced root fan 2,350 |
| Stone · size-dependent jump or dodge | 5,938 | 5,938 | Twelve original shapes and three rotations |
| Snowmobile · dodge | 1,635 | 1,635 | Original northern machine |
| Deep wash · jump or dodge | 668 | 668 | Existing High Water channel |
| Creek · jump | 2,523 | 2,523 | Full width |
| Flooded lane · dodge | 45 | 45 | Long span |
| Diving goose · dodge | 355 | 355 | Moving dive |
| Leaning tree · jump, slide or run by lane | 124 | 124 | Original fork |

All 51 cuts occurred. 13,722 of 33,437 placements (41.0%) gained new art. For consecutive placements in the same lane within a region, matching design names fell from 3,270 to 1,997 of 29,254 pairs (11.18% to 6.83%, a 38.9% relative reduction). This measure ignores orientation and smaller cut differences, counts fixed-lane placements only and resets at every territory and hunt. It measures recognition variety, not new route mechanics.

The Gulf had the fewest placements, with boardwalks, piles and reed wrack on the opening flats. Cypress and Timber favor root knees and moss. Delta has the widest mix across field edges and flooded timber. Ozark gains broken shelves, snags and cairns. Farm, Platte, Sandhills and the Dakotas gain gates, ranch posts and hay loads. Manitoba draws wetland forms, Parklands mixes brush and snow fences, and Boreal, Foothills and Mountain add spruce, rock and ice. Endless keeps mountain eligibility, with 4,563 new-looking placements out of 11,187.

## Fairness and compatibility

[Independent comparison with #68](evidence/obstacle-forge/parity.json) and the dressed survey agree on the 14,171 generated rows. No fallback rows. Minimum reported decision or lane reserves were 448 ms before 3:30, 485 ms to 7:30 and 485 ms thereafter, above the 420 ms modeled window. These margins describe the solver. Human recognition still needs playtesting. The sample retained 263, 1,247 and 792 multi-exit rows respectively. After 3:30 the validator checked 13,495 predecessor-to-exit combinations. The earlier rows use the existing generator and the same per-entity parity check.

Primary and alternative guided routes finished 635, 1,800 and 3,600 seconds with matching full simulation outputs including actions, score, distance and retrieves before and after decoration. Six historical signed traces across Mastery, Challenge and Gauntlet produced their canonical results. The verifier rejected all four solo samples as ranked entries. These are local checks. No backend or record changes.

The model tests cover 51 unique indexed surfaces, dimensions, ground contact, center slide aperture, adjacent lane clearance and recommended maneuvers at 16, 29 and 32 m/s. Collision volumes retain the existing silhouettes' playable cores. Tips, stems and straps are decorative. The fallen trunk retains the matched directional hull. The report uses the new name at impact, while saved achievements and records continue using the legacy type. Diagnostics expose `appearances` alongside the original counts.

## Assets, capture and performance

The checked-in [offline authoring script](../../scripts/art/obstacle-forge.mjs) builds a 3,482,452-byte indexed pack with 95,764 vertices. A single shared geometry selects one draw range per instance, at most 5,196 triangles. Props reuse the field shader, contact stamp and existing model pool. No new texture or material per cut. The packed normals and colors are normalized bytes. Expanding UVs brings attribute and index storage to about 3.6 MiB, excluding driver costs. The core pack is required for a verified offline install. Runtime fetch or decode failure keeps the original models, as does starting before the pack is ready. Selection is locked for that hunt.

The local build grew from 72,513,029 to 76,000,037 bytes. Required bytes went from 23,120,353 to 26,606,767. Shell bytes stayed at 146,809. These are manifest sizes, independent of transfer compression. Build IDs can vary with build inputs. [GitHub CI on the final art](https://github.com/bladunk/Retriever-Run/actions/runs/50208471284) passed all 307 tests and the production verifier. Deploy was skipped. The normal workspace volume was full, so work and disposable captures used an isolated RAM checkout. GitHub holds the durable branch and review files.

[Take list](evidence/obstacle-forge/selection.json) · [Capture data](evidence/obstacle-forge/render.json). Five six-second production-renderer excerpts under software WebKit at Balanced with the HUD hidden. Each starts at a neutral pose using a deterministic practice seek and guide inputs. Several other seek points caused an immediate hit or early stop and were discarded. A deep seek does not recreate the full preceding input history. Continuous simulation from the Gulf is the survival check. Frames are 320 × 568 at 15 fps, eight physics ticks per frame, displayed at 2× with labels outside the viewport. The studio sheets use the same models in a separate fixed lighting rig. Neither capture is an iPhone frame-rate measurement.

[Continuous offline run](evidence/obstacle-forge/offline.json) · Low, seed 7, software WebKit, 27 ticks per callback. Integration build `44e64c2` ran through all 15 territories to 635.17 seconds on 651 inputs and returned to title for another hunt. The 1,271 samples peaked at 109 geometries against the unchanged 130 gate, 18 textures, 7 tiles, 2 habitat packs, 77 draws and 211,438 triangles. Zero simulation time discarded. The later ground contact and fittings edits increased the pack by 21,912 bytes while retaining one geometry. The long capture predates those edits. Final build `4c05a7c` peaked at 77 geometries and 24 textures across the five short clips. Those recordings overlapped other software graphics workloads.

[Serial timing check](evidence/obstacle-forge/serial.json) · Seed 9, Cypress at 31.5 s, four seconds each, Balanced. Same controls and final state. On software WebKit the baseline and final capture averaged 241.55 and 243.43 ms per presentation (82 and 81 samples), with mean CPU work of 155.41 and 161.07 ms. Peak geometry counts were 61 and 56, textures 20 and 21. No discarded simulation time. One short fixed-step pair with frame extraction is too noisy to infer a speed change. Physical iPhone acceptance remains open.

## Reproduce

Use Node, installed dependencies, Playwright WebKit, FFmpeg, DejaVu and Python with Pillow. The clean baseline checkout must have its dependencies installed. Run from the repository root with `BASE` pointing to that checkout at `2bdfb4f`, `SCRATCH` an absolute disposable directory and `FIELD_BUILD` the absolute candidate build directory.

```sh
node scripts/art/obstacle-forge.mjs
npm test
npm run build -- --outDir "$FIELD_BUILD"
node scripts/verify-production.mjs "$FIELD_BUILD"
node scripts/true-north-check.mjs "$BASE"
node scripts/forge-survey.mjs
node scripts/forge-takes.mjs
node scripts/art/forge-gallery.mjs "$SCRATCH/plates"
export FIELD_BUILD
for pair in 9:31.5 9:66.5 1:192.5 8:383 11:467
do
  start=${pair#*:}
  FIELD_QA_OUTPUT="$SCRATCH/master-$start" node scripts/phase-three-browser.mjs wildcard webkit balanced small film-capture frames cinematic-motion seed="${pair%:*}" from-seconds="$start" seconds=6 film-fps=15
done
(cd "$BASE" && npm run build -- --outDir "$SCRATCH/original")
FIELD_BUILD="$SCRATCH/original" FIELD_QA_OUTPUT="$SCRATCH/orig-31.5" node scripts/phase-three-browser.mjs wildcard webkit balanced small film-capture frames cinematic-motion seed=9 from-seconds=31.5 seconds=6 film-fps=15
python3 scripts/forge-film.py "$SCRATCH"
FIELD_QA_OUTPUT="$SCRATCH/offline" node scripts/phase-three-browser.mjs wildcard webkit low small soak precise offline fast fast-long seconds=635 seed=7 return-check
```

## Physical acceptance still open

1. On an approved iPhone candidate, launch cold with `?perf=1`. Play ordinary Hunt without recording, then use Play Again. Watch for a hitch on first use.
2. In swamp and farm country, call out jump, slide or dodge before acting. Check low limbs, split stumps, gate rails and the wagon from both outside lanes. Confirm a shallow rut is harmless and a deep wash remains clear.
3. Check high-speed shelf, iced fan and snow fence recognition in Canada and through 7:30. Check the death label and report any surprising contact with the seed, territory, time and lane.
4. Relaunch offline, repeat on Auto and Low, then use Settings → Developer performance → Capture performance report. Check `appearances`, frame intervals and asset peaks. Keep Assignment 03 camera comfort and water feedback separate from obstacle recognition.
