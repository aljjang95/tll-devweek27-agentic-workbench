# tll-devweek27-agentic-workbench

Open-source (`MIT License`) **6-Agent Release Gate, OpenShift Container Hardener, Clean-Compute Inference Router & Reactive Telemetry Grid Workbench** built for the **[DeveloperWeek 2027 Hackathon](https://developerweek-2027-hackathon.devpost.com/)**.

- **Live Interactive Workbench**: https://aljjang95.github.io/tll-devweek27-agentic-workbench/
- **License**: MIT (`LICENSE`, 100% creator IP retained)

## Multi-Sponsor Track Architecture

Per DeveloperWeek 2027 Hackathon Rules (*"Teams can submit to as many challenges as they want"*), `src/workbench-engine.mjs` unifies six modular engineering capabilities in a zero-dependency ES Module DAG:

1. **Kilo – For Devs, By Devs (`$2,000` Track)**: `analyzeKiloPatchDiff()` performs deterministic unified-diff security & test-companion auditing (`HARDCODED_CREDENTIAL`, `DYNAMIC_CODE_EXECUTION`, `UNBOUNDED_LOOP_RISK`, `MISSING_COMPANION_TEST`) and emits a `0–100` readiness score (`APPROVE` / `REVISE` / `BLOCK`).
2. **Red Hat (`$2,000` Track)**: `validateAndHardenContainerSpec()` audits container specs and automatically upgrades unpinned/root manifests to Red Hat OpenShift `restricted-v2` SecurityContextConstraints (`runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, CPU/memory quotas, `/healthz` readiness probe).
3. **MESCIUS (`$2,000` Track)**: `buildMesciusTelemetryGrid()` aggregates multi-agent execution telemetry into Wijmo/SpreadJS-compatible typed column bindings with mean/P95 latency rollups, SLA breach detection, interactive multi-column sorting, and instant CSV export.
4. **Crusoe (`$1,000` Track)**: `routeCrusoeCleanInference()` selects optimal geothermal, hydro, or stranded flared-gas GPU endpoints (`H100` / `L40S` / `A100`) under hard P95 latency and token-cost SLOs while quantifying grid $\text{CO}_2$ savings.
5. **SerpApi (`$1,000` Track)**: `buildAndVerifySerpApiCitations()` transforms technical advisories into targeted SerpApi queries and filters `organic_results` to reject bare domain homepages and redirect wrappers in favor of deep HTTPS specification URLs.
6. **GitKraken (`$1,000` Track)**: `analyzeGitKrakenBranchGraph()` computes pairwise file-touch conflict hotspots across active branches and outputs a conflict-minimizing atomic merge order.

## Quick Verification

```bash
node --test test/workbench.test.mjs
```
