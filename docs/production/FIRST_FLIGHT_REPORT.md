# RC.13.1 · First Flight

The initial status below records the First Flight handoff. Later Free staging measurements, including the successful 432,000-tick verifier checks, are in the [current hosted capacity evidence](COMPETITIVE_ACTIVATION_CHECKLIST.md#hosted-capacity-evidence).

The published client is **1.0.0-rc.12.3a**, build **862d36b**, manifest **cb137eeeba55e69909b9**. The owner accepted the Wilderness Awaits film. The live public backend has a closed historical board with zero ranked players. Connected Gauntlet standings, hosted feedback status and the verifier are unavailable at the published endpoints. First Flight prepares the needed catalog reconciliation, backup, staging and approval steps. Hosted acceptance and distribution remain gated. [Game](https://bladunk.github.io/Retriever-Run/) · [Canonical launch order](LAUNCH_RUNBOOK.md)

## Starting position and changes

- The inspected main is **e5cdf014d7e58e103208c138d53ae976f151f738**. Opening Day PR #39 merged at **62b0470cd32bbd3cacbdaac94a45a10e4905c890**. Its original verifier and operations were for the older course. Wilderness Awaits PR #59 is merged and the main Pages run deployed the build above. The First Flight branch is **codex/retriever-run-first-flight**. Its release changes are operational tooling and documentation. [Opening Day](https://github.com/bladunk/Retriever-Run/pull/39) · [Wilderness Awaits](https://github.com/bladunk/Retriever-Run/pull/59) · [Pages deployment](https://github.com/bladunk/Retriever-Run/actions/runs/47987542542)
- The published application points to **ftmewkquoghnqgteuvjq**. Auth settings returned HTTP 200 with anonymous sign-in enabled. Both historic reads reported **great-migration-1 / migration-30-phase-05**, closed and empty. **rr_connected_standings** returned HTTP 404 / PGRST202 for Gauntlet and Original Mastery. **rr_support_status** returned HTTP 404 / PGRST202. The **verify-hunt** OPTIONS request returned HTTP 404 / NOT_FOUND. PGRST202 shows the public API cannot resolve the signatures. An authorized catalog check distinguishes missing SQL from cache or configuration. Public Auth settings alone do not establish hosted enrollment. [Read-only results](evidence/first-flight/live-backend.json)
- Added a production-safe read-only catalog inventory and a dispatch-only hosted acceptance workflow. The latter requires an approved isolated project, rejects the published production ref, checks real tickets, signed-in submission, canonical metrics, duplicate receipts, public and personal rank, Friends and Private Camps. Its separate feedback check covers consent, duplicate delivery, a private inbox, developer triage and ordinary-player denial. Hosted workflow results are pending staging access. Existing game and verifier code did not change. [Inventory](../../scripts/first-flight-inventory.sql) · [Staging workflow](../../.github/workflows/first-flight-staging.yml) · [Acceptance runner](../../scripts/first-flight-staging.mjs)

## Verification and operations limits

- **275 automated tests passed.** The full suite includes the historical signed replay fixtures, Gauntlet terminal replay and independent bests, migration-boundary and physics checks, installed/offline behavior, update and save safety, scoped social access, feedback privacy, exactly-once rewards and emergency ranked closure. The two added tests check the guarded staging configuration and the inventory on empty and installed database schemas. The verifier bundle prepared successfully at **325,525 bytes**. Five short guided fixtures reproduced canonical results locally. [Measurements](evidence/first-flight/verification.json)
- The published artifact was downloaded and all **320** entries passed digest and size checks. The reconstructed configured package had the identical manifest, offline worker and entry page. The exact archive is recoverable with its SHA-256. The full package is **71,233,128 bytes**, the required offline assets total **21,841,807 bytes** and the optional film is **49,178,859 bytes**. [Archive and verification](evidence/first-flight/)
- Actual Chromium on a 390 × 844 viewport exercised fresh launch, the film's ended transition, gesture sound, Skip, manual replay, offline cinema and an offline hunt with the published artifact. The previous Wilderness Awaits continuous offline renderer check recorded **635.167 game seconds** and **108 of 130 geometries**. First Flight reproduced the client bytes and did not repeat that run. Native performance and on-device hazard readability are open. [First Flight browser evidence](evidence/first-flight/browser/) · [Prior continuous run](WILDERNESS_AWAITS_REPORT.md)
- Ordinary Hunt, Play Again and offline solo retain **migration-30-gauntlet-1**. The prepared ranked season and replay contract are **the-gauntlet-1**. Hosted acceptance requires a real assigned seed, ticket, replay-derived canonical score and displayed rank. The exact activation and closure SQL passed in PGlite, including refusal to open Gauntlet while the historical season is active. Current caps remain **60 minutes**, **8,192 accepted movements** and **80 KiB**. A movement cap can arrive first. Guided seeds 7 and 29 both crossed 58 minutes and reverified locally in 1.76–1.77 seconds, using approximately 48 KB per replay before the ticket envelope. Hosted CPU and concurrent workload remain untested. The server verifies actions and scores. It cannot establish the actions were entered by a human. [Limits and activation](COMPETITIVE_ACTIVATION_CHECKLIST.md) · [Prior long-run measurements](evidence/directors-cut/long-stress.json)
- No authorized isolated Supabase endpoint, staging publishable key or developer sign-in was available. A private production catalog session and database backup authorization were also unavailable. No real hosted tickets, replays, social mutations, reports or developer logins were attempted. No production reset, deployment or activation took place. Before broad distribution, the owner needs qualified review of child-privacy and attachment collection, and any unresolved jurisdiction-specific licensing or distribution questions. [Privacy and retention](COMMAND_CENTER_OPERATIONS.md#data-privacy-and-retention) · [Asset ledger](ASSET_LICENSES.md)

## Launch readiness

| Area | Classification | Evidence or gate |
| --- | --- | --- |
| Published game | Verified in production | Pages 862d36b and public asset checks. |
| Accepted cinematic | Verified in production | Published exact film and owner acceptance. |
| Native gameplay | Requires owner action | Short physical smoke on the published build. |
| Offline reliability | Verified locally only | Published artifact under controlled Chromium. iPhone offline smoke remains open. |
| Final ruleset | Verified locally only | Gauntlet client and exact local replay compatibility. Ranked hosting remains open. |
| Authentication | Verified in production | Public settings confirm anonymous auth enabled. Actual hosted enrollment remains untested. |
| Ranked tickets | Verified locally only | Isolated database and verifier contracts. |
| Hosted replay verification | Blocked | Production function URL returns 404. Isolated stage access needed. |
| Worldwide rankings | Verified in production | Historical closed and empty board only. Final Gauntlet rankings blocked. |
| Friends | Verified locally only | Local role and scope tests. Hosted identities needed. |
| Private Camps | Verified locally only | Local owner and outsider tests. Hosted identities needed. |
| Hosted feedback | Blocked | Public status RPC unavailable. Staging intake and privacy review needed. |
| Developer dashboard | Verified locally only | Authorization and evidence fixtures. Hosted developer role not confirmed. |
| Security and privacy | Verified locally only | Role, privacy, duplicate and replay checks. Hosted validation and operator privacy review open. |
| Operating safeguards | Verified locally only | Existing bounded workload and closure semantics. Hosted long-run limits and quota use open. |
| Backup | Requires owner action | Published client retained and verified. Private DB/restore and owner save export pending. |
| Fresh-start approval | Requires owner action | Optional manual clean profile, retained originals, separate empty season. |
| Fresh-start execution | Requires owner action | None performed. |
| Competitive activation | Blocked | Hosted acceptance, backup and explicit approval needed. |
| Production smoke test | Requires owner action | Native client smoke pending. Live competitive smoke follows approved activation. |
| Distribution materials | Verified locally only | Instructions and copy prepared. Distribution follows launch gates. |

## Owner checkpoint

Review the First Flight draft for merge first. The next database action in the sequence is to run the [read-only inventory](../../scripts/first-flight-inventory.sql) in the [confirmed Supabase project's SQL Editor](https://supabase.com/dashboard/project/ftmewkquoghnqgteuvjq/sql/new). It returns the installed procedure signatures and privileges plus season and intake state. Privileged changes, private backups, verified hosted operations, an optional fresh start and activation then follow the single [launch runbook](LAUNCH_RUNBOOK.md). The [player quick-start and group text](PLAYER_QUICK_START.md) are ready for the approved first group when those gates pass.
