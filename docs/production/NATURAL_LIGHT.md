# Assignment 10 · Natural Light

[Watch the 70 s Hunt reel](https://github.com/bladunk/Retriever-Run/raw/c2dd0702090523f2d1a07a65b1040bb1f64bc376/docs/production/evidence/natural-light/natural-light.mp4) · [30 s matched comparison](https://github.com/bladunk/Retriever-Run/raw/c2dd0702090523f2d1a07a65b1040bb1f64bc376/docs/production/evidence/natural-light/comparisons.mp4) · [Shot list](evidence/natural-light/natural-light.json) · [Review run](https://github.com/bladunk/Retriever-Run/actions/runs/52443231243)

The most revealing moments are the crossing in Cypress and the shifting pools of shade under the spruce in Boreal. The open prairie changes are much quieter. The change in contact is easiest to see against snow.

## Recovery and review order

1. [#73](https://github.com/bladunk/Retriever-Run/pull/73) landed on main at `9019171`. [#75](https://github.com/bladunk/Retriever-Run/pull/75) landed at `bdd7c25` on the **Terra Nova branch**. Its 32-file change set had not landed on main. [Integration #76](https://github.com/bladunk/Retriever-Run/pull/76) at `eaf50d8` joins the two histories on a development branch. Its tree `6bcdb0d09ce30ce3066536cdde5867be540abdfa` exactly matches the recovered Living Forest head, including tests, ledger, licensing and evidence. Clean and mergeable at review. [319 tests, build and verifier passed](https://github.com/bladunk/Retriever-Run/actions/runs/52387022602). No deployment.
2. Review #76 first. Prefer a merge commit and keep its head until [draft #77](https://github.com/bladunk/Retriever-Run/pull/77) is retargeted to main. If squash merging #76, replay only commits after `eaf50d8` onto the new main. Recheck the 10-only diff and rerun CI after retargeting. This handoff grants no release approval.
3. For rollback before merge, leave #77 unmerged. After approval and integration, revert only the #77 merge on a new branch (first parent for a merge commit), then rerun tests, build, verifier and the offline Hunt check. This preserves Living Forest. Only revert #76 separately, after removing dependent changes. No save, backend or competition operation is needed.

## Lighting audit and art decisions

Each sheet places **09 left, 10 right**. Wildcard seed 7, Balanced, identical practice positions 13 seconds into each chapter. Checks match distance, weather, inputs at rest, lane, action and hazard lists. The [last sheet](evidence/natural-light/pair-6.jpg) continues to 461 and 480 seconds. All 17 positions used 320 × 568 Chromium software rendering with gameplay UI hidden. Reference stills came from a separate local build of #76 and candidates from Actions. Hardware, decoder timing and transient resource counts can differ.

| Views | Deficiency in 09 | Treatment and judgment in 10 |
|---|---|---|
| [Gulf](evidence/natural-light/pair-1.jpg) | Strong sky picks up little on the runner | Low sun, warm sand and leg contact. Preserve the original wetland glow. |
| [Cypress](evidence/natural-light/pair-1.jpg) | Even dark strip under dense cover | Cool light in deep shade and broken openings. Still the hardest trail to read in shadow. |
| [Delta](evidence/natural-light/pair-1.jpg) | Pale flat levee and bright distance | Humid near-horizon falloff and warmer soil. Sparse stands keep the lane mostly open. |
| [Timber](evidence/natural-light/pair-2.jpg) | Dark logs can merge with the bank | Floor the bounced light and separate crown tops from trunks. Watch dark wood in fog. |
| [Ozarks](evidence/natural-light/pair-2.jpg) | Bright stone, disconnected crown and runner | Warm rock faces, irregular oak shade, cooler coat. Strongest along the wooded bank. |
| [Farm](evidence/natural-light/pair-2.jpg) | Uniform fill even beneath storm clouds | Weather-softened light, warmer ground. No invented forest cover in open fields. |
| [Platte](evidence/natural-light/pair-3.jpg) | Shallow channels and pale flats merge at range | Cool skylight, sunlit gravel and a low veil. Water geometry stays intact. |
| [Sandhills](evidence/natural-light/pair-3.jpg) | Even brightness across dune faces | Slope lighting and drier distance. Some grass expanses still look uniform. |
| [Prairie](evidence/natural-light/pair-3.jpg) | Weak shadow direction under scattered trees | Warm pockets on the path and distinct shade beside the barn. |
| [Northern Dakota](evidence/natural-light/pair-4.jpg) | Little separation at pale shoulders | Cool bounce and lightly shaded crossing approaches. |
| [Manitoba](evidence/natural-light/pair-4.jpg) | Runner looks suspended above exposed wet ground | More moisture at distance and local foot contact. Open sloughs remain comparatively flat. |
| [Parklands](evidence/natural-light/pair-4.jpg) | Even crown brightness | Warmer upper sprays over cool mixed shade. Watch foliage sparkle. |
| [Boreal](evidence/natural-light/pair-5.jpg) | Dark foreground and gray sky compete | Narrower conifer shade, cool diffuse light and intermittent openings. |
| [Foothills](evidence/natural-light/pair-5.jpg) | Foreground detached from ridge plate | Less low mist, clearer ridges and directional light along the approach. |
| [Rockies](evidence/natural-light/pair-5.jpg) | Snow weakens the paw silhouette | Clearer cold light, shadow separation and muted twilight key. The distant plate remains visible as a separate layer. |

### Why this approach

The old ground bake assumed a single azimuth, sampled the crown at sparse vertices and faded it out at every tile join. The fixed forward lamp and central dog ellipse ignored the canopy. Most regions hit the same fog ceiling. Following [Horizon](HORIZON.md), the terrain worker now projects stems, roots and irregular crowns from planted positions using regional sun direction. It sends a one-channel mask with each tile. Each receiver takes coverage from both neighbours too. Absolute trail coordinates keep the pattern fixed through bends, recycling and origin changes. No moving shadow camera, added scene pass, animated noise or extra foliage draw.

Warm ground bounce, cool hemispheric fill, transmitted crown light, cloud rims, forward haze and ground mist blend with the route. Wet, snowy and twilight weather reduce directional contrast. Slope normals influence the key. The field shader limits shadow contrast on obstacle faces. Rocks reuse the existing contact quad. The Labrador samples cover across a body length. Coat and fitted kit share this attenuation, excluding carried pickups. On a single quad the cast follows sun direction, heading, height and slide, with a separate stride-dependent foot term. Idle and portrait stamps retain their previous behavior.

[Four controlled dawn studies](evidence/natural-light/dawn.jpg) show the Rockies, prairie, Ozarks and Cypress. Top is **experimental** at eight texels per metre with 25 extra filter taps, stronger shadows and extra mist. Bottom is the first mobile pass. These are isolated forced-weather studies at High. The heavy filter darkened Cypress and obscured detail without a convincing payoff on open land. Its mask alone took 967,680 bytes. The final pass uses four texels per metre, softens dense cover, narrows the torso projection and grades the horizon and indirect light by geography. No full depth pass or volumetric shafts. [Low and High](evidence/natural-light/presets.jpg) use the regular weather schedule. Low samples once, Balanced and High soften ground shadows with two further taps and different edge weights.

## Motion and performance

The reels contain genuine guided Hunt output, seed 17, Balanced. Seven ten-second passages use one capture per eight simulation ticks, 15 unique time steps per second at normal simulation pace. The gameplay image is 320 × 568 inside a labelled frame. The 30 s comparison verifies inputs, execution, final state, obstacle appearances and sampled camera time, distance, yaw and lateral position. [Cypress](evidence/natural-light/cypress-contact.jpg), [Ozarks](evidence/natural-light/ozark-contact.jpg) and [Boreal](evidence/natural-light/boreal-contact.jpg) crops put 09 above 10. Some frames show an outside lane or ring rather than paws.

Frame strips and [decoded luma changes](evidence/natural-light/motion-check.json) showed no obvious whole-scene flash at a tile seam. In paired clips the largest adjacent mean change was 4.01/255 in 10 versus 4.05/255 in 09. The reel's larger 9.02 step coincides with a snowmobile and crossing leaving the foreground in the alpine shot. This screen cannot rule out local flicker, grass shimmer or perceived issues at phone refresh rates.

| Paired capture | Peak geometries 09 → 10 | Peak textures | Mean CPU work ms | Mean presentation interval ms |
|---|---:|---:|---:|---:|
| [Cypress](evidence/natural-light/cypress-counters.json) | 71 → 71 | 18 → 19 | 14.76 → 16.00 | 523.99 → 686.33 |
| [Ozark](evidence/natural-light/ozark-counters.json) | 76 → 76 | 21 → 21 | 15.60 → 12.89 | 673.77 → 564.70 |
| [Boreal](evidence/natural-light/boreal-counters.json) | 73 → 73 | 21 → 18 | 20.70 → 12.15 | 571.56 → 374.63 |

Different Actions hosts, software WebGL, frame readback and a driven clock make these capture costs unsuitable for predicting native frame pacing. Cypress worsened in this sample and is the first hardware profiling priority. The other two improvements do not establish a speedup.

* [15 Balanced checkpoints](evidence/natural-light/poses.json) averaged 179,762 → 179,763 triangles and 69.7 → 70.4 draws. Farm peaked at 239,850 triangles and 94 draws. The same eight scenes exceed the 180,000 review line. Peak resident geometries stayed at 62 in these stills, textures at 24 and programs went from 25 to 26. A new rock contact costs two triangles and one draw per visible stamp. Program counts do not measure compilation time.
* One shared 288 × 840 R8 texture uses 241,920 payload bytes with no mipmaps. Seven three-page worker masks total 725,760 bytes plus the CPU atlas, up to four opening packet references and in-flight packets. A changed tile marks the whole texture for upload. Driver memory, upload latency, overdraw, GPU time and heat require hardware measurement. There are no external assets or new asset requests.

## Verification and limits

* 322 automated tests passed locally, including historical signed courses, saves, offline installer checks and three new light tests. Build and package verification passed with 326 files and 30,741,943 required bytes on the local build. The first experimental dog shader used a reserved GLSL name. It was fixed before capture. The shader compiled in the browser checks. No gameplay, camera, backend, menu, progression or water mesh changes.
* [Independent parity](evidence/natural-light/gauntlet.jsonl) matched two Gauntlet coast-to-contact runs and 30, 60 and 120 minutes of guided simulation. These are independent of the Wildcard gameplay captures. [CI at the evidence commit](https://github.com/bladunk/Retriever-Run/actions/runs/52444107044) passed 322 tests, build and verification. Deployment skipped.
* [Terrain](evidence/natural-light/terrain.json) sampled 597 stem origins on 60 tiles with maximum positive gap 0.001 m. The [light survey](evidence/natural-light/air.json) also checks 105 tiles against #76 for identical planted arrays, indices and positions. [Sightlines](evidence/natural-light/approach.json) recorded zero tree-blocked, clipped or never-clear targets in 57,900 approach samples per build from three lanes and two foliage levels. Earliest minimum modelled margin 0.804 s. Rays do not measure recognition.
* The coefficient audit exercised the real atmospheric controller in all 15 regions at three weather budgets, each with route, dawn, overcast, mist, rain, snow, sunbreak and aurora. Some combinations are synthetic. Fog-only transmission at 30 m ranged from 85.08% to 97.60%. This bound excludes local ground mist, tone mapping, object colors and display glare. The full image set covers actual scheduled weather on Balanced and four High/Low positions. No claim of exhaustive pixel-level hazard visibility in every weather and lane combination.
* [Ten short offline hunts](https://github.com/bladunk/Retriever-Run/actions/runs/52443231243/artifacts/18112392448) passed the save comparison. Peak geometries settled at 54 from the fourth round, textures at 20 from the third, with zero discarded samples throughout.
* [Offline Low endurance](https://github.com/bladunk/Retriever-Run/actions/runs/52443231243/artifacts/18112152359) and [09 reference](https://github.com/bladunk/Retriever-Run/actions/runs/51424222184/artifacts/17701503876) each reached 635.17 simulated seconds, 550 inputs, all 15 regions and Endless. The candidate returned to title and started again. Seed 7, 27 ticks per callback, **102 × 181 drawing buffer**, 2,823 presentation samples. Both peaked at **109 / 130 geometries** with zero discarded samples. Half-second peaks were seven tiles, two packs, 90 draws and 215,372 → 215,374 triangles. Hunt peaks were 18 → 19 textures. End program counts were 30 → 31.
* [Software timing](evidence/natural-light/performance.json) worsened. Mean interval 140.42 → 190.98 ms, worst 719.90 → 1,041.20 ms, 2,357 → 2,446 over 50 ms. Average CPU 5.15 → 6.46 ms. Last 720 CPU samples had p95 6.0 → 8.0 ms. Different hosts and accelerated stepping limit attribution. Nonzero sampled tile slice medians rose from 0.4 to 1.4 ms. A local Node 24 timing pass over four tiles per region, three measured iterations each after warm-up, found median generation 21.38 → 20.36 ms, p95 53.13 → 56.10 ms. Projecting the mask alone took 0.74 ms median. Recombining three pages took 0.47 ms median and 1.09 ms p95 with all neighbours present. These CPU samples exclude upload. Before increasing filter width, profile tile completion and texture transfer on iPhone.
* Storage on the original workspace volume was effectively exhausted. Checkout, independent worktree and generated captures ran on the 20 GB scratch volume. Only a disposable package index remains relocated with a symlink. Source, prior evidence and saves were retained.

## Reproduce

Node 22.12 or later, Chromium, Python with Pillow, FFmpeg and DejaVu Sans. Use separate checkouts of `eaf50d8` at ../forest and this branch with `npm ci` in each. Source checkpoints for [reference](https://github.com/bladunk/Retriever-Run/blob/dc4a189bc9a2e44affa49a31a8cc4f2c85ae5ed1/.github/workflows/light-review.yml), [isolated studies](https://github.com/bladunk/Retriever-Run/blob/21ca99639b11114c27b15ae9478729f0a5e92561/.github/workflows/light-review.yml) and [runtime capture](https://github.com/bladunk/Retriever-Run/blob/f5e336128157a2919fe1a9d688e67dc24253a1ab/.github/workflows/light-review.yml) record commands. The temporary review workflow is removed. The checked-in films use CRF 22, the [larger Actions edit](https://github.com/bladunk/Retriever-Run/actions/runs/52443231243/artifacts/18110509538) uses CRF 19. Archive links expire. The checked-in videos and galleries persist.

```sh
npm test
npm run build
npm run verify:production
node scripts/light-survey.mjs ../forest
node scripts/terra-survey.mjs
node scripts/forest-rays.mjs ../forest 7
node scripts/frontier-parity.mjs ../forest
export FIELD_CHROMIUM="$(command -v chromium)"
FIELD_QA_OUTPUT=qa-output/after node scripts/phase-three-browser.mjs wildcard balanced small film-capture frontier-pairs
FIELD_QA_OUTPUT=qa-output/endurance node scripts/phase-three-browser.mjs wildcard low small soak offline precise fast fast-long seconds=635 seed=7 return-check
FIELD_QA_OUTPUT=qa-output/restarts node scripts/phase-three-browser.mjs wildcard low small restart-cycle offline cycles=10
```

Repeat the pairs command against the separately built reference using an absolute output directory. Use `python3 scripts/light-pairs.py BEFORE AFTER OUTPUT`. For the film, run the capture workflow's seven take commands plus the three before takes. Give their parent directory to `python3 scripts/light-film.py`. The review tools operate on local synthetic hunts.

## Physical iPhone acceptance

1. On an owner-approved candidate, confirm the build at `?perf=1`. Run a cold Auto Hunt without recording, then Play Again. Compare timing exports and note any first-use stall.
2. Watch the ground through two turns and a chapter boundary. In Cypress, Timber, Ozarks and Boreal, approach branches, logs and water in the middle and both outer lanes. Check whether the correct action is obvious through alternating shade.
3. Jump, slide, retrieve and change lanes. Watch the feet, vest, coat and their shadow at takeoff and landing. Compare Low and High for flicker, overly dark trunks, blown snow and visible mask edges.
4. Continue into Endless if able. Check heat, repeat offline from the installed icon and export diagnostics with preset, territory, time and seed. No native measurements or owner acceptance are inferred here.

The mask approximates projected crowns on a plane. It cannot reproduce individual leaves, bent branches, precise self-shadowing, limb outlines or light blocked by a bluff. Far shadows fade. Static contact for large props remains approximate. Prioritize hardware sampling of Cypress overdraw, Farm and Boreal load, the first texture upload and dark-wood recognition before adding more light passes. Water reflections remain for Assignment 11.
