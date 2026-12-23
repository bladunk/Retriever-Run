# Assignment 07 · Operation Horizon

[10-second field reel](evidence/horizon/horizon.mp4) · [Run the four studies](../../tools/horizon/README.md) · [Raw measurements](evidence/horizon/measurements.json) · [Asset register](../../tools/horizon/sources.json)

**Recommendation** — Take the terrain and lighting ideas into a controlled production experiment first. Preserve the current camera, habitat streaming, sky art and rig. The most convincing moment in the reel is the approach to the farmhouse. The bright field, long shadows and roofline carry the eye through a bend with no reflected scene pass. The most useful water test is the open lake. Replaying the full forest in the swamp buys less because haze obscures the reflection.

This is a separate graphics study from merged main `be917d8e0594247116ef6e91d6128e287475d375`, RC.14.0. Codex owns `tools/horizon/`, this report, its evidence and one independent ledger entry. No runtime entry points, exports, worker, dependencies, game state, hosted configuration or release artifacts change. There are no hazards or rewards in the lab. Do not infer fairness, input response or approval for integration from the film.

## Field review

Left images use the unmodified main Art Studio on High with route weather. Right images use Experimental. All use Chromium at 960 × 540 CSS pixels and DPR 1, seed 7, the standard centre-lane landscape camera, the same region clock and distance, and the yellow Labrador. The course and camera modules are read-only. The lab holds the player at the world-space centre with the equivalent translated view. The compared poses differ slightly. Lab lighting, season, banks, trees, props, surface and atmosphere change together. The pairs compare complete compositions. Route weather and terrain placement have different algorithms. The seed fixes each build separately.

In the reel, each cut advances 30 m in 2.5 seconds at a study pace of 12 m/s. The camera follows actual bends using the game's 50° landscape framing, 6.5 m setback and 3.3 m height. The same code supports portrait. Time is stepped at 18 fps for capture. The game runs faster later in migration. The lab omits turn-rate history for exact seeks. Footage is from Ultra, with no interpolated frames. It cannot establish real-time performance.

### Canadian Rockies · 0.0 s in the film

[Full pair](evidence/horizon/rockies.webp) · Mountain Wilderness at 428 s

![Main mountain winter scene and Horizon alpine lake](evidence/horizon/rockies.webp)

* **Realism and authenticity** — A clear summer shore, scree, lupine-like purple spikes and a cold lake below a snow line replace the wintry double channel. The slope and altitude masks give the peaks relief during motion. Snow coverage remains too even, and the flower cones are obvious in the foreground.
* **Art, immersion and impact** — High. Blue water and a dark near stand reveal the ridge on the turn. Main has a stronger distant cloud painting. The lab's repeated horizontal pine whorls and exposed branch tips are the biggest distractions.
* **Cost and transfer** — High complexity. The distant grid and second view both submit many triangles. Bake the far ridge into a depth-layered vista, retain the near silhouette mesh and put the screen-space budget into the lake. Strong mobile potential for the snow mask and palette, low for this reflection implementation.

### Southern Cypress · 2.5 s

[Full pair](evidence/horizon/cypress.webp) · Southern Cypress Swamp at 38 s

![Main swamp and Horizon flooded woodland](evidence/horizon/cypress.webp)

* **Realism and authenticity** — Fluted bases, knees, swags of moss and depth-banded clumps interrupt a straight levee. The flooded floor reads differently from the uplands. Main has better bark contrast in several places. The lab still needs more variation in trunk flare and hanging lengths.
* **Art, immersion and impact** — Moderate. The layered silhouettes and green-gold light convey humidity. Ultra loses too much contrast in mist. Experimental reduces extinction close to the camera and reduces the second application of fog on the water. The corridor remains too straight.
* **Cost and transfer** — High complexity. Alpha silhouettes repeat in the reflection pass and a 12-step shadow march adds fragment work. Keep irregular inundation and fog falloff on mobile. Use a dark water probe and projected trunk smudges before considering real planar reflections.

### Rolling prairie · 5.0 s

[Full pair](evidence/horizon/prairie.webp) · Midwest Farm Country at 158 s

![Main agricultural trail and Horizon farm](evidence/horizon/prairie.webp)

* **Realism and authenticity** — A livestock fence, baled field, gambrel roof and silo give scale. Roof seams, door braces and trim were modeled in Blender. Main's crop rows have more agricultural specificity. The lab bales and barn need weathering and the grass clumps still reveal their bases.
* **Art, immersion and impact** — High. The fence leads the gaze to the silhouette without filling the road. Amber backlighting separates the grass from the shaded runner. This is the clearest example of what art direction buys before adding more render passes.
* **Cost and transfer** — Moderate complexity, high mobile potential. Keep the landmark and shadow direction. Reduce instance overdraw, merge distant grasses into field color and test bales against actual obstacles before using them as decorative props.

### Ozark River · 7.5 s

[Full pair](evidence/horizon/ozark.webp) · Ozark River Country at 128 s

![Main Ozark environment and Horizon limestone river valley](evidence/horizon/ozark.webp)

* **Realism and authenticity** — The bank now slopes into an open river opposite exposed bedding planes. Branches support clusters of cutout leaf sprays instead of enclosing the crown in a single shape. The bluff striations look too regular and several root ends need better ground contact.
* **Art, immersion and impact** — High at the river reveal, moderate under the crowns. The moving reflection separates water from land. Autumn reds are muted under the canopy, where the Lab's lighting can look disconnected from the forest.
* **Cost and transfer** — High complexity. Dense ground, bluff and foliage geometry appear twice. Waterline, erosion, crown gaps and contact shade have good mobile prospects. Keep silhouette layers only at distance and test one canopy prototype before adopting the complete scene.

## What changed the result

[Forge](../../tools/forge/README.md) supplied mesh and map accounting, deterministic course sampling and inspection tools. [Photoreal](PHOTOREAL_REPORT.md) improved actual root support and bank volume. Its [audit](PHOTOREAL_AUDIT.md) correctly called out the hedge effect, simplified crowns and bright false cues. [True North and High Water](TRUE_NORTH.md) aligned the camera and water encounters. [Obstacle Forge](OBSTACLE_FORGE.md) and [Wilderness Encounters](WILDERNESS_ENCOUNTERS.md) made authored props and banks read as longer sequences. Main already has strong cloud art, low offline cost, a trained dog rig, quality presets and bounded residency. Replacing the entire stack would discard useful work.

| Limitation at dog height | Horizon trial | What survives the trial |
|---|---|---|
| Similar-width shoulders and repetitive water channels | Continuous height function with low-frequency watershed, bank breakup, fine vertex offsets and inundation | Share bank samples between geometry, root placement and a shoreline mask. Never move collision or playable widths for decoration. |
| Closed crown shapes and rows of similar trunks | Instanced branch skeletons with irregular radial fans, soft cluster normals, root flares and wind | Stronger silhouette at modest draw count. Two tree templates per habitat are insufficient. Use multiple species and independent seeded streams per layer. |
| Even lighting and weak contacts | Static orthographic depth bake, four depth taps, analytic dog contact and directional shadows | Cache sunlight for scenery. Replace the dog ellipse with a local projected or skinned shadow that also samples canopy visibility. Wind currently moves independently of baked shadows. |
| Repeated gravel and hard material transitions | Four CC0 scan sets with diffuse, height, normal XY, AO and roughness, blended by noise and surface height | Height mixing and wet roughness are cheap compared with extra geometry. The current world-axis normal approximation and simple specular lobe need a tangent basis and calibrated BRDF. There is geometry displacement from procedural noise, no per-texel tessellation. |
| Layer separation and sun visibility | Height-dependent exponential extinction, procedural cloud field and optional shadow samples along the eye ray | Keep extinction, control near contrast. Test shafts at quarter resolution. This is an approximation to scattering. |
| Constant-looking water highlights | Mirrored camera, clipped bank geometry, two ripple frequencies, Fresnel blend and sun glint | Reserve planar reflection for broad water. The dog is excluded and reflection edges can smear. No refraction, flow simulation or splash tests. |
| Browser limits | WebGL 2, Three.js instancing, compressed GLB dog, packed WebP, tier-specific map resolutions | Keep WebGL 2 as the reference path. WebP saves transfer bytes and expands on upload. Meshopt works on the existing dog. No new geometry codec or KTX2 transcoder is required by this study. |

## Measurements

Each cell shows draw calls / submitted triangles. Lab cells also give the median synchronized software frame in milliseconds. Main counters describe the matched start view. Lab counters describe the end of the short timing sweep, 30.24 m ahead of the start.

| Habitat | Main High | Experimental | Ultra | Mobile |
|---|---:|---:|---:|---:|
| Ozark | 71 / 224,990 | 32 / 1,964,207 / 4,171 ms | 32 / 1,035,575 / 588 ms | 18 / 206,523 / 162 ms |
| Cypress | 69 / 188,634 | 26 / 984,631 / 3,307 ms | 26 / 481,563 / 439 ms | 14 / 132,281 / 222 ms |
| Rockies | 78 / 235,548 | 30 / 1,810,123 / 3,038 ms | 30 / 863,743 / 544 ms | 17 / 180,309 / 216 ms |
| Prairie | 103 / 286,671 | 21 / 941,215 / 2,080 ms | 21 / 453,403 / 508 ms | 19 / 195,825 / 273 ms |

**The main risk is geometry and fill.** Even with fewer calls, Experimental submitted 3.3–8.7 times the main triangle counts. The lab excludes production gameplay objects. Removing reflections and reducing density brought only Cypress below the 180,000-triangle Balanced review threshold. The Rockies missed by 309 triangles even before adding gameplay. These comparisons guide follow-up profiling and do not isolate any one effect.

Base counters come from the built-in performance probe in the main Vite Art Studio. A fixed sleep originally captured missing ground. The retained samples wait for all seven resident tiles, then resize to the final viewport. The production diagnostic used SwiftShader. The lab used Chromium's ANGLE Mesa llvmpipe path. Both are software renderers on a two-core Cloud computer. Only the lab timings share a driver. The production package itself was built and its offline manifest verified independently.

The lab timer includes JS posing, WebGL submission and a blocking one-pixel readback after two warmups. Eight samples advance in 0.28 s steps at 640 × 360. These are small diagnostic samples with shader and scheduling noise. Draw and triangle counts include the mirrored view when enabled. The one-time shadow bake is separate in the JSON. The lab keeps an entire bounded scene resident, unlike production streaming. No physical iPhone, desktop GPU, GPU memory profiler, battery, thermal or sustained frame-pacing measurements were available.

| Setting | Experimental | Ultra | Mobile candidate |
|---|---|---|---|
| Pixel cap / device ratio cap | 4.1 M / 2 | 2.1 M / 1.5 | 0.51 M / 1 |
| Ground spacing near centre / extent ahead of start | 0.245 m / 175 m | 0.42 m / 145 m | 0.69 m / 115 m |
| Static depth side | 4,096 | 2,048 | 1,024 |
| Reflection width fraction outside prairie | 59% | 35% | Sky approximation |
| Relative scatter density | 1.00 | 0.64 | 0.28 |
| Terrain and foliage textures on disk | 14,513,986 B | 14,513,986 B | 3,854,870 B |
| Estimated RGBA8 with mipmaps for those nine maps | 64 MiB | 64 MiB | 16 MiB |

The map estimate excludes the dog, framebuffers, noise, buffers, browser copies and alignment. A 32-bit depth allocation plus RGBA8 color for the static shadow target alone would add roughly 128 / 32 / 8 MiB by tier. A depth-only implementation is a clear next step. The separate farm GLB is about 321 KiB. The lab is excluded from the game's required 30,715,045-byte edition verified here.

## Next assignments, in priority order

1. **Bank and material prototype.** Highest expected return per cost. Feed one deterministic shore-height sample to plant placement, water and terrain. Pack height with albedo and preserve the compact map path. Require matched dry/wet pairs, motion through a crossing, and unchanged terrain support and ability to see mandatory cues.
2. **Lighting and landmarks.** Medium engineering effort. Bake local contact masks and a low-frequency canopy visibility field per streamed tile. Try the prairie landmark and a small set of branching foreground trees. Use Blender for measured silhouettes and LODs, Forge for root-gap, repetition and lane-mask checks. Avoid placing bright bands across the track.
3. **Mobile residency pass.** Cluster instances by tile and depth, cull before drawing, simplify distant ridges and impostor stands. Trial Meshopt quantization and KTX2 UASTC for normals, ETC1S for broad diffuse, and ASTC transcode on supported phones with WebP fallback. Compare mip-edge quality, transfer, decode time and peak residency. Measure on physical Safari over 15 minutes at 60 and 30 Hz, including thermal drift, context recovery, repeat runs and portrait comfort. Use the existing 100-draw and 180k-triangle Balanced review thresholds.
4. **Desktop reflections and light shafts.** Costliest recurring passes. Compare a static probe, clipped low-detail bank pass and half-rate planar update against the lake. Gate both passes on visible coverage. Profile on real desktop and Apple GPUs before budgeting. No native device result is claimed here.
5. **Renderer decision.** Keep a backend-neutral tile description, asset variants and shared lighting inputs. Compare a small Three WebGPU/TSL tile and compute culling against the equivalent WebGL 2 batches only after measuring the CPU and bandwidth bottlenecks. The browser exposed a WebGPU entry point. No adapter, WebGPU speedup or Safari support was established. Offline Blender renders can validate material targets. They cannot validate playability.

Use [Poly Haven](https://polyhaven.com/license) for additional CC0 limestone, duff and bark. Acquire region-specific canopy and root references with redistribution rights before importing large tree libraries. Ask for scan scale, daylight-neutral albedo, editable branch hierarchy and LOD rights. The current studies use scanned surfaces, procedurally modeled rocks and original cutouts. They do not contain scanned whole trees or a photogrammetric landscape.
