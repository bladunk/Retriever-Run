# Competitive activation checklist

The candidate targets season `the-gauntlet-1`, course `migration-30-gauntlet-1` and the replay contract of the same season name. Ordinary Hunt remains an offline-compatible Gauntlet run. Ranked entry requires an online ticket and prepared content.

## Current launch gate

The owner has accepted the Wilderness Awaits film. The production manifest identifies build **862d36b**. Public reads show only the closed Opening Day board with zero ranked players. The Connected and feedback RPCs are absent from the public API, and the verifier URL returns 404. The isolated Free project is **wmmrkshzbkvljldopvaj** and the approved replacement production target is **knifhjdbzvabgrgxskwb**. [First Flight status](FIRST_FLIGHT_REPORT.md)

## Prepared architecture and pending verification

- The existing Edge verifier recognized only the historical course and opt-in Original Mastery. The draft adds Gauntlet dispatch behind `RR_ENABLE_GAUNTLET`, disabled by default. The additive SQL registers a closed season and returns its exact course on admission. The ranked endpoint still derives the identity from Auth, obtains a server seed and recalculates canonical results from accepted inputs. Browser scores have no write authority.
- Original `great-migration-1`, `one-more-hunt-1` and local Challenge scores retain their established purpose. The browser prefers the Gauntlet standings when the new season exists and can show the older closed board on deployments that lack it. Each displayed verified metric is its own best. The ordering is by score descending, first record timestamp and stable player ID.
- Anonymous solo play still works without Auth. Ranked tickets require the existing optional nickname enrollment. Private Camp membership and accepted friendships limit their lists. Direct score and ticket tables remain inaccessible to ordinary roles. The existing opt-in publication control, feedback privacy and authorized deletion paths remain separate.
- Tickets expire after 48 hours. Four starts per minute and 60 per day per identity, one active verifier lease per identity and four total leases bound the already-enrolled workload. Claims enforce plausible elapsed time. Transactions issue verified awards only once. Retry restores the same receipt. Keep the existing limits and add independent hosted admission, per-origin monitoring and bot controls using owner-approved platform tools if the observed load warrants it.
- Ranked terminal runs fit at most 432,000 ticks, 8,192 accepted moves and an 80 KiB request. Excess unranked gameplay can continue and retain its local record. The 60-minute tick ceiling is a theoretical bound. A demanding sequence can reach the move limit earlier. An isolated replay run is not evidence that the hosted CPU budget can support the same duration. [Edge runtime limits](https://supabase.com/docs/guides/functions/limits)

## Prepare migrations and verifier

1. Use the [canonical launch order](LAUNCH_RUNBOOK.md#canonical-execution-order). Run the [catalog inventory](../../scripts/first-flight-inventory.sql) against the confirmed project, then compare objects and grants with repository history. The first published Opening Day standings already responds. Apply missing scripts only after checking prerequisites, actual objects and recorded versions. The old consolidated Phase 09 script covers only historical migrations.
2. On a fresh isolated Supabase project, apply the [migrations](../../supabase/migrations/) in filename order through the Supabase CLI or one complete SQL file at a time in SQL Editor. Enable the existing anonymous sign-in mode for test identities. Use a disposable project, keep optional public career exposure off and leave historical seasons closed.
3. For production, the migrations to reconcile are **202611280001_command_center.sql**, **202611280002_connected.sql** and **202612050001_gauntlet_season.sql**, in that order after their prerequisites. If all objects already exist and the schema cache is stale, review **notify pgrst, 'reload schema';** as the smaller approved operation. Migration files are versioned, with transaction boundaries. SQL Editor runs do not populate the CLI migration ledger automatically. Reconcile that history before using CLI database push on the existing project.
4. On a computer with Node, Supabase CLI and an authorized staging session, run the commands below. **RR_APPROVED_STAGE_REF** must be the isolated project ref. The existing config lets the handler validate a player bearer with Auth before service RPCs. Leave the production verifier flag off. In the approved staging project only, set **RR_ENABLE_GAUNTLET=true** in **Edge Functions → Secrets** and use the exact season update below against staging. Close staging after testing.
5. In **GitHub → Settings → Environments**, configure **first-flight-staging** with the approved staging ref and URL as **FIRST_FLIGHT_STAGE_REF** and **FIRST_FLIGHT_STAGE_URL**. Set **FIRST_FLIGHT_STAGE_KEY** to that project's publishable key. Protect the environment for main-branch manual dispatch. The workflow rejects the published production project, a mismatched host and privileged keys. For authorized feedback testing set the separate staging developer email and password secrets **FIRST_FLIGHT_DEVELOPER_EMAIL** and **FIRST_FLIGHT_DEVELOPER_PASSWORD**. Use the server allowlist in the [feedback runbook](COMMAND_CENTER_OPERATIONS.md).
6. From **Actions → First Flight hosted acceptance → Run workflow**, select **ranked**, coast **8**, and type **verify isolated staging**. Run **feedback** separately after approved isolated intake. Ranked uses two real anonymous staging identities, assigned seeds and deterministic guided terminal replays. It verifies duplicate receipts, independent metrics, real rankings, accepted friendships and private membership. Feedback checks consented attachments, receipts and developer inbox authorization. Each run adds synthetic staging records. Never configure a public season for this workflow.
7. Repeat ranked with coast **3480** to check a real near-cap submission. Review **Supabase → Edge Functions → verify-hunt → Logs** for worker CPU, rate limits and timeouts. Verify with the actual staged client, including refresh, offline retry, device reopening, history, unauthorized Camp and inbox access. Verify shutdown and reopening while isolated. Expired-ticket, invalid replay, tie and role tests run locally. Hosted coverage for these cases remains a gate. If the provider CPU or payload ceiling rejects supported legitimate play, keep Worldwide closed until a measured policy and player-facing limit are reviewed.
8. Only after staging passes and the production migration/verifier checkpoint is approved, configure the protected **ranked-verifier** GitHub environment with **SUPABASE_PROJECT_REF** set to **knifhjdbzvabgrgxskwb** and a private **SUPABASE_ACCESS_TOKEN** secret. Run **Actions → Deploy ranked verifier by request** from main with **deploy verify-hunt**. Expect a successful deploy and HTTP 204 for verifier OPTIONS. Confirm the Gauntlet row still closed and the public course exact before requesting activation. Keep personal credentials and service-role keys out of Actions logs and chat.

        node scripts/prepare-camp-deployment.mjs /tmp/rr-first-flight-edge
        cd /tmp/rr-first-flight-edge
        supabase functions deploy verify-hunt --project-ref "$RR_APPROVED_STAGE_REF" --use-api

## Hosted capacity evidence

The matching Free staging run passed 10, 30, 45, 58 and 60-minute loads. The 60-minute fixtures reached **432,000 ticks** with seeds **4, 14 and 20**, and all three also passed with the production-equivalent build. The table shows synchronous replay compute inside the function and elapsed end-to-end verification across requests. The long fixtures used a staging-only ticket clock. [Hosted measurements](evidence/first-flight/hosted-verifier-capacity.json) · [Matched baseline run](https://github.com/bladunk/Retriever-Run/actions/runs/48232872638) · [Accepted hosted run](https://github.com/bladunk/Retriever-Run/actions/runs/48233928127)

| Fixture length | Original single pass | Checkpointed result | Slowest successful slice |
| --- | --- | --- | ---: |
| 10 minutes | Accepted, 800 ms compute | 1 passed, 0.91 s total | 450 ms |
| 30 minutes | HTTP 546 worker limit | 1 passed, 2.19 s total | 450 ms |
| 45 minutes | HTTP 546 worker limit | 1 passed, 3.08 s total | 457 ms |
| 58 minutes | HTTP 546 worker limit | 1 passed, 4.60 s total | 463 ms |
| 60 minutes | HTTP 546 worker limit | 3 passed, 3.74 s–4.84 s total | 475 ms |

Supabase budgets **2 seconds of CPU per worker**, **256 MiB of memory** and a **150-second Free worker lifetime**. The CPU budget is the binding constraint indicated by the synchronous profile and the failures after roughly two to four seconds. The hosted log query returned no separate limit subtype, and hosted RSS was unavailable. Successful slices sampled at most **22.35 MiB of used V8 heap** after work and took at most **475.2 ms** of synchronous compute. The Node profile identified collision sweeps as the main cost and showed about **25–36%** lower median CPU for matched near-cap replays after removing repeated geometry work. The single-pass optimization reached 45 minutes on a fresh worker and still exceeded the limit at 58 minutes. Durable checkpoints keep any later worker from having to replay already-verified ticks. [Supabase runtime limits](https://supabase.com/docs/guides/functions/limits)

All exact-cap production-equivalent replays completed in **3.40–3.81 seconds** with no provider retries in this sample. The tests also cover malformed replay rejection, a temporary request disconnect, identical duplicate receipts, and independent aggregate bests. The local database regression additionally verifies retry after the server has committed a checkpoint but before its response arrives. A full-cap submission uses six requests and sends approximately **300 KB** of replay bodies before any retries. It retains at most one bounded checkpoint for that ticket. A failed worker can leave its existing 30-second lease before the durable queue resumes, and the existing ticket pruning policy bounds the retention of abandoned state.

## Replacement project cutover

Follow the approval order in the [launch runbook](LAUNCH_RUNBOOK.md#canonical-execution-order). Separate the reviewed code merge, the backend deployment, the production client cutover, any fresh start, and Worldwide activation. Use the existing known-good Pages archive and private backup procedure before applying the migration.

1. Verify the replacement project already contains the original closed seasons and current Gauntlet SQL. Review the catalog inventory before applying changes. With migration approval, run [202612090001_gauntlet_checkpoints.sql](../../supabase/migrations/202612090001_gauntlet_checkpoints.sql) once in the replacement project's SQL Editor. It adds two private ticket fields and three service-role procedures. It touches no existing records and opens no controls. [Replacement SQL Editor](https://supabase.com/dashboard/project/knifhjdbzvabgrgxskwb/sql/new)
2. Use **GitHub → Settings → Environments → ranked-verifier**. Set **SUPABASE_PROJECT_REF** to **knifhjdbzvabgrgxskwb** and add a deployment-scoped **SUPABASE_ACCESS_TOKEN** in that environment. Run the existing **Deploy ranked verifier by request** workflow on **main** with **deploy verify-hunt** after the code merge and separate deployment approval. Confirm **verify-hunt** responds to OPTIONS with HTTP 204. [Workflow](https://github.com/bladunk/Retriever-Run/actions/workflows/deploy-verifier.yml)
3. Set **RR_ENABLE_GAUNTLET_CHECKPOINTS=true** in the replacement project's **Edge Functions → Secrets** before opening the final season. With ranked rollout approval, configure anonymous sign-ins for the replacement Auth provider. Keep **RR_ENABLE_GAUNTLET** off until the separate activation checkpoint. Verify all season flags and feedback intake are closed. [Replacement Edge Functions](https://supabase.com/dashboard/project/knifhjdbzvabgrgxskwb/functions)
4. After client cutover approval, replace the Pages repository variables **SUPABASE_URL** and **SUPABASE_PUBLISHABLE_KEY** with **https://knifhjdbzvabgrgxskwb.supabase.co** and the replacement project's publishable key. Use the Pages dispatch from reviewed **main**. Recheck the production build, anonymous Auth availability, the closed Gauntlet board and closed feedback RPC, and the physical owner smoke. Old hosted identities and social records need the original Auth/database backup to carry forward. [GitHub Actions variables](https://github.com/bladunk/Retriever-Run/settings/variables/actions)
5. Confirm the owner save export and restore rehearsal, then review the exact fresh-start scope separately. Approve or decline that scope before activation. Production feedback intake has its own approval and authorization setup. [Fresh-start checkpoint](LAUNCH_RUNBOOK.md#fresh-start-option-v1) · [Feedback operations](COMMAND_CENTER_OPERATIONS.md)

The Edge verifier uses at most **72,000 ticks** per Gauntlet invocation. Long submissions retain the same 432,000-tick cap and canonical replay format. The service binds progress to the owner, signed ticket, seed, and digest of the original replay. The browser resends that replay. It receives a continuation status and cannot read or choose the checkpoint. The existing ranked queue retries unavailable workers. Keep the checkpoint migration additive for rollback and disable both Gauntlet flags before deploying an earlier backend.

## Activate and smoke-test after approval

Run the first statement only in the explicitly approved target and after staging acceptance and backup. Confirm the exact season is currently closed and all prerequisites from the inventory pass. In production, set **RR_ENABLE_GAUNTLET=true** under **Edge Functions → Secrets** after explicit activation approval. The statement should change exactly one row. Zero rows means stop and review prerequisites. The second statement closes the target rapidly and can be used independently of the Edge flag.

```sql
-- Approved activation after successful hosted acceptance.
update retriever_camp.ranked_control
set active = true
where season = 'the-gauntlet-1' and course = 'migration-30-gauntlet-1' and not active
  and not exists (select 1 from retriever_camp.ranked_control where active)
  and to_regprocedure('public.rr_mastery_ticket(text)') is not null
  and to_regprocedure('public.rr_gauntlet_claim(uuid,uuid,integer,text)') is not null
  and to_regprocedure('public.rr_gauntlet_continue(uuid,uuid,uuid,text,jsonb)') is not null
  and to_regprocedure('public.rr_gauntlet_finish(uuid,uuid,uuid,text,jsonb)') is not null
  and to_regprocedure('public.rr_connected_standings(text,uuid,integer,text)') is not null
returning season, course, active;

-- Emergency closure. Verify the returned row has active = false.
update retriever_camp.ranked_control
set active = false
where season = 'the-gauntlet-1' and course = 'migration-30-gauntlet-1'
returning season, course, active;
```

On the published app, verify an actual eligible owner hunt reaches the correct Worldwide rank and independent bests. This is a genuine owner result in the approved live season. Synthetic results belong in staging. Check that eligible peers can follow an accepted friendship or join the approved Camp, with outsider access denied. If any check fails, run emergency closure, confirm a new ranked ticket returns closed and start an ordinary and offline Hunt. Keep prior results and receipts for investigation. Reopen through the same explicit checkpoint after the issue is resolved.

## Free-tier planning estimate

Assume eight hunts per person per month, two ranked tickets, three Edge invocations including retries, 12 board requests at 12 KiB, three Auth requests at 2 KiB and three verification or social responses at 4 KiB. Use 162 KiB of monthly backend egress per player. Budget 10 KiB of persistent records per new player for this season including index overhead and bounded receipts. Raw replays are validated in memory. Use a conservative 71.233 MB of Pages transfer for one complete cold install including the optional 49.179 MB film. Repeated installs, unavailable caches, updates, more frequent board requests and heavy replay submissions can increase these estimates.

| Monthly players | Hunts | Ranked tickets | Edge calls | Backend egress | Database growth estimate | Pages cold delivery |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 10 | 80 | 20 | 30 | 1.66 MB | 0.10 MB | 0.71 GB |
| 25 | 200 | 50 | 75 | 4.15 MB | 0.26 MB | 1.78 GB |
| 100 | 800 | 200 | 300 | 16.59 MB | 1.02 MB | 7.12 GB |
| 500 | 4,000 | 1,000 | 1,500 | 82.94 MB | 5.12 MB | 35.62 GB |
| 1,000 | 8,000 | 2,000 | 3,000 | 165.89 MB | 10.24 MB | 71.23 GB |
| 5,000 | 40,000 | 10,000 | 15,000 | 829.44 MB | 51.20 MB | 356.17 GB |
| 10,000 | 80,000 | 20,000 | 30,000 | 1,658.88 MB | 102.40 MB | 712.33 GB |

Supabase lists 50,000 free monthly active users, 500 MB database capacity, 5 GB uncached egress, 5 GB cached egress, 1 GB file storage and 500,000 free Edge invocations. Published function limits include 256 MB of memory, 2 seconds of CPU and a 150-second Free worker window. These are shared quotas, with existing traffic charged against the same project. Pages has a soft 100 GB/month bandwidth ceiling and 1 GB published-site size limit. At 71.233 MB per complete cold download, roughly 1,403 downloads consume the Pages soft limit. Retried transfers and repeat visitors reduce headroom. [Supabase plans](https://supabase.com/pricing) · [Supabase function quotas](https://supabase.com/docs/guides/functions/limits) · [Invocation quota](https://supabase.com/docs/guides/platform/manage-your-usage/edge-function-invocations) · [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

Start with an owner-approved small group and check Supabase organization **Usage** and the function logs. Track approximate Pages transfers from agreed cohort sizes and any GitHub usage notices. Backend estimates exclude screenshot bytes. Existing report caps permit up to 196.6 MB of screenshots before overhead if all 1,000 eligible rows hold maximum-size attachments. Review at 70 GB Pages transfer or 70% of relevant Supabase quotas, or sooner if verification timeouts or abuse rise. Pause distribution, close ranked admission and investigate before further invitations. Test solo startup when the backend is disconnected. Costs and capacity here are projections. The draft makes no paid or hosted change.
