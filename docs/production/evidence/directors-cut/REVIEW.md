# Director’s Cut review package

[Previous 32-second film](https://raw.githubusercontent.com/bladunk/Retriever-Run/99343141708d6da609027b6d3c5e5cac94d8f870/public/cinematic/first-impressions.mp4) · [Director’s Cut mobile release](../../../../public/cinematic/directors-cut.mp4) · [Release report](../../DIRECTORS_CUT_REPORT.md)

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

Install project packages. The media workflow requires Playwright Chromium, FFmpeg, Python with Pillow and NumPy, and Liberation and DejaVu fonts. Use `RETRIEVER_CHROMIUM` and `FIELD_CHROMIUM` for an explicitly installed executable. Studio and the guided capture are local-only and use isolated review data.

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
