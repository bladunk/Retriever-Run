# Competitive activation checklist

The candidate targets season `the-gauntlet-1`, course `migration-30-gauntlet-1` and the replay contract of the same season name. Ordinary Hunt remains an offline-compatible Gauntlet run. Ranked entry requires an online ticket and prepared content.

## Current launch gate

Wilderness Awaits cinematic acceptance and native iPhone playback are pending. The ranked season, hosted benchmarks, restore rehearsal and any approved fresh-start work remain distinct from film delivery. [Current review and pending work](WILDERNESS_AWAITS_REPORT.md)

## Prepared architecture and pending verification

- The existing Edge verifier recognized only the historical course and opt-in Original Mastery. The draft adds Gauntlet dispatch behind `RR_ENABLE_GAUNTLET`, disabled by default. The additive SQL registers a closed season and returns its exact course on admission. The ranked endpoint still derives the identity from Auth, obtains a server seed and recalculates canonical results from accepted inputs. Browser scores have no write authority.
- Original `great-migration-1`, `one-more-hunt-1` and local Challenge scores retain their established purpose. The browser prefers the Gauntlet standings when the new season exists and can show the older closed board on deployments that lack it. Each displayed verified metric is its own best. The ordering is by score descending, first record timestamp and stable player ID.
- Anonymous solo play still works without Auth. Ranked tickets require the existing optional nickname enrollment. Private Camp membership and accepted friendships limit their lists. Direct score and ticket tables remain inaccessible to ordinary roles. The existing opt-in publication control, feedback privacy and authorized deletion paths remain separate.
- Tickets expire after 48 hours. Four starts per minute and 60 per day per identity, one active verifier lease per identity and four total leases bound the already-enrolled workload. Claims enforce plausible elapsed time. Transactions issue verified awards only once. Retry restores the same receipt. Keep the existing limits and add independent hosted admission, per-origin monitoring and bot controls using owner-approved platform tools if the observed load warrants it.
- Ranked terminal runs fit at most 432,000 ticks, 8,192 accepted moves and an 80 KiB request. Excess unranked gameplay can continue and retain its local record. The 60-minute tick ceiling is a theoretical bound. A demanding sequence can reach the move limit earlier. An isolated replay run is not evidence that the hosted CPU budget can support the same duration. [Edge runtime limits](https://supabase.com/docs/guides/functions/limits)

## Approval and execution

1. In the confirmed target project, inventory `supabase_migrations.schema_migrations`, installed function signatures and season rows. Keep `great-migration-1`, `one-more-hunt-1` and the candidate closed during review. Reconcile available backups and private credentials. The original phase-nine consolidated install does not include current migrations. [Connected operations](CONNECTED_OPERATIONS.md)
2. On disposable staging only, use the [reviewed additive migration](../../supabase/migrations/202612050001_gauntlet_season.sql) after its prerequisites. Prepare the Edge bundle with `node scripts/prepare-camp-deployment.mjs /path/to/staging-bundle`. Use the bundle’s verifier, the existing JWT validation and restricted service role. Keep `RR_ENABLE_GAUNTLET` false until the isolated staging test is approved.
3. Run hosted tests with two synthetic enrolled players, an unrelated anonymous member and a signed-out visitor. Prepare actual ranked entries for short and long terminal runs, including approaching both caps. Check network interruption, timeout and retry, idempotent receipts, expiry, rejected bad course, ownership mismatch, closed-season status, ticket and request limits, score tie, own position outside the front page, independent metrics, privacy withdrawal, private Camp access and an accepted friendship. Measure actual CPU, worker error rate and response latency under four admitted runs. Archive or remove staging fixtures only by the staging owner’s policy.
4. If the hosted runs exceed the stated CPU limit, keep the season closed. Establish a measured ranked cap that still permits realistic Gauntlet runs, or review a bounded verification architecture. Update both client and server policy together and get owner approval before activation.
5. After approved client deployment, backup and staged acceptance, execute only approved missing additive changes. Deploy the staged verifier under separate approval. Confirm the new season is still closed. With the owner’s explicit activation approval, enable the verifier flag in the confirmed project, then activate the exact Gauntlet row below. Review only the intended row.
6. Submit a genuine eligible run, confirm its canonical receipt with the real client, check ranking and independent metrics, and confirm successful private access isolation. Disable the season again if an acceptance check fails.

```sql
-- Read-only inventory.
select season, course, active, public_career_enabled
from retriever_camp.ranked_control order by season;

-- Only after explicit approval and verified hosted acceptance.
update retriever_camp.ranked_control
set active = true
where season = 'the-gauntlet-1' and course = 'migration-30-gauntlet-1' and not active
returning season, course, active;

-- Emergency pause. Preserve records, identities and local play.
update retriever_camp.ranked_control
set active = false
where season = 'the-gauntlet-1' and course = 'migration-30-gauntlet-1'
returning season, course, active;
```

## Free-tier planning estimate

Assume eight hunts per person per month, two ranked tickets, three Edge invocations including retries, 12 board requests at 12 KiB, three Auth requests at 2 KiB and three verification or social responses at 4 KiB. Use 162 KiB of monthly backend egress per player. Budget 10 KiB of persistent records per new player for this season including index overhead and bounded receipts. Raw replays are validated in memory. Use a conservative 55 MB of Pages transfer for one cold install including the optional film. Repeated installs, unavailable caches, updates, more frequent board requests and heavy replay submissions can increase these estimates.

| Monthly players | Hunts | Ranked tickets | Edge calls | Backend egress | Database growth estimate | Pages cold delivery |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 25 | 200 | 50 | 75 | 4.15 MB | 0.26 MB | 1.375 GB |
| 100 | 800 | 200 | 300 | 16.59 MB | 1.02 MB | 5.5 GB |
| 500 | 4,000 | 1,000 | 1,500 | 82.94 MB | 5.12 MB | 27.5 GB |
| 1,000 | 8,000 | 2,000 | 3,000 | 165.89 MB | 10.24 MB | 55 GB |
| 5,000 | 40,000 | 10,000 | 15,000 | 829.44 MB | 51.20 MB | 275 GB |
| 10,000 | 80,000 | 20,000 | 30,000 | 1.66 GB | 102.40 MB | 550 GB |

Supabase lists 50,000 free monthly active users, 500 MB database capacity, 5 GB uncached egress 5 GB cached egress and 500,000 free Edge invocations. Published function limits include 256 MB of memory, 2 seconds of CPU and a 150-second Free worker window. These are shared quotas, with existing traffic charged against the same project. Pages has a soft 100 GB/month bandwidth ceiling and 1 GB published-site size limit. At 55 MB per complete cold download, roughly 1,800 downloads consume the Pages soft limit. Retried transfers and repeat visitors reduce headroom. [Supabase plans](https://supabase.com/pricing) · [Supabase function quotas](https://supabase.com/docs/guides/functions/limits) · [Invocation quota](https://supabase.com/docs/guides/platform/manage-your-usage/edge-function-invocations) · [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

Start with an owner-approved small group and read the existing platform dashboards. Review at 70 GB Pages transfer or 70% of relevant Supabase quotas, or sooner if verification timeouts or abuse rise. Pause distribution, close ranked admission and investigate before further invitations. Test solo startup when the backend is disconnected. Costs and capacity here are projections. The draft makes no paid or hosted change.
