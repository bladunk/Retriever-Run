# Assignment 02 · Operation Wildcard

[Draft #67](https://github.com/bladunk/Retriever-Run/pull/67) · [30-second gameplay comparison](evidence/wildcard/wildcard.mp4) · [Survey](evidence/wildcard/survey.json) · [Guided runs](evidence/wildcard/guided.json) · [Replay parity](evidence/wildcard/parity.json) · [Offline session](evidence/wildcard/browser.json)

## What changed

Gauntlet always switched the designated lane from 3:30. From 7:30 its only exits favored opposite edges, with full sweeps guaranteed from an outer lane for the first 15 seconds. Even a varied jump and slide sequence repeated the same lateral work. Untamed offered weighted terrain sections and forks only after the original migration.

Ordinary local Hunt and Play Again now select **Wildcard**, `migration-30-wildcard-solo-1`. A valid ranked ticket always selects its own generator. Settings → Controls and display → Solo course this session retains The Gauntlet, including its specific time honor, and Untamed Endless. Scores are separate. No signed season, progression thresholds, control timing, speed, camera, art or collision changes.

- The first seven introductory rows remain familiar. Until 3:30 the existing director favors vertical actions after runs of dodges, and reachable adjacent lanes after repeated stays or sweeps.
- From 3:30, four to nine decisions share a bias toward crossings, canopy, forks, chutes or rapids. Four recent rows influence lane travel, vertical actions, blockers and relief. Two consecutive full crossings remain possible. The next primary move must then break the sweep. Regional weights limit each existing obstacle. Some forks pair a low jump with a slide in the other lane.
- The director keeps the same seeded stream and run across 7:30. Gates become more frequent, forks less frequent and recovery gets shorter relative to the whole run. Treats retire at the existing boundary. Maximum travel between exits and the longer action on a mixed fork determine the time budget. Reachability uses the faster speed bound and clearance uses the slower one. Rejected layouts retry with simpler obstacles, then leave a clear row.

## Measured results

32 paired seeds to 30 minutes, four of those to two hours. Each cell shows Gauntlet → Wildcard. Reversals are adjacent full-width moves on the designated route, including choices. Distinct triples count three consecutive signed lane displacements with jump, slide or pass. Each layout ignores decorative variants and pickups.

| Run time | Reversals per 100 rows | Jump or slide gates/min | Multiple exits per 100 rows | Distinct triples |
|---|---:|---:|---:|---:|
| 0–1:30 | 4.61 → 1.22 | 9.0 → 12.3 | 3.4 → 3.5 | 269 → 278 |
| 1:30–3:30 | 2.94 → 0.64 | 19.4 → 20.4 | 6.1 → 6.0 | 378 → 368 |
| 3:30–5:30 | 29.50 → 0.61 | 26.2 → 27.8 | 22.0 → 27.2 | 544 → 957 |
| 5:30–7:30 | 41.27 → 0.94 | 33.9 → 33.2 | 11.8 → 22.5 | 454 → 922 |
| 7:30–10:00 | 87.45 → 0.72 | 38.8 → 36.1 | 0 → 20.3 | 189 → 850 |
| 10–30 min | 93.38 → 0.79 | 38.9 → 37.5 | 0 → 16.8 | 287 → 1,210 |
| 30–120 min | 95.96 → 0.95 | 39.3 → 38.2 | 0 → 15.9 | 167 → 1,021 |

**Compulsory crossings.** Counting only reversals between single-exit directed rows gives 709/2,513 → 15/2,551 in late migration and 2,794/3,196 → 15/3,180 in the first 150 seconds of Endless. At 5:30–7:30, 32 distinct obstacle layouts became 370. The most common layout fell from 279 to 71 occurrences. Exact same-position layout matches with the preceding sampled seed fell from 113 to 23, but rose from 160 to 186 in the opening 90 seconds. Early wide streams and the first crossing are still familiar.

**Challenge and limits.** Late rows/minute held at 39.3 → 39.9. First Endless rows/minute were 40.0 → 39.8. After an initial trial at 62.9 primary actions/minute in late migration, weighting toward more travel and gates brought Wildcard to 68.7 versus Gauntlet's 95.4. First Endless fell from 115.4 to 71.8. Much of that reduction is the second swipe. Human difficulty equivalence is unverified. The 312 mixed forks in first Endless make recognition and route choice particularly important. Check these before further tuning.

**Fairness.** Across 53,076 Wildcard rows, the minimum modeled decision reserve from 3:30 was 485 ms versus 475 ms for Gauntlet, above the 420 ms requirement. Wildcard had zero rejected layouts or fallbacks from that point. Opening validation replaced 89 rows with safe recoveries versus 78 previously. The 16 guided runs included 15, 30, 60 and 120 minutes plus four 10:35 seeds, each on both primary and alternate lines, with 420/460 ms lateral delays in directed sections. All 3,849,600 simulation ticks completed without collision. These are scripted checks with foreknowledge. Reaction reserves do not measure visibility or finger response.

**Compatibility.** [CI](https://github.com/bladunk/Retriever-Run/actions/runs/49168341696) passed 299 tests on the implementation commit, plus the build and manifest verification. The current PR checks cover the final evidence and record labels. Independent Steadycam and candidate simulations matched for two seeds on Gauntlet, Challenge, Mastery and Untamed, coasting to failure at 522 s. All six signed-course traces verified locally against the candidate. A Wildcard trace is rejected by Gauntlet. Chromium at 390 × 844 installed locally, skipped the film, went offline and lost two unguided hunts at the first stream. Both exports survived the return to title and session course changes.

## Review and reproduction

[Capture details and keys](evidence/wildcard/takes.json). Each 10-second pair uses the production renderer in software WebKit, Balanced, 320 × 568 per side, starting from matching neutral preview positions. Left is the unchanged Gauntlet and right is Wildcard. The guide follows each course independently. Arrows show the delivered inputs. The 15 fps comparison samples every eighth 120 Hz simulation tick, omitting HUD and sound. No native frame-rate inference. Three local builds were captured during iteration. All six input lists were checked against the final guide and each pair ended at identical time and distance. Peak sampled geometries were 83/79, 74/76 and 75/76, respectively, under the unchanged 130 budget. Textures peaked at 23. This is short-shot coverage. Continuous renderer residency and native performance still require confirmation.

Run `npm test`, `npm run build`, `npm run verify:production`, `node scripts/wildcard-survey.mjs` and `node scripts/wildcard-survey.mjs --guide`. Use a local unconfigured build and disposable browser profiles. For the browser smoke test set RETRIEVER_CHROMIUM if using a system executable.

```sh
WILDCARD_CHECK=1 node scripts/directors-cut/browser.mjs dist qa-output/wildcard
for pair in 2:106.25 5:366.5 1:448.125; do
  for course in gauntlet wildcard; do
    FIELD_QA_OUTPUT="qa-output/$course-${pair#*:}" node scripts/phase-three-browser.mjs "$course" webkit balanced small film-capture frames cinematic-motion "seed=${pair%:*}" "from-seconds=${pair#*:}" seconds=10 film-fps=15
  done
done
python3 scripts/wildcard-film.py qa-output qa-output/wildcard
```

## Physical iPhone acceptance pending

1. On an approved candidate build open `?perf=1`. Play three ordinary local hunts including Play Again without recording. Check cold and warm responsiveness, early variety and different seeds.
2. Look for readable jump versus slide choices, occasional double swipes and natural recovery in Canada. Cross 7:30 and check score, retrieves, distance and sustained challenge for several minutes.
3. Return to title. Check separate local bests, select The Gauntlet for comparison and confirm the old record. Test an offline restart.
4. Before closing the app use Settings → Developer performance → Capture performance report. Send the report with any confusing row's seed and elapsed time. Check 130 geometries, stalls and discarded time.

`courseHistory` retains the last ten completed normal hunts in memory in this diagnostic session. It counts reached rows including the fatal row, excluding unseen lookahead. `openingLateral` measures primary lane clearance only. `reaction` measures the later combined budget. Mandatory pairs use L/R for steps, J/S for gates, V for a choice of vertical actions and a dash for no shared action. Counts reflect advertised exits. Accepted sweep reversals ignore intervening vertical inputs. No new telemetry or diagnostic save data.
