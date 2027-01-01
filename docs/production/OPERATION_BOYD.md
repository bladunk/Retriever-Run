# Operation Boyd · 17B candidate review

**Keep Assignment 17 in the game pending owner review.** The new silhouette, shorter ear folds and rose-brown nose bring the model closer to Boyd. The eyes still look painted and the short, full cheeks and open smile read differently from Boyd's quieter, longer face. The result is a recognizable change to the mesh. I would not sign off on identity or photorealism.

[Optimized candidate](../../tools/boyd/candidate.glb) · [Geometry](evidence/boyd-17b/geometry.jpg) · [Expression and coat](evidence/boyd-17b/coat.jpg) · [Kit](evidence/boyd-17b/kit.jpg) · [Motion frames](evidence/boyd-17b/action.jpg)

## Reference sheet

I reviewed 16 supplied still files (15 distinct photos, one exact duplicate) and sampled the rear walking video locally. Reference images, identifiers and metadata are excluded. The separate owner comparison sheet uses different poses. It cannot establish metric distances.

| Region | Observations across views | Confidence and modeling decision |
| --- | --- | --- |
| Head | The crown rounds into a mild stop. The forehead looks wider than the tapering muzzle, with less cheek fullness than the existing portrait. | Medium. The seated close-up enlarges the nose. Keep the head narrow through the cheeks, round the brow and avoid a blocky skull. |
| Muzzle and mouth | A fairly long, straight bridge with a substantial, softly rounded end and dark lip margin. Mouth closed at rest in many views, pink tongue visible during activity. | High for contour, lower for bite and teeth. Widen the end and raise the lower jaw. The model still shows too much tongue. |
| Nose | Broad rounded triangle, muted dusty rose and liver center with darker nostril edges. The end looks nearly black in shade. | High for mixed pigment, medium for saturation. Keep the nostrils dark. |
| Eyes | Dark warm brown with a dark rim, open oval shape, gentle upper lid and an attentive, soft look. Pale arcs below the eyes and a lighter central bridge. | Medium. Reflections and head tilt change the apparent size and separation. Retain centers and increase visible aperture. No reliable evidence of different colors on either side. |
| Ears | Short triangular folds carried out from the skull with soft tips, noticeably richer biscuit color. They sometimes lie closer against the cheeks. | High. Reduce the long drop and move the fold outward. A raised ear while turning is pose dependent. |
| Neck and shoulders | Strong neck with a pale central bib and loose folds, relatively clean sides into a sloping athletic shoulder. | Medium. Collars compress the ruff and seated front views broaden the chest. Preserve the garment registration. |
| Ribcage and spine | Fairly long, lean body, brisket near elbow depth, long gradual rise to the flank. The standing side view has a mostly level back. | Medium. Crouching, twisting and uneven feet skew the top line. Continue rib volume farther behind the chest and soften the pinched underside. |
| Rear | Rounded thighs, a soft transition into the rump, light breeches and moderate width on the trail. | Medium. Overhead trail views exaggerate the hips relative to the head. Add modest lateral volume. |
| Limbs and feet | Relatively long, straight forelegs with lean but distinct wrists. Angled hocks, compact pale paws with visible toes. | Medium for thickness, low for individual pads and claws. Round the shins and broaden the feet while keeping contact height. Preserve existing pads, nails and toe topology. |
| Tail | Thick root, steady taper and rounded end. The rear walk shows alternate side sweeps. The trail still catches a high swing. | High for movement, lower for precise resting length. Lower the distal bend and widen the shaft. The running action can still lift the tip. |
| Coat | Short cream to pale straw, warmer ears and back, lighter chin, forechest, underside and feet. Some photos show darker fur along the spine. | High for relative values. Warm interiors, shade, wet fur and backlight shift color substantially. No consistent sharply bounded spot or blaze identified. |

For another session, the most useful references would be eye-height left and right standing views on level ground, a closed-mouth frontal portrait and a true side view with the nose, sternum, feet and tail base visible in one frame. A scale reference in the same plane would help. No measured dimensions, calibrated coat chart or synchronized views were supplied.

## Reconstruction and review

The source is the merged Boyd skin at ffe052ee6aa49ed64deafd4edff7d4c275bc45d2. I checked meshopt compression, quantized positions, inverse binds, bone weights, UVs, clips and the garment fitting code before editing. A continuous deformation in bind space allows adjacent skin regions and UV splits to move together. It changes 19,237 of 19,726 encoded positions, including small smoothing changes. The inverse transpose of the local deformation transforms normals. Index order, joint indices, weights, inverse binds and original clip tracks are checked against the fallback. No automatic reconstruction, online fitting or external reference processing was used.

1. Compare the stock profile and unobstructed front and rear under the same studio lights. The forward muzzle tapers abruptly, the lower limbs pinch and the tail hooks upward. First pass extended the belly, thickened wrists, filled out the muzzle, lowered the tail and reduced gape. The nose improved, but the cheek volume and pinched mouth were conspicuous.
2. Reduced cheek expansion and jaw lift, shortened the ear drop, adjusted eye aperture, eased the belly correction and painted the regional masks. The coat bake uses smoothed nearest UV landmarks and seeded fine grain. The existing runtime wetness, grazing light and secondary motion are retained. The shader pattern repeats visibly in close-ups.
3. Added two relative shapes and checked stills at both extremes, simulated jump, landing and recovery, quarter-rate stride and rear steering. The blink contracts existing lid and eye geometry, which looks thin at full closure. Pant moves jaw and tongue together and uses a carry pose for retrieves. Eye tracking, separate eyeball highlights, independent tongue curling and a true lip seal remain open. The existing shoulder swing, alert, ear follow, breathing and tail lag remain active.

4. After owner feedback about the nose, reduced the widening term from 28% to 8.3%, curved the wings back, removed the raised tip and used a darker perimeter around the central rose pigment. Retracted the tongue, reduced eye stretching and prevented the cream coat from tinting pink mouth surfaces. Check the [updated front and profile](evidence/boyd-17b/nose.jpg). Separate upper lids, wet corneas and a less static lip line would make the biggest remaining difference.

Casual photos of a moving subject lack the fixed pose, calibrated overlap and fine fur correspondences for reliable photogrammetry or direct texture projection. A generated image-to-3D mesh would also need independent validation, retopology, rig transfer and repainting. No paid tool was used. Blender sculpt and shape keys are appropriate for the next pass. Rebuild local edge loops around lips, brow and lids, add separate corneas and moist nose material, then use Blender Data Transfer for initial weights and hand-paint corrections at the jaw, elbows, hocks and haunch. Inspect every extreme before replacing the current skin. A calibrated cross-polarized color reference and local multi-camera capture would help more than additional generated angles.

## Authoring and isolation

The compressed candidate is only referenced by the development studio. The default Labrador, Pointer and released Boyd files stay untouched. A gated pose path in lab-rig.js uses the new shapes only when both names exist on Boyd. To roll back the runtime change, restore lab-rig.js and kennel-material.js together from the base. No changes to course, collision, unlock, save, replay, service or estate data. Never move the viewer, evidence, master or private comparisons into public or the offline manifest.

Use Node 24, npm ci, and serve the checkout locally on port 8044. Open tools/retriever.html, choose Boyd 17B, Idle and No Vest, then compare against boyd. Use the angle and elevation sliders, face and clay toggles, wetness, expression selector and frame stepping. Gear is previewed independently of career eligibility. The embedded viewer is an offline, self-contained variant for the owner.

~~~sh
npm install --prefix /tmp/boyd-tools --ignore-scripts --no-audit --no-fund meshoptimizer@0.24.0
NODE_PATH=/tmp/boyd-tools/node_modules node tools/boyd/build.cjs
# Use editable.glb in the printed scratch directory as the Blender input.
blender -b --factory-startup --disable-autoexec -P tools/boyd/master.py -- --render-study /path/to/editable.glb /tmp/Boyd.blend
python3 tools/forge/assets.py src/assets/boyd.glb tools/boyd/candidate.glb
node tools/boyd/viewer.mjs /tmp/Viewer.html
# With a local repository server running on 127.0.0.1 port 8044
FIELD_CHROMIUM=/usr/bin/chromium node tools/boyd/inspect.mjs /tmp
FIELD_CHROMIUM=/usr/bin/chromium node tools/boyd/capture.mjs /tmp/studio
bash tools/boyd/reel.sh /tmp/studio /tmp/Motion.mp4
~~~

The editable source of record is build.cjs plus sculpt.py and the pinned base GLB. The compressed game file and expanded Blender import share this source. Blender 4.3.2 starts the expanded copy on Idle because a sparse action can inherit channels from Gallop. Use the pose, not the armature rest display, for judging the imported skin. The packed studio file adds non-destructive two-level render subdivision, sheen, fine bump, two cameras and diffuse lights. It is a working master. Later sculpt changes in Blender require an explicit export and rig regression pass. The static USDZ bakes one evaluated body pose at approximate scale with the original UV atlas and no game shader or equipment.

## Provenance

[Labrador Dog by kenchoo](https://sketchfab.com/3d-models/labrador-dog-1f56cfbab07e4fe49b5d9e521c82073a), based on [Dog by all of life](https://skfb.ly/oHLVz), via [3DPets](https://hangar.papermc.io/ResourcePackAI/3DPets/versions/0.1.3), remains [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Quaternius motion is CC0. See the [project credits](../../PORTRAIT.md#asset-credits) for prior adaptations. 17B modifies shape, normals, facial expressions and texture. Private owner references informed the edits only. Three.js and meshoptimizer are MIT licensed. No new paid assets, third-party photograph pixels or external services.

## Measurements

[Forge audit](evidence/boyd-17b/forge.json) · [Pose samples](evidence/boyd-17b/pose.json) · [Context loss](evidence/boyd-17b/context.json) · [Three hunts](evidence/boyd-17b/restarts.json) · [Blender studies](evidence/boyd-17b/offline.jpg) · [Studio reel](evidence/boyd-17b/motion.mp4) · [Working Blender source](../../tools/boyd/Boyd.blend)

| Measure | Released Boyd | 17B |
| --- | ---: | ---: |
| Encoded vertices | 19,726 | 19,726 |
| Triangles | 34,298 | 34,298 |
| Skin joints / clips | 54 / 8 | 54 / 8 |
| Shape keys excluding basis | 0 | 2 |
| GLB bytes | 1,433,172 | 1,487,268 |
| Body primitives / materials | 1 / 1 | 1 / 1 |
| Studio draw calls / triangles with signature and grid | 7 / 36,106 | 7 / 36,106 |
| 2048 square RGBA8 coat before mipmaps | 16 MiB | 16 MiB |
| Studio geometries / textures after switch | 8 / 2 | 8 / 3 |
| Median CPU ms per pose at 14 m/s | 0.1255 | 0.1644 |
| Estimated toe slip m/s at 11 / 14 / 20 m/s | 6.54 / 8.88 / 13.53 | 6.65 / 8.98 / 13.73 |
| Median embedded viewer load to rig setup, ms | 2,834 | 2,489 |
| Required pack bytes | 30,811,909 | 30,866,005 |

The default Lab remains at 14,568 vertices, 24,797 triangles, 54 joints and 953,856 bytes. SHA-256 checksums follow.

~~~text
ad8d6ac4c556a7169cd044f6d8e1c9605e56f8c2bc745a9f8bac027121183407  src/assets/boyd.glb
aa6b5ac1fecea5d5ee3af86afd95cec152c9d22518aeeda1e2278d5171267e04  src/assets/labrador.glb
d041be52605ca6e74b3fbcd799e96dd4f078c51b90d89f4345e6a566a2ba3da2  tools/boyd/candidate.glb
fc46a97b3bb8138e0a3d5f3ccb95c5f7725019209307f0edc1977d56d011ca31  tools/boyd/Boyd.blend
~~~

Three alternating loads per variant in Chromium with other renders active include embedded decoding, rig setup, and disposal of the previous rig. They exclude network and are too noisy to establish a reliable slowdown. Browser policy blocked direct file navigation, so the harness loaded the bundled HTML from memory. Resource counts returned to 8 geometries and 2 textures on each original selection. Three.js stores the relative shapes in one extra array texture, approximately 0.60 MiB minimum at two RGBA float layers before alignment. Counts do not measure driver memory. CPU timings use the existing seven batches of 480 poses with a stub image in Node. No GPU timing inference. The changed paws shift the samples below the contact threshold from 167 to 162 at 14 m/s. The slip metric worsened at all three speeds. Refit contact probes and recheck over a full stride before considering promotion.

The wet and dry screenshots use the live shader. The studio reel runs at 15 fps with an eight-second orbit, three seconds walking, six seconds of quarter-speed gallop, then half-speed jump and slide, steering and the face. The two offline studies use Blender Cycles with six samples and show some noise. These have a separate lighting setup and no live shader. The 92 neckwear and 50 vest renders cover each individual selector at idle. Check the signature strap at the throat, buckle occlusion, close bandana folds and the rear edge of the vest. Some hardware sinks into fur. Pairwise combinations, all motion extremes, portrait sharing and mallard versus pheasant mouth clearance still require visual review.

## Verification and next session

Codex owns codex/operation-boyd-17b off merged #85. Source revision 91f1269 covers tools/boyd, tools/retriever.*, test/boyd-candidate.test.js and the gated controls in src/lab-rig.js. Evidence, report and progress checkpoint follow separately. The final revision also gates nose and tongue shading in src/kennel-material.js and opens the gear family in the existing browser test. No package change. Generator environment used NumPy 2.3.5, Pillow 13.0.0, SciPy 1.17.0 and meshoptimizer 0.24.0. The exact JPEG encoder affects the binary digest. The first review revision reproduced byte for byte on this host.

The regular production build verifies as 5701bfa96d6b084e7502. A disposable copy with only src/assets/boyd.glb replaced verifies as ff08933f7733410887e6, app e3f1cea. Both have 326 files and a 146,809-byte shell. Recreate the copy outside the checkout using tracked files, install the locked dependencies, substitute the candidate there, and run npm run build and npm run verify:production. Run tools/retriever-metrics.mjs with each src path separately.

The browser harness uses scripts/phase-three-browser.mjs with FIELD_CHROMIUM=/usr/bin/chromium, FIELD_BUILD pointing at the disposable dist and FIELD_QA_OUTPUT outside the repository. Chromium SwiftShader on Linux, two CPU equivalents, 8 GiB cgroup. Browser QA only. Context and restart checks used boyd gauntlet low fast small, seed 7. Context loss held tick 0 through restoration and resumed at tick 67. Three hunts with 27 ticks per callback and extended timeouts finished without discarded ticks or saved record changes. End geometry counts 52/51/52 and texture counts 19/20/21 require a longer soak. Check whether those textures plateau. The isolated test copy initially lacked the database fixtures. Restoring the local fixture path and rerunning the affected test passed. No backend was used.

## Playback and camera evidence

[60-second portrait Hunt](evidence/boyd-17b/hud.mp4) · [Inputs and final tick](evidence/boyd-17b/motion.json) · [600 renderer samples](evidence/boyd-17b/costs.json) · [Offline Kennel check](evidence/boyd-17b/boyd-review.json)

The Hunt and browser regression evidence are from the **first 17B facial pass**, source 91f1269, app d4c5cb4, manifest 144323a832f55622379b, GLB SHA-256 393e7cdac4725e504e604833b594ee2cc358786a95ed1bb50ca9270998e51b54. The revised face is shown in the final studio reel, viewer, comparison sheets and Blender renders. The face and shader changes have not had another full Hunt or offline cycle.

The actual game ran locally in practice mode with the normal HUD and scripted keyboard inputs. No career ownership was granted. Seed 31 ran for 7,200 ticks, 40 inputs and 1,021.8 m with zero discarded ticks. The capture is 390 × 844 at ten sampled frames per simulated second. The harness pauses between submissions for screenshots. This is unsuitable for estimating real-time phone performance. Median and peak draws were 62 and 72, triangles 136,638.5 and 152,881. The low setting held 19–20 textures and 47–88 geometries. The rear view still reveals lateral tail stiffness and a heel that sometimes appears to skate.

~~~sh
node scripts/phase-three-browser.mjs gauntlet cinematic-motion hud boyd low seed=31 film-fps=10 seconds=60 from-seconds=0 motion-costs
~~~

The production and revised builds passed manifest verification. npm test ran 72 test files, including the new asset contract, unavailable-asset fallback, saves, collision, input and replay coverage. npm run stress completed 10,000 seeded sessions, npm run stress:master -- 25 covered 750 windows, and node scripts/field-stress.mjs ranked-replay verified seeds 0–2. The browser test first timed out waiting for the default Lab request and then waited for variants before expanding their family. With longer local timeouts and the family expansion fixed, the ordinary visitor did not load Boyd, the offline installation worked, the level 100 and Master Hunter gate remained locked, and the Kennel switched between Lab, Pointer and Boyd. Five snapshots stayed at 24–27 geometries and 16–17 textures. The viewer and game use different scenes.

## Physical iPhone acceptance still required

- [ ] Back up a progressed save and an unqualified save. Confirm lock, qualification, equipped gear, favorites and rollback on both.
- [ ] Verify the candidate through a private device build, cold and warm offline launch, update, memory pressure, context loss, background and resume.
- [ ] Check Auto, Balanced and Battery Saver on older and current iPhones. Record iOS, heat, frame times, draw peaks, residency and restart latency over repeated hunts.
- [ ] Observe paws, landings, collar and vest fit, rear tail arc and both bird carries. Recheck historical replays, touch deadlines, scores and collision timing.
- [ ] Review the face in the Kennel, saved portrait and Quick Look USDZ. The USDZ archive passed integrity checks only. Get the owner's likeness decision before promotion.
