# Assignment 03 · True North & High Water

[Draft #68](https://github.com/bladunk/Retriever-Run/pull/68) · Base `3c6f2ff` (Wildcard #67). Production remains on manifest `a76405b89b12ab92953d`. No backend or saved-data changes.

[Three cameras · 19 seconds](evidence/true-north/camera.mp4) · [Water in Wildcard · 15 seconds](evidence/true-north/water.mp4) · [Tracks](evidence/true-north/tracks.jpg) · [Creek](evidence/true-north/creek.jpg) · [Deep wash](evidence/true-north/wash.jpg) · [Cypress bank](evidence/true-north/cypress.jpg)

## True North · f347f8d

The old bends reversed frequently. Steadycam averaged 110 m of that path in Comfort and shifted the camera sideways using a different rear chord. This could point across a bend, with the dog up to 15 cm off the central viewing line even in the middle lane. The sign changed with the bend. There was no constant left offset. Terrain tiles translate. The sky uses world bearings, but the far southern silhouette followed just 62% of lateral origin movement. That introduced sideways drift independent of camera yaw.

Broader visual bends now share one centreline across terrain, obstacles and scenery. Comfort uses a 20 m chord centred 1.8 m ahead, standard uses 16 m centred 2.4 m ahead. Both retain Steadycam's portrait framing, pitch, lane response and safety limit. Both southern layers take full lateral translation, with depth set by their radii. The northern ridges already did this. Distant layers remain horizon approximations. Moving the nearest Cypress tree line out 30 cm restored clearance on the changed trail.

[Centred portrait survey](evidence/true-north/alignments.json) · 450 seconds at 60 Hz in Comfort. The distant bearing model uses the 217 m southern silhouette in the first minute and a 510 m ridge in the last 30 seconds.

| Measure | Original | Steadycam | True North |
|---|---:|---:|---:|
| Mean absolute aim error | 1.08° | 3.79° | 0.15° |
| Peak absolute aim error | 5.78° | 8.50° | 0.39° |
| Peak yaw speed | 17.76°/s | 16.47°/s | 6.29°/s |
| Peak distant bearing speed | 18.96°/s | 15.63°/s | 5.64°/s |
| Peak lateral anchor error | 9.68 m | 9.68 m | 0 m |

At 43 s the Steadycam aim was 20.98° against a 24.63° tangent. True North measured −2.10° against −2.12° on the broader bend. The original owner recording was unavailable. Cypress reproduces rapid lane changes near that time using a guided seed. The projected centres of all 54,012 synthetic targets per view stayed in frame across three lanes, two aspects and both modes. This measures framing only. Human recognition, occlusion and comfort still need playtesting. The diagnostic export adds peak and sampled alignment. Bend detection thresholds follow the new curvature.

## High Water · 4b8dd49

Single-lane hazards now read as a **deep wash** fed from one bank. Jump the dark, foaming cut or take a clear lane. The feeder is shallow. Full creek crossings still require a jump. Thin rain tracks use the soil shader and existing splash effects, with no collision entities. They skip Sandhills and the two highest territories. The old isolated patch and short creek ribbon are gone. Reusable meshes fit the ground out to the bank. The water shader uses silt, broken edges, current and whitewater. Early captures showed overly bright, regular tracks and a pinched outlet. The final version breaks up the tracks and flares the inlet. The confined deep area remains compact, especially against a dark outer bank. The connection to the verge is visual, without a hydrology simulation.

The signed `puddle` ID, three nested deep volumes, creek width, route choices and timings remain unchanged. The original mathematical path still drives the swept solver including diving geese. Visible poses use its rigidly rotated contact space within 3 m and blend to scenery by 11 m. The historical bend-amplitude assertion remains on the signed path. The visual regression test separately checks both directions and a smaller maximum heading. No new ruleset.

## Checks and limits

* [Parity and water routes](evidence/true-north/parity.json) · 14,171 rows matched merged Wildcard exactly over 32 seeds to 635 seconds. 3,236 water rows, 144 with multiple exits, zero fallback rows. 668 deep washes in the first seven regions. Later water rows use full crossings. Opening water rows had at least 469 ms modeled lateral reserve. From 3:30 onward the minimum combined reserve was 485 ms against 420 ms required. All 1,927 tested entry/exit combinations on later water rows cleared. Eight guided primary and alternative runs reached 10:35, including seamless Endless.
* Ten matched runs through failure across five courses reproduced controls, contacts and metrics. Six historical Mastery, Challenge and Gauntlet traces verified canonically. Both solo courses remained ineligible for signed Gauntlet verification. No hosted submissions.
* 304 automated tests passed locally. Production build and manifest check passed. The local build contained 72,513,029 bytes, including 23,120,353 required bytes. No new downloaded artwork. The 130 geometry gate is unchanged. Camera clips peaked at 74 geometries. Water clips peaked at 70 before and after. These are short captures. The extended runs above are simulations.
* [Serial comparison](evidence/true-north/serial.json) · Wildcard seed 2, first five seconds, one software WebKit run each. Before and after had 57 peak geometries, 22 → 23 textures and zero discarded time. Mean CPU 129.13 → 133.26 ms over 84 samples, worst 271 → 361 ms. Mean presentation interval 181.80 → 177.39 ms over 83 samples, worst 335 → 305 ms. All intervals exceeded 100 ms under software capture. This cannot establish a native speed improvement. Other clips ran concurrently and their counters include scheduling overhead.
* The workspace disk was full. An environment restart cleared temporary files. The branch and evidence were recovered in RAM from clean checkouts and the session record, then pushed. No existing project evidence was removed.

### Reproduction

Use Node 22.12+ with `npm ci`, `npm test`, `npm run build` and `npm run verify:production`. From the candidate run `node scripts/true-north-survey.mjs ../original/src ../wildcard/src` and `node scripts/true-north-check.mjs ../wildcard` against independent checkouts of ef8c59d and 3c6f2ff. Install dependencies in the latter.

[Camera takes](evidence/true-north/camera.json) compare ef8c59d, 3c6f2ff and f347f8d on common Gauntlet inputs. [Water takes](evidence/true-north/water.json) compare f347f8d and 4b8dd49 on Wildcard to hold the camera fixed. Build IDs in the logs identify local bundles. Each clip begins from a neutral pose. The joiner checks the identical seeds, inputs, executed counts and final states. Each 320 × 568 Balanced software WebKit panel samples every eighth 120 Hz tick, played at 15 fps without interpolation or audio.

Use the candidate capture script with each corresponding unconfigured build and the take values from the JSON. Use prefixes `base`, `nref`, `ncam` for camera and `dry`, `wet` for water.

```sh
FIELD_BUILD="$build" FIELD_QA_OUTPUT="$root/$prefix-$from" node scripts/phase-three-browser.mjs "$course" webkit balanced small film-capture frames cinematic-motion "seed=$seed" "from-seconds=$from" "seconds=$seconds" film-fps=15
python3 scripts/true-north-film.py "$root" "$out" camera
python3 scripts/true-north-film.py "$root" "$out" water
```

The two implementation commits have disjoint paths. Reverse-application checks passed independently. Revert either implementation commit on a review branch and rerun tests. Retain these measurements as historical evidence. No production rollback is needed.

### Owner iPhone acceptance

1. On an approved candidate open `?perf=1`. Run cold and warm without recording. Check the dog stays centred on straightaways and the horizon feels anchored in both camera settings.
2. Around 38–46 seconds try rapid lane changes. Check outer-lane visibility on bends and the mountain skyline later in the run.
3. Run through thin wet tracks, pass a wash on the clear side, then jump a wash and a full creek. Check that the safe line and cause of any miss feel clear.
4. Try Play Again and an offline launch. Export Settings → Developer performance → Capture performance report with seed, time, cameraMotion and the slow-frame trace. Flag discomfort, ambiguous water or recurring stalls before approval.
