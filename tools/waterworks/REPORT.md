# Assignment 11 · Operation Waterworks

[Watch the 65-second field reel](evidence/Waterworks.mp4) · [Run the lab](README.md) · [Measurement records](evidence/measurements.json) · [Photographs and licenses](ASSETS.md)

**Recommendation.** Bring the shallow bed, current field and wet contact bands to a gated bank-water trial first. Keep the existing High Water shader for lane hazards. Reserve a reduced reflected view for an open lake on desktop. Use a dim probe with nearby trunk projections in flooded forest. The cost of a second forest draw makes it a poor default for phone play.

## Ownership and baseline

Codex owns only `tools/waterworks/` on `codex/11-waterworks`, based on merged main `90191719d059d1222579588e0260af45d7043204`, version 1.0.0-rc.14.0. Initial capacity was 7.5 GiB free with an 8 GiB memory limit and two CPU equivalents. The working copy is a separate, single-branch clone. No Assignment 10 code was fetched or used. There are no production imports of this lab, shared exports, registry edits, save changes, dependency changes or backend work. The game and the shared ledger are untouched.

[Horizon](../../docs/production/HORIZON.md) drew the forest twice and had no refracted bed or splash test. Its [terrain and population builders](../horizon/) are read-only inputs here. A Waterworks-only adaptation of its shader supplies the common background for both sides of each comparison. [High Water](../../docs/production/TRUE_NORTH.md) partitions harmless ruts, single-lane deep washes and full crossings. Main's [marsh shader](../../src/marsh-water.js) already has Fresnel-like weighting, canopy stand-ins, atlas detail, sediment and a separate channel branch. The comparison uses that exact bank shader on the study sites.

The controls share seed 7, weather, light direction, camera transform, clock, water height, Lab pose and Ultra scenery. Stills are 800 × 450 at DPR 1 and 1.65 seconds. Main receives a sampled depth grid, per-habitat canopy approximation, project regional profiles, loaded horizon and surface atlases. The lab uses an ordinary flat plane and a top-down depth field. This isolates water appearance within one composition. It is not a comparison of complete production builds. Main's extra diagnostic grid triangles must not be charged to normal gameplay.

## Field review

The comparison sheets show **main on the left and Waterworks Ultra on the right**. Read down from the follow camera to the near shore and then across the water. The tier sheets show Experimental, Ultra and Mobile in that order. The tier comparison changes scene density, shadow resolution and map sizes as well as water settings. Use the dedicated reflection pairs for the controlled experiment.

### Coastal Marsh · 0–20 seconds

[Before and after](evidence/marsh-comparison.webp) · [Tier close-ups](evidence/marsh-tiers.webp)

The brightest water follows the low sun between grass islands. A green-brown bed becomes visible in the lee of the reeds. The projected sun path breaks up with wind, while shallow sediment dampens the dark channel edge. The shelf at 15–20 seconds is 8.4 cm deep. It is a separate contact stage beside the lane. A sampled low point for each toe emits an expanding normal disturbance and ballistic spray. The standing reeds have simple blade profiles and the distant marsh is almost level. Full planar reflection has a visible advantage at the reed line. A static environment is enough to carry most of the warm sky.

### Cypress Swamp · 20–35 seconds

[Before and after](evidence/cypress-comparison.webp) · [Tier close-ups](evidence/cypress-tiers.webp) · [Probe and full planar at Ultra](evidence/cypress-reflection.webp)

Warm suspended matter shortens the visible path below the surface. Trunks and submerged knees interrupt the reflection. Floating pads settle just above the datum. The probe captures canopy gaps and sky, while projected flares put dark vertical breaks near actual tree positions. The apparent width of a reflected trunk responds to angle. Distant forms still come from a single viewpoint. Root and pad contacts can reveal that approximation. The pads are stationary and do not simulate advection.

### Ozark River · 35–50 seconds

[Before and after](evidence/ozark-comparison.webp) · [Tier close-ups](evidence/ozark-tiers.webp)

A pale gravel bar lets the eye follow the slope below the waterline. The channel gets greener with optical distance. Velocity follows the bend, diverts around larger stones and falls in their wakes. Two short, overlapping advections keep the field from stretching indefinitely. Caustic-like flecks are derived from wave height and sunlight. Foam is intentionally sparse. The flow is an artistic approximation and does not solve hydraulic pressure, continuity or the transport of sediment.

### Alpine Lake · 50–65 seconds

[Before and after](evidence/rockies-comparison.webp) · [Tier close-ups](evidence/rockies-tiers.webp) · [Reduced planar and probe at Ultra](evidence/rockies-reflection.webp)

The same optics now look into a much deeper basin. Red attenuates first, leaving cold blue below a broken ridge reflection. The moving reflected camera keeps the inverted mountain aligned during a turn. The silhouette has more visual weight here than the submerged detail. The reduced pass deliberately omits small stones and grasses, so close-up edges can lose their reflected partners. The distant snow band and repeated tree forms are inherited scenery limitations.

## What the renderer does

1. Bake a fixed orthographic sun shadow and a 72 × 96 m overhead color and depth map of ground, rock and wood. The square root of the first eight metres of depth is stored in alpha. In early testing, filtered hardware depth sampled as zero on the software driver, making a deep lake look like shallow mud. Encoding depth with color fixed the issue. The map represents the topmost surface only. Overhangs, moving subjects and multiple transparent layers need a different solution.
2. Build a filtering-friendly slope texture from 56 seeded spectral components. The water shader turns and scales the sample axes, varies velocity locally and fades fine detail between 9 and 47 m. The flat geometry avoids moving the true waterline. Surface motion and small swells are optical.
3. Refract with an air-to-water index ratio of 0.7519. Reject paths that cross onto land, attenuate transmitted bed color separately per channel and mix in scattered light. Blend the reflected view with a capped Schlick response and a modest artistic near-field lift. The sun shadow also gates sharp highlights. The light model uses linear color until display conversion. Offscreen color is RGBA8, so very bright reflections clip.
4. Use one of three reflection paths. A cube probe costs six views once. A projected trunk approximation runs over a bounded subset of actual cypress positions. A reduced planar view redraws a subset of the scene. Full planar redraws the scenery with clipping at the datum. Both mirrored paths exclude the dog and droplets, so the splash sequence has a contact shadow but no mirrored Lab.

### Tier budgets at the capture resolution

| Feature | Experimental | Ultra | Mobile |
|---|---|---|---|
| Surface samples before driver optimization | 6 slope lookups, 3 reflected taps | 4 slope lookups, 1 reflected tap | 2 slope lookups, 1 cube lookup |
| Reflection | Full planar 600 × 338 | Probe 192² per face in marsh and swamp, reduced planar 344 × 194 elsewhere | Probe 96² per face |
| Bed | 2304 × 3072 | 1152 × 1536 | 576 × 768 |
| Sun shadow | 4096² | 2048² | 1024² |
| Slope and velocity maps | 256² and 288 × 384 | 256² and 288 × 384 | 128² and 144 × 192 |
| Refraction | Two estimates | Two estimates | One estimate |
| Anti-aliasing | Context MSAA requested | Off | Off |

The shader also samples flow, shadow and the packed bed. Its near-player branch examines up to eight contacts. The probe variant can project up to 20 trunks, capped at nine on Mobile. Mobile moves a single wave field at the site rate and keeps mapped wakes. It sacrifices detailed local steering. Active uniform counts are linked WebGL entries, including arrays as one entry. Neither the source sample counts nor the linked interface establish GPU instruction counts.

## Performance evidence

**Two controlled swaps.** With the same Ultra geometry, the lake's reduced planar view adds eight draws and 161,654 triangles over a probe. In the matched open view, the ridge reads as one inverted shape and retains more structure below the snowline. The probe breaks it up sooner and reflects distant sky near the rocks. The software medians were 1,180 and 961 ms respectively. The reduced pass earns a desktop trial when the lake fills the frame. It is hard to justify for the narrow strip at trail speed.

In Cypress the planar variant adds 12 draws and 297,020 triangles over the probe. It anchors the bases of the knees and flared trunks much more accurately in the reflection close-up. Foliage and dark water hide much of this gain from the trail. Median time went from 1,024 to 1,640 ms. The probe itself submits 1,782,120 triangles across six faces once. Its startup cost is worth moving out of gameplay.

**Mobile remains a prototype.** The marsh and lake clear the 180,000-triangle Balanced review line before gameplay. Cypress exceeds it by 38,729 and Ozark by 24,521. All four fit the 100-call review line in isolation. Replacing the mirror alone does not solve dense cover, duplicated rock geometry or the cost of submitting a whole site. In the marsh the Mobile median even exceeded Ultra during concurrent work. This rules out treating the timing order as a hardware ranking.

| Site | Tier | Reflection | Calls | Triangles | Extra passes | Maps MiB | Targets MiB | Uniforms | Init s | Median ms | p95 ms |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| cypress | experimental | planar | 32 | 926,695 | 1 | 76.8 | 183.5 | 24 | 49.4 | 6352 | 7902 |
| cypress | mobile | probe | 17 | 218,729 | 0 | 28.3 | 11.8 | 24 | 16.7 | 836 | 968 |
| cypress | ultra | probe | 20 | 323,871 | 0 | 76.8 | 47.2 | 24 | 18.3 | 1024 | 1366 |
| cypress | ultra | planar | 32 | 620,891 | 1 | 76.8 | 46.0 | 24 | 17.4 | 1640 | 2114 |
| marsh | experimental | planar | 16 | 547,565 | 1 | 76.8 | 183.5 | 24 | 43.2 | 3469 | 4298 |
| marsh | mobile | probe | 12 | 91,605 | 0 | 28.3 | 11.8 | 23 | 11.7 | 705 | 1048 |
| marsh | ultra | probe | 12 | 163,134 | 0 | 76.8 | 47.2 | 23 | 10.4 | 383 | 636 |
| ozark | experimental | planar | 36 | 1,655,011 | 1 | 76.8 | 183.5 | 24 | 45.9 | 7556 | 11146 |
| ozark | mobile | probe | 20 | 204,521 | 0 | 28.3 | 11.8 | 23 | 19.7 | 624 | 819 |
| ozark | ultra | banks | 31 | 647,617 | 1 | 76.8 | 46.0 | 24 | 17.8 | 1570 | 1905 |
| rockies | experimental | planar | 32 | 1,288,003 | 1 | 76.8 | 183.5 | 24 | 33.2 | 6967 | 7515 |
| rockies | mobile | probe | 18 | 159,071 | 0 | 28.3 | 11.8 | 23 | 10.1 | 869 | 2206 |
| rockies | ultra | banks | 28 | 539,441 | 1 | 76.8 | 46.0 | 24 | 16.2 | 1180 | 1341 |
| rockies | ultra | probe | 20 | 377,787 | 0 | 76.8 | 47.2 | 23 | 17.4 | 961 | 1251 |

**How to read the numbers.** Headless Chromium 156, WebGL 2, ANGLE Mesa llvmpipe LLVM 19.1.7, Linux, 800 × 450 and DPR 1. Both stages of the water shader compiled with empty logs in all 18 captures. Geometry, texture and program counts held steady over the 14 timed sweeps. This is CPU software rendering. No physical phone, desktop GPU, thermal, battery, disjoint GPU timer or sustained play measurement is available. The two-CPU workspace ran other capture work concurrently and briefly ran the production build. Scheduling and shader compilation can dominate individual samples. Use pass counts, texture sizes and submitted triangles to compare methods. Do not forecast hardware FPS from this table.

Each sweep warms the three views, then takes two untimed and twelve timed trail steps 0.31 s apart. The timer includes posing, command submission and a blocking one-pixel readback. Median is the middle pair average. Nearest-rank p95 and p99 are both the maximum of twelve. Calls and triangles are totals for the final follow frame at 48.36 m, including the mirror. The JSON separates reflection calls, triangles, one-time setup passes, resident counters, shader compile logs and resource entries. The four main-material controls are still captures only, with counters taken from the open view. Their scope differs from the timed matrix.

**Loading and residency.** Nine Horizon WebPs plus the Lab GLB account for 15,467,842 asset bytes in Experimental and Ultra and 4,808,726 in Mobile. These are decoded HTTP body lengths of the encoded files and exclude JavaScript and headers. All wave, velocity and shore data are generated locally. Init spans renderer creation through decode, mesh generation, capture passes, compile and first synchronous frame, after module import. Subsequent views can use browser cache. No cold-network latency estimate is implied.

Maps include estimated sampled texture allocations using RGBA8 or R8 and a 4/3 factor for mip chains. Targets assume 4 bytes of color plus 4 bytes of depth per pixel, counting all six cube faces conservatively. The default canvas, MSAA, driver padding, transient copies, geometry, animation and CPU arrays are excluded. The 4096² Experimental sun target alone accounts for 128 MiB. Every Waterworks scene bakes one sun and one bed pass. Probe modes submit six additional startup views. A probe can cost more at first load than a single planar frame. Stream or author it offline before considering production use.

## Compatibility and boundaries

- The game still owns collision, terrain support, lane width, ruts, navigation, camera comfort and every hazard. There are no new water entities, ratings, score events, save writes or replay inputs. Existing wash and crossing meshes never enter the lab shader. Retain the production shader's depth codes 3 and 4 for wash feeders and 5 for a full crossing. Keep a dark core and a broken high-contrast lip confined to the signed contact volume. Shallow tracks remain soil detail and splash cues only.
- The follow take uses the real heading, terrain route clock, 50° landscape layout, 6.5 m setback, 3.3 m height and comfort target. It travels 60 m per cut at Horizon's representative 12 m/s. Seeking starts from the instantaneous target, so turn-rate history is absent. The other views deliberately inspect the shore at 4 m/s and reflections at 2.8 m/s. The splash pass travels at 6 m/s. Every source frame is rendered in WebGL at the requested timestamp. The silent film plays at 15 fps, with no generated in-between frames.
- This lab has no live pickups, obstacle spawns or input simulation. It cannot establish integrated readability, last viable input, recovery or on-device comfort. The static crown test checks five lateral positions every 10 cm over 60 m in all 12 presets. It is a dry-lane guard, separate from the game's signed collision tests. The static camera checks cover the study ground height, not every decorative instance.
- All 317 baseline Node tests passed. Five lab checks and all three High Water tests passed separately. These cover dry trail support, study camera clearance, the splash shelf, repeatability, flow deflection, channel reuse, jumping, safe adjacent lanes and harmless rut regions. The production build completed with the existing large-chunk advisory. Manifest verification passed for 326 files, 321 required and 30,725,196 required bytes. A search of built JS, JSON and HTML found no Waterworks imports.

## Proposed integration after joint review

1. Start at the off-trail surface boundary. Reuse streamed bed height, bank masks and canopy occupancy. Keep the rendered datum fixed and clamp refraction at land. Let only the existing paw effects signal contacts. Preserve current channels, flood cues, route hashes, terrain elevation and playable widths. Budget a small bed patch around the camera instead of retaining the laboratory scene.
2. Pass normalized world-space sun direction, linear sun tint and haze, time, orthographic shadow matrix and depth texture through the small lighting interface in [surface.js](surface.js). Lighting and water should agree on world origin, exposure, shadow bias and when cached probes become invalid. No shared API has been agreed with Assignment 10. A daytime change must refresh the baked bed and probe as well as the live highlights.
3. For mobile, first move velocity and depth into resident tile data and use existing sky art plus low-frequency bank silhouettes. Clip contact loops to touched tiles, simplify alpha-tested cover and cull submerged geometry. Retain filtered normals and distance fade. Enable a reduced lake mirror only with real coverage and GPU budget. Test half-rate updates separately for turn lag.
4. Before changing defaults, replay the same wet tracks, deep wash alternatives, mandatory creek jumps and flooded approaches with and without the effect in portrait and landscape. Inspect the last readable cue against [the timing targets](../../docs/production/OBSTACLES.md). Require identical collision traces, recovery and replay outcomes. Profile sustained Safari and desktop hardware, restarts, background recovery and thermal drift. Revisit the 100-call and 180,000-triangle Balanced review thresholds with gameplay present.

Rollback is closing the draft or reverting the isolated Waterworks commits. There is no production switch to disable. Joint review with Natural Light remains outstanding.
