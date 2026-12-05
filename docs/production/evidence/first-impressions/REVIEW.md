# First Impressions review package

[Published RC.12.2 film](https://raw.githubusercontent.com/bladunk/Retriever-Run/f632142964097b72696709ffd4ac5d3857b0e0a0/public/cinematic/great-migration-1.mp4) · [Replacement mobile film](https://raw.githubusercontent.com/bladunk/Retriever-Run/99343141708d6da609027b6d3c5e5cac94d8f870/public/cinematic/first-impressions.mp4) · [1080-class replacement master](first-impressions-master.mp4)

## Editorial and visual review

[Replacement contact sheet](replacement-contact.jpg) · [Exact shot timings](shots.json) · [Timed source takes](takes.json) · [720p encode](encoding-mobile.json) · [1080p encode](encoding-master.json) · [Loudness](audio-loudness.txt)

Both deliveries decoded from beginning to end using FFmpeg with fatal decode errors enabled. The repeated-frame detector flagged only the two intentionally held map pages in the replacement at the published cut’s sensitivity. [Replacement detection output](replacement-freezes.txt)

| Time | Screen | Actual source |
| --- | --- | --- |
| 0:00–0:03.70 | The Gulf Coast | Settled Gulf Coast Marsh dawn tracking take |
| 0:03.70–0:07.50 | The southern wetlands | Fixed-frame Cypress tracking take, Marsh Green Field Vest and Brass Buckle Collar |
| 0:07.50–0:10.80 | The lower flyway | Mississippi Delta, Arkansas Flooded Timber and Ozark River Country, plus the moving Wood Duck in Flooded Timber. The map uses the game route points. |
| 0:10.80–0:14.40 | Along the Platte | Actual sandhill crane encounter at Platte River Valley, with Midwest Farm Country, Nebraska Sandhills, Dakota Prairie Potholes and Northern Dakota Wetlands imagery |
| 0:14.40–0:17.13 | A place to come home to | Actual fixtures for Hunting Shack, Retriever’s Cabin and Waterfowl Lodge |
| 0:17.13–0:19.83 | A lifetime in the field | Actual Flyway Estate and Master Hunter’s Lodge fixtures and the installed crest artwork |
| 0:19.83–0:22.80 | North into Canada | Manitoba Marshlands, Saskatchewan Parklands, Canadian Boreal Forest and Canadian Rocky Mountain Foothills imagery, and the final map waypoint |
| 0:22.80–0:24.17 | Under the northern lights | The existing Divide aurora scene in the Foothills |
| 0:24.17–0:27.50 | Into Endless | Actual Canadian Mountain Wilderness and first Gauntlet obstacles under guided inputs, seed 7 beginning from the 449-second practice position |
| 0:27.50–0:32.00 | Retriever Run · The Great Migration | Rendered Labrador with Master Gun Dog Vest and Master’s Leather Collar, followed by the final invitation |

The neutral start for the guided clip was found from the current Gauntlet reference path. The test issues actual inputs in a practice session, runs the authoritative physics, and samples the production renderer. The source images in the field maps are genuine release-evidence captures. Lodge frames show actual room art and installed fixture displays without app chrome. The soundtrack and credits are in the [asset ledger](../../ASSET_LICENSES.md#rc122a--first-impressions).

## Reproduce

Use Node 22+, Playwright Chromium, FFmpeg, Python with Pillow, NumPy and SciPy, and the Liberation Serif and DejaVu Sans faces. Install project dependencies with `npm ci`.

1. Run `npm run build -- --mode art-studio --outDir /tmp/fi-studio`.
2. Run `node scripts/first-impressions/capture.mjs /tmp/fi-studio /tmp/fi-takes marsh cypress cranes woodduck aurora`, then `FILM_CAPTURE_FPS=24 node scripts/first-impressions/capture.mjs /tmp/fi-studio /tmp/fi-takes portrait`. If using an installed build of Chromium set `RETRIEVER_CHROMIUM` to its path. This command captures numbered frames using an isolated Art Studio API. Individual takes can be selected by name.
3. Run `CINEMATIC_TAKES=lodge-1,lodge-2,lodge-3,lodge-4,lodge-5 node scripts/cinematic/capture.mjs /tmp/fi-studio /tmp/fi-lodges` to export the actual Lodge display planes.
4. Run `FIELD_BUILD=dist FIELD_QA_OUTPUT=/tmp/fi-takes/challenge node scripts/phase-three-browser.mjs chromium cinematic-motion gauntlet low film-capture` against a built release. Set `FIELD_CHROMIUM` for an installed executable.
5. Run `python scripts/first-impressions/edit.py /tmp/fi-takes /tmp/fi-lodges /tmp/fi-edit`. The editor writes the master under the edit directory and the mobile delivery and poster under `public/cinematic/`.
6. Build and verify with `npm run build` and `npm run verify:production`. Use `node scripts/cinematic/browser.mjs chromium 390x844 dist qa-output/first-impressions` for app playback. Set `FIRST_WATCH=1 FULL_FILM=1 APP_AUDIT=1` for the extended sequence.

## Original defects

[Original frames throughout the published cut](original-contact.jpg) · [Timing and codec](original-encoding.json) · [Frame hold observations](original-freezes.txt) · [Published app playback sample](original-playback.json)

| Severity | Evidence and disposition |
| --- | --- |
| Major | Baked repeats, crop quality and the stray Platte notice were visible in the published file. Fixed-frame captures, settled coverage and a new edit replace those sources. |
| Major | Fresh playback previously overlapped live game startup. The new first-launch player appears before renderer initialization and pauses rendering on later replays. |
| Moderate | Frequent old captions competed with consecutive place cuts. The reconstruction groups territories by leg of the journey and holds the lead Labrador and the final title longer. |
| Moderate | Wet crossings could show a bright repetitive reflection under shallow viewing angles. The rendering pass softens the specular contribution while retaining the readable bank and collision footprint. |
| Remaining | Hard shore geometry and alpine silhouette styling need separate art refinement. Native weather, hazard readability and Safari playback remain owner acceptance items. |

## Game and rollback evidence

[Deterministic stress runs](deterministic-stress.json) · [Six-seed difficulty comparison](difficulty-comparison.json) · [Historical signed replay reproduction](historical-replays.ndjson) · [Verified prior release manifest](great-migration-6957665-manifest.json) · [Rollback archive checksum](rollback.sha256)

## Application captures and defect register

[Menu contact sheet](menu-audit.jpg) · [Title](browser/chromium-390/title.jpg) · [Trophy Room](browser/chromium-390/collection.jpg) · [Field Honors](browser/chromium-390/trophies.jpg) · [Career](browser/chromium-390/career.jpg) · [Kennel](browser/chromium-390/kennel.jpg) · [Journal](browser/chromium-390/journal.jpg) · [Worldwide Camp](browser/chromium-390/worldwide.jpg) · [On-device guide](browser/chromium-390/visual-guide.jpg) · [Hunt Over](browser/chromium-390/hunt-over.jpg) · [Settings](browser/chromium-390/settings.jpg) · [Player feedback dialog](browser/chromium-390/feedback.jpg) · [Offline share image](browser/chromium-390/share-preview.jpg)

[Hunting Shack](lodges/lodge-1.jpg) · [Retriever’s Cabin](lodges/lodge-2.jpg) · [Waterfowl Lodge](lodges/lodge-3.jpg) · [Flyway Estate](lodges/lodge-4.jpg) · [Master Hunter’s Lodge](lodges/lodge-5.jpg)

| Area | Finding | Status |
| --- | --- | --- |
| Fresh title | Identity, rank and an XP prompt competed with Hunt before the first completed run. | Fresh rank and identity strip suppressed. The first-use priority is Hunt and the existing destinations. |
| Film and download failures | The presentation needed a clean way into the game both before a download and after a decode failure. | Core and film installed independently. First launch exercises Skip and the decoder fallback. |
| Lodge and career | Existing earned displays and secondary detail screens have clear purposes. Deeper career and inventory details still involve scrolling. | Retained during this pass. Review first-time discoverability in the uncoached tasks. |
| Worldwide and feedback | The fixture build shows unconfigured Worldwide service and locally opened feedback. | Backend behavior stays owner-controlled. The fixture used neither public ranking submission nor a feedback send. |
| Water, trails and mountains | The most distracting repeating water glints were softened. Straight bank sections and the sharper alpine ridges are still visible. | Shader-only correction. The three paired captures below use seed 7 and identical Low graphics, route camera and territory checkpoints. |

[Gulf Coast before](water/before/gulf-15.jpg) · [Gulf Coast after](water/after/gulf-15.jpg)
[Platte River before](water/before/platte-15.jpg) · [Platte River after](water/after/platte-15.jpg)
[Foothills before](water/before/foothills-15.jpg) · [Foothills after](water/after/foothills-15.jpg)

The Cypress captures use the same seed and checkpoint in three fixed graphics presets. These are visual spot checks. [Low](gameplay/presets/low-cypress.jpg) · [Balanced](gameplay/presets/balanced-cypress.jpg) · [High](gameplay/presets/high-cypress.jpg) · [Capture state](gameplay/presets/report.json)

## Territory review at running speed

The gallery samples one checkpoint per territory from the same continuous Low graphics run. HUD visibility was disabled for these reference frames. The guided run used seed 7. [All 15 territory frames](gameplay/territory-contact.jpg)

| Area | Review observation |
| --- | --- |
| Gulf Coast, Mississippi Delta | Minor. Dawn and the wetland horizons read clearly. Straight sections still make the path and some channels look uniform. |
| Cypress Swamp, Arkansas Flooded Timber | Satisfactory in this sample. Canopy, color and depth distinguish the two forests. The original artwork remains in place. |
| Ozark, Platte, Northern Dakota, Manitoba | Moderate. Long bank edges in the selected views still look parallel to the trail. Reflections changed. Bank geometry remains a separate art task. |
| Farm Country, Sandhills, Prairie Potholes | Minor. Field structures and landforms establish each region. Repeated ground patterns are still visible on the forward trail. |
| Saskatchewan Parklands, Boreal | Satisfactory in the selected views. The aspen foliage and conifer canopy distinguish the regions. |
| Foothills, Mountain Wilderness | Moderate. Evergreen and snow transitions are clear, with visible sharp ridges and parallel shorelines. Native contrast in bright snow and during weather remains open. |

These captures document the views used for comparison. They cannot establish when a human player will recognize a hazard.

[Offline rendered run](gameplay/offline-soak.json) · [Resource timeline](gameplay/resource-curve.json) · [Endless entry](gameplay/endless-0.jpg) · [At +15 seconds](gameplay/endless-15.jpg) · [At +30 seconds](gameplay/endless-30.jpg) · [At +60 seconds](gameplay/endless-60.jpg) · [At +150 seconds](gameplay/endless-150.jpg) · [10:35 capture](gameplay/soak-finish.jpg)

To reproduce the continuous run with the deployed-style build and optional film available:

```sh
FIELD_BUILD=dist FIELD_QA_OUTPUT=/tmp/fi-route node scripts/phase-three-browser.mjs chromium   soak gauntlet offline precise fast fast-long low small after-cinematic jpeg   territory-evidence gauntlet-evidence clean-scenes seconds=635
```
