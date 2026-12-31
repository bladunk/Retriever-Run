# Operation Perfect Retriever · Assignment 17

[72-second reel](evidence/perfect-retriever/highlight.mp4) · [Gallop at two speeds](evidence/perfect-retriever/gallop.mp4) · [Five seconds of portrait gameplay](evidence/perfect-retriever/portrait.mp4) · [Wet track crop](evidence/perfect-retriever/rut.mp4) · [Wet coat](evidence/perfect-retriever/wet.jpg) · [Equipment](evidence/perfect-retriever/equipment.jpg)

[Draft PR #85](https://github.com/bladunk/Retriever-Run/pull/85) targets main directly. Codex owns branch `codex/perfect-retriever-17` from merged main `015b70fcf94f0cc26b5aa45f04af361001a0505d`, RC 14.0. Runtime commit `4fc43c5` touches lab-rig, kennel-material and main. Studio, tests and evidence follow separately. Draft only. No deployment, service change, new dependency, save migration, scoring change or edition change. Revert that runtime commit together to restore the previous look. Both original GLBs remain byte-for-byte intact.

## Watch guide

| Reel time | What to compare |
| --- | --- |
| 00–18 | Yellow Labrador orbit, gallop, quarter speed, muzzle |
| 18–36 | Boyd in field kit under the same lighting |
| 36–44 | Jump and landing, especially the wrists at 39 seconds |
| 44–52 | Shoulder drop, neck angle and recovery |
| 52–60 | Alternating lateral inputs from behind, stationary rig |
| 60–68 | Loose fitting studies, including combinations outside career availability |
| 68–72 | Actual built Hunt, main on the left, candidate on the right |

The first 68 seconds are isolated Three.js studies. The stride loop is sampled at 36 phases and displayed at 2 Hz and 0.5 Hz. The jump follows a .92 s arc. The studio tracks height and approximates slide and steering inputs. The dog stays centered, so the turn study does not show lane displacement. The studio has a grid and fixed light without terrain or cast shadow. The camera, kit and inputs match between columns. Boyd's initial studio orbit inherited the previous fitting and shared yellow tint setting. The [separate wet comparison](evidence/perfect-retriever/wet.jpg) uses his production cream setting. The final studio restores breed defaults on load.

The HUD clips use seed 31, Gulf Coast Marsh, Balanced, 320 × 568, DPR 1, Chromium SwiftShader. The normal-speed recording samples at 10 fps. Jump at 2.817 s and left at 3.833 s. The longer candidate clip includes the lane exit. At 1.383 s the center line enters a shallow rut at 15.43 m. The crop repeats those frames slowly. Spray is hard to distinguish against the soil and the dog clears the larger water crossing. This is limited evidence of surface response. There is no footage of a full ford or consecutive production lane reversals.

## Deficiency audit and decisions

* **Structure.** Both 54-bone skins have a substantial muzzle, deep brisket and distinct folded ears. In side view the waist is quite narrow, the extended leg tapers sharply and the raised tail tip curls above the topline. The mouth is fixed. Head, three neck segments, torso, mirrored shoulders, separate foot targets and a six-segment tail support the existing wardrobe. No independently driven eyelids, tongue or jaw were identified. Keep the bind mesh and neckline until a replacement can beat these views across outfits. No Blender export or new facial animation.
* **Motion.** The eight clips are Idle, Alert, Walk, Gallop, Jump, Land, Low and Fail. Walk and idle already shift weight. The running camera makes the regular tail beat and feet skating backwards relative to the body easy to see. A 14 m/s input covers 6.92 m per cycle. The clip cannot span this distance with planted paws at the current cadence. Holding one pad rigidly for the entire apparent support would pull the limb away from the trunk. The forefeet support in sequence followed by the hind pair. The gathered portion still has little suspension.
* **First pass.** [One trial stride](evidence/perfect-retriever/first-pass.mp4) changed phase and shoulder sweep. It lengthened reach, but the rear lifted early. Body rotation alone left the heavily weighted IK handles behind. The mixed bind-vertex diagnostic including ankle groups fell from 10.06 to 9.57 m/s. The isolated scene remained at 6 calls and 26,309 triangles. This preliminary metric differs from the toe-only check below.
* **Second pass.** Use a smaller hind arc. Transform backward travel into each target's parent space once, restore authored poses each tick and move handles with the shoulder sweep. The existing support pass still probes the deformed skin. A bounded phase adjustment leaves more time at extension. Speed increases sweep without changing distance, action inputs or replay stride. The lead foreleg now reaches farther in profile. On descent the wrists unfold toward the early gallop pose before the existing landing blend. Compression starts within the airborne animation. At full slide the extra head angle and lowered tail are subtle. The outer actor, terrain, cast shadow, shade, camera and collision volumes are untouched.
* **Life and coat.** The existing alert, breath, ear follow, pickup reach and turning gaze stay active. Added a varying idle tail amplitude and countersteer near the tail root. The original normal and coat shader already filters small detail. Reuse the grain, color mask and roughness for darker wet guard hairs, strongest at the ankles. Extend grazing light to Boyd and attenuate it when damp. No shell fur, extra lights, samplers, vertices or passes. Splash events temporarily damp the whole coat, so brief puddles can still darken too much of the torso. Event positions estimate fore and rear contact from stride and use the existing pool. They do not raycast each pad on sloped terrain.
* **Kit.** The collar and tag follow the neck, the bib hangs in front and the weighted vest follows the back. The gallery shows a narrow bib edge in profile and a tight shoulder fit. Some collar hardware is occluded from this side. Catalog swaps, weighted shells, rapid slide clearance and the single carried prop have automated coverage. The gallery samples leather, brass, bandana, signature and three vests. It is not exhaustive visual clearance for all coats, the 92 collar entries or the 50 vest entries. No unlock, selection, Boyd gate or pickup visibility logic changed.

### Reference and rights

Viewed [retrieval](https://commons.wikimedia.org/wiki/File:Black_Labrador_Retriever_retrieving.jpg), [Zeus jumping](https://commons.wikimedia.org/wiki/File:Jumping_Retriever_Zeus.jpg), [fox red fetch](https://commons.wikimedia.org/wiki/File:A_fox_red_Labrador_fetching_his_toy.jpg), [underwater motion](https://commons.wikimedia.org/wiki/File:Labrador_Retriever_in_Water.ogv) and [slow-motion play](https://commons.wikimedia.org/wiki/File:Goldendoodle_and_Black_Lab_puppies_playing_in_slow_motion.webm). The leap shows folded forelimbs with trailing hocks. The retriever keeps the object above spray. The black pup extends through push-off around 4–5 and 43–44 seconds and gathers under the trunk on turning. Age, swimming and play limit comparison. Adult working-dog side and head-on footage across walk, trot, canter, timber, acceleration and braking remains a reference gap. No reference media shipped.

[License register](ASSET_LICENSES.md) and [original credit](../../PORTRAIT.md#asset-credits) apply to all captures. Labrador by kenchoo and all of life via 3DPets, CC BY 4.0, previously modified for the game and Boyd. Retargeted Quaternius motion is CC0. This revision changes playback, shading and contact effects only. No private photography or new licensed inputs.

## Measurements

[Toe samples and CPU](evidence/perfect-retriever/metrics.json) · [Main frames](evidence/perfect-retriever/mainhud.json) · [Candidate frames](evidence/perfect-retriever/hud.json) · [Context recovery](evidence/perfect-retriever/context.json)

| Speed | Yellow Lab slip, main → candidate | Boyd slip, main → candidate |
| --- | --- | --- |
| 11 m/s | 7.49 → 6.62 m/s | 7.45 → 6.54 m/s |
| 14 m/s | 10.12 → 8.91 m/s | 10.10 → 8.88 m/s |
| 20 m/s | 15.42 → 13.55 m/s | 15.40 → 13.53 m/s |

Each of 120 phases uses vertices below 11 cm at bind grouped by primary toe bone. Compare centroid travel to belt travel when both endpoints have a lowest vertex below 5.5 cm. At 14 m/s qualifying intervals fell from 183 to 167. Total absolute drift across all toes dropped from 7.63 to 6.13 m for yellow. Shorter contact contributes to the change. This proxy includes pad rolling, ignores lateral slip and does not measure real ground force.

At 14 m/s the median process CPU per pose was 0.251 → 0.278 ms for yellow and 0.248 → 0.271 ms for Boyd. Seven batches of 480 calls, Node 24.22.3, pinned to one logical CPU on a shared Linux host. Timing varies with concurrent workloads. This includes CPU skin probes and excludes GPU vertex skinning. No device GPU timer result.

| Isolated view, unchanged | Vertices on dog | Body triangles | Calls incl. grid and gear | Total triangles | RGBA8 coat before mipmaps |
| --- | ---: | ---: | ---: | ---: | ---: |
| Yellow, leather | 14,568 | 24,797 | 6 | 26,309 | 9 MiB |
| Boyd, signature, no vest | 19,726 | 34,298 | 7 | 36,106 | 16 MiB |

Two textures remained resident through yellow → Boyd → pointer → yellow. Geometry counts were 6, 11, 10, 10 including the four debug marker geometries initialized after the first draw. Over the matched 40 gameplay frames both medians were 63 draws and 166,516 triangles. Peaks went from 68 / 169,529 to 68 / 169,629. Peak geometries, textures and programs were 56/22/22 and 57/21/23. Streaming state differed. The five-second sample peaked at 69 / 170,455, inside 100 / 180k for this opening only.

## Review and continuation

After npm ci, serve the repository root on localhost with `python3 -m http.server 8111 --bind 127.0.0.1` and open `/tools/retriever.html`. Use rate zero and +1 frame to step. Select front, rear or side, adjust angle and sun, toggle wetness and inspect the rig. Green markers approximate target proximity. They are independent of the skin-based slip measure. Run `node tools/retriever-metrics.mjs` and repeat with the baseline src path. The HTML, test, benchmarks and footage stay outside dist.

### Physical iPhone acceptance remains open

- [ ] Back up a progressed profile with a nondefault coat, Boyd and saved outfits. Check upgrade, rollback and older replays before accepting.
- [ ] Run cold and warm launches, then offline after a full install. Interrupt a model download and confirm fallback, retry and recovery.
- [ ] Compare Auto, Balanced and Battery Saver for a full migration and warm restarts. Record device, iOS, heat, frame time, memory and stalls at the three prior peaks.
- [ ] Frame-step forepaw contact, landing into slide, steering near a gate, wet pads and pickup alignment. Inspect the rear view at normal speed with HUD and Comfort.
- [ ] Swap gear and dogs repeatedly, background the app and restore graphics. Confirm one active dog, intact progression and no duplicate rewards.

### Assignment 18

Prioritize licensed adult working Lab footage, a distance-calibrated clip and pad tracking on uneven surfaces. Reassess tail taper, jaw and eyelids only with a reversible weighted variant. Review rapid lane changes, shallow crossings and retrieval from gameplay before character sign-off. Carry [Assignment 16 findings](CHANGING_SEASONS.md#assignment-17-priorities) forward, including Gulf 9.7 s, Cypress 43.7 s, Ozark 129.9 s, High Timber rain, straight snow edges, pale repeated cliffs, cabin readability and the two Platte sightline flags. Keep the nine Endless bands and terrain budgets. No estate work.

### Verification log

- Node 24.22.3 with locked npm ci. Full npm test passed 343 tests, no skips. The additional Node fallback test passed separately with the browser-only GLB import unavailable. It exercises the procedural dog through repeated model choices, resets and equipment application.
- npm run build and npm run verify:production passed. Build 6ac0279, manifest b02dcf41419fd7579f59, 326 files, 30,810,722 mandatory bytes. The release number stays at RC 14.0.
- Seed 7 WebGL loss paused at tick zero and stayed paused through restoration. Rendering resumed at tick 62. A 120-second restart wait expired at 2.87 s of rendered play. A local harness retry with 90 ticks per callback and 360 seconds per report completed [three hunts](evidence/perfect-retriever/restarts.json), unchanged saved record and bounded tiles and wildlife. Each reported 13 discard events at this artificial pacing. Do not use the test for timing acceptance.
- A [second three-hunt check](evidence/perfect-retriever/restarts-27.json) at 27 ticks per callback, 360-second report timeout, seed 7, Balanced, small fast viewport passed with **zero discards**. End-of-hunt geometry counts 53/54/55 and texture counts 20/21/22 warrant a longer residency soak. The harness changes were temporary. Production timing was unchanged.
- [Offline recovery](evidence/perfect-retriever/offline.json) passed in Chromium using production-browser.mjs small offline-only repair. Intentional 503 responses interrupted labrador.glb. Retry reused verified content. The worker repaired a deliberately damaged cache item. Offline launch, background pause, resume, a completed hunt, saved run increment and the last Kennel card passed. No live accounts.
- [npm run stress](evidence/perfect-retriever/stress.json) passed 10,000 seeded sessions, 31,865,173 ticks, 6,001 guided and 3,999 free play. The two capture builds used the same locked dependencies. git diff --check passed against 015b70f.
- The local capture command used FIELD_CHROMIUM=/usr/bin/chromium and FIELD_QA_OUTPUT set to a temporary directory with `node scripts/phase-three-browser.mjs wildcard small film-capture balanced hud cinematic-motion motion-costs film-fps=10 seed=31 from-seconds=0 seconds=5`. Set FIELD_BUILD to main's dist and seconds to 4 for the left column.
