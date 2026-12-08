# The Wilderness Awaits review package

[Completed 44-second film](../../../../public/cinematic/wilderness-awaits.mp4) · [Published Director’s Cut](https://raw.githubusercontent.com/bladunk/Retriever-Run/e89d42ba608a7a5f5f7cce726902890aba0f522a/public/cinematic/directors-cut.mp4) · [Release report](../../WILDERNESS_AWAITS_REPORT.md)

## Shot inventory

| Time | Subject | Source and movement | Sound cue |
| --- | --- | --- | --- |
| 0:00–0:04.80 | Dawn in the southern marsh | [Original marsh matte](source/marsh.png), perspective drift, localized moving water and distant passing waterfowl. | Quiet water, a distant goose and low bowed strings. |
| 0:04.80–0:10.40 | The companion | [Original Cypress Labrador matte](source/companion.png). A small camera move holds the planted subject and lets close reeds and the reflected water vary. | Guitar enters and the violin states the theme. |
| 0:10.40–0:13.20 | Into Cypress | [Actual gameplay](cypress-run-source.json), guided Gauntlet seed 11 at 45.5 game seconds. One accepted movement across the continuous take. | Guitar and strings continue the phrase. |
| 0:13.20–0:18.50 | The Platte | [Original braided-river matte](source/cranes.png). Authored crane silhouettes cross at a distance with phased wingbeats and staggered depths. | Recorded sandhill crane calls and the melody’s answer. |
| 0:18.50–0:23.70 | The Flyway | [Natural Earth relief projection](source/atlas.jpg). The route lights its 15 waypoints in actual territory order. | Strings spread across the stereo image as the route turns north. |
| 0:23.70–0:30.60 | Earn your legacy | Fitted Cypress canvas vest and collar, Master Hunter bandana, all five actual Lodges, earned mallard decoy and Master Hunter crest. Lateral drift and warm hearth light connect the room cuts. | The cello accompanies the recorded acoustic theme. |
| 0:30.60–0:34.70 | Canadian frontier | [Original glacial lake matte](source/boreal.png). Close fir and shore layers frame the water and lit ridges. | The melody returns in the high violin above moving water. |
| 0:34.70–0:38.60 | The Gauntlet | [Actual gameplay](gauntlet-source.json), guided seed 7 starting at 449 game seconds. Six accepted inputs spanning the 7:30 Endless boundary. | Short rhythmic passage into the final cadence. |
| 0:38.60–0:44.00 | The wilderness awaits | [Original summit matte](source/summit.png). Rear-view Labrador, foreground ridge, lake, clouds and title. | The musical figure resolves over D major. |

[Art and recording licenses](../../ASSET_LICENSES.md#rc123a--the-wilderness-awaits)

## Internal revision

The [rough cut contact sheet](rough-contact.jpg) covers the entire first edit. Its three quick gear cuts were crowded, the Trophy Room objects read as overlays, the gameplay identifier lost contrast on snow and the closing wordmark sat too close to the edges. The final edit gives the wardrobe cut a common sightline and dissolve, puts the mallard and the crest on physical surfaces, strengthens the two short gameplay captions and opens the title margins. Both films use the same underlying game mechanics. The new comparison includes the production film’s representative sections and the new delivery’s high-resolution frames.

## Before and after

[Marsh and Labrador](comparison/01.jpg) · [Wildlife and expedition atlas](comparison/02.jpg) · [Lodge and northern frontier](comparison/03.jpg) · [Gauntlet and title](comparison/04.jpg) · [Final film contact sheet](final-contact.jpg)

[Full-resolution opening](frames/marsh.jpg) · [Cypress Labrador](frames/companion.jpg) · [Braided Platte](frames/cranes.jpg) · [Completed atlas](frames/atlas.jpg) · [Final Lodge](frames/lodge-5.jpg) · [High country](frames/boreal.jpg) · [Gameplay](frames/gauntlet.jpg) · [Closing frame](frames/summit.jpg)

[Source cadence](source-cadence.json) · [Output presentation timestamps](cadence-report.json) · [Map motion](atlas-motion.json) · [Canonical route order](route-order.json) · [Delivery specifications](encoding.json) · [Loudness](loudness.txt) · [Release payloads](package.json)

## Reproduce the final master

Python needs Pillow, NumPy and SciPy. The shell examples use FFmpeg with libx264, URW Base35 C059 and DejaVu fonts, and the repository’s Playwright Chromium. Use the stored plates and projected atlas. To recreate the atlas from original data, download the [Natural Earth NE1 50m raster](https://naturalearth.s3.amazonaws.com/50m_raster/NE1_50M_SR_W.zip) and run `python scripts/wilderness-awaits/relief.py NE1_50M_SR_W.zip atlas.jpg`.

```sh
npm ci
npm run build
FIELD_BUILD=dist FIELD_QA_OUTPUT=/tmp/rr-wilderness-takes/run node scripts/phase-three-browser.mjs chromium cinematic-motion gauntlet low film-capture portrait-film film-fps=30 seed=11 from-seconds=45.5 seconds=2.8
FIELD_BUILD=dist FIELD_QA_OUTPUT=/tmp/rr-wilderness-takes/gauntlet node scripts/phase-three-browser.mjs chromium cinematic-motion gauntlet low film-capture portrait-film film-fps=30 seed=7 from-seconds=449 seconds=3.9
python scripts/wilderness-awaits/score.py /tmp/rr-wilderness-score.wav
python scripts/wilderness-awaits/edit.py docs/production/evidence/wilderness-awaits/source /tmp/rr-wilderness-takes /tmp/rr-wilderness-score.wav /tmp/rr-wilderness-master.mp4 --mode master
```

Use `--mode delivery` for the shipping encode and `--mode stills` to generate the full-resolution representative frames. The Master mode uses a higher quality quantizer at the same 1080 × 1920 resolution and 30 Hz frame clock. The capture harness uses practice saves and fixed seeds. It never needs a connected account. Original art remains cinematic-only.

## Offline renderer evidence

[Same-document 10:35 result](gameplay/result.json) · [Resource samples](gameplay/resources.json) · [Cypress Swamp](gameplay/journey-cypress.jpg) · [Manitoba Marshlands](gameplay/journey-manitoba.jpg) · [Canadian Boreal Forest](gameplay/journey-boreal.jpg) · [Canadian Mountain Wilderness](gameplay/journey-mountain.jpg) · [All territory captures](gameplay/) · [Endless at 15 seconds](gameplay/endless-15.jpg) · [Finish](gameplay/soak-finish.jpg)

## Browser verification

[Immediate Skip](playback/chromium-390/auto-immediate-skip.jpg) · [Offline automatic playback](playback/chromium-390/offline-automatic.jpg) · [Watch Intro after skipping](playback/chromium-390/title-after-skip.jpg) · [After ten replays](playback/chromium-390/title-after-repeated-replays.jpg) · [After a hunt](playback/chromium-390/title-after-hunt.jpg) · [After full natural completion](playback/chromium-430/title-after-completion.jpg) · [After a decode error](playback/chromium-320/title-after-decode-error.jpg)


```sh
npm test
npm run verify:production
APP_AUDIT=1 REPLAYS=10 node scripts/directors-cut/browser.mjs dist /tmp/rr-wilderness-browser 390x844
FILM_FAULTS=1 REPLAYS=2 node scripts/directors-cut/browser.mjs dist /tmp/rr-wilderness-faults 320x568
mkdir -p /tmp/rr-published-director
tar -xzf docs/production/evidence/wilderness-awaits/directors-cut-f557fd9.tar.gz -C /tmp/rr-published-director
APP_AUDIT=1 FULL_FILM=1 AUTOPLAY_DENIAL=1 REPLAYS=1 node scripts/directors-cut/browser.mjs dist /tmp/rr-wilderness-upgrade 430x932 /tmp/rr-published-director
FIELD_BUILD=dist FIELD_QA_OUTPUT=/tmp/rr-wilderness-hunt node scripts/phase-three-browser.mjs chromium soak gauntlet offline precise fast fast-long low small after-cinematic whole-film same-document jpeg territory-evidence gauntlet-evidence clean-scenes seconds=635
```

[Verified previous release artifact](directors-cut-f557fd9.tar.gz) · [Manifest](directors-cut-f557fd9-manifest.json) · [Archive digest](rollback.sha256)
