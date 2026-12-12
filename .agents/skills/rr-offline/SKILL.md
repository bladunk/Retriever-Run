---
name: rr-offline
description: Use when checking offline architecture, cache updates or release readiness in Retriever Run.
---

# OFFLINE review

Read AGENTS.md and the guidance under docs/production/ in RELEASE_CHECKLIST.md and LAUNCH_RUNBOOK.md.
Keep experiments within the assigned scope and use disposable outputs.

1. Use isolated local origins and disposable saves. Inventory worker scope, versioned cache and asset URLs under the deployment subpath.
2. Prime revision A, close tabs and reopen offline. Interrupt B installation then reconnect. Inspect waiting worker, old tabs, cache cleanup and both current and legacy save recovery.
3. Rehearse rollback locally from a backup. Provide revision matrix, failed requests and restoration evidence. Leave hosting, ranked activation and resets to separate approvals.
