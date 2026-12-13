# Assignment 01 · Operation Steadycam

[Draft #66](https://github.com/bladunk/Retriever-Run/pull/66) builds on main ef8c59d, which includes Photoreal #65. Production RC.14.0 67eba16 stays live. The unconfigured local reference 3376aee and candidate d5622fb use the same renderer inputs apart from this camera change and diagnostics. No change to signed courses, obstacle generation, the 450 s continuation, player physics, art, saves or services.

[Watch the 18-second comparison](https://raw.githubusercontent.com/bladunk/Retriever-Run/0633bf284c0fa4c8aac0452c84f68c6f68fb1859/docs/production/evidence/steadycam/turns.mp4) · [Capture traces](evidence/steadycam/takes.json) · [Migration survey](evidence/steadycam/survey.json)

## Diagnosis and decision

Untamed already aligned the world bearing of sky and reflected light, corrected root placement and removed independent ridge rotation. Tiles translate by the moving trail origin. The dog and hazards use the same cross section. No tile reset was needed to reproduce the effect.

The eye follows an arc behind the dog. Turning the view also moves the eye sideways while the dog stays near screen center. In Comfort, the former 37 m chord was centered 10.5 m ahead. At 29 m/s its 2.45 per second exponential response cost roughly 12 m of lead. When it hit the angular limit and released, the whole horizon accelerated behind the nearly fixed dog. The computed peak occurred around 407.95 s. This explains a measurable source of the sensation. Owner comfort remains subjective.

The new camera averages the trail slope over 110 m centered 4 m ahead in Comfort, or 92 m centered 5 m ahead otherwise. This retains a consistent lead across speeds and takes less of the short oscillation into yaw. The rear chord has more lateral room with softer saturation. Narrow portraits get a little extra distance after the first attempt failed the outer-lane dog framing test. The existing pitch, yaw safety caps, responsive lane damping and near-to-far perspective remain. At the Ozark ford the road now travels across the frame more while the treeline swings less. Some rotation remains through sharp bends. No artificial sky counter-rotation or changes to authoritative curvature were introduced.

## Checks

60 Hz full migration camera model, 390 × 844, centered. The survey also covers 30 Hz and landscape. Angles are degrees.

| Mode | Total absolute yaw | Peak deg/s | Peak deg/s² |
| --- | ---: | ---: | ---: |
| Comfort | 3610 → 2884 | 17.76 → 16.47 | 26.76 → 9.61 |
| Standard | 3707 → 3155 | 22.84 → 18.58 | 13.99 → 10.97 |

[Outer lanes](evidence/steadycam/outer.json) cover both sides, both comfort settings and both tree detail levels on seeds 7 and 2530698129. All 148,072 sampled projections were in frame with no fitted-tree hits, including the previous Foothills edge case. Minimum modeled lead beyond the estimate of last safe input was 0.804 s. [Center lane](evidence/steadycam/center.json) added 37,018 Comfort samples with the same result. These are center-point checks at 15 Hz along a 60 Hz camera path. They omit flying geese, contrast and human recognition.

Balanced software WebKit, seed 7 Gauntlet, 320 × 568, guided keyboard events. Each six-second pair matches the input list, executed count and final simulation state. Every eighth 120 Hz tick produced one canvas image, played at 15 fps. HTML and audio are omitted. Captures start from isolated practice positions. These include setup transients and concurrent CPU work. The first two candidate sessions ran slower and the third faster. This cannot establish native performance.

| Start | Peak geometries | Peak textures | Mean CPU ms | Mean presentation ms |
| --- | ---: | ---: | ---: | ---: |
| Gulf 0 s | 55 → 59 | 17 → 23 | 153 → 311 | 206 → 442 |
| Ozark 120 s | 77 → 77 | 18 → 20 | 184 → 284 | 253 → 400 |
| Rockies 435.5 s | 74 → 74 | 20 → 20 | 408 → 258 | 538 → 338 |

Zero discarded samples. The 130 geometry gate is unchanged. No geometry allocation was added. These samples do not replace a new continuous renderer soak. [CI](https://github.com/bladunk/Retriever-Run/actions/runs/49127155692) passed all 295 tests including controls, collision, deterministic courses and replay verification. Local build and production validator passed. The disk was full and a RAM checkout was lost on restart. The rebuild used a sparse checkout and existing WebKit binaries. Preserve the GitHub branch as the recovery point.

**Green-winged teal.** The wildlife-art marker wraps procedural mesh construction. The game already looks ahead up to 110 m but waits for the active slot to clear. [25 Node constructions](evidence/steadycam/teal.json) of nine full-detail teal took 28 and 37 ms initially, then under 7 ms each on a loaded host. This excludes uploads and rendering. It supports watching first use. It cannot attribute the owner's 359 ms interval or justify another resident pool. No wildlife change.

## Repeat and accept

Use separate builds of ef8c59d and the PR with a common seed. Pass the baseline src directory to `node scripts/steadycam-survey.mjs`. Run `node scripts/untamed-sightlines.mjs --sides --ozark-slope` and `node scripts/untamed-sightlines.mjs . --ozark-slope --fitted-baseline` (keep after rows). Capture each build with FIELD_BUILD and FIELD_QA_OUTPUT set to a build directory and a fresh prefix followed by a hyphen and start time. Use `node scripts/phase-three-browser.mjs gauntlet webkit balanced small film-capture frames cinematic-motion from-seconds=120 seconds=6 film-fps=15` at 0, 120 and 435.5. Pass both output prefixes and a destination to `python3 scripts/steadycam-film.py`.

1. On an approved private candidate open with `?perf=1`. Record build, phone, iOS, preset and thermal state. Play cold without recording, then warm and restart.
2. Compare Comfort on and off. Watch the Gulf horizon, Ozark bank and alpine ridges. Check both outer lanes through quick swipes, jumping and sliding. Pause and resume.
3. In Settings choose Developer performance → Capture performance report. Keep cameraMotion with the slow-frame trace. It tracks yaw, path bearing, lateral displacement, bend counts and duration, peak curvature, and a bounded history. The turn projection counts sample fixed lane targets 6–37 m away, excluding wide gates and geese. Report any remaining spin, unreadable approach or teal stall with territory and time.

Owner acceptance and merge remain separate. Keep production untouched. If rejected, retain ef8c59d. The next focused decision is puddle readability after camera acceptance.
