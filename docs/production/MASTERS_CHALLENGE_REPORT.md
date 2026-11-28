# RC.12.1a · The Master’s Challenge

## Summary and starting point

The review branch starts at `69f44232d2f12c7bfd6315ca750d9561d361930e`, the merge commit of Wild Heritage PR #52. The live manifest independently reported `1.0.0-rc.12.1`, build `ea2b3a4`, and manifest `6d28044b53783ef15734`. A local configured build of merged main reproduced that app identifier. RC.12.1’s full artifact was 20,511,147 bytes and its offline payload was 20,316,528 bytes. The owner’s recordings were unavailable in the supplied workspace. The baseline uses the owner’s written findings and actual application captures. [Draft PR #53](https://github.com/bladunk/Retriever-Run/pull/53) · [Live game](https://bladunk.github.io/Retriever-Run/)

## What was running on the phone

In RC.12.1, ordinary Hunt, offline Hunt and Play Again all selected `migration-30-mastery-1` unless there was a signed ticket or an isolated practice override. Pause retained the running simulation. Returning to the title explicitly reset the preview to `migration-30-raptor`, and the diagnostic displayed that idle instance with elapsed zero. Original Mastery introduced progressive obstacle strings and a small speed increase. Its generator deliberately added a treat to every Endless row and often another treat plus a mallard. It also kept the Good Boy meter. These explain the streaks and bonuses without requiring a Raptor fallback.

Ordinary solo, offline and replay entry now use `migration-30-challenge-1`. Developer previews can still explicitly select older courses. A signed ranked ticket still selects its own original ruleset. The diagnostic separates the active hunt and last completed hunt for the current document. It includes course, replay contract, eligibility, seed, elapsed, stage, speed, phase and pacing parameters. Returning to the title or starting again preserves the completed snapshot. A full reload starts a fresh diagnostic session. The optional Full Field Report shows the actual course and local or ranked entry state.

## Difficulty and score design

The 15-territory route and signed-era migration hazards carry through 7:30. An earlier tuning pass introduced new rows from minute five. It reduced the measured minimum action count in the last migration territories. The review course keeps that established approach and starts its new authored strings at the Endless handoff. Treats are clipped from the boundary, leftover Good Boy charge and current streak clear at 7:30, and the best pre-Endless streak stays in the record. Later catches are worth 48 points and cannot trigger Good Boy. Distance, near misses and clean sequences keep their existing rules. Previous scores retain their own local and signed namespaces.

The new Endless loop alternates ten families, including repeated lane decisions, two-lane crossings, consecutive jumps, jumps to slides, and sliding into lane changes. It avoids each of its two most recent families during selection. Short two-lane recovery opportunities become less likely. It retains occasional isolated hostile geese and collectible mallards. Cosmetic terrain, wildlife and weather generation run separately. Five phase labels are available from the existing stage indicator and local diagnostics.

Maximum speed uses the original Mastery curve, approaching 29.4 m/s. A 0.42-second modeled decision reserve is added to lane and vertical lead times. The existing movement and swept collision validator checks each row and alternate recovery lane, with a clear recovery row as a fail-safe. This leaves human visual recognition, input latency and native camera readability for on-device testing. Existing early hazards were preserved after the difficulty survey. This release does not add a separate authored mechanics package to every territory.

A six-seed survey samples Raptor, Original Mastery and this course every 30 seconds to minute 30, with 45-, 60- and 120-minute windows. Its lane graph reports a lower bound on actions, reference and reward-biased route actions, occupied lanes, lane-decision and gate intervals, pattern variation and longest fixed-lane opportunities. Candidate routes require a separate swept simulation. The theoretical route choice count is an upper bound from recorded exits. The analysis does not model visual recognition or actual human strategy. [Difficulty data and evidence](evidence/masters-challenge/REVIEW.md)

## Competitive and save compatibility

The existing historical Phase 05 and Original Mastery ticket, season, verification and archive paths stay available. Challenge adds a separate local best, retained course entries, sharing label and replay contract `masters-challenge-1`. The standalone verifier shares the existing 120 Hz movement, authentic collision and deterministic scorer, with the original Mastery bounds of 60 minutes and 8,192 accepted moves. Longer local runs are allowed. The hosted handler and schema still serve their previously configured seasons. A future hosted Challenge season requires separately reviewed ticket, claim, commit, season isolation and workload validation changes and approval. This candidate leaves ranked activation and feedback intake in their existing production state.

Existing career, XP, unlocks, profiles, awards, equipment and records use the same save path. The Challenge score field is additive. Course-specific scores keep their interpretation. Exactly-once hunt finalization stays on the existing authoritative path. The compact and milestone results only read the committed rewards.

The review implementation commit is `c7abda0`, app `b607079`, offline manifest `b815c69fb8ecac1dfa4b`. The remaining commits contain browser fixtures and evidence.

| Window ending at | Modeled minimum actions · original / Challenge | Adjacent same-pattern rows · original / Challenge | Longest fixed-lane window in s · original / Challenge | Longest authored string · original / Challenge |
| --- | ---: | ---: | ---: | ---: |
| 1 min | 11.33 / 11.33 | 5.50 / 5.50 | 7.54 / 7.54 | Same migration |
| 7:30 | 29.83 / 29.83 | 0.50 / 0.50 | 2.84 / 2.84 | Same migration |
| 10 min | 30.50 / 27.50 | 12.17 / 4.33 | 3.52 / 5.11 | 6 / 8.5 |
| 15 min | 27.50 / 32.50 | 11.00 / 3.50 | 4.72 / 3.11 | 8 / 11 |
| 20 min | 27.33 / 34.83 | 11.83 / 4.83 | 5.02 / 3.05 | 9 / 13 |
| 30 min | 33.33 / 34.33 | 15.33 / 4.83 | 3.10 / 3.40 | 10 / 14 |
| 45 min | 30.33 / 32.00 | 12.33 / 3.33 | 3.86 / 4.41 | 11 / 15 |
| 60 min | 30.67 / 34.33 | 8.33 / 3.17 | 3.55 / 3.62 | 11 / 15 |
| 120 min | 29.67 / 34.50 | 10.83 / 3.50 | 4.99 / 2.99 | 12 / 16 |

Values are six-seed means for the preceding 30 seconds. The matching metrics for Raptor are included in the data. The approach keeps the migration’s cadence. The first Endless phase has longer contiguous strings with periodic recovery, while the isolated goose openings can make individual windows easier on minimum actions. Middle and late phases introduce longer strings and generally require more actions. The curve does not increase every time window. The survey establishes a difference in authored demand and repeat rates, while human challenge and outcome distributions remain open.

Six fixed-step paths reached 60 minutes, and seed 7 reached 120 minutes. The 120-minute sample used 864,000 ticks and 5,398 streamed rows. Two separate terminal replays round-tripped through the independent verifier at 20:01.400 and 58:20.978, including the scores of 52,194 and 136,385. Historical Phase 05 reproduced 38,067, 45,850 and 66,583. [Simulation and replay outputs](evidence/masters-challenge/REVIEW.md)

## Interface and presentation

- **Navigation.** There are still five primary destinations. Inside the Lodge and neighboring menus the single destination bar stays at the bottom, outside the scrolling room. Settings and profile editing retain their established boundaries. The redundant Kennel Equipment Room route resolves to the Kennel. The separate Cabin, Collection and Career routes stay accessible.
- **Field Honors.** The 646 entries, including 621 local entries, remain in the original award data. Six collections cover all IDs. The matched advanced fixture went from 16 visible family entries on the default page to six curated families across recent and near-term goals. Search returned a single expandable Mallard Watch family. The compact medal row distinguishes four existing tiers by shape and numeral. The Master Hunter treatment is used for the established qualification. Families have only their actual tier definitions. No new progression requirement was added.
- **Trophies and career.** The advanced collection landed on eight featured trophies instead of ten with roughly 50 sequential pages behind them. Featured, display, discovery, prestige, milestone and humor categories plus global search keep all trophies accessible. Larger filtered sets reveal more items without Next / Previous navigation. Career emphasizes up to eight milestones and keeps other activity and issued records browsable.
- **Kennel.** All 154 gear options use their existing fitted model renders. The vest listing went from 50 independent cards to 13 collapsed design families. An opened family presents real material variants in equipped, owned, locked order. The direct Equip control lets a player open the family and equip a known owned item in two actions. An accessible preview and the existing favorite and share controls remain. Boyd’s named showcase sits before the catalog. The actual fitting assets and prestige unlocks carry forward.
- **Hunt Over.** Hunts shorter than 20 seconds get a settled score, cause of death, compact XP and immediate Play Again. The details still show the exact XP and medal progress. Important promotions, Lodge upgrades and first migration results get a longer presentation. A substantial new record after three minutes with at least a 10% increase receives milestone treatment. New honors appear together and retain expandable individual rewards. Reduced motion and final-moments recap stay on the existing interfaces.
- **World, Lodge and wildlife.** Puddles now show a shallow wet margin and darker sediment rather than a bright parallel reflection. Brackish clarity, glare and narrow water highlights were adjusted in the shared shader. Existing hazard volumes and terrain generation are unchanged by the shader. The Labrador’s crouch blend, airborne pitch, shoulder effort and tail counterbalance were refined on the existing rig. The shared contact shadow is softer. The Lodge still uses the five Wild Heritage architectural backdrops. A redesigned tier architecture, a dedicated alpine sub-environment system and the visual tutorial remain open. The Journal, migration map, rare discoveries and social interfaces retain their underlying visuals and functions.

[Matched interface captures and script measurements](evidence/masters-challenge/REVIEW.md)

## Native baseline and resource work

The owner’s RC.12.1 report covered 65,558 presentation samples at 59.2 FPS, a 16.89 ms mean interval and 2.80 ms average CPU. There were 2,414 / 25 / 1 intervals over 20 / 33.3 / 50 ms, a 77 ms worst interval and zero discarded timing samples. The rolling latest 720 averaged 17.06 ms, with 17 ms median, 20 ms p95, 29 ms p99 and 32 ms maximum. Hunt five had 33,605 samples through approximately 9:33, averaged 58.6 FPS, and peaked at 45 ms with zero >50 ms or discarded samples. These are native owner observations. Software measurements have a separate baseline.

The five unequal-length hunt geometry peaks were 136, 142, 150, 149 and 157, with a session texture peak of 36. Earlier native diagnostics had reached 158. The owner saw native Auto reach High. The 10 ms restart submission and 5 ms first CPU frame were distinct from the 54 ms next callback and 45 ms presentation interval. Startup readiness was 1,795 ms, with about a second preceding shell arrival. The data do not isolate network response, renderer work, texture uploads, audio, terrain integration or scheduling as the primary cause.

Ten short rendered offline repeats ended at 47–50 geometries, 12 textures and 19 shader programs. Per-hunt peaks settled from 51 on the first hunt to 50 for the other nine. An initial medium-duration run timed out at 20.49 simulated seconds while other browser fixtures were active. A second isolated run completed ten medium hunts on the route through 65 seconds before coasting to contact. Peak geometry rose from 86 to 88 and then held at 88. The ten endpoints all reported 78 geometries, 13 textures and 24 programs. Submission markers ranged from 14 to 150 ms after the first 902 ms marker. These figures are for the accelerated software fixture. [Short-replay trace](evidence/masters-challenge/gameplay/short-restarts.json) · [Medium-replay trace](evidence/masters-challenge/gameplay/medium-restarts.json)

A full-route pass before the last resource patch reached 635.17 seconds and peaked at 133 geometries. It failed the existing 130 budget. Rock variants kept their uploaded buffers after leaving the trail. The patch tracks shared geometry use across gameplay, pools and the final-moments replay. It retires at most one cold geometry per eligible frame, keeps six idle rock variants warm, and reuses authored CPU buffers and the unchanged rock model and collider when needed again. The original gate remains in place. [Pre-patch evidence](evidence/masters-challenge/gameplay/pre-residency-budget.json)

The wildlife counters classify encounter starts. The owner had 16 rig, 24 fallback and 198 procedural encounters. The 40% figure covers the 40 attempts at authored rigs, excluding procedural species. The two-model pool does its expensive assembly and uploads at safe breaks. A model outside that pool and a resident model still preparing are separate reasons. The title prewarm can now select the nearest authored opening encounter, as Pause already could. Diagnostics break usage down by species. The two-model limit and the pause between GPU preparation steps are retained. Native rig-availability gains, Fern churn, Boreal/Foothills, repeated-hunt resource growth, battery and heat remain physical-device work.

## Assets, release and rollback

The complete review artifact is 20,521,752 bytes. It has 286 required files totaling 20,327,130 bytes. The RC.12.1 baseline had 286 required files totaling 20,316,528 bytes. Approximately 1,973,414 bytes of required content have new hashes and would transfer from that baseline before transport compression. Source code, shaders and styles account for the change. Existing equipment renders, interior plates, licensed wildlife photography and fonts retain their prior licensing. The draft adds no media or other external asset. [Asset credits](ASSET_LICENSES.md)

To roll back an approved future production release, first verify the archived RC.12.1 manifest and export the player’s current browser save. Revert through an approved PR or redeploy the verified RC.12.1 artifact. Finish open hunts before applying an update. Then check offline readiness, progress and the original standings. Retain the export from Challenge because the older release does not understand its local score key or replay metadata and could recategorize newer entries when saving. Keep existing backend records and season configuration. Historical replay contracts are compatible with either release. [Connected operational procedures](CONNECTED_OPERATIONS.md)

## Owner iPhone review

1. Confirm the preview label and preserved profiles, gear, honors, career levels and preferred settings.
2. Open diagnostics. Start a hunt in airplane mode, pause and resume, finish, return to title and replay. Check the active and completed course labels.
3. Play the early route, the final four territories and each reachable Endless phase. Look for fair reaction windows, a clear goose warning and the absence of treat trails and Good Boy in Endless. Compare a normal short death with a major personal best.
4. From the bottom nav, find an owned vest, inspect Boyd, locate an award family, pin a trophy, read career records, open the migration map and share all three existing export types. Confirm offline Journal, Private Camps state and optional feedback consent.
5. Compare Cypress, floodplain water, rainy Ozark crossings and snowy Foothills. Check Labrador foot contact, slide pose and silhouette during changes. Check hazard readability on each supported preset.
6. Run several unrecorded repeat hunts for diagnostics and record visuals separately. Include a native Boreal/Foothills passage and monitor startup and replay presentation, geometry, wildlife availability, heat and battery. [Native diagnostics](https://bladunk.github.io/Retriever-Run/?perf=1)

The Proving Grounds plan should include fresh, casual, experienced runner and experienced Retriever Run players. Use uncoached first-hunt, cause-of-death, replay, equip, award, Lodge, Journal, record, share and offline tasks. Track actions, stops, errors and actual visible decision time in addition to completion. Record whether earlier and later Endless feel progressively demanding without interpreting guided simulations as participants.

## Art Studio and next releases

Build `npm run build -- --mode art-studio --outDir qa-output/challenge-studio`. In that build, open `?studio=1&territory=15&minute=15&seed=7` and expand **Inspect Challenge sequence** for the named phase, lane exits, timing and modeled reserve. Practice preserves separate local state. Use the same Studio routes to inspect dogs, chapter banners, all territories and the five retained Lodge tiers.

RC.12.2 remains the planned skippable, replayable and offline Great Migration opening cinematic. Proving Grounds will provide independent testing. Gold Master will handle final native approval, hosted competition, and separately authorized activation and fresh-start procedures. Production competition remains closed. [Master roadmap](MASTER_ROADMAP.md)

## Verification results

The final offline route reached 635.06 simulated seconds across all 15 territories and Endless, with 590 executed guided inputs. The fixed course and renderer with the residency change passed the existing sampled geometry gate. Geometry peaked at 111, textures at 13, and the endpoint had 30 programs. There were 78 peak sampled draws and 203,420 peak sampled triangles. At the endpoint, two rock geometries were active, five were idle and 46 had been retired over the run. [Route recording and trace](evidence/masters-challenge/REVIEW.md#route-and-water-comparisons)

| Recorded Low WebKit measurement | Wild Heritage reference | Challenge |
| --- | ---: | ---: |
| Elapsed | 635.08 s | 635.06 s |
| Geometry peak | 126 | 111 |
| Texture peak | 12 | 13 |
| Average presentation FPS | 19.6 | 12.7 |
| Mean / worst presentation interval | 50.98 / 483 ms | 78.60 / 316 ms |
| Last 720 presentation median / p95 / p99 | 46 / 64 / 78 ms | 47 / 100 / 149 ms |
| Presentation intervals over 20 / 33.3 / 50 ms | 2,651 / 2,613 / 1,023 | 2,651 / 2,635 / 1,605 |
| Mean / peak CPU | 32.54 / 870 ms | 49.70 / 262 ms |
| Discarded samples | 2,574 | 2,573 |
| Internal readiness / entry submission marker | 4,149 / 1,152 ms | 3,431 / 362 ms |

This software comparison uses guided input, recording and the accelerated clock. The Challenge run overlapped other work early. Differences include browser and host scheduling and are reported without claiming a native speedup. The geometry gate, unlike wall measurements, passed with a margin. The warm-cache effect and occasional re-upload after eviction remain important to check on native devices.

The complete local suite earlier passed 259 tests, and the draft adds two focused regressions for bounded rock ownership and retaining a separately scored Challenge record. The final GitHub workflow checks the full tree and production manifest. Motion, skinned rock colliders, historical Mastery, native-shaped input timing and exact-once progression all remain covered. [Draft checks](https://github.com/bladunk/Retriever-Run/pull/53/checks)

WebKit confirmed the real offline-start rules in Wild Heritage and Challenge and retained the completed diagnostic through title and replay. It passed an interrupted required-gear download, offline Journal and Kennel, and an interrupted update from the exact RC.12.1 build, with a paused hunt protecting activation. Browser fixtures covered the 320 × 568, 390 × 844 and 430 × 932 portrait layouts. Chromium and WebKit preserved shares, owned-first equipment and a second profile. The RC.11 sandbox exercised screenshot consent, optional diagnostics, retry, cancellation, receipts, private login, inbox, triage and reproduction. Full native coverage, sustained preset comparisons and real-time renderer recordings beyond 10:35 remain open. [Browser and offline evidence](evidence/masters-challenge/REVIEW.md)
