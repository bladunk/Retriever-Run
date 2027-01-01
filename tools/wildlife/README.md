# Wildlife studies

Use Node 24 and the locked install. Serve the repository root locally with `python -m http.server 8044 --bind 127.0.0.1` and load `http://127.0.0.1:8044/tools/wildlife/`. Stop the server after review. This viewer uses the same encounter batches, pose solver and disposal path as gameplay. The camera follows the leader over a flat test surface. It doesn't award discoveries. Prefer available rig warms the production loader for mallard, eagle and deer. Use the existing art studio for real weather and the trail camera.

* Profile holds the animal for inspection. Set angle and zoom, or compare dusk with daylight.
* Approach starts before the reaction and runs four seconds. Pause and scrub around contact. Flight advances the ground species into their movement.
* Migration overrides the selector with the Platte crane passage. The game can reduce distant counts with detail.
* Set `FIELD_CHROMIUM` to a system Chromium executable. With DISPLAY set the captures use Mesa. Leave it unset for headless SwiftShader.

For matching comparisons copy this tool directory into a second installed checkout at 22778ec. Serve that checkout on 8045. Use a fresh scratch directory. Use the candidate's capture script for both.

```sh
work=$(mktemp -d)
node tools/wildlife/audit.mjs ../main > "$work/pre.json"
node tools/wildlife/audit.mjs > "$work/post.json"
for mode in sheet before; do
  node tools/wildlife/capture.mjs "$work/old$mode" "$mode" 8045
done
for mode in sheet movie; do
  node tools/wildlife/capture.mjs "$work/final$mode" "$mode" 8044
done
node tools/wildlife/capture.mjs "$work/finalviewrig" rig 8044
python tools/wildlife/assemble.py "$work" "$work/review" sheet studies rigs
```

For HUD footage run the existing production build first. These local practice takes use the fixed-step input traces. Check each take.json for the actual neutral start, motion.json for completion and costs.json for counters. The film is sampled at 10 frames per second. Render wall time is unrelated to playback time.

```sh
take() {
  FIELD_QA_OUTPUT="$work/$1" node scripts/phase-three-browser.mjs wildcard mesa small film-capture balanced hud cinematic-motion motion-costs film-fps=10 seed=31 from-seconds="$2" seconds="$3"
}
take south 39 36
take platte 174 21
take north 280 33
python tools/wildlife/assemble.py "$work" "$work/review" hunt
```

The audit reports typed geometry, index and instance array bytes at full instance capacity. It excludes GPU copies, materials, program caches and rigs. Teal timings include the constructor and exclude disposal, rendering and asset IO. For each tier the first of 200 calls is included in the quantiles. Warm timings are sensitive to concurrent work and collection.

The HUD timings collected for this review used a temporary harness copy with longer local browser timeouts. To reproduce the extra fields, extend the `motion-costs` return value inside the HUD capture loop of that copy. Capture the last art operation at each sample and deduplicate by `art.at` across the take.

```js
const {operations,wildlifeModels,migrationFlight}=window.retrieverPerformance()
const art=operations.filter(o=>o.name==='wildlife-art').at(-1)
return {ticks,elapsed,distance,draws,triangles,geometries,textures,programs,weather,art,
  rigs:wildlifeModels.resident,birds:window.retrieverDebug.wildlife?.species,
  migration:migrationFlight?.drawn}
```

The restart check used 27 ticks per callback for the short mode and a 360-second timeout in a disposable harness copy, following the Assignment 17 fixture. The repair check lengthened waits for software WebGL. These changes affect local automation only.

```sh
FIELD_QA_OUTPUT="$work/restarts" node scripts/phase-three-browser.mjs wildcard small fast balanced mesa restart-cycle cycles=10
FIELD_QA_OUTPUT="$work/context" node scripts/phase-three-browser.mjs wildcard small fast balanced mesa context-check
FIELD_QA_OUTPUT="$work/offline" npm run test:production -- repair offline-only small mesa journal journal-sighting
```
