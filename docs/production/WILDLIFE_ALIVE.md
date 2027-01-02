# Assignment 18 · Wildlife Alive

**Controlled playtesting candidate.** The biggest change is the silhouette of a bird in motion. A Canada goose now extends its neck, a teal shows a narrow mirror against dark flight feathers, and a crane trails its legs while a heron draws its neck back. The clearest remaining gap is the quality difference between a warm authored leader and a procedural follower, especially on land.

[All 29 species, encounter tiers and costs](WILDLIFE_CATALOG_18.md) · [Plates 1](evidence/wildlife-alive/catalog-1.jpg), [2](evidence/wildlife-alive/catalog-2.jpg), [3](evidence/wildlife-alive/catalog-3.jpg)

## Production gameplay

**[Watch the 90-second HUD reel](evidence/wildlife-alive/hunt.mp4)** · 900 frames from three separate seed-31 practice runs. At 0:00 Cypress and the Mississippi Delta start at game time 41 s. Watch for the dive near 0:09. At 0:36 the reel cuts to Farm and Platte at game time 174 s. At 0:57 Dakota and Manitoba begin at game time 281.5 s with the new ambient flight. The edits preserve the natural game clock in each segment.

[Low geese in Cypress](evidence/wildlife-alive/dive.mp4) · [Platte passage](evidence/wildlife-alive/platte.mp4)

The local practice harness drives real fixed-step inputs on seed 31. The clips use the production build, portrait 320 × 568, Balanced, HUD enabled and a silent 10 fps sample. The harness hides practice diagnostics and incidental callouts. The same flight may look different at 60 fps. The high-cadence teal in particular can appear to beat too slowly. Wall time to render these samples does not measure player latency.

## Isolated studies

| Review | What to look for |
|---|---|
| [Resident rigs](evidence/wildlife-alive/rigs.jpg) | Authored mallard, eagle and deer on the plain inspection stage after warm-up. |
| [Waterfowl orbit](evidence/wildlife-alive/orbit.mp4) | Eight rotating views. Compare the pintail tail pin, snow goose outer wing and the different teal heads. |
| [Flight at quarter speed](evidence/wildlife-alive/flight.mp4) | Matched main and candidate procedural mallard and Canada goose, sampled at 60 poses per second and played at 15. |
| [Shallows](evidence/wildlife-alive/bank.mp4) | Mallard and canvasback arrival, braking, paddling and staggered lift. Heron and egret transition from wading. |
| [Cover and open water](evidence/wildlife-alive/cover.mp4) | Procedural deer, moose, alligator and pheasant movement on flat test surfaces. |
| [Three skeins](evidence/wildlife-alive/passage.mp4) | 39 instanced cranes. Check timing and the outer birds opening up the formation. |

[Viewer and reproduction notes](../../tools/wildlife/README.md). The production art studio still supplies real terrain, weather and trail framing. The new local viewer reuses the production encounter object, camera orbit pattern from the character viewer and the shipped rig loader. Toggle the rig option for mallard, eagle or deer. Materials and bone textures warm in steps. The test floor has no terrain or reeds. These studies cannot establish gameplay sightlines, actual foot slip or device frame rate.

## What changed and why

* **Anatomy.** Indexed rings shape the breast, keel, head, neck and bill. Tails fan from the rump. Compact groups omit fine markings. Full-detail mallard, pintail, canvasback and wood duck groups can include a brown hen. The hens still share most wing colors with the drake. Compact eyes and secondary markings need more work.
* **Flight.** A continuous leading edge carries separate primaries and contrasting secondary panels. Shoulder sweep, partial span contraction, elbow recovery, wrist twist and delayed outer flex use the individual phase. The neck counter-rotates against body pitch and roll on full-detail leaders. Elbow recovery is an approximation using the two wing sections. The body still bobs on a simple curve. Existing species beats retain individual variation, with overrides for snow and Ross’s geese, canvasback and heron. These are animation targets, not measured biological frequencies.
* **Water.** The swim path converges on the launch point. Some groups glide in, slow, settle and leave a thin wake. Surface runners stay low longer. Waders anchor to the bank's water plane and lower the legs. A small instanced spray and thin arc suggest displacement without changing water shaders. Surface samples use anchor height. The path can still intersect shallows or reeds beside a highly irregular bank. A few poses still look stiff when the wings tuck. The authored mallard sits lower while afloat, but its existing flight clip can show conspicuous dangling orange feet.
* **Land.** The fallback doe raises its ears and white tail and turns its head. Moose gain a shoulder ridge, bell, wider muzzle and palms. The alligator has a lower silhouette, dorsal scutes and independent tail sweep. Grounding samples terrain at the moving body origin. A flat oval shade follows the ground estimate. Front and rear feet lack individual terrain IK. The existing skinned doe still switches from eating to gallop, with no authored intermediate walk. The old pheasant GLB has only Take 001. Keep its procedural flush. No new Blender export was needed.
* **Flocks.** Keep the separately seeded Platte discovery and the Manitoba ambient flight. Add a Dakota snow-goose crossing using the same single migration slot, with no call or discovery. Individual size, departure delay, spacing, drift, flap phase and bank differ. A trailer loosens and rejoins each echelon. The flock follows a prescribed path. It does not sense individual trees or negotiate spacing dynamically.
* **Fairness.** The hazard uses the new goose profile scaled to the existing wing attachment, with the same dive transform, warning window, safe lane, solver, inputs and companion count. The ambient schedule, Journal gate, retrieve IDs, eligibility tables, game RNG, rewards and ranked replay rules remain separate. The new northern flight is strictly decorative. The seed-31 Wildcard generator still places its last hostile group at about 199.73 seconds. This is compatible with the supplied 19A finding. A change after the 210-second cutover belongs to a future gameplay assignment.
* **Regions.** Checked all 15 tier lists against the [habitat register](LIVING_WILDERNESS.md). Preserve the southern alligator banks, woodland ducks, prairie and flyway flocks, and northern lake divers and moose. Existing seasonal staging is a migration abstraction. There is no new weather or calendar filter that could remove a saved discovery. No extra species.

## References and review method

Reviewed the Cornell Lab field photos and identification notes for [mallard](https://www.allaboutbirds.org/guide/Mallard/id), [wood duck](https://www.allaboutbirds.org/guide/Wood_Duck/id), [pintail](https://www.allaboutbirds.org/guide/Northern_Pintail/id), [green-winged teal](https://www.allaboutbirds.org/guide/Green-winged_Teal/id), [blue-winged teal](https://www.allaboutbirds.org/guide/Blue-winged_Teal/id), [canvasback](https://www.allaboutbirds.org/guide/Canvasback/id), [Canada goose](https://www.allaboutbirds.org/guide/Canada_Goose/id), [snow goose](https://www.allaboutbirds.org/guide/Snow_Goose/id), [crane](https://www.allaboutbirds.org/guide/Sandhill_Crane/id), [heron](https://www.allaboutbirds.org/guide/Great_Blue_Heron/id), [egret](https://www.allaboutbirds.org/guide/Great_Egret/id), [eagle](https://www.allaboutbirds.org/guide/Bald_Eagle/id) and [pheasant](https://www.allaboutbirds.org/guide/Ring-necked_Pheasant/id). Compare the crane's extended neck and long primary slots to a broad-winged heron's folded neck. Compare the two teal shoulder patches and the snow goose's dark tips. Large animal references were [Missouri deer](https://mdc.mo.gov/discover-nature/field-guide/white-tailed-deer), [NPS moose](https://www.nps.gov/romo/learn/nature/moose.htm) and [Everglades alligator](https://www.nps.gov/ever/learn/nature/alligator.htm).

Frame studies used [mallards on water](https://commons.wikimedia.org/wiki/File:Mallards_pond_2009.ogv) and [slow-motion bird launch](https://commons.wikimedia.org/wiki/File:Flying-pigeons-tokyo-japan-slowmotion-2021-5-28.webm). The latter shows pigeon wing recovery and tail spread. It cannot validate duck cadence. Cornell's pintail, goose and heron video URLs returned transport errors. More species-specific slow footage remains desirable. No reference file was incorporated. [Credits](ASSET_LICENSES.md#assignment-18--wildlife-alive)

1. Matched main and first-pass images showed discontinuous necks and triangular wing gaps on main. The initial rebuild closed these and added field marks but showed low feet, a heavy wake and disconnected lower moose legs. Its isolated flying teal cost 2,082 triangles, up from 920.
2. The next pass shortened the foot projection, connected leg segments, split the neck for stabilization and simplified small forms. The flying teal fell to 1,362 triangles. Waders still pointed their bills too high. Reduced feeding pitch and corrected the study clock so the camera and subject advance together. The three final plates use the corrected viewer.
3. Frame stepping at the shoreline exposed a raised joint on the alligator. The ungulate recovery height and bounce were inappropriate for a swimmer. Lowered the pivot, limited lift and removed the bounce. The added test follows all four joints for three seconds. The action plates and HUD takes precede this last small change. The updated cover study shows it. No meshes or calls changed in that correction.

## Preparation and residency

[Baseline allocations and timings](evidence/wildlife-alive/pre.json) · [Candidate allocations and timings](evidence/wildlife-alive/post.json) · [Isolated draw costs](evidence/wildlife-alive/costs.json) · [Warm rigs](evidence/wildlife-alive/rigs.json)

Green-winged teal use no GLB, texture decode, animation mixer or skeleton. The constructor measurement includes geometry and instances, excluding disposal and GPU submission. In two sequential 200-call Node 24 runs per tier on the shared two-CPU cloud host, with other work concurrent, the full group changed as follows.

| Green-winged teal | Main | Assignment 18 |
|---|---:|---:|
| Typed array bytes | 114,912 | 49,188 |
| First and maximum ms | 98.23 | 79.60 |
| Median ms | 6.81 | 2.80 |
| p95 ms | 37.04 | 21.38 |
| p99 ms | 59.60 | 34.45 |
| Compact median ms | 4.64 | 0.29 |
| Compact typed array bytes | 112,968 | 23,364 |

The historic 359 ms interruption was not reproduced in isolation. The timers cannot attribute the owner's stall. Allocation, garbage collection, the driver or neighboring scenery can overlap. The tail still exceeds 16.7 ms. The 325 ms event in the 19A summary remains a separate unresolved observation. Avoid using either event as proof of a specific cause. Direct indexed surfaces replace repeated clone-and-merge work for waterfowl. The additional neck, leg and contact passes trade calls for fidelity. The full isolated flying teal uses five calls instead of three. The procedural moose grew from 1,670 to 4,344 triangles. Keep monitoring.

The implementation keeps the existing two-rig pool, one active encounter, bounded departing goose group, one migration slot, separate preparation steps and explicit local buffer disposal. The mixer no longer repeats identical time-scale assignments after a pose update. No new runtime texture, decoder or skinned model. Forge found 14,632 mallard, 17,619 eagle, 4,784 doe and 1,628 unused pheasant triangles. Check texture upload, async shader, 1 × 1 geometry upload and bone texture events independently on device.

## Handoff and verification

Codex owns the Assignment 18 wildlife presentation modules, tests, local tools, evidence, licensing note and ledger on `codex/wildlife-alive-18` from `22778ec2e85e2712a843b5ace374d024baeb7304` (#86). Initial runtime `648f8a6`, local viewer `4f18495`, paddle correction and rig review `7ebbcaa`. No Labrador, Boyd, world, rules, camera, save, service, release or deployment change. Close the draft to retain main. If integrated later, revert the assignment together, rebuild and verify the offline manifest. No data migration is required.

* Node 24.22.3, locked install, system Chromium on Linux Mesa. [Initial run](evidence/wildlife-alive/initial-tests.txt) passed all 73 test files. [Initial build](evidence/wildlife-alive/initial-build.txt) passed verification. The [final full rerun](evidence/wildlife-alive/tests.txt) passed all 73 files, with no failures or skips. Vite still warns about large chunks. The SwiftShader baseline timed out at Hunt. Mesa succeeded.
* [Forge sample](evidence/wildlife-alive/routes.json) matched main byte for byte over seeds 1–32 and 200 rows each. This covers the default course. Dedicated rendering tests compare rendered positions at approach, duck and contact, and the existing suite checks collision and replay. [100-session stress sample](evidence/wildlife-alive/stress.json) covered 778,714 ticks and up to 1,800 simulated seconds. It is smaller than the previous 10,000-session survey.
* Production HUD recordings use the first build. The Platte capture stopped when the cloud session was interrupted. Its first 210 consecutive frames survived, with start at 174 s. No completed end-of-take report survives for that segment. The separate 6.6-second excerpt shows the passage. A later change only affects alligator feet and bounce. The new regression samples submerged joints, independent of the camera.
* [Final build verification](evidence/wildlife-alive/verification.txt) for runtime 7ebbcaa produced manifest `c564c52dbf17424f5dd4`, 321 required files, 30,820,527 unique required bytes, 146,809 shell bytes. Ran `npm run build -- --outDir /tmp/dist18` then `npm run verify:production -- /tmp/dist18` while the first build was still in use. [Six focused tests](evidence/wildlife-alive/pose-tests.txt) passed. [Stage survey](evidence/wildlife-alive/stage-survey.json) covered 960 obstacle windows across all 30 stages, 32 seeds and 664,176 ticks. This is a sample of the longer stress:master survey.
* [Offline recovery](evidence/wildlife-alive/offline.json) on the first runtime passed deliberate network interruption, retry, single-file corruption repair, offline reopen, an offline hunt and [all 29 Journal cards](evidence/wildlife-alive/offline-journal.png). The new profile recorded one Gulf mallard sighting and zero retrieves. Cold and quick-restart leaders both used fallback while the rig loaded or prepared. Recorded wall restart was 7.76 s on this heavily loaded software host. Only two real intervals were captured. Do not infer native speed.
* [Ten short restarts](evidence/wildlife-alive/restarts.json) on the corrected runtime, seed 7, Balanced, 27 ticks per callback. Zero discards, six tiles and one or two resident wildlife models at each report. Geometries stabilized at 58 from run 3. Textures rose from 20 to 28 as warm-up reached the skeleton then held for the last three. Programs were still increasing at run 10. This does not prove stability beyond the sample. [WebGL loss and restore](evidence/wildlife-alive/context.json) paused at tick zero, remained paused and resumed at tick 62.
* The two green-winged teal art operations during the Delta take measured 65.7 and 49.4 ms. The 360 southern HUD samples peaked at 83 draws and 180,449 triangles, with one sample above review at 43.7 s. This checkpoint also appeared in Assignment 16. In the 330 northern samples, peak submissions were 78 draws and 152,188 triangles with up to 26 ambient migrants. No complete Platte counter trace survived the interruption. The counts cover the whole frame. Active animal counts include offscreen and occluded subjects. Small birds are easily lost against reeds at portrait size. [Take counters](evidence/wildlife-alive/playback.json).
* Device acceptance remains open. Performance measurements from the cloud, including stress wall time and browser playback, cannot establish sustained iPhone performance.

## Physical iPhone acceptance

- [ ] Save a progressed profile and previous offline pack. Note model, OS, battery, charging, heat, free space, Safari or installed mode and exact manifest. Keep a recoverable previous build.
- [ ] Record cold launch, full download, interrupted transfer, repair, offline reopen, upgrade and rollback. Check existing sightings, retrieves, Field Honors and equipment after each.
- [ ] Run seed 31 in portrait on Auto, Balanced and Battery Saver. Repeat with Comfort and reduced motion. Check the first mallard, Cypress warning and duck cue near 50.7 s, Delta teal, the Platte cranes, Dakota geese and Manitoba pass. Test lane and slide at the last viable input and check collision replay.
- [ ] Film both banks, dawn and fog. Check foot contact, clipped necks, splashes, landing, low wing clearance, reed occlusion, sudden exits and journal visibility. Verify the decorative flocks remain silent and earn nothing.
- [ ] Complete a migration and sustained Endless session. Background, restore and restart repeatedly. Log p50/p95/p99 frame intervals, long tasks, uploads, active bone textures, evictions, resident models, memory and thermal changes. Check 16.7 and 33.3 ms intervals and the 100 draw / 180k triangle review lines. Correlate any interruption with the preceding and following two seconds.
- [ ] Verify the two-rig ceiling, stable texture counts across at least ten restarts and title-to-running latency. Record visible skips even if a profiler shows no long task.

## Assignment 19

Follow the supplied Fresh Eyes 19A recommendation to hold broad release. Start with physical baselines and a matched obstacle-to-trail displacement trace. Recheck motion and parallax before the Ozark vegetation pilot. Repeat the audit on the combined revision after integration, including wildlife cost, actual sighting exposure and reward congestion. Keep the post-210-second goose gap, advanced input balance and reward economy in their own work. No change to Boyd pending owner review. For the next wildlife pass, prioritize the warm mallard's legs, fully hinged cervid gait, swimming feet, wader necks and a matched high-speed waterfowl reference set.
