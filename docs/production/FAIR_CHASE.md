# Assignment 06 · Operation Fair Chase

[Fair Chase #71](https://github.com/bladunk/Retriever-Run/pull/71) landed at `5b1ed73` during a workspace interruption. [Follow-up draft #74](https://github.com/bladunk/Retriever-Run/pull/74) carries verification and the handoff only. Runtime ownership stays with #71. The independent baseline is merged Wilderness Encounters #70 at `be917d8`.

## Watch the comparison

[Play the 24-second side-by-side MP4](evidence/fair-chase/fair-chase.mp4) · [Inputs, poses and renderer counters](evidence/fair-chase/takes.json) · [Encoding](evidence/fair-chase/film.json)

Each six-second pair uses the same seed, time and initial center pose. Left is Assignment 05, right is Fair Chase. The arrow strip shows the guide's commands in order. Gold marks a recent command. Each course gets its own solution because the hazards change.

| Reel time | Location | Seed and seek in seconds | Swipes before / after |
|---|---|---:|---:|
| 0–6 s | Gulf Coast | 27 at 18.5 | 5 / 4 |
| 6–12 s | Flooded Timber into Ozarks | 24 at 116.5 | 6 / 5 |
| 12–18 s | Boreal Forest | 36 at 376 | 6 / 5 |
| 18–24 s | Early Endless | 2530698129 at 457.5 | 9 / 5 |

The Gulf still asks for a timed jump. The timber clip retains a double swipe. In the Boreal shot a snowy limb briefly overlaps the dog during a slide. Check its clearance on a small display. The final pair shows the largest burst reduction, with a slide, change of lane, jump and two swipes left on the revised route. All eight clips ended running with zero sampled turn targets outside the frame. An in-frame center can still be obscured.

These are selected, guided gameplay excerpts with the HUD hidden. The local production renderer ran in software WebKit, Balanced, 320 × 568 per side. Each 120 Hz simulation supplied one image every eight ticks. The silent 660 × 736 H.264 edit has 360 frames at 15 fps. It does not measure real-time phone performance. Use the survey for the distribution of difficulty.

## What changed in ordinary Hunt

Wildcard used a chance of relief without a hard limit on continuous timed moves. A relief row could still close the lane a player had chosen. The old timing model could overlap the swipe setup with the preparation for the jump or slide. A solver can schedule that precisely. A thumb has to complete one gesture before starting the next. Some jump lines also kept treats near the ground as the dog passed overhead.

* **Learning the route.** The first seven layouts stay familiar. Prefer the nearer exit early, give more landing room after timed moves and gradually withdraw the extra teaching time. Jump treats now follow the primary arc.
* **Late migration and Endless.** Budget a 160 ms gesture interval per lane on the widest advertised transition before a timed move. Avoid stacking a fourth lateral plus timed move. Vary the length of each burst by seed and progress. Reserve a through lane from every exit on a recovery. Add 90 ms near late migration handoffs. Forks, occasional double swipes and the existing speed curve remain.
* **Compatibility.** Local difficulty revision `wildcard-local-r2` retains the existing solo record family. Revision 1 remains reproducible in tools. Two solo scores can reflect different layouts, and older reports may lack a revision. No new player mode, hitbox change, signed rule change, save migration or scoring formula change. The easier pickup line can affect earned scores. Signed tickets never select this generator.

## Difficulty across all 30 stages

[Matched survey](evidence/fair-chase/balance.json) · Seeds 0–31, 1,800 seconds per seed per revision, compared from independent source trees. Count one action per lane moved and one per primary jump or slide. An advertised route may require fewer or more gestures. This describes the guide's workload. Optimal paths and actual human success rates can differ.

| Measure across 32 runs | #70 | Fair Chase |
|---|---:|---:|
| Rows | 38,830 | 37,212 |
| Primary route gestures | 66,684 | 54,270 |
| Jump / slide rows | 16,806 / 15,937 | 13,401 / 12,751 |
| Longest continuous jump or slide sequence, rows | 148 | 11 |
| Two swipes plus jump or slide | 4,830 | 1,788 |
| Rows with a choice | 6,586 | 8,332 |
| Recoveries closing at least one incoming lane | 507 / 1,201 | 0 / 3,574 |
| Consecutive timed pairs under 420 ms of sequential budget | 4,621 / 28,874 | 0 / 18,250 |
| Tightest sequential budget | 265 ms | 464 ms |
| Primary jump treats touching at the modeled crossing | 1,258 / 4,187 | 3,637 / 3,637 |
| Mallards placed by the underlying director | 2,732 | 2,747 |
| Generated fallback rows | 0 | 0 |

The sequential budget subtracts half of each adjacent action duration and 160 ms per lane change from the row interval. It is a stress measure for a sequence of gestures. The old pairs below 420 ms could still be legal. The pickup check uses the nominal center of the jump at local speed. It does not promise every player every treat.

Average primary gestures per second in each 15-second stage follow. Each row spans one territory. The 210-second change in generator now goes from 0.81 to 0.83 gestures/s. Short dips allow recovery.

| Territory | Stage | #70 | Fair Chase | Stage | #70 | Fair Chase |
|---|---:|---:|---:|---:|---:|---:|
| Gulf Coast Marsh | 1 | 0.50 | 0.49 | 2 | 0.59 | 0.53 |
| Southern Cypress Swamp | 3 | 0.71 | 0.62 | 4 | 0.67 | 0.64 |
| Mississippi Delta | 5 | 0.74 | 0.66 | 6 | 0.75 | 0.71 |
| Arkansas Flooded Timber | 7 | 0.75 | 0.75 | 8 | 0.82 | 0.76 |
| Ozark River Country | 9 | 0.90 | 0.79 | 10 | 0.95 | 0.80 |
| Midwest Farm Country | 11 | 0.95 | 0.78 | 12 | 0.96 | 0.80 |
| Platte River Valley | 13 | 0.98 | 0.81 | 14 | 1.01 | 0.81 |
| Nebraska Sandhills | 15 | 0.90 | 0.83 | 16 | 1.04 | 0.85 |
| Dakota Prairie Potholes | 17 | 1.00 | 0.87 | 18 | 1.05 | 0.86 |
| Northern Dakota Wetlands | 19 | 1.07 | 0.87 | 20 | 1.05 | 0.87 |
| Manitoba Marshlands | 21 | 1.09 | 0.90 | 22 | 1.10 | 0.88 |
| Saskatchewan Parklands | 23 | 1.07 | 0.91 | 24 | 1.14 | 0.90 |
| Canadian Boreal Forest | 25 | 1.15 | 0.94 | 26 | 1.15 | 0.94 |
| Canadian Rocky Mountain Foothills | 27 | 1.15 | 0.91 | 28 | 1.19 | 0.96 |
| Canadian Mountain Wilderness | 29 | 1.13 | 0.94 | 30 | 1.19 | 0.95 |

| Endless minutes since start of Hunt | Gestures/s before | Gestures/s after | Choice rows after | Max timed string after |
|---|---:|---:|---:|---:|
| 7.5–10 | 1.20 | 0.97 | 837 | 9 |
| 10–15 | 1.21 | 0.98 | 1487 | 10 |
| 15–20 | 1.22 | 0.99 | 1431 | 11 |
| 20–30 | 1.23 | 0.99 | 2774 | 11 |

The late curve flattens around one primary gesture per second. Double changes with a timed move remain possible. Check whether experienced players still find the final minutes demanding enough. Do not tune from the guide alone.

## Readability and contact audit

[Underlying solids](OBSTACLES.md) · [Forge studio sheets](OBSTACLE_FORGE.md) · [Current encounter survey](evidence/fair-chase/encounter-survey.json)

The 15 gameplay types plus 17 Forge substitutions give 32 designs. Each substitution has three cuts. The following judgment combines the geometry checks, prior art sheets and sampled gameplay. The 51 cuts were checked programmatically. The filmed excerpts cover a subset.

| Gameplay type | Forge designs or cue | Read and remaining risk |
|---|---|---|
| Log | Fractured rock shelf, buckled boardwalk | Jump the low span. Weathered planks can merge into dry trail. |
| Root | Cypress knees | Jump the row. Thin tips are less visible in deep shade. |
| Drift | Reed wrack, fallen spruce top | Jump. Reed texture can resemble the verge. |
| Fence | Sagging stock gate, slatted snow fence | Jump the crossbar. Check angled approaches against scenery fencing. |
| Branch | Moss-draped oak, weeping willow, snowbound fir bough | Slide under the solid limb. Check the gap with foliage behind it. |
| Tree | Lightning snag, mooring pile, broken ranch post, trail cairn | Change lanes. A short silhouette may tempt a jump. |
| Fallen | Torn willow crown, iced root fan | Dodge the full obstruction. The asymmetric fan needs lead time. |
| Tractor | Loaded hay wagon | Dodge. Wheels and platform need to read as a unit. |
| Rock | Size and height vary | Dodge large masses. Low stones can clear under a jump. Medium size is the most ambiguous case. |
| Leaning tree | Fork across the trail | Left jump, center slide, right through. Check limb separation on bends. |
| Deep wash (`puddle`) | Cut bank and dark channel | Jump or avoid. Bright shallow ruts are cosmetic and have no hazard entity. |
| Stream | Full-width channel | Jump. Paw contact with the wet channel counts. Check glare. |
| Washout | Long flooded lane | Move out and hold the safe line. Jumping once is insufficient. |
| Goose | Moving bird across the trail | Dodge. A static center test cannot estimate this approach. |
| Snowmobile | Track and chassis | Dodge. Confirm separation from pale snow. |

At 16, 29 and 32 m/s, all 153 centered run-throughs hit and 306 adjacent-lane runs cleared. The 90 jump/slide cut-speed pairs cleared at both early and late offsets of 50 and 100 ms. These samples test the shared collision solids. They cannot detect every mesh mismatch. The 32 m/s case is a stress speed above the normal ceiling. Keep the existing swept contacts and grace. Timing and route selection were stronger explanations for difficulty than blanket hitbox inflation or a larger input buffer.

### Passages, turns and transitions

A separate 32-seed survey through 10:35 covered 328 passages in all 15 territories and Endless. Counts were 27 boardwalks, 29 floodplains, 12 narrows, 52 pastures, 29 fords, 34 breaches, 50 windfalls, 49 snowlines and 46 rockslides. Across 1,576 passage rows, 113,472 center and outer lane sightlines checked the bank envelope at 0.6, 0.9, 1.1 and 1.35 seconds in both camera settings. The smallest lateral gap was 1.70 world units at a breach, left lane, 254.23 seconds. This excludes full foliage, contrast, motion perception and the time needed to choose a maneuver.

The route checks covered 4,767 opening transitions and 341 optional clearances, 8,375 late and 6,120 Endless transition pairs. Minimum reported reserves were 444 ms for opening lateral setups, 486 ms and 485 ms for later decisions. Zero fallback rows. The larger survey counted 7,246 rows on bends (heading change over 0.025 rad in ten meters) and 1,263 within two seconds of migration boundaries including 7:30. They are included in the overall results. Human recognition in those windows remains open.

## Continuity and history

[Long hunts](evidence/fair-chase/guided.json) · [Historical replay checks](evidence/fair-chase/true-north-check.json)

| Duration | Seed | Primary / alternative inputs | Primary / alternative retrieves | Encounters per route |
|---|---:|---:|---:|---:|
| 30 min | 8 | 1,679 / 1,864 | 62 / 87 | 29 |
| 60 min | 9 | 3,504 / 3,865 | 126 / 179 | 47 |
| 120 min | 2530698129 | 7,112 / 7,842 | 280 / 378 | 124 |

All six fixed-step runs finished their requested lengths without contact. The guide has advance knowledge. Primary and alternative settings used 420/460 ms delay and −40/+40 ms action timing. Peak simultaneous entities were 28. The runs sampled ticks 53,999, 54,000 and 54,001. Distance increased, score and retrieves never fell. The existing treat streak, meter and power expire at Endless. The same equipped dog and run statistics remain active. Lodge settlement still happens on death. Check equipped appearance and the final award on device.

The previous solo generator matched the baseline row by row across 32 seeds through 635 seconds. For seeds 7 and 2530698129, Original Mastery, Challenge and Gauntlet traces matched the previous checkouts and returned canonical results. The verifier rejected the solo traces. Eight more current primary and alternative runs reached 10:35. No hosted competition was opened or tested.

## Local diagnostic export

[WebKit result](evidence/fair-chase/browser.json) · The browser installed the production-format build, skipped the intro, went offline and exercised two hunts with Play Again at 320 × 568. Both recorded Gulf stream deaths at tick 379, with front paw contact, matching rows and accepted lateral input. Switching through Gauntlet and Untamed preserved both entries. This checks the collector with synthetic keyboard input. The closely spaced left and right key presses yielded one accepted left input per hunt. The export records accepted moves only. Touchscreen latency still needs a physical test.

In `?perf=1`, inspect `courseHistory.completed` for the last ten finished hunts of that app session. The report keeps up to 24 accepted inputs, six recent rows, stage workload, alternate exits, pressure flags, fatal appearance and cut, movement, contact coordinates and encounter. Totals group deaths by territory, type, appearance and passage. A flag invites inspection. It does not establish an unfair death.

`projectedSeconds` starts at the first sampled in-frame static center between 6 and 37 meters. Missing samples and moving geese can return null. `reserveSeconds` is the generator's margin with its own kind. Neither measures when a player recognized the danger. Export before reloading. No upload or telemetry.

## Performance and delivery

The encounter pack shares one geometry and a large bounding sphere. The renderer used to submit individual cuts outside the view. Fair Chase computes padded boxes from the indexed vertices once, reuses a frustum and tests each transformed section. A regression checks projected vertices with the current Ozark narrows on seed 1 across all lanes. The original measurement used seed 17 under revision 1 because the rebalanced course changes that passage.

[Matched culling experiment](evidence/fair-chase/ozark.json) · Balanced software WebKit, seed 17, seconds 130–135, identical inputs, 75 capture frames per take. Culling skipped 132 of 1,245 section submissions. Mean CPU frame work moved from 218.80 to 210.12 ms, mean presentation from 282.30 to 279.63 ms, peak geometries from 66 to 70. Three frame pairs differed. One short run does not isolate timing noise, demonstrate pixel parity or resolve the entire Ozark cost increase. Check cold loading and later visits on device.

The [merged CI run](https://github.com/bladunk/Retriever-Run/actions/runs/51194505308) passed 313 tests with zero skips. The evidence branch passed 314 with the Ozark regression and produced the same published manifest in CI. Live Pages reported RC.14.0 `e748b96`, manifest `fa0039df15daf14de6f4`, matching that job. The separate local builds used the default public configuration and passed manifest and asset verification. Baseline `ef55467` was 80,108,915 bytes and candidate `2db89bd` was 80,113,019 bytes. Required content rose 4,104 bytes to 30,719,149 bytes. No content pack change.

### Offline renderer check

[Resource samples and restart](evidence/fair-chase/offline.json) · [Endless frame at 10:35](evidence/fair-chase/soak-finish.png)

The seed 7 Wildcard r2 run went offline before Hunt, passed 420 rows across all 30 stages, and was still running 185 seconds into Endless. It executed 550 guided inputs with zero discarded timing samples. All 2,090 sampled static turn targets stayed inside the frame. The test checks projections, not visibility through other art. The renderer skipped 508 of 3,893 bank section submissions. The active pool reached 32 sections.

| Software WebKit, Low | [Previous encounter run](WILDERNESS_ENCOUNTERS.md) | Fair Chase |
|---|---:|---:|
| Periodic samples | 1,271 | 1,271 |
| Hunt peak geometries / limit | 114 / 130 | 109 / 130 |
| Hunt peak textures | 19 | 18 |
| Sampled peak tiles / packs | 7 / 2 | 7 / 2 |
| Draw calls, median / P95 / peak | 60 / 72 / 88 | 59 / 73 / 90 |
| Triangles, median / P95 / peak | 139,711 / 181,135 / 218,522 | 139,076 / 179,632 / 215,020 |
| Geometries at finish / title / next hunt | 100 / 100 / 103 | 98 / 98 / 93 |

The historical run used the earlier bank bake and the route changed, so this is a budget comparison. Draw peaks increased slightly. The controlled Ozark pair above is the narrower comparison. The offline test used 27-tick batches, a 320 × 568 CSS viewport at 0.32 device scale and concurrent software capture. Mean presentation was 363.94 ms and mean CPU work 127.05 ms. These are harness timings. Physical frame pacing, touch latency and thermal headroom remain unmeasured. The intro and normal menu path were exercised separately in the offline browser test.

## Physical iPhone acceptance

1. Open [diagnostics](https://bladunk.github.io/Retriever-Run/?perf=1) and confirm build `e748b96` in a captured report. Use ordinary solo Wildcard. Keep the first cold run unrecorded.
2. Check the opening creek, jump treats and early recovery. Compare Play Again. Look for a clear distinction between shallow water, a deep wash and a flooded lane.
3. Try center and outside approaches in the Ozarks and dense forest. Watch for late scenery, missed swipes, abrupt gaps, or a hard-to-read jump versus slide during a turn.
4. If reached, check 7:30, gear, counters, first Endless recovery and the final Lodge award. Try a warm offline run. Note any frame stalls, temperature or lost input.
5. Before reloading, open Settings → Developer performance → Capture performance report. Save the report with the obstacle, what you tried and what felt wrong. Compare cold and warm intervals separately against the 130-geometry gate and phone pacing goals.

Prioritize repeated reports of unreadable shapes or forced combinations. Hold further tuning pending physical play. Camera comfort, launch authorization, backups and competitive acceptance remain separate.

## Reproduction and rollback

Use separate installs of `be917d8` and `5b1ed73` with Node 22.12+ and the locked dependencies. Run the checks from the review branch. Set `BASE` to the baseline checkout.

~~~sh
npm test
node scripts/fair-survey.mjs "$BASE"
node scripts/true-north-check.mjs "$BASE"
node scripts/encounter-survey.mjs
node scripts/fair-guide.mjs
npm run build
node scripts/verify-production.mjs dist
FILM_ENGINE=webkit WILDCARD_CHECK=1 node scripts/directors-cut/browser.mjs dist ./field-check 320x568
FIELD_BUILD="$PWD/dist" FIELD_QA_OUTPUT="$PWD/field-run" LP_NUM_THREADS=2 node scripts/phase-three-browser.mjs wildcard webkit low small soak precise offline fast fast-long seconds=635 seed=7 return-check
~~~

To regenerate the reel, use sibling source checkouts `base06` and `fair06` under a scratch directory. Put their production builds in `baseBuild06` and `fairBuild06`. Run `node scripts/fair-takes.mjs > "$SCRATCH/takes06.json"` followed by `python3 scripts/fair-film.py "$SCRATCH"` from the evidence branch. The script reuses completed takes. It requires Playwright WebKit, Pillow, DejaVu fonts and FFmpeg with libx264.

The disk was full. Isolated RAM worktrees preserved the workspace and all previous evidence. After a restart, the matched builds were reconstructed from Git. For the evidence draft, rollback means leaving main unchanged. If the owner later requests a gameplay rollback, prepare a reviewed revert of merge `5b1ed73` relative to parent 1 and verify against `be917d8` before any separate deployment decision. Preserve existing saves and newer independent changes.
