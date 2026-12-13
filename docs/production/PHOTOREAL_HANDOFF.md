# Operation Photoreal working record

Implementation, integration and evidence owner in this branch is Codex. Base ef99da4fc6c63744d95ca296120f21cfa76a2486 includes Forge #63 and Untamed #64. The PR #64 tree at 8070d52 is identical. Production reported RC.13.3 build 706b41b, manifest d003664b9f87387dd5e2. Local Untamed captures used cc79ad5 with fixture configuration. Preserve both contexts. Never copy credentials into evidence.

Recovered the 635 second seed 7 offline take, 24 High positions with HUD and clean pairs, chapter timing, QA logs, rollback tools and independent checkout. No gameplay source differences at 5d2562f. Protected boundaries include all signed and solo courses, saves, input, competitive services, the film and its lifecycle. Changes are limited to visual sources, local tooling, tests, package label and review documentation. No deployment or merge.

The Ozark fixed sample misses the mid-bend flat green masses. Inspect frames at 123–148 s as well. The wet cross section excludes oaks on the banks and makes outer cards conspicuous. The new shelves carry rooted crowns. The nursery now keeps the distant deciduous silhouettes inside their atlas cells. 73df0c5 contains both passes. c777b08 adds the terrain material, shade and atmosphere revision after the noisy snow trial. 445c2c0 adds animal changes and a gentler treeline. 58d7199 includes the first checks. 24f21fb attaches rollback data. 9a17859 reduces the cost of the new Ozark woods. Look for draft PR #65 on codex/photoreal.

Release renderer e9b6fe9, manifest a5f8c8f3c25a1ac85a95. The final far-bank trial cut the High Ozark view from 238,850 to 177,870 triangles. The shadow and lighting study build 32fab5e was intentionally stopped after the Dakota chapter. Its footage is excluded from the continuous take. The High stills keep its 23 unchanged locations and use the e9b6fe9 Ozark frame.

Cloud scratch under /dev/shm is disposable. During this task photoreal is the source checkout, p-slope is the final build, p-site is verified production, p-restore2 is recovered production, ppairs and plate hold the selected High positions, pfilm is the final continuous take, urun is the recovered baseline and p-ver is a separate test tree. Check GitHub for a newer checkpoint before re-running any expensive jobs. Use the report and its linked evidence for final status.

Pending at the gallery checkpoint were final Low video, animation samples, approval and regression records. Follow-up should first inspect the latest ledger entry and working CI results. Do not publish.

### Lighting and crown review

After the e9b6fe9 capture was interrupted at 468 seconds, the wet Ozark review moved from the frozen diagnostic portal to same-tick moving frames. Two portal probes rejected the position as clamped. The working camera samples at 125.025, 128.175, 139.2 and 147.075 seconds compare e9b6fe9 to e334f30. The latter roughens wet gravel on Low. Its continuous take is pcomplete. The studio grove exposed a separate leaf-wrap defect. Build 3376aee changes the UV projection, adds a failing-then-passing mesh test and keeps the same geometry. Production verification and byte-for-byte local package recovery passed for manifest 8c80b8eb0e260edb59f9. Art Studio files with the new correction are in p-study-pstudio8. The matching render without the correction is p-study-pstudio6. The last production build is p-final8 and its continuous capture is p-final-take. See the final record below before resuming work.

### Repeatable checks in a fresh checkout

Use Node 22.12 or newer and the repository lockfile. The original runner used Node 24.22.3 and installed matching dependencies shared read-only across local worktrees. Normal Vite builds and CI use the project scripts. Python review scripts need Pillow and NumPy. Use FFmpeg with H.264 and ffprobe on PATH. Set an absolute output directory outside the repository for captures. The example assumes a local shell, installed Playwright browsers, a fresh scratch directory and the same dependency set in the Untamed checkout. The Git repository must include the merge history.

```bash
npm ci
npm test
npm run build
npm run verify:production
npm run preview -- --host 127.0.0.1 --port 3000
```

Use the local URL Vite prints and add `?perf=1` for recorded diagnostics. Bind localhost only for local use. A separately configured private HTTP preview may require binding the server on the interface specified by the environment. No public deployment is implied.

```bash
S=$(mktemp -d)
E=docs/production/evidence/photoreal
git worktree add --detach "$S/base" ef99da4
(cd "$S/base" && npm ci && npm run build && npm run build -- --mode art-studio --outDir "$S/base-studio")
npm run build -- --mode art-studio --outDir "$S/studio"
node scripts/frontier-parity.mjs "$S/base"
node scripts/untamed-sightlines.mjs "$S/base" --fitted-baseline --ozark-slope
node scripts/untamed-sightlines.mjs "$S/base" --fitted-baseline --ozark-slope --sides
node scripts/restore-photoreal-baseline.mjs dist "$S/pages"
APP_AUDIT=1 REPLAYS=3 UNTAMED_CHECK=1 node scripts/directors-cut/browser.mjs dist "$S/upgrade" 390x844 "$S/pages"
FILM_FAULTS=1 REPLAYS=2 node scripts/directors-cut/browser.mjs dist "$S/faults" 430x932

capture_positions() {
  FIELD_BUILD="$1" FIELD_QA_OUTPUT="$2" node scripts/phase-three-browser.mjs gauntlet webkit high frontier-pairs jpeg "${@:3}"
}
capture_positions "$S/base/dist" "$S/old"
capture_positions "$S/base-studio" "$S/old-late" studio-passes only=alpine-{2..8}
capture_positions "$PWD/dist" "$S/new"
capture_positions "$S/studio" "$S/new-late" studio-passes only=alpine-{2..8}
capture_migration() {
  FIELD_BUILD="$1" FIELD_QA_OUTPUT="$2" node scripts/phase-three-browser.mjs untamed webkit low small soak precise offline fast fast-long seconds=635 seed=7 territory-evidence gauntlet-evidence film-capture frontier-film frames return-check chapters
}
capture_migration "$S/base/dist" "$S/old-run" > "$S/old-run.log"
capture_migration "$PWD/dist" "$S/run" > "$S/run.log"
FIELD_BUILD="$PWD/dist" FIELD_QA_OUTPUT="$S/high" node scripts/phase-three-browser.mjs untamed webkit high small soak precise offline fast fast-long seconds=15 seed=7 film-capture frontier-film frames

DEST="$S/photoreal"
mkdir -p "$DEST/bench"
cp dist/content-manifest.json "$DEST/candidate-manifest.json"
python3 scripts/untamed-gallery.py --photoreal --output "$DEST" --before "$S/old" "$S/old-late" --after "$S/new" "$S/new-late"
python3 scripts/untamed-details.py "$S/old-run/frames" "$S/run/frames" --root "$DEST"
node scripts/art/photoreal-bench.mjs "$S/old-run" "$S/run" "$S/old,$S/old-late" "$S/new,$S/new-late" "$DEST"
bash scripts/untamed-film.sh "$S/old-run/frames" "$S/run/frames" "$DEST"
bash scripts/art/photoreal-motion.sh "$S/old-run/frames" "$S/run/frames" "$S/high/frames" "$DEST"
```

Use a new directory for each attempt. Image names are simulation ticks and a collision fails the run. Compare conditions before regenerating any evidence. An identical timestamp does not guarantee byte-identical GPU rasterization between platforms. The movie tools validate source gaps, compare panel timestamps for split screens, verify packet timing and decode with errors treated as failures. Keep signed gameplay and solo continuation checks separate.

For side studies use the current script with both Studio builds. The earlier glare trials are preserved as lossless pairs in the gallery. Recreate those inputs if needed by capturing through 151 s in separate worktrees with source 9c0acd8 and that same tree with only `src/materials.js` from 9ea6410. Use both with the final two directories of frame paths required by `python3 scripts/art/photoreal-studies.py --help`.

```bash
for edition in base-studio studio; do
  PHOTOREAL_STUDY=1 FILM_CAPTURE_WIDTH=390 FILM_CAPTURE_QUALITY=high FILM_CAPTURE_FPS=1 \
    node scripts/directors-cut/capture.mjs "$S/$edition" "$S/stills-$edition"
done
FIELD_BUILD="$PWD/dist" FIELD_QA_OUTPUT="$S/animals" node scripts/phase-three-browser.mjs living webkit high jpeg only=mallard only=crane only=deer only=eagle
FIELD_BUILD="$PWD/dist" FIELD_QA_OUTPUT="$S/flight" node scripts/phase-three-browser.mjs living webkit high jpeg encounter-motion short-motion only=crane
FIELD_BUILD="$PWD/dist" FIELD_QA_OUTPUT="$S/touch" node scripts/phase-three-browser.mjs gauntlet webkit balanced small fast gesture-check offline
FIELD_BUILD="$PWD/dist" FIELD_QA_OUTPUT="$S/context" node scripts/phase-three-browser.mjs gauntlet balanced small fast context-check offline jpeg
FIELD_BUILD="$PWD/dist" FIELD_QA_OUTPUT="$S/restarts" node scripts/phase-three-browser.mjs gauntlet webkit auto small fast restart-cycle offline cycles=3
```

### Runtime checkpoint 9ea6410

The production changes are frozen at 9ea6410. The second checkout p-ver built an identical package and GitHub ran 293 tests successfully. The first wet-gravel-only take was retired in the Parklands after its comparison frames were saved. The remaining validation takes use 3376aee. If interrupted, check the PR for matching final checksums first. The recovery path for this workstation is p-final-take.log and p-final-take/frames, then p-final-films.log. Never mix frames from the earlier partial takes with the full run. The last matched view directories are p8-pairs and p8-late. The final take completed at tick 76,209. The gallery and benchmark now use the completed run. The report generator separates the hunt counter from the application build identifier. Both clocks and the raw samples remain available in the evidence directory.

### Resume after review

Inspect [draft #65](https://github.com/bladunk/Retriever-Run/pull/65), its current head checks and the film checksums before repeating any capture. Compare the moving Ozark pair, High gallery and Foothills sightline first. The remaining work is owner visual judgment, a private device preview if enabled, and the [native checklist](PHOTOREAL_REPORT.md#device-acceptance-and-rollback). Collect cold and warmed diagnostics separately. No approval to publish, merge or change backend state is implied.
