# Sporting Legacy visual review

The 390 × 844 comparisons below come from the same fixture profiles in the deployed Gauntlet build and the Sporting Legacy candidate. Tier V shows the isolated qualified Boyd profile. The gameplay files were rendered in software WebKit with guided input.

| Application view | Gauntlet | Sporting Legacy |
| --- | --- | --- |
| Hunt landing | [Before](before/before-hunt-landing.jpg) | [After](after/after-hunt-landing.jpg) |
| Hunting Shack | [Before](before/before-lodge-1.jpg) | [After](after/after-lodge-1.jpg) |
| Retriever’s Cabin | [Before](before/before-lodge-2.jpg) | [After](after/after-lodge-2.jpg) |
| Waterfowl Lodge | [Before](before/before-lodge-3.jpg) | [After](after/after-lodge-3.jpg) |
| Flyway Estate | [Before](before/before-lodge-4.jpg) | [After](after/after-lodge-4.jpg) |
| Master Hunter’s Lodge | [Before](before/before-lodge-5.jpg) | [After](after/after-lodge-5.jpg) |
| Next property | [Before](before/before-lodge-2.jpg) | [After](after/after-next-lodge.jpg) |
| Trophy Room | [Before](before/before-trophy-room.jpg) | [After](after/after-trophy-room.jpg) |
| Trophy inspection | [Before](before/before-trophy-inspection.jpg) | [After](after/after-trophy-inspection.jpg) |
| Field Honors | [Before](before/before-field-honors.jpg) | [After](after/after-field-honors.jpg) |
| Expanded Mallard Watch | [Before](before/before-medal-family.jpg) | [After](after/after-medal-family.jpg) |
| Master Hunter signature medal |  | [New tier](after/after-master-medal.jpg) |
| Career and Field Records | [Career](before/before-career.jpg) · [Records](before/before-records.jpg) | [Career](after/after-career.jpg) · [Records](after/after-records.jpg) |
| Local profiles | [Before](before/before-profiles.jpg) | [After](after/after-profiles.jpg) |
| Kennel | [Before](before/before-kennel.jpg) | [After](after/after-kennel.jpg) |
| Fitted equipment | [Vest](before/before-vest.jpg) · [Collar](before/before-collar.jpg) · [Bandana](before/before-bandana.jpg) | [Vest](after/after-vest.jpg) · [Collar](after/after-collar.jpg) · [Bandana](after/after-bandana.jpg) |
| Boyd | [Before](before/before-lodge-5.jpg) | [After](after/after-boyd.jpg) |
| Journal and Migration | [Journal](before/before-journal.jpg) · [Map](before/before-migration.jpg) | [Journal](after/after-journal.jpg) · [Map](after/after-migration.jpg) |
| Worldwide Camp | [Before](before/before-worldwide.jpg) | [After](after/after-worldwide.jpg) |
| How to hunt | [Before](before/before-guide.jpg) | [After](after/after-guide.jpg) |

[Navigation measurements](navigation-comparison.json) · [Offline upgrade and paused-hunt protection](offline-upgrade.json) · [Offline Lodge export](flows/lodge-share-export.jpg) · [Short Hunt Over](flows/offline-hunt-result.jpg) · [Lodge upgrade celebration](celebrations/studio-lodge.jpg) · [Master Hunter celebration](celebrations/studio-master.jpg)

## Cinematic handoff

The [full renderer route](gameplay/sporting-legacy-offline.mp4) uses seed 7, Low quality and the actual hunt camera. [Recording timestamps](gameplay/render-comparison.json) identify each territory in the encoded film. For clean continuity frames see the [HUD-free takes](cinematic). The test command is `node scripts/phase-three-browser.mjs webkit soak gauntlet offline precise fast fast-long low jpeg territory-evidence gauntlet-evidence clean-scenes seconds=635`.

Art Studio builds use `--mode art-studio`. Open `?studio=1&territory=15&seed=7` for the mountain route or select a numbered territory. Open `?studio=1&view=endless&at-seconds=480&seed=7` and inspect the course for the current alpine band. The `dog` and `wildlife` views provide pose and species controls. Use `view=map` for the recorded migration route and `view=lodge&tier=5` for the authorized Boyd fixture. Fitted assets come from the existing Kennel; the plates and display objects are in the application’s Lodge pack. A dedicated opening edit and music remain RC.12.2 work.
