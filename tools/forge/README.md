# Operation Forge

Read [AGENTS.md](../../AGENTS.md) and [the audit](AUDIT.md). Select a skill in
.agents/skills by its description or open its SKILL.md directly. Run from the
repository root in a clean isolated clone. These optional diagnostics have no
application imports pointing at them. Keep derivatives outside the checkout.

## Quick start

Use Python 3.12, Node 24.22.3 and npm. Use a new scratch directory each session.
Network access is needed for initial installs. Skip installs for tools already
provisioned at matching versions.

    F=$(mktemp -d)
    python3 -m venv "$F/venv"
    . "$F/venv/bin/activate"
    python -m pip install Pillow==13.0.0 numpy==2.3.5
    python -B tools/forge/check.py
    python tools/forge/assets.py src/assets/labrador.glb > "$F/model.json"
    npm ci --ignore-scripts --no-audit --no-fund
    node tools/forge/sample.mjs > "$F/course.jsonl"
    python tools/forge/routes.py "$F/course.jsonl" > "$F/report.json"
    npm test

assets.py accepts multiple trusted GLB 2 or Pillow raster files and 2D KTX2
headers. Match the digest and copyright hint to [intake evidence](SOURCES.md)
and the canonical register. Metadata cannot establish rights. Counts use declared
primitive accessors including shared ranges each time, without scene instances.
Dimensions are raw POSITION max minus min per primitive before node transforms,
quantization decode, skinning or animation. Missing bounds are null. Image totals
assume one RGBA8 base level per known image, excluding URI images, mipmaps,
compression, layers, GPU alignment and duplicates across files. Heuristic tips
are prompts for comparison, never budgets. Use a validator for malformed files.

sample.mjs reads the default createCourse for seeds 1–32, 200 rows each.
Each JSONL record has run ID, move string (signed lane delta/gate action),
pattern, available_ms, required_ms and choices (advertised exits). Pass means
no explicit gate. Fork alternatives and optional pickups need separate study.
For independent traces supply the same fields in chronological order per unique
run. Pattern is optional. Compare equal lengths, stages and rules. Inspect
transition counts, top triples and exact duplicate move sequences. High whole-run
diversity can hide repeated short motifs. Review zero exits or negative timing
margins by line in the source trace. Sample timings approximate row spacing
against reactionWindow after opening. They omit visibility, travel and recovery.
Replay with the existing runner tests before concluding unfairness.

See [visual inspection](VISUAL.md) for paired frame probes.

## Optional production tools in a disposable Linux environment

Do not install optional packages in the game. Save version output, platform,
checksums and generated scratch lockfiles with the experiment. OS package
revisions vary. Pin a container snapshot for byte-identical reruns.

* Debian 13 with admin access can use `apt-get update && apt-get install blender imagemagick ffmpeg python3-venv`.
  Alternatively use verified upstream Linux binaries. Reference versions in the
  audit. Check `blender -b --factory-startup --disable-autoexec --python-expr 'import bpy; print(len(bpy.data.objects))'`.
  For reviewed blend copies use `blender -b --disable-autoexec "$F/study.blend" -o "$F/frame-####" -f 1`.
  Check `magick identify "$F/frame-0001.png"` and
  `ffmpeg -framerate 30 -i "$F/frame-%04d.png" -pix_fmt yuv420p "$F/review.mp4"`.
* Optional static geometry cross-check with
  `python -m pip install trimesh==4.6.13` then
  `python -c "import trimesh; print(trimesh.load_scene('study.glb').extents)"`
  on an uncompressed scratch export. Check scale manually on rigs.
* Install glTF Transform and Meshoptimizer in scratch space. Keep the source
  pristine. Inspect extension support and compare rig poses before adopting
  any output. Recompression can lose detail.

      npm install --prefix "$F" --no-audit --no-fund @gltf-transform/cli@4.2.1 meshoptimizer@0.24.0
      G="$F/node_modules/.bin/gltf-transform"
      "$G" inspect src/assets/labrador.glb
      "$G" meshopt src/assets/labrador.glb "$F/study.glb"

* For KTX2 with Basis Universal use the matching Linux archive from
  [KTX-Software 4.4.0](https://github.com/KhronosGroup/KTX-Software/releases/tag/v4.4.0).
  Verify publisher digest, extract under scratch, put its bin directory on PATH
  and check `toktx --version`. Use its bundled Basis encoder
  `toktx --t2 --encode uastc --genmipmap --assign_oetf srgb "$F/color.ktx2" "$F/color.png"`
  then `ktx validate "$F/color.ktx2"`. Try etc1s for color size comparisons,
  linear transfer for data maps. Validate transcoder availability and offline
  caching separately. No runtime codec changes here.
* For the locked Node Playwright after npm ci use
  `PLAYWRIGHT_BROWSERS_PATH="$F/browsers" npx --no-install playwright install chromium`.
  Export the same PLAYWRIGHT_BROWSERS_PATH for tests. Read scripts/production-browser.mjs
  for its server and environment requirements before npm run test:production.
  Keep endpoints local. Use DEBUG=pw:api for launch logs. Record pageerror,
  console, requestfailed, HTTP status, WebGL2 availability and context loss.
  Redact secrets and keep traces local. Browser emulation cannot certify mobile thermals.
