# Wild Frontier field review

[Watch 80 seconds of highlights](https://raw.githubusercontent.com/bladunk/Retriever-Run/5767807145616b5971f8aad9f1c21bf618fb4927/docs/production/evidence/wild-frontier/highlights.mp4) · [Watch the continuous 10:35 run](https://raw.githubusercontent.com/bladunk/Retriever-Run/5767807145616b5971f8aad9f1c21bf618fb4927/docs/production/evidence/wild-frontier/migration.mp4)

Guided offline play in Linux WebKit, Low graphics, 320 × 568. Both videos show the game canvas without the HUD or audio. The review capture samples 12 frames per simulated second around region entries and from 7:29 to 7:46. Other sections use about 4.44 frames per second. Playback follows simulation time with no interpolated frames. Use these clips to inspect the changing scenery and the first 15 seconds of Endless. They cannot show how smoothly the game runs on a phone.

[Release report](../../WILD_FRONTIER_REPORT.md) · [Offline upgrade](upgrade/result.json) · [Gauntlet comparison](parity.jsonl) · [Frame measurements](bench/README.md)

WebKit rendered the published and candidate builds at the same 390 × 844 viewport, 0.70 pixel ratio, High preset, Gauntlet seed 7, route weather and gameplay camera. The fixture stops at 13 seconds into each region. Select a frame to enlarge it. Each clean view hides the HUD on that same trail. These are real application captures from a diagnostic portal. The independent continuous run appears in the report.

| Territory | Published | Wild Frontier | Clean views |
| --- | --- | --- | --- |
| Gulf Coast Marsh | ![gulf before](before/gulf.jpg) | ![gulf after](after/gulf.jpg) | [Before](before/gulf-clean.jpg) · [After](after/gulf-clean.jpg) |
| Southern Cypress Swamp | ![cypress before](before/cypress.jpg) | ![cypress after](after/cypress.jpg) | [Before](before/cypress-clean.jpg) · [After](after/cypress-clean.jpg) |
| Mississippi Delta | ![flyway before](before/flyway.jpg) | ![flyway after](after/flyway.jpg) | [Before](before/flyway-clean.jpg) · [After](after/flyway-clean.jpg) |
| Arkansas Flooded Timber | ![timber before](before/timber.jpg) | ![timber after](after/timber.jpg) | [Before](before/timber-clean.jpg) · [After](after/timber-clean.jpg) |
| Ozark River Country | ![ozark before](before/ozark.jpg) | ![ozark after](after/ozark.jpg) | [Before](before/ozark-clean.jpg) · [After](after/ozark-clean.jpg) |
| Midwest Farm Country | ![farm before](before/farm.jpg) | ![farm after](after/farm.jpg) | [Before](before/farm-clean.jpg) · [After](after/farm-clean.jpg) |
| Platte River Valley | ![platte before](before/platte.jpg) | ![platte after](after/platte.jpg) | [Before](before/platte-clean.jpg) · [After](after/platte-clean.jpg) |
| Nebraska Sandhills | ![sandhills before](before/sandhills.jpg) | ![sandhills after](after/sandhills.jpg) | [Before](before/sandhills-clean.jpg) · [After](after/sandhills-clean.jpg) |
| Dakota Prairie Potholes | ![prairie before](before/prairie.jpg) | ![prairie after](after/prairie.jpg) | [Before](before/prairie-clean.jpg) · [After](after/prairie-clean.jpg) |
| Northern Dakota Wetlands | ![dakota before](before/dakota.jpg) | ![dakota after](after/dakota.jpg) | [Before](before/dakota-clean.jpg) · [After](after/dakota-clean.jpg) |
| Manitoba Marshlands | ![manitoba before](before/manitoba.jpg) | ![manitoba after](after/manitoba.jpg) | [Before](before/manitoba-clean.jpg) · [After](after/manitoba-clean.jpg) |
| Saskatchewan Parklands | ![parklands before](before/parklands.jpg) | ![parklands after](after/parklands.jpg) | [Before](before/parklands-clean.jpg) · [After](after/parklands-clean.jpg) |
| Canadian Boreal Forest | ![boreal before](before/boreal.jpg) | ![boreal after](after/boreal.jpg) | [Before](before/boreal-clean.jpg) · [After](after/boreal-clean.jpg) |
| Canadian Rocky Mountain Foothills | ![foothills before](before/foothills.jpg) | ![foothills after](after/foothills.jpg) | [Before](before/foothills-clean.jpg) · [After](after/foothills-clean.jpg) |
| Canadian Mountain Wilderness | ![mountain before](before/mountain.jpg) | ![mountain after](after/mountain.jpg) | [Before](before/mountain-clean.jpg) · [After](after/mountain-clean.jpg) |

## Mountain passes

The first two views use the ordinary local inspection build. The four later views use the Art Studio portal. All use the same renderer.

| Time | Landscape | Gameplay view | Clean view |
| --- | --- | --- | --- |
| 461 s | Glacial shore | [View](after/alpine-0.jpg) | [View](after/alpine-0-clean.jpg) |
| 480 s | High spruce valley | [View](after/alpine-1.jpg) | [View](after/alpine-1-clean.jpg) |
| 499 s | Scree pass | [View](late/alpine-2.jpg) | [View](late/alpine-2-clean.jpg) |
| 518 s | Icefield overlook | [View](late/alpine-3.jpg) | [View](late/alpine-3-clean.jpg) |
| 537 s | Larch basin | [View](late/alpine-4.jpg) | [View](late/alpine-4-clean.jpg) |
| 556 s | Western cirque | [View](late/alpine-5.jpg) | [View](late/alpine-5-clean.jpg) |

## Hazard inspection

These 430 × 932 captures display the real collision volumes. Gold outlines show solid obstacles. The cyan player outline follows the simulation. The public game has no access to the inspection controls.

| Gulf | Manitoba | Mountain |
| --- | --- | --- |
| ![Gulf](colliders/gulf.jpg) | ![Manitoba](colliders/manitoba.jpg) | ![Mountain](colliders/mountain.jpg) |

## First impressions and menus

Chromium at 390 × 844, including an update from the verified public package.

[Immediate skip](upgrade/auto-immediate-skip.jpg) · [After completion](upgrade/title-after-completion.jpg) · [After the hunt](upgrade/title-after-hunt.jpg) · [Offline film](upgrade/offline-automatic.jpg) · [Lodge](upgrade/open-lodge.jpg) · [Career](upgrade/career.jpg) · [Trophies](upgrade/trophies.jpg) · [Field Honors](upgrade/collection.jpg) · [Kennel](upgrade/data-entrykennel.jpg) · [Journal](upgrade/data-entryjournal.jpg) · [Settings](upgrade/settings.jpg) · [Camp](upgrade/open-worldwide.jpg) · [Results](upgrade/hunt-over.jpg) · [Offline sharing](upgrade/offline-share.jpg)
