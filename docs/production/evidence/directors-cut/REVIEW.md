# Director’s Cut review package

[Previous 32-second film](https://raw.githubusercontent.com/bladunk/Retriever-Run/99343141708d6da609027b6d3c5e5cac94d8f870/public/cinematic/first-impressions.mp4) · [Director’s Cut mobile release](https://raw.githubusercontent.com/bladunk/Retriever-Run/e89d42ba608a7a5f5f7cce726902890aba0f522a/public/cinematic/directors-cut.mp4) · [Release report](../../DIRECTORS_CUT_REPORT.md)

[Portrait master](directors-cut-master.mp4) · [Final contact sheet](final-contact.jpg) · [Previous contact sheet](previous-contact.jpg) · [Launch image](launch-image.jpg) · [Delivered encode](mobile-encoding.json) · [Master encode](master-encoding.json) · [Sound measurements](loudness.txt)

## Studies and editorial choices

| Study | Asset and approach | Decision |
| --- | --- | --- |
| Sporting Adventure | Gulf Coast tracking followed by the fitted Labrador in real Cypress scenery. | Establish the Labrador relationship and movement early. The original tight framing was too close for the running take. |
| Sporting Legacy | Real Lodge plates in the same frame, with room names and rank markings. | Keep the matched frame and use it after the journey. The audience first needs to understand who is traveling. |
| Expedition | Animated tracing of the 15 real gameplay destinations on its schematic continental route. | Set aside one legible map section. It replaces the several competing pages of photos. |

[Adventure](concepts/concept-a-sporting-adventure.mp4) · [Legacy](concepts/concept-b-sporting-legacy.mp4) · [Expedition](concepts/concept-c-expedition.mp4)

## Shot inventory

| Time | Subject | Provenance |
| --- | --- | --- |
| 0:00–0:04.00 | At first light | Gulf Coast Marsh. Clean Art Studio shoreline camera at dawn. Creek and distant goose. |
| 0:04.00–0:08.50 | A faithful companion | Actual Labrador gallop and Marsh Green Field Vest with Brass Buckle Collar in Southern Cypress Swamp. Wider camera moves with the dog. |
| 0:08.50–0:12.00 | Cranes | Sandhill cranes in Platte River Valley, rendered with the game’s existing stylized animals and a controlled close camera. |
| 0:12.00–0:17.50 | From marsh to mountain | The map traces the order of all 15 in-game territories. Timing, contours and labels are editorial illustrations. The route depicts a fictional game journey. |
| 0:17.50–0:23.17 | A place to come home to | Actual Hunting Shack, Retriever’s Cabin, Waterfowl Lodge, Flyway Estate and Master Hunter’s Lodge fixtures. |
| 0:23.17–0:26.92 | The Canadian Rockies | Art Studio tracking through Canadian Mountain Wilderness. |
| 0:26.92–0:30.42 | The Gauntlet | Real production renderer and controls crossing the Endless handoff. Guided seed 7, beginning at 449 seconds of game time. |
| 0:30.42–0:35.50 | The title and invitation | Actual seated Labrador with Master Gun Dog Vest and Master’s Leather Collar, in the mountain terrain. Original title typography and the score’s resolution. |

[Timed source inventory](shots.json) · [Licensing](../../ASSET_LICENSES.md#rc123--the-directors-cut) · [Music source notes](../../../../scripts/directors-cut/audio/SOURCE.md)

## Reproduce the capture and edit

Install project packages. The media workflow requires Playwright Chromium, FFmpeg, Python with Pillow, NumPy and SciPy, and Liberation and DejaVu fonts. Use `RETRIEVER_CHROMIUM` and `FIELD_CHROMIUM` for an explicitly installed executable. Studio and the guided capture are local-only and use isolated review data.

```sh
npm run build -- --mode art-studio --outDir /tmp/rr-director-studio
node scripts/directors-cut/capture.mjs /tmp/rr-director-studio /tmp/rr-takes dawn companion crane-close alpine portrait
FIELD_BUILD=dist FIELD_QA_OUTPUT=/tmp/rr-takes/challenge node scripts/phase-three-browser.mjs chromium cinematic-motion gauntlet low film-capture
python scripts/directors-cut/edit.py /tmp/rr-takes /tmp/rr-master
```

The guided scene needs a previously built release. The movie is optional in the app, and the capture harness uses a separate practice entry. Capture `cypress` as an additional take to reproduce the three alternate treatments using the editor’s `--studies` option. The selected edit and the three review studies are separate outputs. Select the final encode from the primary asset path above. The editor reads the clean Lodge captures in this evidence directory. To recapture the Lodge plates, run the command below and replace those five evidence files. The capture waits for decoded room and exhibit images, then moves the actual display layers onto a fixed capture plane without the app controls.

```sh
CINEMATIC_TAKES=lodge-1,lodge-2,lodge-3,lodge-4,lodge-5 node scripts/cinematic/capture.mjs /tmp/rr-director-studio /tmp/rr-lodge-plates
```

## Verified rollback

The archive contains the previously published build and matching worker for RC.12.2a `065a65d`. All 320 release-manifest entries were verified before packaging. Export saves privately before an owner-approved deployment rollback. [Archive](first-impressions-065a65d.tar.gz) · [SHA-256](rollback.sha256) · [Manifest](first-impressions-065a65d-manifest.json) · [Launch procedure](../../LAUNCH_RUNBOOK.md)


## Opening page and app evidence

[Immediate Skip](browser/chromium-390/auto-immediate-skip.jpg) · [Watch Intro after Skip](browser/chromium-390/title-after-skip.jpg) · [After natural completion](browser/chromium-390/title-after-completion.jpg) · [After ten replays](browser/chromium-390/title-after-repeated-replays.jpg) · [After a hunt](browser/chromium-390/title-after-hunt.jpg) · [Offline automatic playback](browser/chromium-390/offline-automatic.jpg) · [Retry after decode error](browser/chromium-320-runtime/title-after-decode-error.jpg)

[Hunt Over](browser/chromium-390/hunt-over.jpg) · [A real offline share preview](browser/chromium-390/offline-share.jpg) · [Kennel](browser/chromium-390/data-entrykennel.jpg) · [Lodge](browser/chromium-390/open-lodge.jpg) · [Trophy Room](browser/chromium-390/trophies.jpg) · [Field Honors](browser/chromium-390/collection.jpg) · [Career](browser/chromium-390/career.jpg) · [Journal](browser/chromium-390/data-entryjournal.jpg) · [Migration map](browser/chromium-390/migration.jpg) · [Worldwide](browser/chromium-390/open-worldwide.jpg) · [Settings](browser/chromium-390/settings.jpg) · [Field guide](browser/chromium-390/tutorial.jpg) · [Feedback](browser/chromium-390/feedback.jpg)

| Severity | Finding | Status |
| --- | --- | --- |
| Blocking | A prior view hid the only title-level replay action. | The preference gate is gone. The real title was checked after each of ten replays, Skip, natural completion, menu navigation and a hunt. |
| Major | The workprint’s room crop admitted dialog controls on two tiers. | The final footage uses a clean capture plane with the applied exhibit layers. |
| Major | Optional media failure must leave a usable game. | Download and decode interruption tested. The title has a retry action and availability message. |
| Moderate | Braided water highlights and repeated diagonal trail patches stood out at a low camera height. | Adjusted rendering only. Angular banks, some repeated textures and alpine silhouette work are still visible. |
| Pending | Native Safari, physical readability, animation, battery and native resource stability. | Owner check required. Linux WebKit timed out before its first video frame. The standalone decoder returned media error 4. |

## Matched water and trail evidence

The baseline is the published First Impressions water pass. The candidate uses 390 × 844, the same Low preset, seed 7 and the same 15-second regional checkpoints. The narrow strip highlights in the Gulf and Platte are reduced close to the banks. Grass and gravel patterns vary across the trail surface. Visible straight bank geometry and stable obstacle footprints account for some remaining straight edges.

| Location | Published First Impressions | Director’s Cut |
| --- | --- | --- |
| Gulf Coast Marsh | [Previous](../first-impressions/water/after/gulf-15.jpg) | [Candidate](environment/gulf-15.jpg) |
| Platte River Valley | [Previous](../first-impressions/water/after/platte-15.jpg) | [Candidate](environment/platte-15.jpg) |
| Canadian Rocky Mountain Foothills | [Previous](../first-impressions/water/after/foothills-15.jpg) | [Candidate](environment/foothills-15.jpg) |

[Actual 3.5-second guided Gauntlet clip](gameplay/guided-gauntlet.mp4) · [Capture timing and seed](gameplay/guided-gauntlet.json)

[Interrupted optional transfer and retry](browser/chromium-320-runtime/result.json) · [Slow transfer still starts automatically](browser/slow-transfer/result.json) · [Paused hunt update protection](browser/update-safety/production-test.json)

The guided offline migration captures cover all 15 territories using the gameplay camera with the HUD hidden. These frames use the Low preset and a reduced software rendering scale. Cypress and Flooded Timber retain the depth of their forest canopies. The broad straight banks remain visible in Ozark and Manitoba. In the high country, crisp snowy banks sometimes read as lines and individual mountain peaks are still angular. These are remaining environment-art issues. Collision and warning readability across all graphics settings still need native review. [All 15 territory captures](environment/territories-low-contact.jpg)

[First full offline run](gameplay/full/result.json) · [Full offline run after three manual replays](gameplay/replays/result.json) · [Full offline run in the film document](gameplay/same-document/result.json) · [First 15 seconds of Endless](gameplay/full/endless-15.jpg) · [One minute into Endless](gameplay/full/endless-60.jpg) · [10:35 finish](gameplay/full/soak-finish.jpg)

## Launch stills

[Cover image](launch-image.jpg) · [Hunt landing](browser/chromium-390/title-after-completion.jpg) · [Actual gameplay](gameplay/guided-gauntlet.mp4) · [Labrador equipment](browser/chromium-390/data-entrykennel.jpg) · [Lodge](browser/chromium-390/open-lodge.jpg) · [Field Honors](browser/chromium-390/collection.jpg)

## Reproduce browser verification

Run the production build and its manifest verification. Using an isolated local installation and a portrait browser viewport, the first command repeats the title and media lifecycle checks. The gameplay commands use valid guided inputs through the existing course, with the production renderer and the browser context offline during gameplay. They advance game time faster than real time. The same-document case selects the localhost practice route before the renderer loads, keeping the document that just played the film.

```sh
npm run build
npm run verify:production
APP_AUDIT=1 REPLAYS=10 node scripts/directors-cut/browser.mjs dist /tmp/rr-director-browser 390x844
FIELD_BUILD=dist FIELD_QA_OUTPUT=/tmp/rr-director-full node scripts/phase-three-browser.mjs chromium soak gauntlet offline precise fast fast-long low small after-cinematic whole-film jpeg territory-evidence gauntlet-evidence clean-scenes seconds=635
FIELD_BUILD=dist FIELD_QA_OUTPUT=/tmp/rr-director-replays node scripts/phase-three-browser.mjs chromium soak gauntlet offline precise fast fast-long low small after-cinematic after-replays jpeg territory-evidence gauntlet-evidence clean-scenes seconds=635 seed=11
FIELD_BUILD=dist FIELD_QA_OUTPUT=/tmp/rr-director-handoff node scripts/phase-three-browser.mjs chromium soak gauntlet offline precise fast fast-long low small after-cinematic whole-film same-document jpeg clean-scenes seconds=635 seed=29
```

Set `THROTTLE_FILM=1` to exercise a slow optional transfer or `FILM_FAULTS=1` to exercise unavailable media and decode failures. The browser script accepts a fourth positional argument containing an unpacked previous release for update checks. Use Chromium with the usual media codecs for the film comparison. Linux WebKit support varies with the installed media stack.
