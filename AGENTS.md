# Working on Retriever Run

Start with README.md for controls and local commands. Under docs/production/ read
PLAYER_FIRST_CHARTER.md, MASTER_ROADMAP.md and ARCHITECTURE.md first. Match the
assignment to the current package version and branch. Historical root reports,
phase reports and release snapshots describe their own revisions. Check current
code and the latest accepted evidence before treating a snapshot as a baseline.

## Scope and ownership

* Record base SHA, intended paths, shared contracts, verification and owner in the
  task handoff. Use a clean clone or separate worktree from the agreed base on
  codex/<task>. Never switch, clean, stash or regenerate files in a peer's checkout.
* Agree on one writer per shared file (especially version, lockfile, progress,
  asset manifests, worker and release notes). Coordinate changes to exports,
  fixtures, cache keys and schemas before implementation. Keep unrelated formatting out.
* Protect seeded generation, scoring, replay compatibility, ranked isolation,
  saves and migrations, guest/offline access, privacy and accessibility. Preserve
  free play. Do not use live accounts or credentials in tests. Changes to hosted
  services, competition, deployment, dependencies or private references need
  explicit scope. Keep secrets and private media out of patches and captures.
* Follow adjacent ES module conventions, deterministic inputs and existing test
  patterns. Keep visual randomness independent from simulation. Bound work and
  allocations in frame loops. Dispose GPU resources. Preserve portrait touch,
  comfort settings and WebGL2 recovery.
* For art consult ART_PIPELINE.md, ASSET_LICENSES.md, TERRITORIES.md and
  PERFORMANCE_BUDGET.md. Retain source hashes, terms, credits and edit history.
  For hazards consult OBSTACLES.md and RAPTOR_ARCHITECTURE.md. Check collision
  parity, recovery, sightlines and last viable inputs at speed.

## Validate and hand off

Use Node >=22.12 and npm ci in a fresh checkout. For game changes run npm test,
npm run build and applicable surveys and browser suites per PRODUCTION_TEST_MATRIX.md
and PROVING_GROUNDS_PROTOCOL.md. Inspect scripts for outputs and endpoints first.
Use local fixtures. Separate browser captures from device measurements. For
toolkit-only changes follow [Forge](tools/forge/README.md). Keep tools, scratch
reports and optional environments outside runtime imports, public and build inputs.
Select the matching .agents/skills/rr-*/SKILL.md by description.

Before a draft PR compare against the agreed base and check git diff --check.
Include base/head, owned paths, commands and failures, seeds, environments,
evidence, limitations, conflicts and rollback in the PR. Recheck overlapping
changes with the integration lead after peers land. Retest the combined revision
in a separate checkout. Never force-push a peer branch. The designated integrator
coordinates order and updates shared records once.

Follow RELEASE_CHECKLIST.md including permanent acceptance, save backup and
recoverable artifact. Consult LAUNCH_RUNBOOK.md, CONNECTED_OPERATIONS.md and
COMPETITIVE_ACTIVATION_CHECKLIST.md for relevant operations. Verify cold/warm
offline updates, older saves and rollback. Owner approval for merge, deployment,
ranked activation and resets are separate decisions. A draft authorizes none.
