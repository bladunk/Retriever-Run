# RC.12.1b · The Gauntlet

## Release identity

- Starting main and merge for PR #53 are `401e4ea08167cc4e26189765a281ef022c71f3ac`. The published manifest returned RC.12.1a, build `0345c76`, manifest `c955f5219653f10aa850`. [Production](https://bladunk.github.io/Retriever-Run/)
- Implementation commit is `b2ad90741d490fbdc07ba22c1327c98ff4972208`. The subsequent commits contain the release report and evidence. [Draft PR #54](https://github.com/bladunk/Retriever-Run/pull/54)
- Ordinary Hunt, installed offline Hunt and Play Again select `migration-30-gauntlet-1`. Its replay contract is `the-gauntlet-1`. The title retains an explicitly labeled idle Raptor preview. The underlying track still enters Endless at 7:30.
- The candidate targets an immediate step in difficulty. The first 15 seconds of Endless require 28 modeled actions across each of the six measured seeds, versus 13 on average under Challenge. The longest fixed-lane opening averages 1.55 seconds, down from 4.48. Owner and independent human acceptance are pending.

## Why Challenge became easier

The owner reached 10:11.431, spent 2:41.431 in Endless and died to a snowmobile at 29.097 m/s. The completed snapshot shows 30,420 points, 16,278.65 m, 19 retrieves, a best combo of 51, the Master’s Trial phase and an unranked Challenge hunt. Wildlife-only Endless and the retired Good Boy bonus behaved as intended.

The old generator kept the Raptor migration rows until the boundary. In Endless, a full-width crossing permitted a jump in any lane, a recovery beat could allow two standing lanes, and hostile goose rows deliberately isolated the attack followed by a clear approach to the next beat. At the owner’s death, pressure 0.298 gave a nine-beat string, 0.575 seconds added to a recovery row, 44.7% two-lane recovery selection, 0.969 seconds nominal decision spacing and 1.245 seconds nominal gate spacing. Actual spacing was the maximum of the nominal spacing and the previous movement commitment plus safe setup. The clear goose spacing could be much longer.

In the matched seeds, the last migration window had 51.3 hazard rows/min and 126 hazard entities/min. Challenge’s first Endless window fell to 41.3 rows/min and 79.3 entities/min, with one recovery row per seed and zero fallbacks. Relief, all-lane jump gates and authored wildlife clearings lowered effective action demand. Candidate rejection did not account for the drop.

## Course design

The first 3:30 retains the historical rows. The new family selection ramps from the late American stages to more locked gates and double swipes through Canada. The last stage includes center-lane setups ahead of the handoff. The first 15 seconds of Endless use full outside sweeps with a timed jump or slide at each gate. Lane and gate variety then resume, with longer strings, shorter relief, more family choices and higher full-sweep frequency. The speed curve, movement durations, collision shapes, scoring and 15-territory route are shared with the prior build.

Eighteen families use deterministic starting offsets and reverse or reorder beats on subsequent passes. The last three family selections are excluded from the next pick. A gate can combine a flooding crossing or low timber with historically valid fallen-tree or large-rock blockers. The rock mix rises entering mountain terrain. Existing roots and stumps remain on the early route. A jump could clear some stumps in an alternate lane, so the new locked gates use surfaces that the existing swept collider rules out. The advanced generator keeps timed mallard opportunities and existing environmental wildlife. It uses compact timber, water and rock combinations in place of extended isolated hostile-goose rows and adds no snowmobiles.

Existing geometry and controls still decide clearance. The lane model reserves 0.29 seconds for one lane and 0.45 seconds for two. It accounts for the previous gate’s trailing half and runout, then reserves at least 0.475 seconds including a 0.055-second addition to the pre-existing 0.42-second modeled reserve. Clearance uses the current fixed-step collider and both edges of the existing ±50 ms gate check. These are modeled action opportunities. First human recognition depends on the real camera, visibility, presentation and the player. The first new Endless row is at least 0.36 seconds beyond the chapter boundary. It is populated ahead like the preceding rows.

The diagnostics provide the active and completed course and replay IDs, stage, Endless elapsed time, phase, parameters, cause and generated-row statistics, including a recent bounded timing sample. The counts include simulation lookahead. Art Studio supplies seeded previews at 4:00, 5:00, 6:00, 7:00, 7:25, 7:30, 7:40, 7:45, 8:00, 8:30, 9:00, 10:00, 15:00 and 20:00. Its inspector shows the next twelve rows, exits, reference moves and modeled latest gate starts. Earlier editions can be selected for comparison. Studio sessions use isolated practice and cannot earn progression or submit records.

## Matched effective difficulty

Seeds 7, 11, 29, 83, 391 and 2101 were run through the three editions. Each row below covers the 15 seconds ending at that timestamp. The minimum counts swipes and gates along the cheapest modeled lane path. The fixed-lane figure is the longest standing opportunity in a window, then averaged across seeds. The model starts each window with any lane available and uses admitted gate exits and passable open lanes. It can omit actual approach commitments, player reaction delays and alternative attempts at the hull edges. Guides use the fixed-step simulation to exercise continuous routes.

| End of window | Original Mastery actions / fixed-lane s | Challenge actions / fixed-lane s | Gauntlet actions / fixed-lane s |
| --- | ---: | ---: | ---: |
| 5:30 | 13.7 / 2.35 | 13.7 / 2.35 | 15.7 / 3.25 |
| 6:00 | 14.5 / 2.77 | 14.5 / 2.77 | 19.2 / 2.76 |
| 6:30 | 16.5 / 2.60 | 16.5 / 2.60 | 18.7 / 2.99 |
| 7:00 | 14.8 / 2.75 | 14.8 / 2.75 | 20.3 / 2.57 |
| 7:15 | 15.2 / 2.45 | 15.2 / 2.45 | 20.8 / 2.27 |
| 7:30 | 14.3 / 2.62 | 14.3 / 2.62 | 22.2 / 2.03 |
| **7:45** | **11.8 / 3.64** | **13.0 / 4.48** | **28.0 / 1.55** |
| 8:00 | 14.0 / 3.45 | 12.8 / 4.05 | 28.0 / 1.59 |
| 8:15 | 13.7 / 3.16 | 14.2 / 3.36 | 26.8 / 1.56 |
| 8:30 | 7.8 / 5.53 | 11.0 / 4.12 | 27.3 / 1.55 |
| 10:00 | 13.3 / 3.30 | 13.5 / 3.64 | 26.7 / 2.16 |

The opening step is about 26% above the Gauntlet final migration window and 115% above the same Challenge window. All four first-minute windows beat the final stage on both seed-mean measures. Gauntlet has 40 hazard rows/min in the first 15 seconds versus 41.3 for Challenge, but 120 actual hazard entities/min versus 79.3. Every Gauntlet opening row occupies all three lanes and combines a mandatory gate with a designated exit. The nominal beat count alone would make these courses look similar. Individual early Canadian windows can still have longer standing openings than Challenge, and eased modeled counts can follow a harder window.

In the first minute of Endless, 239 Gauntlet hazard rows across the six seeds contained 12 recovery beats, zero rejected candidates and zero clear fallbacks. Recovery slightly extends the interval and retains a gate and single exit. The minimum modeled reserve was 0.476 seconds. Across sampled 7:30–30:00 windows the reserve floor was 0.475 seconds, with 5,393 hazard rows, 264 recovery beats and zero fallbacks or rejected candidates. The validator still retries with known blockers and can emit a clear route if both layouts fail.

At the windows ending 30, 60 and 120 minutes, Gauntlet averaged 114.0, 115.3 and 115.3 minimum modeled actions per minute versus 68.7, 68.7 and 69.0 for Challenge. Late pressure increases sustained string length and variety even when instantaneous cadence approaches a ceiling. There is no local survival timer.

The [window summary](evidence/gauntlet/window-summary.csv) contains every matched 15-second interval between minute four and ten, every 30 seconds through minute 30, plus 45-, 60- and 120-minute samples. It includes speed, occupied lanes, hazard entities, minimum and median decision and gate gaps, sequence length, recovery, rejection, fallback and route choices. The [raw six-seed data](evidence/gauntlet/seed-windows.ndjson.gz) preserves the distributions, reference and reward routes, and the idle-lane range. Reproduce with `node scripts/challenge-survey.mjs --gauntlet`.

## Simulation and historical scoring

All six Gauntlet reference paths reached 60:00 without contact. Peak concurrently modeled entities ranged from 26 to 37, with 6,666–6,706 accepted inputs at that horizon. The verifier reproduced six terminal traces around 59:54 exactly after guided input stopped. Seed 7 reached 120:00 without contact. Seeds 29 and 83 reached 20:00 with gate starts shifted by +35 and −35 ms. These are scripted routes. [Raw guide results](evidence/gauntlet/guided.ndjson)

The 120-minute local run exceeds the separately bounded ranked replay contract. Its 13,789 inputs are beyond the existing 8,192-input and 432,000-tick verifier envelope. Any future hosted Gauntlet season needs explicit tickets, configuration and isolated tests, including how to verify exceptionally long runs. The current admission and hosted seasons are retained. Phase 05 historical signed fixtures again produced 38,067, 45,850 and 66,583. The Challenge and Original Mastery verifiers remain available. Gauntlet writes a distinct personal and local board record and rewards use the existing exactly-once finalizer.

## Rendered offline evidence and resources

Both recordings use the actual production renderer in software WebKit, seed 7, Low quality, offline mode and tick-guided automated input. The rendering harness advances the game clock in batches. Video time differs from hunt time and both software timing sets include recording overhead and variable host load. The slower candidate capture merits a matched unrecorded native comparison. Resource counts passed the unchanged software gate of 130 geometries.

| Measurement | Challenge RC.12.1a | Gauntlet RC.12.1b |
| --- | ---: | ---: |
| Continuous hunt time | 10:35.062 | 10:35.122 |
| Territories reached | 15 + Endless | 15 + Endless |
| Peak geometries / textures | 111 / 13 | 109 / 13 |
| Sampled peak draw calls / triangles | 78 / 203,420 | 78 / 202,050 |
| Shader programs at end | 30 | 30 |
| Average software FPS | 12.7 | 6.4 |
| Average presentation / CPU interval | 78.60 / 49.70 ms | 155.63 / 99.66 ms |
| Worst presentation interval | 316 ms | 700 ms |
| Presentation samples over 20 / 33.3 / 50 ms | 2,651 / 2,635 / 1,605 | 2,651 / 2,647 / 2,501 |
| Discarded timing samples in accelerated harness | 2,573 | 2,562 |
| Ready / restart submission in this harness | 3,431 / 362 ms | 6,302 / 699 ms |

[Challenge recording](evidence/masters-challenge/gameplay/challenge-offline.mp4) · [Gauntlet recording](evidence/gauntlet/gauntlet-offline.mp4) · [Matched capture and resource index](evidence/gauntlet/render-compare.json) · [Gauntlet per-second resource samples](evidence/gauntlet/render-soak.json.gz)

The table uses recording timestamps for controls, then pairs each moment with the relevant gameplay still. The Challenge film includes the full Endless handoff and the same continuous route through 10:35.

| Hunt moment | Gauntlet video timestamp | Matched stills |
| --- | ---: | --- |
| Farm Country · 2:45 | 2:41 | [Challenge](evidence/masters-challenge/gameplay/journey-farm.jpg) · [Gauntlet](evidence/gauntlet/journey-farm.jpg) |
| Manitoba · 5:15 | 4:29 | [Challenge](evidence/masters-challenge/gameplay/journey-manitoba.jpg) · [Gauntlet](evidence/gauntlet/journey-manitoba.jpg) |
| Saskatchewan · 5:45 | 4:37 | [Challenge](evidence/masters-challenge/gameplay/journey-parklands.jpg) · [Gauntlet](evidence/gauntlet/journey-parklands.jpg) |
| Boreal · 6:15 | 4:46 | [Challenge](evidence/masters-challenge/gameplay/journey-boreal.jpg) · [Gauntlet](evidence/gauntlet/journey-boreal.jpg) |
| Foothills · 6:45 | 4:56 | [Challenge](evidence/masters-challenge/gameplay/journey-foothills.jpg) · [Gauntlet](evidence/gauntlet/journey-foothills.jpg) |
| Final mountain territory · 7:15 | 5:09 | [Challenge](evidence/masters-challenge/gameplay/journey-mountain.jpg) · [Gauntlet](evidence/gauntlet/journey-mountain.jpg) |
| Endless entry · 7:30 | 5:18 | [Chapter](evidence/gauntlet/endless-0.jpg) |
| First 15 seconds · 7:45 | 5:26 | [Gate layout](evidence/gauntlet/endless-15.jpg) |
| First 30 seconds · 8:00 | 5:32 | [Gate layout](evidence/gauntlet/endless-30.jpg) |
| First minute · 8:30 | 5:47 | [Later combination](evidence/gauntlet/endless-60.jpg) |
| Advanced Endless · 10:00 | 6:42 | [Alpine sequence](evidence/gauntlet/endless-150.jpg) |

Ten short guided offline software WebKit hunts kept the post-hunt renderer at 46 geometries, 12 textures and 19 programs every time. The first hunt peaked at 50 geometries and later hunts at 49. This checks the repeated short path with the same seed and graphics quality. Repeated long native hunts remain an owner gate. [Restart measurements](evidence/gauntlet/restarts-webkit.json)

## Regression and acceptance

The complete local suite passed 266 tests, including isolated Worldwide and feedback database checks, deterministic historical fingerprints, geometry ownership, menus, offline retry and exactly-once progression. The candidate artifact verifier passed across all 290 files. The candidate build was 20,527,105 bytes against the owner’s reported RC.12.1a artifact of 20,511,147 bytes, with 20,332,481 required bytes. Gauntlet adds no asset or licensing requirements. The local recorded build was a dirty-tree build of the implementation before the commit. GitHub rebuilds the candidate from the committed source.

Chromium at 320 × 568 verified normal Hunt after offline installation, the completed course and fatal snapshot, menu reset, and Play Again. A 320 × 568 WebKit update from the exact published RC.12.1a manifest resumed after an injected download failure, protected the paused hunt and preserved the two completed fixture hunts. Practice used the isolated Art Studio build. [Offline update trace](evidence/gauntlet/offline-upgrade.json) [Offline course trace](evidence/gauntlet/offline-course.json) · [7:30 inspector capture](evidence/gauntlet/studio-opening.jpg)

### Owner acceptance on physical iPhone

1. Install RC.12.1b after review and confirm your profile still has its equipment, Lodge and Challenge score. Hunt, menu and Play Again should work offline.
2. Start a normal hunt. Confirm the diagnostic reports `migration-30-gauntlet-1` during play and in the completed-hunt snapshot. The idle title uses Raptor.
3. Judge whether the opening still welcomes a new player. Compare Northern Dakota through the final Canadian mountains and look for shorter passive runs and clearer jump, slide and lane-change combinations.
4. Judge the first 10–15 seconds after 7:30 for immediate elite challenge. If a familiar player can still survive several minutes comfortably, the intended tuning remains open.
5. Check that the correct route remains readable in rain, snow and fog, particularly during the chapter change. Report any death where the next gate was hard to distinguish or where a swipe could not fit between the visible moves.
6. Run several unrecorded hunts and share the normal performance diagnostic separately from any screen-recorded visual evidence. Note frame pacing, scene transitions, replay presentation, temperature and any unusually large resource peaks. [Performance diagnostics](https://bladunk.github.io/Retriever-Run/?perf=1)

The RC.12.1a owner baseline was 51,753 presentation samples at 59.9 FPS, 16.68 ms mean presentation and 2.75 ms mean CPU. It had 1,067 intervals over 20 ms, 17 over 33.3 ms and three over 50 ms, with a 77 ms maximum and zero discarded samples. Native geometry and texture peaks were 140 and 35. Startup readiness was 861 ms, restart submission 10 ms, and Auto reached High. The longer hunt reached 10:11. No equivalent iPhone sample exists for this candidate.

Restart presentation spikes, Fern 02 preparation around a 58 ms Manitoba interruption, recurring fern ownership churn and remaining wildlife residency are carryovers. The owner saw mallard at 20 rigged / 0 fallback, eagle 5 / 2 and deer 1 / 8. Gauntlet preserves the six-idle-rock limit and current foliage, animation and contact-shadow ownership. New pressure changes the number of active hazard instances. Native forecasts require physical measurement.

## Rollback and remaining roadmap

Keep Worldwide closed and retain the RC.12.1a artifact and main merge. If an approved rollout needs reversal, stop rollout, export affected local saves through the existing recovery workflow and restore the prior Pages artifact or revert the release commits through a reviewed PR. Reinstall the prior verified offline pack when the app offers it. Verify the player can launch offline and their prior Challenge records are intact. The older application does not understand the Gauntlet-only field and course tag. Keep the RC.12.1b save export to recover those records when returning to a compatible build. Site data removal or a progression reset is unnecessary. There is no database migration to roll back.

Five distinct Lodge interiors, applicable Master Hunter fifth tiers, alpine variety, visual tutorials, mountain and regional refinements, rare discovery art, native performance and wildlife optimization, and hosted competition are preserved in the [canonical roadmap](MASTER_ROADMAP.md#rc121b--the-gauntlet). Human survival distributions and hazard readability remain Proving Grounds work.
