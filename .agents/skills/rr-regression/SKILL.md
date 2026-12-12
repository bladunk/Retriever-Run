---
name: rr-regression
description: Use when adding automated regression tests or reproducing browser failures in Retriever Run.
---

# REGRESSION review

Read AGENTS.md and the guidance under docs/production/ in PRODUCTION_TEST_MATRIX.md.
Keep experiments within the assigned scope and use disposable outputs.

1. Find the nearest test and relevant survey. Freeze seed, time, rules and fixtures. Reproduce the failure and verify the failing assertion targets the actual defect.
2. Prefer Node for invariants and Playwright for lifecycle and input. Use explicit readiness signals, fresh contexts and local fixtures. Collect page errors, console, failed requests and traces.
3. Repeat the focused test and full applicable suite. Report flaky cases, runtime versions and exact replay commands. Never silently refresh a failing baseline.
