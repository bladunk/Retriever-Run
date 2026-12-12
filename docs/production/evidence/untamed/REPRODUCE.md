# Reproducing the Untamed checks

Use clean checkouts and new output directories. Commands assume Bash, Node 24, the locked dependencies, Playwright WebKit and Chromium with their host libraries, FFmpeg with ffprobe, Python 3, Pillow and NumPy. The actual verification checkout shared an unchanged dependency installation matching the lock. The runner used two Linux CPU cores and software WebGL. Use local fixture data throughout. The browser harness serves on loopback. No hosted account or service commands are required.

## Build and simulation

Set BASE to a separate checkout of Wild Frontier at 7db4372 with its locked dependencies installed. Run from the Untamed root. The baseline is also the gameplay source of main a3d7658, whose additional Forge files are outside runtime inputs.

```sh
export BASE=/absolute/path/to/wild-frontier
export W=$(mktemp -d)
export E=docs/production/evidence/untamed
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run build -- --outDir "$W/candidate"
node scripts/verify-production.mjs "$W/candidate"
node scripts/restore-untamed-baseline.mjs "$W/published"
node scripts/verify-production.mjs "$W/published"
node scripts/frontier-parity.mjs "$BASE" > "$W/parity.jsonl"
node scripts/untamed-survey.mjs > "$W/diversity.json"
node scripts/untamed-lines.mjs > "$W/nearest.json"
node scripts/untamed-sightlines.mjs "$BASE" > "$W/sightlines.json"
node scripts/untamed-sightlines.mjs --sides > "$W/outer.json"
node scripts/untamed-sightlines.mjs --probe > "$W/foothills-projection.json"
node tools/forge/sample.mjs > "$W/director.jsonl"
python3 tools/forge/routes.py "$W/director.jsonl" > "$W/default.json"
```

The Forge default screen exercises the original director, separately from the Gauntlet and solo surveys. The hashes in parity.jsonl cover generated row contents and accepted controls along with the compared simulation outputs. The eye test treats transparent parts of canopy triangles as blockers. Terrain probes flag scanline changes and horizontal correlation for human review. They cannot certify seams or visibility.

## Portrait cameras and UI

```sh
run_portrait() {
  FIELD_BUILD="$1" FIELD_QA_OUTPUT="$2" node scripts/phase-three-browser.mjs "${@:3}"
}
run_portrait "$W/published" "$W/before" gauntlet webkit high frontier-pairs jpeg
run_portrait "$W/candidate" "$W/after" gauntlet webkit high frontier-pairs jpeg
(cd "$BASE" && npm run build -- --mode art-studio --outDir "$W/basestudio")
npm run build -- --mode art-studio --outDir "$W/studio"
for s in basestudio studio; do
  run_portrait "$W/$s" "$W/$s-alpine" gauntlet webkit high frontier-pairs jpeg studio-passes \
    only=alpine-2 only=alpine-3 only=alpine-4 only=alpine-5 only=alpine-6 only=alpine-7 only=alpine-8
done
python3 scripts/untamed-gallery.py --before "$W/before" "$W/basestudio-alpine" \
  --after "$W/after" "$W/studio-alpine" --output "$W/gallery"
run_portrait "$W/candidate" "$W/gestures" gauntlet webkit balanced small fast gesture-check offline
for build in published candidate; do
  run_portrait "$W/$build" "$W/$build-restarts" gauntlet webkit auto small fast restart-cycle offline cycles=3
done
APP_AUDIT=1 REPLAYS=3 UNTAMED_CHECK=1 node scripts/directors-cut/browser.mjs \
  "$W/candidate" "$W/upgrade" 390x844 "$W/published"
```

The Chromium runner can also use RETRIEVER_CHROMIUM set to a local Chromium executable. The High gallery gate compares seed, weather, time, lane, pose, speed and hazard descriptors. The production diagnostic portal stops at 482 s. Only the later alpine stills need Studio. Do not publish a Studio build.

## Continuous film

```sh
common=(webkit low small soak precise offline fast fast-long seconds=635 seed=7 \
  territory-evidence gauntlet-evidence film-capture frontier-film frames)
run_portrait "$W/published" "$W/old-run" gauntlet "${common[@]}"
run_portrait "$W/candidate" "$W/run" untamed "${common[@]}" return-check chapters
bash scripts/untamed-film.sh "$W/old-run/frames" "$W/run/frames" "$W/videos"
(cd "$W/videos" && sha256sum -c films.sha256)
```

The earlier comparison input in this package is the archived Wild Frontier capture at 4467c2f. See [that report](../../WILD_FRONTIER_REPORT.md) for the subsequent Studio-only range change. Each recording needs an empty frames directory. The second hunt can no longer overwrite tick zero. The packer rejects missing or extra ticks, compares timestamps on both sides of the split screen, checks encoded frame PTS against the original clock and decodes every video. Browser preparation and WebP encoding may differ across hosts.

To refresh checked-in evidence in a dedicated review branch only, copy validated raw survey JSON into the matching files, run `node scripts/untamed-review.mjs "$W/candidate"`, generate the gallery without its --output override, then run `python3 scripts/untamed-details.py "$W/old-run/frames" "$W/run/frames"`. Keep captures and their build IDs together. Never label accelerated control traces as native or human play.
