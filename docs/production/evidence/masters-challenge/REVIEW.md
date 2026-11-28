# The Master’s Challenge review evidence

Screenshots show the game and its actual renderer. Setup uses isolated example careers, local seeded hunts and simulated social service responses. They contain no production player data. Course simulations use fixed-step input traces. They exclude human timing and decision measurements.

## Gameplay and provenance

- [Difficulty chart](difficulty.png) · [Art Studio at 15 minutes](interface/studio-difficulty-inspector.jpg)
- [Six-seed Original Mastery, Raptor and Challenge survey](difficulty.ndjson)
- [Six 60-minute paths, one 120-minute path, and exact terminal verification](long-run-verification.ndjson)
- [Historical signed replay scores](historical-replay.ndjson)
- [Ordinary, offline, title-reset and replay ruleset check](gameplay/ruleset-check.json)
- [Offline install recovery](gameplay/offline-install.json) · [Interrupted RC.12.1 update and paused-hunt protection](gameplay/interrupted-update.json)
- [Ten short offline restarts](gameplay/short-restarts.json) · [Ten medium offline restarts](gameplay/medium-restarts.json)
- [Full-route geometry gate failure before limiting idle rocks](gameplay/pre-residency-budget.json)

## Matched interface

The matched menus use a 320 × 568 WebKit viewport and the same advanced save. Chromium verifies Connected with sandbox responses. WebKit verifies offline sharing at 430 × 932. The browser tests exercise actual controls and store disposable local fixtures.

| Screen | Wild Heritage | The Master’s Challenge |
| --- | --- | --- |
| Title | [Before](interface/before-title.jpg) | [After](interface/after-title.jpg) |
| Lodge and bottom destinations | [Before](interface/before-lodge.jpg) | [After](interface/after-lodge.jpg) |
| Trophy collection | [Before](interface/before-collection.jpg) | [After](interface/after-collection.jpg) |
| Field Honors | [Before](interface/before-trophies.jpg) | [After](interface/after-trophies.jpg) · [Expanded Mallard Watch](interface/after-honor-family.jpg) |
| Kennel | [Before](interface/before-kennel-gear.jpg) | [Families](interface/after-kennel-gear.jpg) · [Variants](interface/after-gear-variants.jpg) |
| Personal records | [Before](interface/before-records.jpg) | [After](interface/after-records.jpg) |
| Migration map | [Before](interface/before-migration.jpg) | [After](interface/after-migration.jpg) |
| Journal detail | [Before](interface/before-journal-entry.jpg) | [After](interface/after-journal-entry.jpg) |
| Worldwide Camp | [Before](interface/before-worldwide.jpg) | [After](interface/after-worldwide.jpg) |
| Short Hunt Over | [Before](interface/before-short-hunt-over.jpg) | [After](interface/after-short-hunt-over.jpg) · [Full Field Report](interface/after-full-field-report.jpg) |

- **Outcome examples.** [Ordinary](interface/studio-ordinary.jpg) · [Personal best](interface/studio-record.jpg) · [Equipment](interface/studio-equipment.jpg) · [Honor](interface/studio-trophy.jpg) · [Lodge upgrade](interface/studio-lodge.jpg) · [Migration](interface/studio-migration.jpg) · [Master Hunter](interface/studio-master.jpg)
- **Connected.** [Closed standings](interface/closed.jpg) · [Friend comparison](interface/friend-comparison.jpg) · [Private Camp](interface/private-camp.jpg) · [Public profile](interface/public-profile.jpg)
- **Exports and replay.** [Hunt](interface/hunt-share-export.jpg) · [Labrador](interface/labrador-share-export.jpg) · [Lodge](interface/lodge-share-export.jpg) · [Immediate replay](interface/immediate-replay.jpg) · [Optional unfair-death diagnostic consent](interface/feedback.jpg) · [Screenshot consent preview](interface/screenshot-preview.jpg) · [Offline feedback queue](interface/offline-queue.jpg)
- **Measurements.** [390 × 844 layout](interface/390x844-layout.json) · [Matched WebKit menus](interface/menu-metrics.json) · [Chromium Connected](interface/connected.json) · [WebKit Connected](interface/connected-webkit.json)

## Route and water comparisons

The review run uses seed 7, Low graphics, 320 × 568 and offline WebKit. Playback is recorded at real display cadence with an accelerated simulation clock and guided inputs. The earlier Wild Heritage captures used the comparable Low route with Original Mastery. Driver timings and pose can vary between sampled frames. Playback shows the entire journey and Endless through 10:35 total hunt time.

[Continuous Challenge run](gameplay/challenge-offline.mp4) · [Renderer timings](gameplay/full-route.json) · [Wild Heritage route](../wild-heritage/motion/final-offline-migration.mp4)

| Landscape | Wild Heritage | Challenge |
| --- | --- | --- |
| Gulf Coast Marsh | [Before](../wild-heritage/territories/final/journey-gulf.jpg) | [After](gameplay/journey-gulf.jpg) |
| Southern Cypress Swamp | [Before](../wild-heritage/territories/final/journey-cypress.jpg) | [After](gameplay/journey-cypress.jpg) |
| Mississippi Delta | [Before](../wild-heritage/territories/final/journey-flyway.jpg) | [After](gameplay/journey-flyway.jpg) |
| Arkansas Flooded Timber | [Before](../wild-heritage/territories/final/journey-timber.jpg) | [After](gameplay/journey-timber.jpg) |
| Ozark River Country | [Before](../wild-heritage/territories/final/journey-ozark.jpg) | [After](gameplay/journey-ozark.jpg) |
| Midwest Farm Country | [Before](../wild-heritage/territories/final/journey-farm.jpg) | [After](gameplay/journey-farm.jpg) |
| Platte River Valley | [Before](../wild-heritage/territories/final/journey-platte.jpg) | [After](gameplay/journey-platte.jpg) |
| Nebraska Sandhills | [Before](../wild-heritage/territories/final/journey-sandhills.jpg) | [After](gameplay/journey-sandhills.jpg) |
| Dakota Prairie Potholes | [Before](../wild-heritage/territories/final/journey-prairie.jpg) | [After](gameplay/journey-prairie.jpg) |
| Northern Dakota Wetlands | [Before](../wild-heritage/territories/final/journey-dakota.jpg) | [After](gameplay/journey-dakota.jpg) |
| Manitoba Marshlands | [Before](../wild-heritage/territories/final/journey-manitoba.jpg) | [After](gameplay/journey-manitoba.jpg) |
| Saskatchewan Parklands | [Before](../wild-heritage/territories/final/journey-parklands.jpg) | [After](gameplay/journey-parklands.jpg) |
| Canadian Boreal Forest | [Before](../wild-heritage/territories/final/journey-boreal.jpg) | [After](gameplay/journey-boreal.jpg) |
| Canadian Rocky Mountain Foothills | [Before](../wild-heritage/territories/final/journey-foothills.jpg) | [After](gameplay/journey-foothills.jpg) |
| Canadian Mountain Wilderness | [Before](../wild-heritage/territories/final/journey-mountain.jpg) | [After](gameplay/journey-mountain.jpg) |
| Endless at 10:35 | [Before](../wild-heritage/territories/final/soak-finish.jpg) | [After](gameplay/soak-finish.jpg) |
