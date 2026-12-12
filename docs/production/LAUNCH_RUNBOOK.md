# First Flight launch runbook

Production serves [Retriever Run](https://bladunk.github.io/Retriever-Run/) at RC.12.3a build **862d36b**, manifest **cb137eeeba55e69909b9**. The owner accepted the cinematic for distribution. The published historical board is closed. The published app still uses the historical Supabase project. Opening Day uses the separate replacement project **knifhjdbzvabgrgxskwb**. The database inventory from the owner and the hosted staging tests are the basis for the changeover. [First Flight readiness matrix](FIRST_FLIGHT_REPORT.md#launch-readiness)

## Canonical execution order

| Order | Owner action and expected result | Stop or recovery |
| --- | --- | --- |
| 1 | Review the First Flight draft and explicitly approve its merge. On GitHub, open **Pull requests** and check the candidate's required Actions checks. After an approved merge, check **Actions → GitHub Pages** and confirm the game serves the expected build and manifest. | Keep the existing release if a check fails or the published artifact differs unexpectedly. |
| 2 | On iPhone, check an existing save in Safari and from the Home Screen. Fresh launch should open the film. Skip, Watch Intro, Hunt, pause/resume, Play Again, save persistence, gear, Lodge, Journal, offline play and sharing fallback should work. Play several unrecorded hunts and export diagnostics privately. | Report the build and first failed step before moving on. Use the existing private support channel until hosted feedback is available. |
| 3 | In the [production Supabase SQL Editor](https://supabase.com/dashboard/project/knifhjdbzvabgrgxskwb/sql/new), paste the complete [read-only inventory SQL](../../scripts/first-flight-inventory.sql) and tap **Run**. Keep the results private with the operator. It shows installed signatures, Execute privileges, recorded migration versions, season controls and developer count. | Missing objects support a missing-migration diagnosis. Existing objects with public 404s require schema-cache and API-role review. SQL applied manually may leave no recorded migration version. The inventory writes no data. |
| 4 | Export the owner save and create a private production database backup before migration or fresh-start changes. Verify the backup and rehearse restoration in isolation. The public client rollback package is verified. | A missing dump, failed validation or broken Auth linkage blocks operations that need recovery guarantees. |
| 5 | Approve an isolated Supabase project and its short and long acceptance jobs. Run ranked, Friends and Private Camps, then Command Center acceptance after staging intake approval. Record real receipts, rank and Edge workload. [Preparation](COMPETITIVE_ACTIVATION_CHECKLIST.md#prepare-migrations-and-verifier) | Any provider, permission, canonical score, private access or long-run failure leaves the production season closed. |
| 6 | Approve the precise missing production migrations and reviewed verifier bundle. Apply only the reconciled changes, including the checkpoint migration, and run the inventory again. Verify the function endpoint and confirm the Gauntlet row remains closed. [Verifier and cutover procedure](COMPETITIVE_ACTIVATION_CHECKLIST.md#replacement-project-cutover) | A migration or deployment failure stops the sequence. Keep gates closed and review logs before retry. Restore the previous reviewed verifier if required. |
| 7 | Approve the fresh-start scope below separately, or explicitly decline a reset. Verify selected starting profiles, historical archives and zero initial Gauntlet rankings. | Leave any disputed profile or relationship untouched. |
| 8 | After hosted acceptance, approve Worldwide activation separately. Open only the exact Gauntlet row. Run one genuine eligible owner hunt and verify the receipt, independent bests and rank. Check Friends and Private Camps. [Activation and closure](COMPETITIVE_ACTIVATION_CHECKLIST.md#activate-and-smoke-test-after-approval) | Close the named season immediately if live verification fails. Keep the records and continue solo play. |
| 9 | Confirm the separately approved hosted feedback intake and server-authorized developer access. Check a report and receipt where a controlled production smoke is approved. Verify rapid closure and capacity safeguards. [Feedback operations](COMMAND_CENTER_OPERATIONS.md) | Close intake independently on a privacy failure. Keep affected reports private. |
| 10 | Send the game to 10–25 initial players after the launch gates pass. Use the [copy-ready introduction](PLAYER_QUICK_START.md#ready-to-send) and optional inaugural Camp. | Pause invitations on a launch blocker, private access failure or approaching provider quotas. |

## What to back up

1. On iPhone open **Settings → Game and installation → Export local save**. Save privately to Files. Check that the export exists and is readable. Record the profiles visible before any separately approved change. The client archive cannot recover player saves.
2. From a computer or approved private runner, use a direct/session database connection from **Supabase → Connect**. Use an existing authorized backup tool or a compatible PostgreSQL client. Copy a project backup where the plan exposes one. Otherwise use a dump of **public**, **retriever_camp**, **auth** and **rr_support** if that last schema is present. Keep database URLs and passwords in the operator's secure session.
3. For the manual PostgreSQL path, set **RR_APPROVED_BACKUP_DSN** privately, then run the commands below. Append **--schema=rr_support** to the first command only when the inventory shows that schema exists. Keep the dump, contents list and hash in private operational storage.
4. Record the deployed function version, flags, project ref, provider permissions and secret names. Keep their values in the existing secure store. Restore into an authorized disposable database with compatible extension versions and Auth roles. Verify identity links, historical record counts, friendship and Camp ownership, developer authorization and closed control rows. Use the provider's Auth restore process for managed objects. [Supabase backup and restore](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore)

        umask 077
        pg_dump --format=custom --schema=public --schema=retriever_camp --schema=auth --file=retriever-private.dump "$RR_APPROVED_BACKUP_DSN"
        pg_restore --list retriever-private.dump > retriever-private.contents
        sha256sum retriever-private.dump

The replacement was provisioned with a clean schema. Back it up and record its control state before the cutover. A backup of the replacement cannot restore historical Auth identities, records, Friends, or Camps from the original account. Access to the original account or a prior private backup is needed to recover those. The browser save export and published rollback artifact cover the separate local and client data.

## Fresh-start option v1

Prefer archived original local profiles and a distinct, empty Gauntlet season. Preserve historical seasons, records, receipts, verified honors, Auth identities, Friends and Private Camps. Preserve audio, graphics, accessibility, privacy, offline installation and private developer access.

For an owner clean start, export first, then explicitly create a new local profile in Settings on the intended device. The new profile starts its own career. The original keeps its XP, gear, honors, trophies, Lodge, discoveries and records. Decide player and dog names in profile setup. Decide separately whether to keep the connected identity and its relationships on the original profile or use a new nickname with the new one. Updates and reloads never execute this profile operation. The proposed public starting state uses the distinct Gauntlet row with zero verified entries. Pilot scores, if discovered, need a reviewed archive decision before activation.

If a release-wide namespace or relationship reset is requested, approve the exact fields, version, archive and restore test before implementing it. A server-side operation cannot reset offline local profiles. First Flight has no reset approval or execution.

## Rollback

Use the [verified public archive and digest](evidence/first-flight/) for exact client recovery through the authorized GitHub Pages workflow. Verify the archived build, manifest and service worker together before publishing. Keep owner save exports private. Verify active and paused hunt update safety during an approved rollback. [Earlier rollback package](WILDERNESS_AWAITS_REPORT.md)

First close the affected [season](COMPETITIVE_ACTIVATION_CHECKLIST.md#activate-and-smoke-test-after-approval) or [feedback intake](COMMAND_CENTER_OPERATIONS.md) if gameplay, security or privacy warrants it. Closure preserves records and leaves solo play available. If needed, redeploy a previous approved Edge revision after reviewing its course compatibility. Keep additive schemas and historical rows. A private restore needs its own authorization and verified recovery data.
