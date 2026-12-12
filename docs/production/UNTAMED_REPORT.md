# Retriever Run · RC.13.3 Untamed

**Draft for owner review.** [PR #64](https://github.com/bladunk/Retriever-Run/pull/64) includes Operation Forge from main at `a3d7658` (PR #63). The accepted game was Wild Frontier, merged in PR #62 at `7db4372`. The independently retrieved site identified itself as **815fb89**, manifest `9c1025e726cf6cfda057`. Untamed's production-mode build from the independent checkout at `5d2562f` is **cc79ad5**, manifest `f3a71f4f86cf3da09ff4`. Subsequent changes are review scripts, tests and evidence. RC.14 stays reserved for Gold Master.

**What to try.** On a candidate build, open Settings → Controls and display → **Untamed Endless · solo hunts this session**. Start an unticketed Hunt. The migration still lasts 7:30. The new course keeps the gates already on the approach, then gives you decisions about which exit to take. Turn the option off to compare the original route. A signed ticket always takes priority. The normal default remains Gauntlet. No new competitive course, backend changes, release or reset are authorized by this draft.

## Watch the running game

[Highlights](evidence/untamed/highlights.mp4) · [Matched bends](evidence/untamed/turns.mp4) · [Solo Endless](evidence/untamed/endless.mp4) · [Full 10:35](evidence/untamed/migration.mp4) · [24 paired High views](evidence/untamed/README.md)

The split screen puts Wild Frontier on the left. Watch the Gulf horizon while the trail bends, the gaps between trees at the Delta and Boreal entrances, then the large peak in the Rockies. The four cuts cover hunt times 0–12, 59–72, 359–373 and 421–445 seconds. The earlier video uses the archived Wild Frontier renderer run. The High stills independently compare the published build at 13 seconds into each region and the first two alpine positions. Later positions use the corresponding local Art Studio builds to get past the diagnostic distance limit. The comparisons freeze the same seed, terrain distance, action state, weather, hazard descriptors, viewport and graphics tier. The camera algorithm itself is under test. The script records tile and geometry counts separately because preparation can be in different phases.

The videos show the actual WebGL canvas without HTML controls, sound or a recorded human player. The separate [chapter evidence](evidence/untamed/chapters/times.jsonl) and gallery show the UI. WebKit, Linux software rendering, 320 × 568 Low, DPR 1, seed 7, 120 Hz simulation with guided control. The scripted clock advances 10 ticks per capture near arrivals and around the first part of Endless, otherwise 27 ticks. That is 12 or about 4.44 captured frames per simulated second. The files preserve the source intervals, including irregular cut lengths. The slow wall-clock rendering is unsuitable for judging native smoothness or human difficulty. High stills are WebKit at 390 × 844 CSS pixels with emulated DPR 0.70 and JPEG output at CSS scale.

## The moving world

The old projection derived the sky angle from camera forward, then supplied only 0.15 of the forward x component plus an independent sine and alpine turn. Most heading change was canceled before sampling the distant artwork. The ridge layer had its own turn. In the foreground, a tree could be transformed around its entire lateral offset while the ground stopped applying the rotation after 5.5 m. The chase eye pivoted around the dog while aiming along a smoothed chord. Together these cues made the trail look like a rotating stage. Changing fog or deleting bends would have left the coordinate mismatch.

The sky and water now sample a shared world azimuth from the viewing ray with a small lateral term at 3.6 km. The central angular mapping is linear, with compression at the margins to avoid exposing an edge. Regional blending remains. Removed the independent alpine spin, increased the near ridge response to lateral displacement, matched tree roots to the ground warp and corrected the chase eye toward the rear trail chord. Its lateral correction is bounded to 9.5 cm in Comfort and 19 cm otherwise. The hazard path, road curves and input timing are unchanged. This is a cylindrical distant image with actual mesh layers in front. It cannot generate a new viewpoint behind a mountain.

The [sky-band motion probe](evidence/untamed/bench/sky-motion.json) tracks a central patch by normalized correlation between successive raw game frames. In the Gulf opening, 73 of 75 frame pairs yielded matches on both builds. The median absolute horizontal shift rose from 0 to 36 pixels per simulated second at 320 px width. On the Rockies bends, 121 of 121 pairs matched, with medians of 8.89 and 66.67 px/s. The skyline now responds visibly to the turns that the old plate nearly ignored. These measurements show screen motion, not a physical calibration. Clouds, trees or occlusion can influence the estimator, and only an owner review of the actual bends can settle comfort.

## Fair woodland and legible arrivals

Delta and Boreal had wide low sprays which could extend across the view from behind the dog. A first approach that lifted foliage distorted the branch tips. The retained approach fits the whole tree once at tile integration, with root offsets, a slope allowance and a cached, 21-bin envelope derived from the actual vertices. It reserves the low viewing corridor while retaining the upper crown, dark trunks and understory. No visibility toggles follow the player. A second review found that the clearer Delta exposed rounded, solid leaf cores. The final pass maps those cores into the shared leaf and needle cutouts and retains the branch structure. There is no extra tree draw pass.

[The moving ray survey](evidence/untamed/visibility.md) sampled two seeds, 7 and 2530698129, both detail models, a 390 × 844 moving portrait camera at 60 Hz, and 15 Hz targets starting 1.32 seconds ahead. With the centered Comfort camera, near trees blocked **1,390 of 37,018** samples before, **0** after. Of 2,612 targets across these runs, 28 never got a clear sample before the estimated deadline on the baseline. All had a clear sample on the candidate. Delta fell from 325 blocked rays out of 2,260 to zero. Boreal fell from 731 of 2,762 to zero. The minimum clear lead beyond the modeled deadline in both was 0.807 seconds. The deadline uses lane setup and gate grace. These are geometry tests. They cannot establish perception time.

An [additional 148,072 rays](evidence/untamed/outer.json) covered both fixed outer lane offsets, Comfort on and off, 10,448 sampled targets and both tree details on the final code. Zero near-tree hits, zero targets never visible, two individual samples outside frame. Both correspond to the same Foothills stream on seed 2530698129, row 291, right-side Comfort view, one per tier. The [projection trace](evidence/untamed/foothills-projection.json) shows the sampled left exit was about 1.18 CSS pixels out of frame at 406.800 s. It was inside on the next sample and the remaining twelve samples, 0.802 s ahead of the estimated last input at 407.669 s. This is the left exit point of a wide stream, not the entire crossing. Check this bend on hardware. No tree removal or rule change was made for that sample.

**Release criterion.** A player must be able to distinguish a jump, a slide and the available lanes before committing. Recheck moving sequences against every tier and weather. The test treats cutout triangles as solid, samples stationary hazard targets, and omits dynamic geese, other simultaneous occluders, display delay, wind and contrast. A visible center point alone cannot prove readable compound silhouettes. Keep blocking any new asset that makes a command depend on guessing.

The previous announcement expired on wall time, and short screens could lose the subtitle. Chapter visibility now lasts **4.65 seconds of hunt time**, with 0.32 s in and 0.47 s out. The chapter key prevents restarts, pauses freeze the presentation and reduced motion removes the fades. The location, index, subtitle and first-visit line stay above the action. Progress segments follow the same chapter key. Existing regional blends span 3.5 s either side of the boundary. The alpine bank and thaw blend spans 135 m. Individual grove placements are still tile-based.

Measured in the continuous low-tier run, every one of the 14 location changes plus Into the Endless had the expected title, visible and at full opacity 0.99–1.33 seconds after the boundary. The bottom of the panel was at most 125.83 CSS px on the 568 px screen. The timed unit test separately checks the 4.65 s expiry and re-entry protection. The UI samples capture returning-player states. The small progress ribbon is close to the top rule when the combo text is visible. Check first-visit milestones and real safe areas on a phone.

## Habitat and animal work

The new [original plant atlas](../../scripts/untamed-nursery.mjs) supplies sixteen authored cells. A terrain worker samples soil and water elevation, grows plants in pockets, embeds roots and packs crossed sprays, scattered litter and distant tree groups into existing tile batches. Stationary geometry creates parallax. Sign and landmark clearances suppress overlapping patches. A separate seeded stream keeps course generation independent. Soil shading now varies across compacted strips, wet shoulders, sod and forest litter. Surface highlights, warm shallows, dark banks and glacial depth treatment affect decorative water. Jump crossings retain their silhouettes and collision limits.

| Region | Treatment in the running scene |
|---|---|
| Gulf Coast | Preserve gold sky and tidal light. Use tall shoreline clumps, sediment and scattered distant marsh groups. |
| Southern Cypress | Preserve the authored cypress roots and hanging canopy. Break the margin with shaded understory, dark wet banks and reed pockets. |
| Mississippi Delta | Open low sightlines between cottonwoods and willows, with muddy fringes and floodplain groups set back from the trail. |
| Arkansas | Flooded oak cores now carry leaf cutouts, with duff and water-edge shoots beneath. |
| Ozark | Break up gravel, damp soil and limestone banks with low riparian growth. |
| Midwest | Keep crop rows and farm tracks, with broken grass and residue along the wheel paths. |
| Platte | Emphasize pale gravel and sandbars at the actual shallow waterline, with cottonwood groups. |
| Sandhills | Add irregular grass pockets, quieter sand and sparse distant stands to the dunes. |
| Prairie Potholes | Vary short wetland edges and sedges around shallow basins. |
| Northern Dakota | Use lower grass, colder water and scattered stubble along the sloughs. |
| Manitoba | Taller, denser clumps at the wet edge break up long sightlines down the water. |
| Saskatchewan | Aspen sprays, understory patches, leaf litter and layered grove silhouettes. |
| Boreal | Conifer silhouettes, mossy floor, near-trunk clearance and dark water. |
| Foothills | Forested approaches, rocky edges, layered relief and a stable approach to the divide. |
| Mountain Wilderness | Snow fingers and exposed rock, glacial water, foreground trees and a common sky bearing. |

The six previous alpine bands are joined by Braided meltwater, Granite gorge and Subalpine meadow. A second pass added continuous asymmetric snowmelt, exposed turf and a lower snow line on the shaded side. These nine bands reuse the range artwork. They do not create more territories or change the terrain used for collisions.

The Labrador keeps the approved model, skinning and equipment. Directional guard-hair shading, asymmetric ear follow, turn and takeoff response in the tail, and ground shadow falloff change the running silhouette. Wildlife uses a faster power stroke, delayed wingtips and a bank perturbation without changing encounter trajectories. Storm timber gets bark grooves and lichen on a private mesh copy. Machinery gets additional trim. The base rig and most hazard families remain recognizable. No alternate breed, new interactive lodge, replacement film, or gameplay economy changes were introduced.

[Stride](evidence/untamed/details/stride.png) · [Wet trail, timber and crossings](evidence/untamed/details/crossings.png) · [Birds over the Platte and Sandhills](evidence/untamed/details/flyway.png) · [Soil and litter](evidence/untamed/details/soil.png) · [Stone and alpine cover](evidence/untamed/details/stone.png)

These are unscaled crops. Wild Frontier is on top. The stride is the first ten samples after tick zero. The two running strips use matched simulation ticks. The High ground samples show Gulf, Cypress, Delta, Farm and Sandhills, then Boreal, Foothills, Mountain, Larch basin and Subalpine meadow. The Labrador's existing gallop is largely unchanged. The subtler coat and secondary movement do not read as an entirely different animal.

Forge compared a near-ground strip at x 62–327, y 670–745 on every clean view. The largest candidate scanline change relative to its median was 1.82× in Cypress, near the crop edge. The strongest horizontal correlation was 0.85 at the shortest lag of 8 pixels in Delta. The nearby warm earthen surfaces still have broad smooth patches. These probes prioritize inspection. They don't measure a physical height gap or prove a seam is absent.

## Why Endless repeated

The previous director explicitly preferred a full sweep for the first 15 seconds, then used a probability starting near 90% and rising with pressure. It offered zero split exits in Endless. Even jump and slide rows tended to require reaching the opposite outside lane. This is why a varied-looking hazard list still produced a monotonous control sequence.

`migration-30-untamed-solo-1` keeps the original generator through the first visible handoff row at or beyond 454 seconds. After that, independent seeded sections of five to ten decisions vary travel, gate and fork weights. Recovery exits and occasional retrieve lines reward reading ahead. The generator limits repeated sweeps and repeated vertical commands. The spacing budget accounts for the longest move between advertised entrances and exits. Each predecessor/exit pair goes through the existing row validator with both speed bounds. Scoring, input acceptance, collision, pickup authority and the 450-second transition remain unchanged. The separate `untamedBest` and local share label protect older records. There is no signed Untamed replay or server implementation. Existing tickets always use their own course.

[Distribution and guide checks](evidence/untamed/course.md) cover 24 seeds at 15, 30, 60 and 120 minutes. On the two-hour horizon the designated line changes two lanes on 104,598 / 107,791 old rows (97.0%) and 7,859 / 108,619 new rows (7.2%). The longest chain drops from 665 to five including the protected handoff. Of the new rows, 45,020 have a choice, 36,593 call for a jump and 36,832 a slide. Minimum modeled reserve is 0.476 s. A choice is a legal alternate line, not proof both lines are equally easy for a player.

[Nearest-exit analysis](evidence/untamed/nearest.json) tests the easiest immediate lateral move, including optional exits, across six seeds. Ties favor the designated exit. In hour two the old route required 14,002 double changes in 14,368 decisions. The new route uses 912 in 14,525 decisions. The old route repeated its most common signed triple, double-right jump → double-left slide → double-right jump, 1,205 times. The new route's most common triple, hold and slide → hold and jump → hold and slide, occurred 62 times. There were 168 versus 1,315 distinct signed triples. The policy is greedy. It neither knows the globally best score nor establishes human challenge.

A review found that selecting the last exit in the survey had also edited the row retained by the generator. The guide now copies that choice, and a regression compares each advertised row against an independent generator. The survey records a SHA-256 of every spawned row sequence alongside its action trace. The [focused regression](evidence/untamed/bench/alternate-line.txt) passed. The rerun produced 12 distinct course hashes for 3 seeds × 4 durations, each shared by all three control strategies. All 36 collision simulations completed. All 12 alternate traces changed. The two designated strategies and the 24-seed row totals were unchanged.

## Package and measurement

[Content inventory by group](evidence/untamed/inventory.md) · [Provenance](ASSET_LICENSES.md#untamed--rc133) · [Manifest with every hash](evidence/untamed/candidate-manifest.json)

The full site is **72,507,493 bytes** across 322 listed assets plus manifest and worker. Required assets are **23,114,947 bytes**. Against the published hashes 13 files account for 2,893,102 changed bytes, 2,875,666 required. Sizes exclude transport compression, cache indexes and temporary space for update verification. The existing film accounts for almost all optional bytes and its hashes match. The newly authored atlas costs 844,900 encoded bytes and an estimated 16 MiB decoded, about 21.33 MiB with RGBA8 mipmaps. A shared sampler and packed batches avoid another permanent geometry pool. Existing tile, rig and rock bounds remain. No Ultra tier or separate optional download was justified without device headroom evidence. Browser eligibility, quota and simultaneous old/new cache residency still depend on the device.

**Short restart diagnostic.** [Published](evidence/untamed/bench/restart-before.json) and [first candidate](evidence/untamed/bench/restart-after.json) used the same offline WebKit Auto fixture, 320 × 568, seed 7, three short hunts with 25 presentation samples each. This diagnostic preceded the crown cutout and snowmelt refinement. All 75 intervals on each side exceeded 100 ms on the software host. Session averages include the cold start.

| Metric in ms unless shown | Wild Frontier | Untamed 598edc6 |
|---|---:|---:|
| Presentation median / P95 / P99 | 179 / 259 / 372 | 179 / 245 / 408 |
| Presentation mean | 186.35 | 181.95 |
| CPU mean / median / P95 / max | 86.14 / 60 / 177 / 687 | 77.23 / 62 / 128 / 606 |
| First submitted frame, three starts | 916, 163, 103 | 937, 115, 167 |
| First presentation intervals | 265, 192, 372 | 300, 408, 173 |
| Peak geometry / textures | 59 / 25 | 59 / 30 |
| Discarded simulation samples | 0 | 0 |

The worst interval increased in this small sample. This is no evidence of a native speedup. A fast submission does not ensure prompt presentation. The candidate holds the new sampler, with other scene content loaded progressively. The 17 production High positions showed 51–64 geometries and 53–76 draws, compared with 50–61 and 54–74 on Wild Frontier. These are frozen positions, not peaks for a continuous High hunt.

**Continuous offline renderer.** [Soak](evidence/untamed/bench/soak.json) · [Return and second hunt](evidence/untamed/bench/return.json). Build cc79ad5 completed 635.07 seconds, including 185.07 in solo Endless. The offline run executed 706 guided controls. The 1,271 scene samples reached seven tiles, two habitat packs, 81 draws and 204,762 triangles. Counters for the hunt peaked at **108 geometries of 130** and **19 textures**. The end had 31 programs. The rock pool ended with one active and five idle, with 39 evictions and a limit of six. Geometry counts at finish, title and the next running snapshot were 98, 98 and 95. The following two-second hunt peaked at 107. There was no discarded simulation time in the recorded hunt.

Recording took 1,476 seconds of wall time. The 3,614 presentation samples averaged 407.08 ms and peaked at 2,184 ms. All were above 50 ms. The 3,615 CPU samples averaged 269.33 ms and peaked at 1,228 ms. Maximum sampled tile slice was 174 ms. These include the software host and competition for CPU while capturing JPEGs. The renderer has no GPU time measurement here. These intervals miss the device goals by a wide margin and cannot be used to predict iPhone results.

Low explicitly reported battery saver for all 16 fallback sightings (7 mallard, 4 deer, 5 eagle), zero rigged and 126 procedural encounters. This test does not establish High rig residency or cost. *Final capture data pending.*

**Remaining performance work.** The code fits trees once, builds static geometry in the existing worker, shares templates and samplers, and keeps the same residency limits. Shader compilation, atlas decode and upload, sign preparation, the two-rig eviction policy, cross-territory terrain integration, disposal, restart presentation and context recovery still need native attribution. No hardware freeze reduction, thermal result, guaranteed GPU budget or Apple device approval follows from these measurements.

## Verification and approvals

[Reproduction commands](evidence/untamed/REPRODUCE.md) · [Progress ledger](evidence/untamed/HANDOFF.md) · [Node results](evidence/untamed/bench/tests.txt) · [Deterministic comparison](evidence/untamed/parity.jsonl) · [Swipe and resume trace](evidence/untamed/bench/gestures.json) · [Site integrity](evidence/untamed/bench/site.json)

The integrated independent checkout passed 288 tests with no skips. It includes signed historical replay tests, input recovery, save and resource invariants. A later harness-only correction passed the alternate guide test and the PR build with the full suite. The Forge director screen found 32 distinct default routes in 32 × 200 rows, with no indicated timing or zero-choice flags. This is a separate screen of the legacy default generator. The targeted tests use the actual Gauntlet and Untamed generators.

Independent baseline and candidate modules agreed on generated row hashes, accepted control trace hashes, contacts and metrics for seeds 2530698129 and 11 coasting into collisions and seeds 7, 13 and 7 over 30, 60 and 120 minutes. The historical simulation and verifier stayed byte-identical after the parity pass. No revised signed course has been approved. A Balanced WebKit gesture test exercised the running UI and verified pause/resume on the earlier candidate. Its results apply to unchanged controls.

[Integrated Chromium upgrade](evidence/untamed/upgrade/result.json) used the verified published site as the starting point, local fake player data and no backend. At 390 × 844, a deliberately interrupted content download prompted Retry. Both profiles were byte-identical at the comparison point after retry. The harness observed automatic inline film playback, immediate Skip, audio gesture, a completed film, three manual replays, title after a hunt, profile switching, offline reload, menu returns, local sharing and no additional film requests while offline. It recorded one media waiting event. This is a functional test on a shared software host. It cannot establish stall-free Safari playback. The first pre-Forge attempt timed out on a closed settings disclosure. Opening it through the UI fixed the test. Default Hunt and Play Again reported Gauntlet. The new checkbox produced the separate solo identifier, ranked eligibility false and no signed replay version. The owner save was never loaded.

[Skip](evidence/untamed/upgrade/auto-immediate-skip.jpg) · [Offline launch](evidence/untamed/upgrade/offline-automatic.jpg) · [Replay after Hunt](evidence/untamed/upgrade/title-after-hunt.jpg) · [Setting](evidence/untamed/upgrade/untamed-setting.jpg) · [Solo HUD](evidence/untamed/upgrade/untamed-solo.jpg)

The initial film audit exposed a harness issue. Returning to Hunt reused tick filenames for the next hunt's first seconds. That export was withheld. The recorder now stops before the second hunt and rejects any existing frame path. The replacement recording uses a fresh empty directory and includes a separate return-to-title and next-Hunt diagnostic. [Rerun instructions](evidence/untamed/REPRODUCE.md)

## Recovery and continuation

The previous site is independently recoverable. From a clean checkout with the production evidence present, Node and tar, run in the repository root using a **new** directory.

```sh
node scripts/restore-untamed-baseline.mjs /tmp/retriever-815fb89
node scripts/verify-production.mjs /tmp/retriever-815fb89
```

[Restore check](evidence/untamed/rollback/check.txt) and [baseline manifest](evidence/untamed/rollback/content-manifest.json). The reconstruction used the retained earlier artifact plus the published changes archive. A recursive byte comparison against the downloaded site was empty. Expected 323 files, 71,648,184 bytes and 22,256,247 required. No live rollback was performed. If the owner approves a rollback after publication, use the verified site through the existing release procedure, verify the public identifiers and test the waiting worker from an installed update. Retain the save export and never clear storage. A previous client may omit the new local-only best on a subsequent save. Preserve it separately before downgrading.

**Physical phone review is outstanding.** Start from a backed-up profile and a verified candidate installation. Skip the film, check Watch Intro and run a cold Hunt without recording. Export the diagnostics from `?perf=1`. Repeat warm, after a menu visit and immediately after Play Again. Compare both camera modes in Gulf and the Rockies. Call out the next action before passing each Delta and Boreal overhang. Check chapters on a short screen and with reduced motion. Try the solo option through the handoff and several later sections, then repeat with the default course. Test airplane mode, lock and resume, save persistence, prolonged heat, context recovery and fitted gear. The native targets remain about 60 FPS, 98.5% within 20 ms, few above 33.3 ms, no avoidable warmed stalls above 50 ms, no recurring first-use stalls above 100 ms and zero discarded simulation time.

**Artistic judgment.** Gulf light and the moving Rockies carry the strongest sense of place. The road still has a regular width, the Labrador still reads as a game model and a few foggy middle-distance tree groups look flat. The open northern wetlands remain closer to one another than the coastal and mountain endpoints. The next visual effort should concentrate on those silhouettes, seasonal shore profiles and a terrain-conforming middle-distance treeline after testing overdraw on a phone. Keep the current collision extents and review any new meshes against the sightline tests. Independent player judgment and owner acceptance remain open.
