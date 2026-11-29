# RC.12.1c · The Sporting Legacy

## Release identity

- Starting main was `7d4a50e5edae7408f762494fa43db532b021cce6`, the merge of PR #54. The production manifest reported RC.12.1b, build `0688933`, manifest `df7ae32beef4ff538395`. [Gauntlet deployment](https://github.com/bladunk/Retriever-Run/actions/runs/46218643330)
- Main implementation is `a837e440f97e7cadcb61cf01e7757bac852a6cae`. The UI proof build includes the mobile layout refinement in `24f3977` and the content-update fix in `ded47fc21b36ce5d205720c606fc42bec5c48e29`. [Draft PR #55](https://github.com/bladunk/Retriever-Run/pull/55)
- The review used the owner’s written recording notes and matched captures from the deployed application. Each displayed room, medal and equipment view comes from a running build with an isolated review profile.
- Production remains on The Gauntlet. Physical difficulty, fairness and native performance remain open for owner review.

## The five Lodge interiors

| Existing gate | Design |
| --- | --- |
| I · Level 1 | Rough plank Hunting Shack with a low rafter ceiling, marsh window, iron stove, bench, rolled dog blanket and a single high pine shelf |
| II · Level 11 | Retriever’s Cabin with peeled logs, a stone hearth, warm lamp, leather seating and a recessed trophy shelf |
| III · Level 26 | Waterfowl Lodge with a timber gallery, fieldstone fireplace, walnut cabinets, framed bird studies and flooded woodland views |
| IV · Level 51 | Flyway Estate with a double-height timber hall, stonework, broad river-valley windows and a long exhibition cabinet |
| V · Level 76 | Alpine Lodge with a steep timber great room, glacial lake and Rocky Mountain windows, grand fireplace and walnut casework. The established Boyd qualification changes the title to Master Hunter’s Lodge and adds Boyd’s authorized portrait and tribute. |

Five separate original environmental plates form the architecture. Room-specific positions place actual earned objects on the physical shelf or cabinet. The player can inspect an object, pin it, replace a pin or use the existing automatic curation. Favorite selections and unlocked display finishes persist. Share Lodge composes the current property and its actual displays using the existing offline share flow.

The scene arrives at the top of the Lodge. Trophy Room, Field Honors and Career have direct doors. The next property is available through a compact disclosure with its real XP and level requirement, and it decodes only once opened. Profile management lives under Settings with names and local profiles. Hunt, Lodge, Kennel, Journal and Worldwide Camp remain the five destinations. Equipment source, fitted renders, inventory order and unlock behavior were preserved.

## Trophies, medals and career

The Trophy Room opens with up to six curated objects. The earned collection has one browse disclosure for search, categories and access to older items. The cast and carved library uses species-specific decoys and sculptures, an expedition plaque, alpine plaque, sporting cup, Labrador, medal case and Master Hunter crest. Rare scenes depict the existing Platte crane passage, Divide aurora and Reedwatch Landing. The visual treatments are illustrations. Journal photography and observation records retain their existing purpose and credits.

Field Honors retain six families of collections. Expanded awards show requirements and recorded dates. Medal shapes distinguish the round bronze, silver shield, scalloped gold, faceted platinum and Boyd-insignia Master Hunter crest. Twelve existing repeatable families receive an additional award. All prior award IDs and thresholds remain available.

| New award ID | Requirement |
| --- | --- |
| `watch-mallard-5` | 20 Mallard lifetime sightings, with sightings confirmed in at least 3 territories |
| `watch-wood-duck-5` | 20 Wood Duck lifetime sightings, with sightings confirmed in at least 3 territories |
| `watch-pintail-5` | 20 Northern Pintail lifetime sightings, with sightings confirmed in at least 4 territories |
| `watch-canada-goose-5` | 20 Canada Goose lifetime sightings, with sightings confirmed in at least 4 territories |
| `watch-eagle-5` | 20 Bald Eagle lifetime sightings, with sightings confirmed in at least 3 territories |
| `watch-deer-5` | 20 American White-tailed Deer lifetime sightings, with sightings confirmed in at least 3 territories |
| `watch-moose-5` | 20 Canadian Moose lifetime sightings, with sightings confirmed in at least 2 territories |
| `watch-pheasant-5` | 20 Ring-necked Pheasant lifetime sightings, with sightings confirmed in at least 3 territories |
| `skill-duration-5` | Survive one Gauntlet hunt for at least 9:00 |
| `skill-retrieves-5` | 14 retrieves in one hunt |
| `skill-chain-5` | 32 verified chained clears |
| `rare-journal-5` | 80 rare or exceptional wildlife sightings and 3 recorded environmental discoveries |

The signature medals use the existing dated receipt store, with additive IDs in this app version. They award zero XP and contribute zero toward Boyd, qualifying Honors and Lodge furnishings. One-time milestones and all 25 Camp Honor definitions keep their previous rules. A stored lifetime result can establish a qualifying non-hunt requirement without inventing its date. Long Leash requires a completed Gauntlet hunt with a live result. The existing Hunt Over finalizer still grants rewards and its presentation reads the new artwork.

Career opens with the current rank, level, actual XP, a short field timeline and personal records. The ten-rank trail and Boyd requirements expand on request. Course-specific score books remain separate. Arrival in Canada and Endless appear as known milestones. Dated records remain in the archive and migrated totals without a date retain that distinction.

## Field guide and alpine artwork

Five offline clips show lane changes, the Labrador jumping a water crossing, sliding under low timber, retrieving a bird and the pause-to-replay sequence. The footage was captured from the production renderer using guided inputs. The guide supplies written instructions, explicit playback and close controls, and releases each video when the player moves to another step. Opening and using it leaves the player’s save unchanged.

Endless cycles through glacial shores, high spruce valleys and scree passes. Existing alpine terrain elevations, collision geometry and encounters keep their inputs. The new 570-metre scenic bands blend bank pigments, off-trail frost and ice, talus scale and the two existing distant ridge meshes. The migration boundary still occurs at 7:30. Fog and weather readability remain physical-device checks.

## Measured navigation

The scripted comparisons use the same fixture profiles and 390 × 844 viewport. Scroll offsets describe the captured task moment. Search typing is one deliberate interaction in the award-family count. Baseline trophy inspection required about 159 px of scrolling in the tested path, and the replacement was visible without scrolling. The current art, higher section starts and opening journey fit before the bottom navigation.

| Task from Hunt landing | Gauntlet | Sporting Legacy |
| --- | ---: | ---: |
| Open the Lodge | 1 tap, artwork starts at y266 | 1 tap, artwork starts at y31 |
| Find the next Lodge | Level shown near y747 | Summary in the initial Lodge viewport, two taps through the requirements |
| Inspect first trophy | 3 taps | 3 taps |
| Find a named Honor family | 4 interactions | 3 interactions |
| Open Career or Field Records | 2 or 3 taps | 2 or 3 taps |
| Find Share Lodge | 2 taps, button at y642 | 2 taps, button at y521 |
| Start, replay, open Journal or open Worldwide Camp | 1 tap from their respective entry screens | 1 tap from their respective entry screens |
| Find local profiles | Lodge, then active profile | Settings, then Profiles |

The same fitting and ownership controls remain in the Kennel. Physical-device usability still needs independent playtesting.

## Performance and compatibility

The owner’s confirmed RC.12.1a iPhone baseline was 59.9 FPS from 51,753 presentation intervals, 16.68 ms mean presentation, 2.75 ms mean CPU, 97.94% of frames at or below 20 ms, 17 over 33.3 ms, three over 50 ms and a 77 ms maximum. It had zero discarded samples and peaks of 140 geometries and 35 textures, with 861 ms readiness, 10 ms restart submission and Auto reaching High. The longest hunt was 611.431 seconds. Physical RC.12.1b and RC.12.1c measurements are pending.

A continuous offline Low software WebKit hunt covered all 15 territories and reached 10:35.137. The harness uses accelerated simulation, guided inputs and a recorded software presentation stream. Both software runs include host contention and artificial timing. The presentation measurements and discarded counts describe that harness.

| Software measure | Gauntlet | Sporting Legacy |
| --- | ---: | ---: |
| Peak geometries / textures | 109 / 13 | 105 / 12 |
| Sampled peak triangles | 202,050 | 202,050 |
| Shader programs at end | 30 | 29 |
| Mean presentation / CPU | 155.63 / 99.66 ms | 94.83 / 60.19 ms |
| Average FPS | 6.4 | 10.5 |
| Worst presentation interval | 700 ms | 782 ms |
| Intervals above 20 / 33.3 / 50 ms | 2,651 / 2,647 / 2,501 | 2,652 / 2,650 / 2,255 |
| Discarded timing samples | 2,562 | 2,563 |
| Startup / restart submission | 6,302 / 699 ms | 3,871 / 720 ms |

The existing software geometry gate is 130. A second offline software WebKit pass reached 10:35.107 with 109 geometries and yielded clean frames for all 15 territories. Ten controlled short restarts settled at 46 geometries, 12 textures and 19 programs. Four medium restarts settled at 78 geometries, 13 textures and 24 programs. The renderer logs include audio resource counters. Independent native work remains open for fern preparation, restart presentation stalls and deer residency. [Software comparison](evidence/sporting-legacy/gameplay/render-comparison.json) · [Run footage](evidence/sporting-legacy/gameplay/sporting-legacy-offline.mp4)

All three historical Phase 05 signed replays reproduced 38,067, 45,850 and 66,583 points. A current 60-minute Gauntlet run repeated seed 7’s exact input count and final metrics. Gauntlet generation, movement, collision, scoring, replay contract and fitted equipment source files match the starting revision. [Historical replay results](evidence/sporting-legacy/historical-replays.ndjson) · [Gauntlet comparison](evidence/sporting-legacy/gauntlet-fingerprint.json)

## Offline installation and assets

GitHub Actions and the complete 270-test suite passed. The checker accepted all 320 files. The verified package contains 21,927,908 artifact bytes and 21,716,786 required offline bytes. Updating from the retained Gauntlet manifest changes 45 files totaling 4,562,158 verified bytes. WebKit installed the published Gauntlet package, resumed after an injected transfer interruption, rejected activation while a hunt was paused and retained both completed fixture runs after switching. The three portrait sizes exercised Lodge, trophy, gallery and offline guide flows. The separate Connected smoke test exercised closed Worldwide, feedback, owned-first gear, local sharing and Play Again. [Upgrade trace](evidence/sporting-legacy/offline-upgrade.json) The revised Lodge plates use new paths so an active Gauntlet worker can download the new bytes while its running hunts keep their original assets. Download requests from Sporting Legacy include the expected digest to distinguish a later revision at an existing path. Cache Storage continues to share content by verified hash.

The largest Lodge plate decodes to about 4.65 MB at 1320 × 880 with four bytes per pixel. The other four are 1152 × 768, about 3.54 MB each. Only the active room and, when opened, its next-property preview are attached together. The default Trophy Room can show up to six 256 × 220 exhibit images. The playing tutorial holds one compressed media blob at a time. These are decoded size estimates. Actual platform compositor memory and hardware video buffers need device measurement. [Artifact and transfer totals](evidence/sporting-legacy/asset-budget.json) · [Asset credits](ASSET_LICENSES.md#rc121c--the-sporting-legacy)

## Application evidence

- [Matched 390 × 844 menu captures](evidence/sporting-legacy/REVIEW.md)
- [Recorded offline production-renderer hunt](evidence/sporting-legacy/gameplay/sporting-legacy-offline.mp4)
- [Three portrait viewport results](evidence/sporting-legacy/mobile)
- [Closed Worldwide, result sharing, feedback, Lodge sharing, owned-first Kennel, portrait sharing and replay](evidence/sporting-legacy/flows)
- [Isolated Hunt Over reward fixtures](evidence/sporting-legacy/celebrations)
- [Cinematic capture handoff](evidence/sporting-legacy/REVIEW.md#cinematic-handoff)

## Owner iPhone review

1. Confirm RC.12.1c in the candidate, then check your local name, dog, profile, equipment and records. The deployed build remains RC.12.1b until owner approval.
2. Enter the Lodge. Confirm the room is visible immediately and each direct door returns through the Lodge. Open the next tier and check its level and XP.
3. Inspect an earned trophy, pin and unpin it, then return to the Lodge to check its physical display. Review Field Honors with Bronze through Master Hunter, Career and Boyd.
4. Browse a known vest, collar and bandana in the Kennel. Share the Lodge and a portrait, then open the Journal and closed Worldwide Camp.
5. In Settings, open Profiles and the field guide. Move between guide steps, close it and replay while offline. Review recent and older course records.
6. Hunt through Canada and the first 15 seconds of Endless. Test high and lower quality, rain, snow and chapter visibility. Run repeated unrecorded hunts for native resource and timing checks. [Performance diagnostics](https://bladunk.github.io/Retriever-Run/?perf=1)

Gauntlet difficulty and human fairness, physical performance, hosted competitive activation, native share-sheet behavior and independent usability sign-off still need live review. Regional finishing here focused on Endless bank, ice and skyline variation. A broader water and trail rework across the migration remains future refinement.

## Rollback

Export the local save from Settings before an approved rollback. Keep the RC.12.1c export so its new signature receipts and pins can be restored with a compatible build. An older client recognizes the existing progression, course records, gear and prior awards. It can omit unfamiliar fifth-tier IDs or pins when it writes a save.

Recover the prior artifact for build `0688933` and confirm that it matches the recorded manifest before replacing the Pages deployment. Verify a reopened save and an offline start. Retain records, progression and the closed competition state. [Archived rollback package](evidence/sporting-legacy/gauntlet-0688933.tar.gz) · [Verified rollback manifest](evidence/sporting-legacy/gauntlet-rollback-manifest.json) · [Previous Pages build](https://github.com/bladunk/Retriever-Run/actions/runs/46218643330)

The canonical roadmap preserves the opening cinematic, independent beta, final hosted competition readiness and separately approved launch reset. [Master roadmap](MASTER_ROADMAP.md#rc121c--the-sporting-legacy)
