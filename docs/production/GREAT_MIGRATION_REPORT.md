# RC.12.2 · The Great Migration

## Starting and release identifiers

The branch starts at `6f8040ca5468d10e2d1fca520e4999adaf1651fb`, the merged Sporting Legacy PR #55. PR #54 merged as `7d4a50e5edae7408f762494fa43db532b021cce6`. The actual production manifest reports RC.12.1c build `2480ed4`, manifest `83581e207869ed1de5fe`. The draft introduces RC.12.2. Implementation commit `fac81203869f9b7ddd24d1d58940d560888f1656` is on [draft PR #56](https://github.com/bladunk/Retriever-Run/pull/56). [Current Pages build](https://bladunk.github.io/Retriever-Run/) · [Sporting Legacy](https://github.com/bladunk/Retriever-Run/pull/55) · [The Gauntlet](https://github.com/bladunk/Retriever-Run/pull/54)

## The opening film

The 31-second portrait edit begins quietly in the marsh, follows the northward course, puts the Labrador and working gear at the center, shows the five properties, then reaches Canada and a live Gauntlet sequence before the title. The caption sequence is readable without sound. The map uses the game’s ordered 15-stop schematic and animates the southern and Canadian reaches. It is a fictional route drawn over broad geography. The cut mixes moving gameplay, Art Studio shots, animated pans of clean renderer frames, and actual Lodge displays. Footage from the obstacle course uses guided inputs.

[Play or download the final film](https://raw.githubusercontent.com/bladunk/Retriever-Run/f632142964097b72696709ffd4ac5d3857b0e0a0/public/cinematic/great-migration-1.mp4) · [Contact sheet and shot inventory](evidence/great-migration/REVIEW.md)

The delivery is H.264 High level 4.0 with 4:2:0 color, 1080 × 1920 at 30 fps, with 48 kHz stereo AAC-LC and the index at the start of the file. The master format keeps text sharp and scales the renderer takes within frames authored for portrait. It uses about 9.82 MB for the film. A 1080-class edit was selected for type quality and a single native-compatible distribution. Some route takes retain the visible limits of their source recording. The deployed video does not imply a higher game preset or different controls.

The new 16-bar cue uses sampled steel-string guitar, banjo, upright bass and restrained drums, with original synthesized bowed harmonies and movement foley. Existing field creek and goose recordings set the opening. The cue resolves under the final title. The measured integrated level was about −15.1 LUFS. The map is original game art. The Lodge and fitted equipment keep their installed sources and existing attribution. [Sound sources](../../AUDIO.md#recording-credits) · [Asset ledger](ASSET_LICENSES.md#rc122--the-great-migration)

## New and returning players

The verified game download and the film are independent. The game installer reports actual received and verified game bytes. The first eligible device launch opens the film directly with Skip already visible. The film reports its own byte progress and enters inline playback muted when allowed. A visible control starts sound from a player gesture. A zero music or master setting keeps it silent. Reduced-motion sessions open on the poster and wait for an explicit Play. When a session goes to the background, the film pauses and mutes. Resume remains a deliberate action.

The device stores a versioned presented marker as soon as the opening appears, so dismissal and interrupted sessions proceed normally on later launches. Existing players receive a title-screen offer. Settings → Game and installation is the persistent replay destination. The title still foregrounds Hunt and retains the same five destinations. The new film can hand off directly to the existing five-clip visual field guide without creating a competitive hunt or issuing progression.

The optional film uses the same content manifest and integrity digest as the game. A failed or interrupted transfer can retry, and verified bytes stay installed for offline use. If an interrupted transfer has not yet produced a valid film, the player can skip and hunt. Skip, normal completion and leaving for the guide abort unneeded transfers, release the object URL and remove the video source. Updates cannot switch while the film, an active hunt or a paused hunt is open. Video decoding occurs in the browser media pipeline. It introduces no gameplay geometry or texture residency. Physical decoded memory, native device volume handling and battery behavior remain to be measured.

## Art pass and preservation

Water shading uses more varied sediment, lower cyan reflection on crossings, and reduced regular bands along the shallows. Paths use scanned grain for gravel and alpine scree with less repeating diagonals and more natural wet margins. The changes apply to surface shading. Trail layout, water hazard hulls, movement, wildlife encounters, Gauntlet course generation, scoring, progression, equipment, historical verifier and save serialization retain their existing code and assets. All 15 territories were represented in the edit. This pass leaves broader stream-bank geometry, regional trail material variation and mountain silhouette refinements on the roadmap.

Cinematic tracking and portrait framing are restricted to the existing isolated Art Studio. The Lodge shots show actual tier fixtures including earned displays. The guide remains accessible outside the film. Native Safari sound behavior, loaded frames in adverse weather, hazard readability, private playback testing and human Gauntlet acceptance are still gates. [Reproduction and application captures](evidence/great-migration/REVIEW.md)

## Verification

The regression suite passed 272 tests. The GitHub Pages build job passed on the implementation commit and the deploy job was skipped. [Branch CI](https://github.com/bladunk/Retriever-Run/actions/runs/47241828361) Three historical signed replays reproduced 38,067, 45,850 and 66,583 points. A 60-minute seed 7 Gauntlet simulation matched Sporting Legacy across all output metrics and 6,699 inputs. [Signed results](evidence/great-migration/historical-replays.ndjson) · [Gauntlet fingerprint](evidence/great-migration/gauntlet-fingerprint.json) The added tests cover the device viewing preference and recovery and integrity of the optional video. The suite retains historical replay verification, geometry, saved careers, the Gauntlet, offline recovery and photo/feedback consent and latency protections. The exact pre-release artifact was downloaded from production, checked against all 318 manifest entries and archived.

Chromium automation exercised 320 × 568, 390 × 844 and 430 × 932. The test paths checked an interrupted required download, offline entry after installation, immediate Skip, and a film transfer interrupted after 96 KiB followed by retry. They also covered silent and gesture-enabled playback, immediate media cleanup, reduced motion, background-style suspension, offline replay, field guide transition and Hunt. The 430 × 932 upgrade served the published Sporting Legacy artifact first, interrupted the download of the required update, then upgraded at the same origin and verified the exact two-profile fixture saved data. The same session played the full 31 seconds. It first presented video after 4.47 seconds including the verified download. Software Chromium registered 891 video frame opportunities and 79 dropped frames near 29.5 seconds while other render tests were running. The decoder and GPU allocation sizes were unavailable. The optional JavaScript heap probe reported about 47, 30 and 29 MB before, during and after that playback. Those values describe the JavaScript heap, not the video buffer or total memory. WebKit was installed on the test runner. Film playback timed out in one run. The WebKit WPE process crashed on application and minimal stand-alone media tests, so the environment did not establish successful WebKit playback. These are limits of the evidence available here. Physical iPhone review remains required.

### Continuous offline and restart evidence

After the film played and released its media, a seed 7 guided run stayed offline through all 15 territories and reached **10:35.122** in the production renderer. It used the Low preset and a 320 × 568 software Chromium viewport. It submitted 869 guided inputs. The complete runner, including setup and film playback, used about 18 minutes of wall time. The native rate remains an acceptance check.

| Measurement | Accelerated software result |
| --- | ---: |
| Peak geometries against the retained 130 gate | 108 |
| Peak textures | 14 |
| Peak draw calls / triangles | 78 / 203,420 |
| Shader programs at finish | 30 |
| Average CPU / presentation interval | 12.21 / 387.08 ms |
| Worst CPU / presentation interval | 5,916.50 / 5,928.10 ms |
| Presentation intervals above 20 / 33.3 / 50 ms | 2,496 / 2,475 / 2,441 |
| Discarded timing samples under the accelerated clock | 2,562 |
| Startup readiness / restart submission in the harness | 8,800.50 / 2,519.20 ms |

The environment was CPU-rendered and shared with verification jobs. The rendering and timing gates have different evidence here. The full-route resource gate passed. The timing results do not establish stable native frame pacing or zero discarded timing on a device. Four short software restart cycles settled at 47 geometries, 12 textures, 19 shader programs and zero resident wildlife rigs.

[Offline rendered hunt](evidence/great-migration/gameplay/offline-soak.json) · [Resource curve](evidence/great-migration/gameplay/resource-curve.json) · [Restart observations](evidence/great-migration/gameplay/restart-cycles.json) · [Matched terrain evidence](evidence/great-migration/REVIEW.md#water-and-trail-comparisons)

The candidate build has about 21.79 MB of required game files plus the 9.82 MB film. Full Pages output is about 31.82 MB, with 13 changed asset files compared with production. About 1.45 MB of changed required assets are transferred by the installer, or 11.29 MB when the film and optional files are included. These totals describe file transfers. Decoded residency depends on the browser. [Evidence and build counts](evidence/great-migration/REVIEW.md)

## iPhone acceptance

1. Confirm the RC.12.2 candidate, the active local profile, career, equipment, honors, trophies, discoveries, preferences and course records.
2. On a fresh browser profile, install the game. Watch all 31 seconds with sound enabled after pressing Enable sound. Review the music, captions, all territories, Labrador, Lodge progression and title.
3. Replay and skip immediately. Replay again with mute and Reduce motion. Background during playback and return. The film should remain paused until resumed.
4. Save the film once, enable airplane mode, reopen the installed game and replay it in Settings. Check the title navigation, visual guide and immediate first hunt.
5. Open Lodge and trophy displays, change fitted gear and try the existing share actions.
6. Play several unrecorded hunts and one extended hunt. Review water, trails, Canadian scenery, hazard visibility and the first 15 seconds of the Gauntlet. Export the existing diagnostics, and log battery and heat observations.

These are physical-device checks. The earlier RC.12.1a iPhone baseline reported 59.9 FPS and peaks of 140 geometries and 35 textures. It does not establish the native performance of this candidate. The software gate stays at 130 geometries. Worldwide competition remains closed. The release changes neither production data nor player tracking.

## Proving Grounds and competitive work

Use the privacy-preserving, uncoached protocol in the next candidate review. Hosted ticket issuance, the explicit Gauntlet replay contract, independent score verification, abuse limits, long-run capacity and season isolation remain Gold Master gates. Worldwide remains closed. [Proving Grounds protocol](PROVING_GROUNDS_PROTOCOL.md) · [Canonical roadmap](MASTER_ROADMAP.md)

## Rollback

Export local saves from Settings before an approved rollback. Restore the verified RC.12.1c artifact for build `2480ed4` using the existing Pages release process, then confirm its manifest and open the installed game with an existing save. Leave backend records and progress intact. The separate viewing key is ignored by pre-RC.12.2 clients and does not change the career save. The older game can continue using the verified files already stored under its content digests.

[Archived rollback artifact](evidence/great-migration/sporting-legacy-2480ed4.tar.gz) · [Published manifest](evidence/great-migration/sporting-legacy-2480ed4-manifest.json) · [Archive checksum](evidence/great-migration/rollback.sha256)
