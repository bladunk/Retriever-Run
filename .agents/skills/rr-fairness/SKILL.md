---
name: rr-fairness
description: Use when reviewing procedural generation, maneuver balance or fairness in Retriever Run.
---

# FAIRNESS review

Read AGENTS.md and the guidance under docs/production/ in OBSTACLES.md and RAPTOR_ARCHITECTURE.md.
Keep experiments within the assigned scope and use disposable outputs.

1. Run tools/forge/sample.mjs and routes.py per the Forge guide. Compare equal seeds, rules and horizons across revisions.
2. Stratify frequent triples by stage. Replay flagged rows from every advertised predecessor exit with lane travel, jump recovery, input delay and both speed bounds.
3. Provide seed, row, preceding state and last safe input for each failure. Check local and competitive replay separately. A clear timing screen cannot certify reachability.
