# RC.13.2 · Wild Frontier

[Watch 80 seconds of highlights](https://raw.githubusercontent.com/bladunk/Retriever-Run/5767807145616b5971f8aad9f1c21bf618fb4927/docs/production/evidence/wild-frontier/highlights.mp4) · [Watch the continuous 10:35 run](https://raw.githubusercontent.com/bladunk/Retriever-Run/5767807145616b5971f8aad9f1c21bf618fb4927/docs/production/evidence/wild-frontier/migration.mp4)

Guided offline play in Linux WebKit, Low graphics, 320 × 568. Both videos show the game canvas without the HUD or audio. The review capture samples 12 frames per simulated second around region entries and from 7:29 to 7:46. Other sections use about 4.44 frames per second. Playback follows simulation time with no interpolated frames. Use these clips to inspect the changing scenery and the first 15 seconds of Endless. They cannot show how smoothly the game runs on a phone.

[Review the 15 matched territory pairs](evidence/wild-frontier/README.md) · [Cold and restart samples](evidence/wild-frontier/bench/README.md) · [Draft PR 62](https://github.com/bladunk/Retriever-Run/pull/62)

**Status — candidate for visual review. Physical frame pacing and owner acceptance remain open.** The artwork, renderer preparation and input diagnostics changed. The cinematic, fitted equipment, progression, movement and scoring rules, hosted services and activation state are unchanged. No release to Pages, data reset, competition change or purchase took place.

## Build identity and recovery

Main at checkout was `54bf02edaf94a7ac8ca751ba69897cba17a20ce0` after PR 61. The downloaded [public site](https://bladunk.github.io/Retriever-Run/) was 1.0.0-rc.12.3a / `15c2835`, manifest `f47ffd9ebe7874390955`. All 320 manifest assets and the worker and manifest pair were verified. The public build was 71,234,327 bytes.

The tested branch is `codex/wild-frontier`. Runtime implementation through `7acc38d` built locally as 1.0.0-rc.13.2 / `1ab1d86`, manifest `e8d16a33cc54984cb761`. Build IDs include build-time configuration. The checked-in [package summary](evidence/wild-frontier/verified-package.json) describes that local build. Capture builds are identified separately below.

* The first long renderer pass and 15 High comparisons used `523f4fc`. Later revisions added input timestamps, diagnostics, Art Studio controls and corrected asset attribution. The artwork, renderer and gameplay motion in the comparisons are the same.
* The larger continuous recording, menu and update checks and short restart rows used `4467c2f`. The last source change extended only the Art Studio inspection range. The final build supplied the second medium run, pointer checks and full offline control run. Rerun verification on any subsequently published configuration.

The release includes 323 files and 71,648,058 bytes, including 318 required assets totaling 22,256,121 bytes. The shell is 146,519 bytes. The identical 49,178,859-byte film stays independently downloadable. A warm install can reuse 308 asset hashes. The 13 changed/new entries total 2,440,239 bytes, of which 2,422,808 are required. These are byte counts before HTTP compression, manifest/worker requests and cache overhead. An installation including the film holds about 71.4 MB of verified content plus browser bookkeeping and transient files during an update. Available quota and eviction remain browser dependent.

**Rollback** — from a complete checkout with Node and tar, run `node scripts/restore-frontier-baseline.mjs /tmp/retriever-15c2835` using a new directory. This reads the archived First Flight package by SHA-256, overlays 11 changed assets and the worker, restores the [published manifest](evidence/wild-frontier/rollback/content-manifest.json) and verifies the result. A clean reconstruction was compared recursively with the downloaded public site. All files matched. Use the existing Pages rollback process only after owner approval. Roll back the entire verified directory together. Keep browser storage and saves intact. No database operation is involved.

## What changed on the trail

* Four original Wilderness Awaits sky and landscape crops share a 940 × 2048 sRGB WebP atlas. It costs 405,968 transfer bytes and about 7.34 MiB for one decoded RGBA surface or 9.79 MiB with a complete RGBA mip chain. These are estimates, not GPU telemetry. Sky and water share one sampler source. A curved azimuth projection, heading response and ridge parallax keep turns inside the art. Weather and aurora shading remain live. An early test exposed a hard right edge on the summit and a double sun in the Gulf. The final projection and sun mask address both. This is distant matte artwork over real terrain. It does not generate a new mountain mesh at every distance.
* Lower foreground hills open sightlines to the continental divide. The initial pass lost too much relief. The existing minimum-relief test caught that error. The revised sampled mountain range is 22.35 m and foothills range 22.18 m. Endless uses six continuous cosmetic bands. The extra passes change projection, ridge height, turning, bank cover, ice and rock weighting without adding stages.
* Estuaries, flooded hardwoods, levees and gravel shelves use different bank profiles. Platte sandbars shift between its two channels. Dakota pools close longitudinally, while Manitoba has pocketed lagoons, spits and intermittent tributaries. View-dependent water light, canopy reflection, ripples and sediment follow the actual surface. Decorative banks stay outside the playable lanes. The crossing collision code was left in place.
* Tree templates bend as whole stems, with variable root flare, swept forks, differently inclined willow and conifer boughs, irregular margins and baked variation between inner and outer foliage. Delta cottonwoods and willows move closer to shore. The field surfaces use broken erosion patches, leaf litter, weathered margins and cooler snow, with reduced directional texture repetition. Cypress retains the original authored knees and hanging vegetation. The Farm Country treatment retains its existing crop rows. Improvements vary by region. The largest difference is in the Canadian mountain views.
* The Labrador retains its model and fitted rig. Pitch compensation steadies the muzzle, the ears follow landing compression and the tail counterbalances the bank. Existing gallop, jumping, sliding, contact solving and timing remain authoritative. Merged fine roots and fork detail use the three existing fallen-tree bases and the bent overhead limb. Each assembly stays in one mesh and within the tested bounds. Rocks, fences, vehicles, most small logs and wildlife meshes remain the established artwork. There is no new audio library, camera shake, new preset or redesigned menu.
* The chapter card occupies less vertical space. On short screens the subtitle is omitted. The interface audit includes the title, five destinations, collection, trophies, career, tutorial, settings, feedback, Hunt Over and sharing. [Actual menu captures](evidence/wild-frontier/upgrade/) include landscape Skip. Existing controls and five-destination navigation remain in place.

## Interruptions and resource ownership

The owner's 44,771-sample phone session averaged 59.4 FPS and 2.66 ms CPU, with 16 intervals above 50 ms, 11 on the first hunt. The earlier 59.9 FPS session used different conditions. None of the owner values below were measured on this branch. The native targets remain at least 98.5% within 20 ms, few above 33.3 ms, ideally no warmed stalls above 50 ms, no recurring first-use stalls above 100 ms and zero discarded simulation time.

| Owner event, presentation / CPU ms | Investigation and change | What still needs measurement |
| --- | --- | --- |
| Gulf sign 309 / 295 | Two 1024 × 448 notice canvases defer lettering until a sign enters range. The title now warms the font, both backing stores and the sign program. A changed sign gets a version-checked upload while approaching, ahead of the 64 m visibility limit when time permits. | Trace sign-paint, sign-upload and first visible lettering after immediate Hunt. Fast starts can bypass some warmup. |
| Delta trees 208 / 194 and Cypress grass 198 / 184 | Pack requests now start at the title. Keep the first packs until their route segment, register haze before compile and stage each map, mesh and instanced program separately. Previously only the first geometry in a pack was warmed. Release waits for pending compile. | Compare very early starts with starts after title dwell. Initial texture residency increased. |
| Gulf mallard 166 / 152 and Ozark deer 72 / 60 | Previously model warming excluded running. The nearest eligible encounter can use an idle slot after the first second, protecting active and departing models. Work is gated by frame headroom, input and visibility. The resident limit remains two. Expected animation bone updates remain. | Measure initial bone allocation, deer availability and eagle hit rate in Auto or High. Low deliberately uses fallback animals and accelerated callbacks rarely qualify for in-run work. |
| Timber 115 / 102, mountain 81 / 66 | Habitat shader preparation uses the actual instanced layout and registered material hooks. The shared sky shader is initialized at the opening. | A program appearing in the same interval does not identify which compiler or draw blocked. Check program deltas on device. |
| Ozark 99 / 83 and 85 / 69, Platte 85 / 71 | Existing worker, staged integration, tile retirement and six-idle-rock limit retained. Peak sampled integration slice in the two Low runs was 57 then 38 ms. | The runs include CPU contention. Inspect terrain-slice and disposal events separately on iPhone. |
| Boreal 105 / 91 and Foothills 61 / 2 | Retained bounded fern reuse. Optional preparation now runs after submission on eligible frames. A low CPU interval can include browser or GPU wait. | GPU execution time was unavailable. Look for repeatable onset during the forest-to-ridge transition. |
| Gulf restart 75 / 41 | The first second is reserved for play before opportunistic work. Avoid immediate grass/tree eviction on return to the opening. Probe distinguishes handler, first submission and following presentation. | Software measurements vary. No equivalence between submission and displayed motion is assumed. |
| Startup, 222 ms verification and 2,557 ms module request | The boot code waits for intro dismissal before importing the game. Intro-open and intro-close now have separate probe fields. This preserves playback isolation. | Historical timestamps cannot separate time watching the intro from other waits. Compare identical Skip timing. |

The existing download, digest check, cache, decode, geometry integration and GPU stages remain separate. The new small atlas is part of the required offline terrain group. An unavailable texture at render time leaves the analytic sky available. A missing required asset still prevents a verified-offline claim. The app's existing online play and retry paths remain. The scheduler skips an in-hunt warmup step if the prior interval is at least 34 ms, the current frame has already used 7 ms, input is pending, or fewer than 60 ms have passed since preparation. A single upload can itself exceed that allowance. The timing check does not preempt GPU work.

## Regression and interpretation

The full Node suite passed [281 tests](evidence/wild-frontier/test-summary.txt), including signed historical replays, saves, updates, rig clearance and equipment. New tests cover both meshes in a staged pack, storm-wood bounds, six landscapes, the sky fallback and gesture attribution. [Gauntlet parity](evidence/wild-frontier/parity.jsonl) compared independent baseline and candidate source checkouts. Rows, accepted action trace, terminal pose, collision, score, distance, combo, retrieves and skill results matched. Two intentional coasts tested contacts around the 7:30 transition. The owner's seed was driven with a separate automated input stream. This does not reproduce the owner's death. The 30-, 60- and 120-minute simulation traces used 3,158, 6,698 and 13,789 actions respectively. The last is a simulation stress case outside the ranked allowance.

[WebKit pointer check](evidence/wild-frontier/gesture/gestures.json) used browser pointer events at 320 × 568. Two identical gestures before one tick previously overwrote the first diagnostic timestamp. Each input now carries its own event and queue time, including across the vertical buffer. Gauntlet still rejects the second same-tick lateral move under its 90 ms rule. The next eligible swipe, jump, slide and lane change were accepted. Simulated background, pause and resume held at tick 192. These tests do not determine human reaction time. No acceptance threshold or input window changed.

[Chromium offline upgrade](evidence/wild-frontier/upgrade/result.json) exercised a clean install, update interruption and retry, preservation of two fixture profiles, legacy intro flags, a complete film, three manual replays, audio gesture, pause/resume, menu returns, profile switching, sharing and offline Hunt and Play Again. The Skip handler closed the dialog in 5.1 ms in the instrumented session. End-to-end automation took longer. The film playback counter observed one wait. Asset URL creation and revocation balanced on each replay. No intro automatically restarted from normal navigation.

### Continuous migration

The first two Low fixtures used seed 7 on the offline production renderer in Linux WebKit. Inputs came from the simulation's guided route. Each callback can advance 27 ticks. Reported FPS describes software rendering throughput. The accelerated clock and concurrent cloud work make these unsuitable for estimating iPhone FPS. The baseline omitted canvas extraction. The candidate recorded each submitted frame, adding work. Full-run statistics are separate from the final rolling 720 samples.

| Measurement | [Published](evidence/wild-frontier/baseline-webkit.json) | [Candidate render pass](evidence/wild-frontier/renderer-webkit.json) |
| --- | ---: | ---: |
| Simulated seconds / moves | 635.17 / 869 | 635.17 / 869 |
| Presentation samples / discarded | 2,823 / 0 | 2,823 / 0 |
| Peak geometries / textures | 109 / 13 | 110 / 18 |
| End programs / sampled peak draws | 30 / 77 | 31 / 77 |
| Sampled peak triangles | 201,260 | 202,695 |
| Mean CPU / maximum ms | 93.49 / 993 | 99.47 / 626 |
| Average FPS / worst interval ms | 6.7 / 1,065 | 6.4 / 584 |
| Over 20 / 33.3 / 50 ms | 2,823 / 2,817 / 2,544 | 2,823 / 2,822 / 2,796 |
| Rolling p50 / p95 / p99 ms | 55 / 100 / 140 | 198 / 322 / 398 |

The candidate took 448.57 wall seconds including setup. Original wall duration was not logged separately. Both ended with one active and five idle rocks, 62 evictions. The **130-geometry gate passed**. Higher texture residency and slower mean and rolling results are reasons to test on hardware. No native speedup is claimed. Wildlife habitat selection still uses the same species tables, seed logic and visibility requirements. The shifted shorelines affect viable locations. Low recorded four deer appearances versus five on the old run. The seven mallard and five eagle encounters were unchanged. This has no effect on the signed course.

The final [control run](evidence/wild-frontier/control-webkit.json) used the same 102 × 181 drawing buffer, Low preset, checkpoint screenshots and 27-tick cadence as the published baseline without per-frame video capture. The [per-region comparison](evidence/wild-frontier/bench/README.md#continuous-offline-resource-comparison) checks the seed, action count, entire sampled distance trace and final generated-pattern diagnostics. Host load and cache warmth varied between runs. Total mean CPU time was lower in this run, but the final 720 intervals had a higher p99. The software timings cannot establish a device speedup.

| Metric | Published | Final control |
| --- | ---: | ---: |
| Presentation samples / discards | 2,823 / 0 | 2,823 / 0 |
| Mean CPU / maximum ms | 93.49 / 993 | 26.95 / 275 |
| FPS / mean interval / worst ms | 6.7 / 149.96 / 1,065 | 12.6 / 79.55 / 298 |
| Over 20 / 33.3 / 50 / 100 ms | 2,823 / 2,817 / 2,544 / unavailable | 2,819 / 2,804 / 2,320 / 603 |
| Final 720 p50 / p95 / p99 ms | 55 / 100 / 140 | 88 / 139 / 167 |
| Peak geometries / textures | 109 / 13 | 108 / 17 |
| Final programs / peak sampled draws / triangles | 30 / 77 / 201,260 | 31 / 77 / 202,695 |

After 635.17 simulated seconds and 231.88 wall seconds, the harness used Pause, End hunt and Hunt again in the [same offline document](evidence/wild-frontier/return-webkit.json). The second hunt submitted its first frame in 60 ms and logged 109 ms for its first presentation interval. It ran for 2.02 simulated seconds with zero discards. The counters below describe renderer resources. Total browser and GPU memory were unavailable.

| State | Geometries | Textures | Programs | Tiles |
| --- | ---: | ---: | ---: | ---: |
| Late Endless | 99 | 15 | 31 | 6 |
| Returned to title | 99 | 15 | 31 | 7 |
| Opening of next hunt | 93 | 15 | 31 | 6 |

The [larger recording pass](evidence/wild-frontier/recording-webkit.json) reached 635.04 simulated seconds in 985.03 wall seconds with the same 869 guided actions. It submitted 3,426 frames, including the initial frame. The probe counted 3,425 presentation intervals and zero discards. Peaks were 108 geometries, 17 textures, 77 sampled calls and 201,991 sampled triangles, with 31 programs at the end. At this higher readback resolution the software run averaged 3.5 FPS, 91.1 ms CPU and 283.44 ms per presentation. The longest interval was 2,696 ms. These figures include automated frame extraction. The [highlights](evidence/wild-frontier/highlights.json) and [full run](evidence/wild-frontier/migration.json) are review files excluded from the installed package. The 36.51 MB highlights and 80.42 MB complete H.264 recording were decoded end to end. All 957 highlight timestamps and 3,426 full-run timestamps matched their source ticks after applying the documented cuts. Both files downloaded from the review commit matched the local encodes byte for byte.

## Reproducing the review

Use Node 22.12 or newer, the pinned Playwright browsers and their OS dependencies, Python 3 and FFmpeg with libx264. Run from the branch root. The shipped horizon texture is checked in. To repackage it from the original plates, run `bash scripts/frontier-horizons.sh` with ImageMagick's `convert`. Use empty output directories.

```sh
npm ci
npm test
npm run build
npm run verify:production
npx playwright install webkit chromium
node scripts/restore-frontier-baseline.mjs /tmp/retriever-15c2835
git worktree add --detach /tmp/frontier-source 54bf02edaf94a7ac8ca751ba69897cba17a20ce0
npm --prefix /tmp/frontier-source ci
node scripts/frontier-parity.mjs /tmp/frontier-source
FIELD_BUILD=/tmp/retriever-15c2835 FIELD_QA_OUTPUT=/tmp/before node scripts/phase-three-browser.mjs gauntlet webkit high frontier-pairs jpeg
FIELD_QA_OUTPUT=/tmp/after node scripts/phase-three-browser.mjs gauntlet webkit high frontier-pairs jpeg
npm run build -- --mode art-studio --outDir /tmp/studio
FIELD_BUILD=/tmp/studio FIELD_QA_OUTPUT=/tmp/late node scripts/phase-three-browser.mjs gauntlet webkit high frontier-pairs jpeg studio-passes only=alpine-2 only=alpine-3 only=alpine-4 only=alpine-5
FIELD_BUILD=/tmp/studio FIELD_QA_OUTPUT=/tmp/volumes node scripts/phase-three-browser.mjs gauntlet webkit high frontier-pairs jpeg colliders large-phone only=gulf only=manitoba only=mountain
FIELD_QA_OUTPUT=/tmp/gestures node scripts/phase-three-browser.mjs gauntlet webkit balanced small fast gesture-check offline
APP_AUDIT=1 REPLAYS=3 node scripts/directors-cut/browser.mjs dist /tmp/upgrade 390x844 /tmp/retriever-15c2835
FIELD_QA_OUTPUT=/tmp/recording node scripts/phase-three-browser.mjs gauntlet webkit low small soak precise offline fast fast-long seconds=635 seed=7 territory-evidence gauntlet-evidence film-capture frontier-film frames
python3 scripts/frontier-video.py /tmp/recording/frames /tmp/highlights.mp4
python3 scripts/frontier-video.py /tmp/recording/frames /tmp/migration.mp4 --full
```

For a comparable pair without readback, omit `film-capture frontier-film frames` on **both** builds. Add `return-check` on the candidate to inspect renderer residency after ending the hunt. The video script accepts `--verify-only` with the original frame folder and existing MP4. For the restart rows, set `FIELD_BUILD` to each package in turn and use separate `FIELD_QA_OUTPUT` directories with `node scripts/phase-three-browser.mjs gauntlet webkit low small offline fast restart-cycle cycles=3`. Substitute balanced, high and auto, then use `medium cycles=2` in place of `cycles=3` on Low. The [summary script](../../scripts/frontier-benchmark.mjs) consumes the archived restart logs and both continuous control traces. Only the normal production build belongs on Pages.

## Native owner check

1. On a separately approved test build, open with `?perf=1`. Record the build and graphics preset. Keep the existing installation and save. Do not clear the owner's website data.
2. Cold launch without a screen recording. Skip immediately. Start a hunt, noting the first sign, mallard, Cypress and Delta. Export the complete session diagnostics.
3. Play Again twice. Check the displayed restart, rapid lane changes, jump-to-slide recovery and pause. Repeat after watching the intro and visiting the Lodge and Kennel.
4. Reach Boreal, Foothills and the final mountains if possible. Check distant tree haze, near-bank foliage, puddle edges and readability at speed. Enter Endless and watch for water or terrain discontinuities. Use separate video and unrecorded timing sessions.
5. Repeat offline after verified installation. Confirm the film, permanent Watch Intro, Hunt, save, gear and journal. Compare Auto, High and one lower setting. Report heat, battery, input feel and any intervals over 50 or 100 ms with the phase and adjacent operations.

No physical phone, GPU timer or independent human fairness evidence was available. Outstanding items include on-device stall attribution, eagle residency, immediate-start readiness, storage eviction, native heat, repeated-hunt pacing and owner visual review. Hazard overlays cover representative scenes, not exhaustive physical validation of every compound encounter.
