# Assignment 09 · Living Forest

**Draft [#75](https://github.com/bladunk/Retriever-Run/pull/75)** targets `codex/08-terra-nova`. Vegetation runtime at `5e8b3fa`. Review on the same device before approving. There was no merge to main, deployment, preview or backend operation.

## Review in motion

[Download both MP4s and the shot logs](https://github.com/bladunk/Retriever-Run/actions/runs/52371826455/artifacts/18082816119) · [successful assembly job](https://github.com/bladunk/Retriever-Run/actions/runs/52371826455/job/161991360379). The **70-second reel** contains seven ten-second guided passages. The **30-second comparison** has Terra Nova on the left and Living Forest on the right. Both use the production WebGL renderer in the local practice harness, Wildcard seed 17, 320 × 568 per view, Balanced, one frame per eight simulation ticks (15 fps). Titles are outside the playfield. No HUD, soundtrack, interpolated images or native-speed claim. The paired edit requires matching inputs, state, appearances and camera samples before encoding.

Frame sequences from the actual captures, sampled once per second, show [Ozark riverbanks](evidence/living-forest/pass-ozark.jpg), [Cypress](evidence/living-forest/pass-cypress.jpg), [Timber interior](evidence/living-forest/pass-timber.jpg) and [Boreal](evidence/living-forest/pass-boreal.jpg). Cypress shows the largest change to the canopy. In Ozark the trees feel less like stacked plates, but the narrower trees and evenly spaced openings can still look planted. In Boreal the staggered silhouettes hold up best in the middle distance. The dark undersides and low-detail rock edges still stand out. These are judgments from rendered frame sequences, pending live phone review.

* [Original 15 views](evidence/living-forest/before.jpg) and [matched candidate](evidence/living-forest/after.jpg). Full capture archives for [08](https://github.com/bladunk/Retriever-Run/actions/runs/51420292580/artifacts/17700436890) and [09](https://github.com/bladunk/Retriever-Run/actions/runs/51424222184/artifacts/17702140853). Read left to right in migration order. Seed 7, 13 s inside each region, same Wildcard practice portal, 320 × 568, Balanced, Chromium SwiftShader. Both archives include two Alpine follow-ups. [High](https://github.com/bladunk/Retriever-Run/actions/runs/51424222184/artifacts/17701428491) and [Low](https://github.com/bladunk/Retriever-Run/actions/runs/52371985562/artifacts/18081972181) use the same three priority viewpoints.
* [Six rotating pairs](https://github.com/bladunk/Retriever-Run/actions/runs/51424222184/artifacts/17702051327) compare old on the left and new on the right. Inspect [oak](evidence/living-forest/oak.jpg), [cypress](evidence/living-forest/cypress.jpg) and [black spruce](evidence/living-forest/spruce.jpg). These are model diagnostics, 72 angles at 18 fps with fixed lighting. They isolate shape and the shared cutout atlas. Actual gameplay adds the landscape material, bark, wind, fog, instance scaling and lighting. Action archives require GitHub access and expire. The still sheets, [measurements](evidence/living-forest/results.json) and capture recipes are retained here.

## Integration and rollback

[Terra Nova #73](https://github.com/bladunk/Retriever-Run/pull/73) had diverged from main after `be917d8`. Reconciled its `cef76b7` with main `f1c2dca` as two-parent `9a716e5` on the original development branch. Both sides changed only one common file, the progress ledger. It keeps both handoffs and earlier history. Compared all 3,331 resulting file entries against the intended union. Fair Chase #71, its follow-up #74, Horizon #72 and Terra Nova remain together. GitHub reported mergeable and clean. [317 tests, build and production verification](https://github.com/bladunk/Retriever-Run/actions/runs/51419411051/job/158883833978) passed. The verifier checked the built package, with deployment skipped.

1. Owner reviews and approves #73 first. A merge commit preserves the common history. Keep its head branch until #75 targets main.
2. Retarget #75 to main if GitHub has not done so. Check that only 09 remains. If #73 is squash-merged, replay only the commits after `9a716e5` on the resulting main, then verify the diff and rerun CI before approval.
3. Review #75 separately. Dropping this branch leaves Terra Nova intact. After integration, revert only #75's merge on a review branch (first parent for a merge commit). Run tests, build and production verification before a separately authorized release. No save or service rollback is involved.

## What changed after looking at the baseline

The near trees already used solids. Straight open-ended tubes met at different angles and left gaps. Similar horizontal sprays and exposed inner volumes read as shelves. Repeating these forms along both banks exaggerated the effect.

* At `528b070` the first Ozark pilot joined the trunk rings. Its [blocky exposed cores](evidence/living-forest/rejected.jpg) looked worse. At `5fc0820` smaller interiors, divergent twigs and rolled sprays improved the side view. The [four-second river approach frames](https://github.com/bladunk/Retriever-Run/actions/runs/51423504855/artifacts/17699559827) exposed angular background trees. The final pass also changed the outer forms, filled spruce leaders, refined the hanging moss and distributed younger trees.
* The reusable generator in `src/living-tree.js` builds nine shared fluted stem rings, flares and root fins, bare lower limbs, continuous elbows and bent secondary growth. Hardwood forks, sparse snags, irregular evergreen boughs and flooded cypress have separate growth paths. Taper, reach, tilt and stagger vary deterministically. Leaves combine small 3D cores with cutout sprays. They are still approximations, especially when seen edge-on.
* Terra Nova's tile worker now scatters small groups of rushes, fans, wands and pinnate plants with independently seeded scale, moisture and elevation checks. Young stems can establish beside mature trees in three woods, with collision-free spacing checked against existing stem pivots, sign and landmark exclusions and a two-recruit maximum. They use the same grid, warp, reflection and baked ground shading as their parent stand. Existing deadwood, grass, rock and bank arrangements remain. There is no new rock-intersection solver.
* As advised by [Horizon](HORIZON.md), retain the two forest instance batches, depth-writing alpha test, distance culling, shared atlas, existing wind and structural fitting at generation. Use a fixed outer tier on Ozark, Timber and Parklands' secondary stands. No camera-driven near-tree mesh swap. The original distant models and habitat cards still exist. The near shrubs join the existing detail buffer. No new runtime texture, separate streaming pack, material or draw pass was needed. Assets use the existing offline manifest and graphics presets. See [licensing](ASSET_LICENSES.md) and [15 botanical references](evidence/living-forest/references.json). The geometry was authored procedurally. Existing Blender work is reused, no new Blender export was needed.

## Regional audit and inventory

The last column is artistic judgment based on the moving passes where available and the matched gallery elsewhere.

| Territory | Baseline concern | Current stand and understory | Still visible |
|---|---|---|---|
| Gulf Coast | Sparse fringe | Open cypress and tupelo, amber rush colonies | Subtle change at a distance |
| Southern Cypress | Pole-like stems and dagger moss | Fluted knees, bowed tassels, uneven leaf tiers and fans | Dark silhouettes and distant simplified tiers |
| Mississippi Delta | Isolated crowns | Hanging willow, cottonwood and bank shoots | Gaps across the backwater |
| Arkansas Timber | Rounded cutouts | Floodplain oaks, tupelo, fern colonies and saplings | Regular tall boles at some bends |
| Ozark | Flat orange umbrellas | Forked oak and maple, asymmetric slope crowns, recruits and fern patches | Bright leaf edges and visible angular rock banks |
| Midwest Farm | Thin boundary | Mature cottonwood and oak, straw margins | Crops dominate, expensive view |
| Platte | Little riparian layering | Cottonwood, willow and low shoots | Open sandbars show few trees |
| Sandhills | Uniform low cover | Warm grass clumps, distant cottonwood and willow | Limited seed-head detail |
| Prairie Potholes | Sparse pond rim | Aspen and willow with olive rushes | Similar grass to neighboring wetlands |
| Northern Dakota | Bare roots beside the slough | Aspen, cottonwood and taller ochre tufts | Water edge remains abrupt in places |
| Manitoba | Long open reach | Willow, aspen and freshwater shoots | Distant silhouette repetition |
| Saskatchewan | Matching tall crowns | Pale aspen, birch, dead snags and gold shoots | Tall thin trunks at distance |
| Boreal | Shelf-like needles | Spruce, pine, fir, tamarack, mixed ages and shaded fern clumps | Thin angular tips can shimmer |
| Foothills | Few intermediate forms | Mixed pine, fir, spruce and aspen with low fans | Open cuts beneath the ridges |
| Mountain | Repeated triangles | Cold fir, snow pine, spruce, snags and low muted grass | Transition to distant matte remains evident |

## Performance and engineering

[Runtime CI](https://github.com/bladunk/Retriever-Run/actions/runs/51424235460/job/158900329469) passed 319 tests, including new stem topology, deterministic planting and water/clearance bounds, and the existing historical replay tests. Build and production validation passed. At this checkpoint the same 326 files totaled 80,126,606 bytes versus 80,119,192, required content grew 7,414 bytes to 30,732,736. No revision to the geometry gate.

* [Survey results](https://github.com/bladunk/Retriever-Run/actions/runs/51424222184/artifacts/17700534154). Downward rays at 597 stem origins on 60 packed terrain tiles found a maximum reported positive gap of 0.001 m. This tests pivots, not every projecting root tip. Center and both fixed outer lanes, seeds 7 and 2530698129, two template quality cases, comfort on, 390 × 844. In each build, 111,444 attempted Wildcard hazard rays through 450 s yielded zero intersections with sampled near trees, zero clipped targets and a minimum 0.804 s before the modeled lead. The test samples every fourth 60 Hz step and counts cutout triangles as opaque. It excludes distant cards, non-tree decoration, weather and perceptual recognition. The result establishes no regression in that sample. It cannot certify every angle or input history.
* Five matched Gauntlet runs include two coast-to-contact probes and 30, 60 and 120 minutes of guided simulation. Full outputs, row and trace digests matched the #73 checkout. No changes to gameplay, controls, rewards, saves or backend.
* [Offline SwiftShader](https://github.com/bladunk/Retriever-Run/actions/runs/51424222184/artifacts/17701503876) ran the production renderer through all 15 regions into Endless. Low, fast, seed 7, 27 ticks per callback, 635.17 simulated seconds, 550 inputs, zero discarded samples. Peak hunt geometries **109 / 130**, 18 textures. Half-second samples peaked at seven tiles, two packs, 90 draws and 215,372 triangles. The test also returned to title and restarted. [Ten short cycles](https://github.com/bladunk/Retriever-Run/actions/runs/51424222184/artifacts/17699999771) passed bounds and the saved record comparison. Software mean presentation interval 140.42 ms, maximum 719.90 ms, 2,357 of 2,823 above 50 ms. Mean CPU frame work 5.15 ms, maximum 717.90 ms. These software results provide no iPhone pacing or thermal guarantee.

| Matched scene | Triangles 08 → 09 Balanced | Low / High 09 | Draws 08 → 09 Balanced |
|---|---:|---:|---:|
| Cypress | 170,166 → 177,915 | 144,559 / 185,665 | 64 → 64 |
| Ozark | 184,692 → 190,118 | 160,010 / 228,109 | 73 → 73 |
| Boreal | 201,885 → 203,036 | 173,169 / 266,391 | 63 → 63 |

Across 15 single Balanced poses, mean triangles changed from 180,714 to 179,735 and maximum draws stayed at 93. Eight full scenes in each set exceed Horizon’s 180k review line. Farm remains highest at 239,848. The lab’s pre-gameplay triangle measurement is a different workload. Keep the review flag open. At the same form, compact oak index/attribute data changed from 54,280 to 38,432 bytes, black spruce 45,690 to 36,688 and cypress 47,302 to 41,794. Submitted leaf area per unit tree before alpha testing fell from 9.30 to 4.40 for oak and 2.98 to 2.29 for black spruce. **Cypress increased from 0.63 to 2.06.** This is an overdraw risk indicator only. Existing 1024² foliage atlas, about 5.33 MiB if decoded RGBA8 with full mip chain. Actual GPU allocation, fragment counts, upload stalls and heat are unmeasured.

| Matched capture | Peak geometries 08 → 09 | Mean CPU ms 08 → 09 | Mean interval ms 08 → 09 |
|---|---:|---:|---:|
| Cypress | 71 → 71 | 18.00 → 12.51 | 628.64 → 520.64 |
| Ozark | 76 → 76 | 14.27 → 13.07 | 701.16 → 543.03 |
| Boreal | 73 → 73 | 15.41 → 15.16 | 572.13 → 457.10 |

Frame readback, software rendering, runner variation and the programmed clock make these capture costs unsuitable for estimating device speed. Prioritize Cypress fill rate, Boreal High triangle cost and the Farm outlier when profiling hardware.

## Repeat the checks

Use Node 22 with `npm ci` and a sibling checkout of `9a716e5` at `../terra` with its own dependencies. Set `FIELD_CHROMIUM` to Chromium. Install Pillow and imageio-ffmpeg for the QA sheets and edit. The cloud PC failed to provision. Read-only Actions runners supplied the build and browser environment. The temporary branch-only workflow is removed from the deliverable. Reproducible jobs are in the history for [runtime](https://github.com/bladunk/Retriever-Run/blob/5e8b3fa80eac39348af292ca4738d77246763f75/.github/workflows/forest-review.yml), [takes](https://github.com/bladunk/Retriever-Run/blob/32ea800fd62eae117aff8dc02ebf85143b9aeb68/.github/workflows/forest-review.yml) and [Boreal and edit](https://github.com/bladunk/Retriever-Run/blob/868fb6a5f381a58564dec93886cdc03d5e64f7c3/.github/workflows/forest-review.yml).

```sh
npm test
npm run build
npm run verify:production
node scripts/forest-lab.mjs ../terra qa-output/trees reel
node scripts/forest-metrics.mjs ../terra
node scripts/terra-survey.mjs
node scripts/forest-rays.mjs ../terra 7
node scripts/forest-rays.mjs ../terra 2530698129
node scripts/frontier-parity.mjs ../terra
FIELD_QA_OUTPUT=qa-output/pairs node scripts/phase-three-browser.mjs wildcard balanced small film-capture frontier-pairs
FIELD_QA_OUTPUT=qa-output/ozark node scripts/phase-three-browser.mjs wildcard balanced small film-capture frames cinematic-motion seed=17 from-seconds=131 seconds=10 film-fps=15
```

Repeat that last command for each recorded shot and for the three base- folders in the 08 checkout, with absolute output paths. Use `python3 scripts/forest-film.py qa-output` to check correspondence and encode. The first Boreal request at 368 s lacked a neutral entry. Both checkouts used the same 366.5 s pose instead. Low screenshots initially advanced off the matched position, then timed out awaiting all seven tiles with the clock stopped. The QA-only fix freezes paired stills and requests redraws until all seven are present. It retains the original distance tolerance and does not affect game time.

## Owner acceptance on physical iPhone

1. On an approved test build, open `?perf=1`, check the build, then play a cold Auto hunt without screen recording. Check warm Play Again and export diagnostics. The live page has no #75 code yet.
2. Pass near cypress knees, the Ozark crossing and Boreal spruce from the middle and both outside lanes. Check low branches against real hazards, odd roots, crown shimmer, late appearance and the transition between stands.
3. Compare Low and High on the same phone. Watch for hitching at first uploads and forest boundaries, particularly Cypress and Boreal. Check heat after a longer session and verify a fully installed offline restart. Return the seed, territory, elapsed time and diagnostics for any issue.
