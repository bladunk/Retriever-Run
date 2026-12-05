# RC.12.2a · First Impressions

## Starting state

Main started at `f632142964097b72696709ffd4ac5d3857b0e0a0`, the merge of PR #56. The published manifest identified **RC.12.2 build `6957665`**, manifest `ae78361e2937b47e29a9`. The asset served by Pages matched the file in that revision byte for byte. The owner rejected the introduction and the independent playtest remains gated on owner review. [Starting commit](https://github.com/bladunk/Retriever-Run/commit/f632142964097b72696709ffd4ac5d3857b0e0a0) · [Original 31-second film](https://raw.githubusercontent.com/bladunk/Retriever-Run/f632142964097b72696709ffd4ac5d3857b0e0a0/public/cinematic/great-migration-1.mp4)

The reconstruction is in `7b6f5ce` and the decoder fallback follow-up is in `cd85e1c`. The draft pull request identifies the final review revision and CI run. [Draft PR #57](https://github.com/bladunk/Retriever-Run/pull/57)

## Why the previous opening looked glitchy

The review decoded the complete published cut and examined every section, from the Gulf opening through the final Labrador hold. The 1080 × 1920 H.264 file reports 30 fps, but that cadence describes presentation timestamps. It does not imply 30 distinct source views. The cut combined long-hold Software WebKit recordings, 124-pixel-wide route crops, animated stills, and captures with very different camera positions. At a −56 dB comparison threshold, frame analysis found 15 completed holds totaling 10.70 seconds. The longest measured hold was 1.93 seconds. A gameplay notice remained visible in the Platte sequence. The lower flyway cuts and Lodge stacks broke into short, unrelated views. Shot changes and uneven framing also made the repeated captions harder to follow. [Whole-film contact sheet](evidence/first-impressions/original-contact.jpg) · [Original encode](evidence/first-impressions/original-encoding.json) · [Freeze detection](evidence/first-impressions/original-freezes.txt)

There was a separate playback risk. The browser initialized the game, renderer and title resources before showing the intro. In a mobile-shaped Chromium run of the published artifact, 236 of 892 video frame opportunities were dropped at the 29.5-second observation. This was a shared software test, and the counter does not establish the owner’s specific Safari failure. A revised encode alone would leave the baked-in holds and unstable framing in place.

## Reconstructed film

The 32-second replacement opens on a held camera move through the Gulf marsh, follows a fitted Labrador under the Cypress canopy, traces the lower flyway with actual scenery and waterfowl, passes the Platte crane migration, visits the five Lodges, and arrives in Canada. The final obstacle scene uses guided controls through the existing seed 7 Gauntlet handoff. A single portrait and closing invitation complete the cut. All 15 territories appear as real scenery, including the field-map plates. The two Lodge views show the actual rooms with their earned display fixtures.

The capture driver asks the existing renderer to draw individual timeline frames. It waits for ready terrain before exporting each frame. The script counts the frames for each take and the editor rejects a short source instead of padding the take with a final frame. The two map compositions use the existing route and stop order. The pre-rendered title stays on one subject, with fewer captions across the sequence. The 1080 × 1920 master preserves crisp lettering. The installed 720 × 1280 H.264 Main level 3.1 delivery uses 960 frames at 30 fps with stereo AAC-LC at 48 kHz. The Pages build contains 35.78 MB of files. The required offline game accounts for 21.82 MB and the optional film adds 13.75 MB. The downloadable 51.11 MB master is review-only. Both encodes decoded completely in the toolchain. The same repeated-frame check found only the intentional map holds. [Mobile encode](evidence/first-impressions/encoding-mobile.json) · [Packaging check](evidence/first-impressions/package-verification.json)

The new six-eight cue uses recorded steel-string guitar, banjo, bass and low percussion from the cleared game bank. An acoustic overlap-add layer carries the longer chords. Creek, Canada goose and crane sounds use the existing credited recordings. The opening and resolution use the same motif. [Asset and audio credits](ASSET_LICENSES.md) · [Reproduction and shot evidence](evidence/first-impressions/REVIEW.md)

## Launch and recovery

On a fresh device the film opens before the game module creates a renderer. Skip and the field guide exit are immediately available. The verified game download and optional film are independent. The film starts muted once the delivery is verified, and sound still requires the player’s gesture. Reduced motion opens on a still and waits for Play. When backgrounded, playback pauses and mutes. Foregrounding leaves it paused.

The app releases the movie URL and video source before loading or returning to the game. Settings replay suspends game rendering and sound while the movie is open. A media failure or sustained first-launch stall returns to the static title. An interrupted optional download can be retried or skipped. A versioned device preference prevents repeated auto-presentation. Existing saves and the original viewing preference qualify for a single optional title offer. Game updates continue to respect open films and active or paused hunts.

## Visual quality pass

The new title keeps Hunt prominent and hides the player identity and XP strip on a fresh profile. Established destinations, returning-player records and settings remain available. The terrain pass softens the repeating water highlight without changing the shoreline geometry, crossing footprint, trail layout or Gauntlet collision. The evidence register includes matched Gulf Coast, Platte and Foothills frames, plus matched Cypress frames for the three fixed graphics presets. More varied trail surfaces, organic shoreline geometry and less angular alpine ridges remain open.

## Automated and simulation checks

All 272 regression tests passed during implementation. The three historical signed replays reproduced the archived results, and seed 7's one-hour Gauntlet fingerprint matched. Guided scenarios ran from 10:35 through 120 minutes across multiple seeds. The full six-seed comparison reproduced all 1,800 archived rows. Each measured first 15-second Endless window still had 28 modeled minimum actions and the mean longest stationary opportunity was approximately 1.55 seconds. Scripted routes establish mechanical compatibility. Human difficulty and reaction time remain owner and beta checks.

[Difficulty comparison](evidence/first-impressions/difficulty-comparison.json) · [Timed stress simulations](evidence/first-impressions/deterministic-stress.json) · [Signed replays](evidence/first-impressions/historical-replays.ndjson)

## Browser playback and update checks

Chromium was checked at 320 × 568, 390 × 844 and 430 × 932. First playback was observed before the renderer loaded. Immediate Skip, mid-film Skip, full playback, silent playback, a sound gesture, offline Settings replay, reduced motion, unloading the source, a background-style suspend and the handoff into Hunt all ran against the application. The published build upgraded after an interrupted required download, and the two stored fixture profiles matched byte for byte afterward. The optional film completed after retrying an interrupted transfer. An individual incomplete film is fetched again and verified as a whole.

An explicit invalid video payload exercised the decoder path. Testing revealed that changing a `preload=none` source alone did not start decoding. The revised check actually starts that decoder. The player now handles both the native media error and an unsupported playback rejection, with a startup watchdog. The test reached the static title with the video source released. [Decoder fallback](evidence/first-impressions/browser/decoder-fallback/decoder-fallback-title.jpg)

Shared software Chrome completed the new full edit at 390 × 844. In that run it recorded 217 dropped frames out of 891 frame opportunities near the end. The later fallback/replay pass under less contention recorded 2 out of 132. The browser numbers vary with concurrent software rendering. The encoded holds are a separate measurement. Linux WebKit stopped during the first-playback path. Both files also failed in a standalone Blob video check on the same host. Safari playback and hardware decoder performance remain open for iPhone review. [Linux WebKit attempt](evidence/first-impressions/browser/webkit-attempt.json)

The browser measured roughly 4.3 to 12.4 seconds from opening Settings replay through 0.2 seconds of playback. That interval includes UI navigation and, on cold paths, downloading and verifying the film. The 390 × 844 completed playback showed zero `waiting` events after startup. The induced-fallback/replay pass showed one. Its browser JavaScript heap samples were 25.0 MB before playback, 42.8 MB during and 21.6 MB afterward. The game releases the video source and object URL. The JavaScript counters exclude native decoder surfaces and GPU memory. Acoustic timing is encoded with the edit and the delivery measured −17 LUFS integrated with a −4 dB true peak. Check sound, time to first picture and visible skips on a physical iPhone.

In the published-build comparison, 14 changed files accounted for 1.48 MB of changed required bytes and 15.25 MB including the optional film. The measured transfer estimates are uncompressed changed manifest assets. Actual transfer can vary with compression and the browser cache.

[320 × 568 run](evidence/first-impressions/browser/chromium-320/result.json) · [390 × 844 run](evidence/first-impressions/browser/chromium-390/result.json) · [430 × 932 upgrade](evidence/first-impressions/browser/chromium-430/result.json) · [Decoder retest](evidence/first-impressions/browser/decoder-fallback/result.json)

## Application interaction and repeat resources

Ordinary Hunt with a connection, offline Hunt, pause and resume, and Play Again reported `migration-30-gauntlet-1`. The menu review visited Lodge, Trophy Room, Field Honors, Career, Kennel, Journal, Worldwide Camp, Settings, feedback and the guide. The share preview rendered from a real offline Hunt Over result. The application tests used an isolated fixture profile and local service responses.

Four accelerated short hunts each settled at 47 geometries, 12 textures and 19 programs. Two guided medium hunts each settled at 78 geometries, 13 textures and 24 programs. An earlier medium attempt only reached 23.75 simulated seconds inside the two-minute test budget under contention. The completed retest allowed more wall time and used the same game clock, graphics preset and resource checks. These measurements leave native restart presentation, fern preparation and longer wildlife-residency behavior open.

[Mobile menu review](evidence/first-impressions/REVIEW.md#application-captures-and-defect-register) · [Short restart test](evidence/first-impressions/gameplay/restarts-short.json) · [Medium restart test](evidence/first-impressions/gameplay/restarts-medium.json) · [Required and optional update bytes](evidence/first-impressions/upgrade-byte-counts.json)

## Continuous offline renderer run

Seed 7 reached **10:35.167**, covered all 15 territories and ran **3:05.167** of Endless. The 320 × 568 Chromium Low run used 869 guided inputs and took 18:37 of wall time including setup. The same browser context played the newly encoded film, sought to the end and confirmed that the video source was removed before starting the isolated offline harness. The full-film playback and ordinary Hunt handoff were exercised separately. The soak used local build `2424e5a` with the same delivery and game code as the draft. The decoder fallback follow-up was tested in another build.

| Measurement | Accelerated software run | Previous RC.12.2 software run |
| --- | ---: | ---: |
| Peak geometries / textures | 108 / 14 | 108 / 14 |
| Peak draw calls / triangles | 77 / 201,260 | 78 / 203,420 |
| Shader programs at finish | 30 | 30 |
| Average CPU / presentation interval | 13.30 / 374.65 ms | 12.21 / 387.08 ms |
| Worst CPU / presentation interval | 5,573.0 / 8,358.4 ms | 5,916.5 / 5,928.1 ms |
| Presentation intervals above 20 / 33.3 / 50 ms | 2,643 / 2,616 / 2,581 | 2,496 / 2,475 / 2,441 |
| Startup readiness / first-frame submission | 12,424.1 / 1,064.9 ms | 8,800.5 / 2,519.2 ms |

The unchanged 130-geometry gate passed. The precise clock recorded zero discarded samples in this run. Its callback sampling is different from the previous harness, and host contention and automation affected wall-clock measurements. The long intervals are real software observations. Native frame pacing, sustained performance and restart presentation remain open. The final Low snapshot reported seven decoded audio buffers (12.54 MB), zero active voices and zero resident wildlife rigs. Its 17 rig fallbacks were classified as battery saver. This run does not verify wildlife residency on High or reproduction of the native fern interruptions.

[Rendered run metrics](evidence/first-impressions/gameplay/offline-soak.json) · [Resource timeline](evidence/first-impressions/gameplay/resource-curve.json) · [All 15 territory captures](evidence/first-impressions/gameplay/territory-contact.jpg) · [First 15 seconds of Endless](evidence/first-impressions/gameplay/endless-15.jpg) · [10:35 capture](evidence/first-impressions/gameplay/soak-finish.jpg) · [Prior renderer run](GREAT_MIGRATION_REPORT.md)

## Pre-beta and native checks

Do not begin independent recruitment before owner approval of the replacement. On an iPhone, verify the release and existing profile, watch the whole film with sound, and repeat with Reduce Motion and the silent switch. Test immediate and mid-film Skip, background/foreground behavior, Settings replay, and replay from airplane mode after saving the movie. Begin a hunt directly from the title. Check all five navigation destinations, offline Hunt, Play Again, rapid short restarts, Canada and the first 15 seconds of Endless. Review swipe response, hazard readability, battery and heat. Export device diagnostics using the existing opt-in route if needed.

For the private beta, begin with a new install and let the player find Hunt, understand the first death, and choose whether to replay without instruction. Ask them to find a Lodge requirement, equip a vest, view a wildlife discovery, share an accomplishment and reopen offline. Time each task and record requests for help. Compare survival by prior experience, including the first 15 seconds of Endless. Ask what they remembered from the opening, where it interrupted their goal, what was unclear and whether they felt in control. Use anonymous manual observation and optional authorized feedback. [Independent review protocol](PROVING_GROUNDS_PROTOCOL.md) · [Roadmap](MASTER_ROADMAP.md)

## Rollback and production

Export local saves from Settings before a rollback. The archived Pages artifact comes from the published `6957665` deployment, verified against every content digest. Restore the prior pack and worker together through the approved Pages process, verify the manifest, then confirm an existing save and solo offline start. The extra viewing preference is independent of the save schema and is ignored by the earlier release. Worldwide remains closed. The draft makes no production activation, reset or backend changes.

[Prior artifact](evidence/first-impressions/great-migration-6957665.tar.gz) · [Manifest](evidence/first-impressions/great-migration-6957665-manifest.json) · [SHA-256](evidence/first-impressions/rollback.sha256)
