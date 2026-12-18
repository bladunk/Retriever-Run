# Assignment 05 · Wilderness Encounters

[Draft #70](https://github.com/bladunk/Retriever-Run/pull/70) · [72-second guided reel](evidence/wilderness-encounters/highlights.mp4) · [Nine field views](evidence/wilderness-encounters/passages.jpg) · [Take list and inputs](evidence/wilderness-encounters/takes.json)

## What a player encounters

A stock fence starts beside the trail, bales gather near a barn and a loaded wagon blocks a lane. A few moments later the fence recedes. In the Ozarks a gravel margin becomes a limestone cut around a rock or shelf. In Endless the same trail can climb between scree and a fractured granite face, then open up again.

The camera, trail, channel surfaces, Labrador and controls are unchanged. The new system recognizes **sequences of already solvable Wildcard rows** and builds continuous scenery along them. A landmark lines up with a specific hazard inside each sequence. Where the anchor still uses a base model, it can take a matching regional Forge appearance with the same solid. Earlier Forge selections and the exact fallen-tree hull stay intact. High Water continues to supply every crossing and deep wash. The bank meshes are entirely outside play.

## Inventory and eligibility

Counts are starts over 32 seeds, each followed for 635 seconds. The regional names are shortened. Endless uses Mountain Wilderness eligibility.

| Passage | Eligible territories | Anchor and surroundings | Count |
|---|---|---|---:|
| Broken landing | Gulf Coast, Southern Cypress, Manitoba | Jump low timber between reed beds, paired landing boards, piles and a boathouse | 21 |
| Flooded timber | Southern Cypress, Mississippi Delta, Arkansas Flooded Timber | Exposed root or downed crown between flared roots, snags, moss and a blind | 28 |
| Limestone narrows | Ozark River Country | Rock or low ledge below stepped outcrops with a gravel runout | 13 |
| Harvest crossing | Mississippi Delta, Midwest Farm, Sandhills, Prairie Potholes, Northern Dakota | Tractor, wagon or low fencing with a barn, round bales and rails | 50 |
| Gravel ford | Gulf Coast, Ozarks, Platte, Saskatchewan, Foothills, Mountain Wilderness | Existing jump channel flanked by gravel spits, broken piles and bank timbers | 34 |
| Prairie breach | Platte, Sandhills, Prairie Potholes, Northern Dakota, Manitoba | Water, washout or deep mud by a breached stock fence, wet margins and a windpump | 38 |
| Boreal windfall | Saskatchewan, Boreal, Foothills, Mountain Wilderness | Drift or fallen tree between broken trunks, brush and spruce tops | 52 |
| Snow line | Boreal, Foothills, Mountain Wilderness | A low bough or snowmobile among marker stakes, drift banks and snow-laden firs | 51 |
| Rockslide | Foothills, Mountain Wilderness | A rock obstacle at a fractured face with talus tapering onto the shoulder | 32 |

The planner reads at most five extra rows. An independent seeded stream opens a candidate window in 55% of migration territories and 50% of 30-second Endless intervals. A suitable anchor, approach and exit must fit 3.8–7.25 seconds inside the region. Choices and recovery exits get extra weight. The previous family is excluded and at least 24 seconds must pass after the last exit. An unmatched window stays ordinary wilderness. The exact seed reproduces the same sequence, with no saved cross-hunt history. Generated-pattern diagnostics include the extra rows ahead. Encountered rows still count when queued for play.

Each side uses a different rhythm. One margin can break away, a landmark can change sides and the first and last sections thin out. The 22 pairs of original sections share one indexed geometry and the existing field material. They follow local trail headings, use terrain height at their foot and pass behind the camera before reuse. At most one passage is queued. Its section pool clears on restart. A missed pack at hunt initialization leaves the ordinary solved course available. A verified offline install still requires the pack. See [authorship and rebuild hash](ASSET_LICENSES.md#assignment-05--wilderness-encounters).

## Fairness and repeatability

[Survey](evidence/wilderness-encounters/survey.json) · [Compatibility checks](evidence/wilderness-encounters/parity.json)

| Phase | All rows | Passages | Rows inside | Choice rows inside | Lowest reported reserve inside |
|---|---:|---:|---:|---:|---:|
| Opening to 210 s | 5,229 | 98 | 508 | 23 | 468 ms |
| Late migration to 450 s | 5,019 | 134 | 633 | 150 | 485 ms |
| Endless to 635 s | 3,923 | 87 | 399 | 85 | 485 ms |

* All 14,171 rows matched independent, undecorated Wildcard generation after stripping visual fields. 319 passages spanned 4–6 rows. They occupied 10.9% of sampled rows. All territories and all 44 section cuts appeared. Consecutive family repeats were zero. The shortest measured rest was 24.01 seconds. 77 exits offered an explicit recovery row or alternate lane. Seven original opening fallback or recovery patterns remained. No rerolls were introduced.
* The solver checked all 5,229 opening primary routes and 387 optional clearances. From 210 seconds it validated 13,495 prior-exit to next-exit combinations including the boundaries of passages. The reserve floor is 420 ms where a row provides a reserve. Counts include entry and exit rows. These are modeled allowances.
* The actual bank cut bounds were projected in plan view against 110,880 camera-to-lane lines, crossing three approach lanes with all three target lanes, both comfort settings and 0.60, 0.90, 1.10 and 1.35 s leads at 320 × 568. The narrowest horizontal gap was 1.70 m on a prairie breach, left to left. This deliberately ignores height and clips the test at the camera and target. It measures added scenery clearance to lane centers. Existing foliage, moving swipes, screen glare and human reaction still need visual review.
* The guided primary and alternate routes for seeds 1, 8 and 9 completed 635, 1,800 and 3,600 seconds respectively. Each matched its undecorated simulation including inputs, results and contact. The independent Assignment 04 checkout also matched 10 replay scenarios (six verified historical runs and four correctly unranked solo runs) and eight 635-second routes. The signed generators, verifier, course identifiers, scores, saves and transition to Endless remain unchanged. Solo decoration requires no new ruleset.

## Cost and review conditions

[Offline measurements](evidence/wilderness-encounters/offline.json) · [310 passing tests and production build](https://github.com/bladunk/Retriever-Run/actions/runs/50257963615/job/155009178147)

Seed 7, WebKit software rasterization on Linux, 320 × 568 Low, offline after preparation. The same 651 guided inputs reached 635.17 seconds in both runs, then returned to the title and started a second hunt. Counters in the table separate per-hunt peaks from periodic samples.

| Metric | Merged Forge source | Encounter candidate |
|---|---:|---:|
| Periodic samples | 1,270 | 1,271 |
| Peak geometries per hunt, budget 130 | 109 | 114 |
| Peak textures per hunt | 19 | 19 |
| Peak tiles / habitat packs sampled | 7 / 2 | 7 / 2 |
| Draws, median / P95 / peak | 59 / 69 / 77 | 60 / 72 / 88 |
| Triangles, median / P95 / peak | 138,204 / 174,697 / 211,502 | 139,711 / 181,135 / 218,522 |
| Finish / title / second hunt geometries | 99 / 99 / 98 | 100 / 100 / 103 |
| Discarded timing samples | 0 | 0 |
| Mean presentation / CPU work, ms | 266.09 / 178.00 | 285.65 / 191.38 |

The clock advanced in batches under concurrent software rendering and test load. Wall time and frame intervals are unsuitable for estimating phone FPS or isolating a runtime slowdown. The new draw and triangle costs, cold pack upload and additional decoded memory merit device checks. The survey saw at most 33 pooled sections. No additional texture or shader is required.

The soak used local builds `4c05a7c` and `371fc9e` (first art pass). On review, the Ozark ledges looked like stacked blocks. The next bake replaced three rocky cuts and their variants with connected weathered faces. This reduced the pack from 4,226,736 to 4,103,112 bytes while keeping the same single shared geometry. The final local manifest `85ae44a5184cb859c674` verified at 80,108,915 bytes total and 30,715,045 required, up from 76,000,037 and 26,606,767. The full soak predates that art-only refinement. The survey, geometry tests and revised rock captures use the final pack.

[Matched Ozark frame, Forge left and revised passage right](evidence/wilderness-encounters/ozark.jpg) · [Serial software timing](evidence/wilderness-encounters/serial.json). Seed 17, Balanced, 130–134 seconds, four seconds per build at the same inputs and final pose. Mean software presentation interval increased from 234.76 to 279.06 ms and CPU work from 169.62 to 209.72 ms. Peak geometry rose from 69 to 70. Texture residency differed (21 vs 18). This short capture includes preparation and frame extraction. The cost warrants specific phone review on the confined bends.

The reel shows nine eight-second guided runs on the gameplay renderer at Balanced with HTML controls hidden. A fixed 120 Hz simulation advances eight ticks per captured frame. The 320 × 568 source is scaled to 480 × 852 inside a 480 × 992 labeled frame at 15 fps. All 120 consecutive gameplay frames of each take are used. The silent edit adds no world elements. The cuts are separate locations and seeds. The rockslide is in Endless. Over the nine clips, the camera diagnostic recorded 454 turn-target samples with zero outside the frame. These are offline-produced clips, with no claim of native performance. Early attempts to seek beyond the production diagnostic limit and retries with occupied frame filenames were discarded. The reviewed Endless take used a clean folder at 461 seconds. The selection script now stays within that limit.

## Physical iPhone review and handoff

1. On an approved candidate, open `?perf=1` and play an unrecorded first hunt on Auto. Verify Skip, Watch Intro and immediate controls. Check the first arrival for a hitch.
2. Approach passages from center and both outer lanes. Check whether the landmark leads the eye to the real obstacle, especially at a ford, under a low bough and on a fast rockslide. Flag scenery that reads as a blocker or collides visually with an existing landmark.
3. Play Again, try Low, then return from a menu. Check for lingering banks, intrusive repeats and visible seams. Confirm running continues past 7:30 with the same score and retrieves.
4. After installation, relaunch offline and hunt. In Settings → Developer performance → Capture performance report, save the seed, time, territory, frame peaks and `fairness.wilderness` for any issue.

Owner acceptance, thermal behavior and physical frame pacing are open. Bank sections approximate slopes in rigid lengths and can intersect existing vegetation. The first pack fetch can miss a very early start. Existing rules decide routes and recovery opportunities. The system cannot guarantee every family in one hunt.

Base and rollback point are merged #69 `774f6a061151df660672fd7ee3a8f023d07d0473`. Leave the draft unmerged to keep production unchanged. If later approved and merged, revert the reviewed merge as a unit and rebuild the previous verified manifest from source. No database or player operation is needed.

## Reproduction

Use Node 24, the repository lockfile, Playwright WebKit, FFmpeg, Pillow and DejaVu. Set `BASE` to a clean check-out of merged #69 with dependencies, `FIELD_BUILD` to a fresh build directory and `SCRATCH` to an empty capture directory outside the repository.

```sh
npm ci
node scripts/art/obstacle-forge.mjs --banks
npm test
npm run build -- --outDir "$FIELD_BUILD"
node scripts/verify-production.mjs "$FIELD_BUILD"
node scripts/encounter-survey.mjs
node scripts/true-north-check.mjs "$BASE"
node scripts/encounter-takes.mjs
export FIELD_BUILD
FIELD_QA_OUTPUT="$SCRATCH/offline" node scripts/phase-three-browser.mjs wildcard webkit low small soak precise offline fast fast-long seconds=635 seed=7 return-check
python3 scripts/encounter-film.py "$SCRATCH" --capture
```

Capture regenerates the review media using the recorded take list. For a baseline, build in the base checkout and run the same offline command with a separate output folder. Review media stays outside the shipped game.
