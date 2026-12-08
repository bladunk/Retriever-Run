# Owner-controlled launch runbook

RC.12.3 is an owner-review draft. Merging the client, provisioning hosted verification, activating a season, resetting any data and distributing the game are separate decisions.

## Current film review

The candidate is RC.12.3a. Confirm the approved Wilderness Awaits cut, immediate Skip and Watch Intro on a physical iPhone before proceeding. The published Director’s Cut rollback artifact is the complete RC.12.3 build `f557fd9` with verified manifest `b3f1977e8efeb7454bea`. Export owner saves privately before an approved rollback. Retain the earlier archive for historical recovery. [Film review](evidence/wilderness-awaits/REVIEW.md) · [Verified RC.12.3 archive](evidence/wilderness-awaits/directors-cut-f557fd9.tar.gz) · [Digest](evidence/wilderness-awaits/rollback.sha256)

## Before changing production

1. Review the Director’s Cut on a physical iPhone in Safari and from the Home Screen. Verify fresh-open playback, immediate Skip, permanent Watch Intro, offline playback, existing saves and the Gauntlet. Get separate owner confirmation of cinematic quality and human hazard readability. [Director’s Cut report](DIRECTORS_CUT_REPORT.md)
2. Record the approved client commit, verified artifact digest and manifest. Confirm the published URL serves that exact expected build after any separately approved deployment. Check an existing save, a new solo hunt, offline Journal and Kennel, and share fallback.
3. Export the owner save in Settings and keep it private. Store the current published artifact, manifest, visible build identifier and hash together. The review evidence includes the prior RC.12.2a package. [Verified rollback package](evidence/directors-cut/)
4. In an owner-approved private environment, collect a restricted database backup including public game schemas, Auth user relationships, season controls, run receipts, rankings, friendships, Camp ownership, career visibility and applicable separate feedback data. Save deployment configuration and secret **names** separately from version control. Record privilege grants and backup checksums. Use the project’s authorized backup tooling and rehearse a restore into a disposable database, including the Auth linkage. A SQL schema-only export is insufficient. A free project may lack automatic backups. [Supabase backup and restore](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore)
5. Review the backend, expected usage, privacy settings and exact season switch. Keep hosted submission and ambient public exposure closed during client review. [Competitive activation checklist](COMPETITIVE_ACTIVATION_CHECKLIST.md)

## Fresh-start proposal v1

Start the approved Gauntlet season with an empty leaderboard in its distinct namespace. Retain the old closed seasons, verified bests, awarded honors and receipts. Keep optional existing competitive identities, friendships and private Camps. Solo records and progression live on the device separately from hosted scores.

The preferred personal fresh-start method is an explicit **new local profile**, leaving playtest saves recoverable. Preserve career XP, equipment, awards, Lodge tiers, wildlife, personal records, names and preferences in original profiles. A chosen new profile begins its own progression under existing game rules. There is no rollout or automatic account rebinding in this candidate.

If the owner instead chooses a launch-specific progression namespace, approve a new migration design with the exact affected keys, export format, fallback, restoration test and compatibility with multiple local profiles. Stage it against sanitized fixture saves before approval. Exclude feedback, privacy settings and Auth identities from any bulk cleanup. Any later deletion requires its own authorized scope and an independent backup and restore rehearsal. A server-side reset cannot cleanly reset offline browser saves.

## Launch order

| Order | Step | Status at branch review |
| --- | --- | --- |
| 1 | Accept final film, automatic launch, immediate Skip and permanent Watch Intro on iPhone. | Owner approval pending. |
| 2 | Accept physical gameplay, difficulty, thermal behavior and offline operation. | Owner approval pending. |
| 3 | Confirm final artifact and exact deployed build after separately approved client deployment. | Candidate checks in report. Published RC.12.3 recorded. |
| 4 | Export owner save, secure database and configuration backup, and verify private restore. | Prior client artifact preserved. Private operation pending. |
| 5 | Verify approved Gauntlet course, privacy boundaries, current quotas and likely traffic. | Source and local database checks available. Hosted gates pending. |
| 6 | Apply only the reviewed missing additive migrations, with every production season still closed. | Approval required. |
| 7 | Deploy the approved verifier to staging and run hosted acceptance with synthetic accounts. | Staging credentials and project approval required. |
| 8 | After staging passes, approve deployment of the exact verifier artifact, keeping Gauntlet disabled until activation. | Approval required. |
| 9 | Review the fresh-start scope and, if chosen, authorize it separately. | Proposal only. |
| 10 | Authorize and open only the final Gauntlet season. Play one genuine eligible test hunt and verify receipt, rank, independent bests and social boundaries. | Approval required. |
| 11 | Confirm Worldwide, Friends, Private Camps, sharing, offline operation and emergency closure in the approved launch environment. | Hosted and physical acceptance pending. |
| 12 | Share the game with an owner-approved initial group. Record voluntary feedback and address launch blockers before a wider release. | Distribution pending. |

## Rollback

- Close the named Gauntlet season first if verification or privacy fails. Confirm unsigned public reads show that season closed and solo Hunt still starts. Keep historical scores and receipts.
- Restore a verified prior client artifact and its matching worker through the authorized Pages procedure. Confirm the outgoing and incoming manifests, update safety and save compatibility. Gate any application of a database backup on the reviewed affected scope.
- The Director’s Cut reads existing audio and motion settings. It leaves the previous intro flags and save schema intact. A rolled-back release interprets its own old viewing preference.
- If the verifier needs rollback, redeploy the reviewed previous revision once production authorization is obtained. Leave the additive season row closed and retain receipts for review.
- Use the owner’s exported save only through an explicitly approved recovery. Keep backups, access credentials and private records out of the repo and public evidence.

[Player instructions](PLAYER_QUICK_START.md) · [Independent feedback protocol](PROVING_GROUNDS_PROTOCOL.md)
