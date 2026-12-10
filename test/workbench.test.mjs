import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  analyzeKiloPatchDiff,
  validateAndHardenContainerSpec,
  routeCrusoeCleanInference,
  buildAndVerifySerpApiCitations,
  analyzeGitKrakenBranchGraph,
  buildMesciusTelemetryGrid,
  runAgenticWorkbenchPipeline
} from "../src/workbench-engine.mjs";

test("1. Kilo Track ($2,000): detects hardcoded credential & approves clean tested diffs", () => {
  const riskyDiff = [
    "+++ b/src/auth.js",
    "+const api_key = \"sk_live_1234567890abcdef\";",
    "+eval(userPayload);"
  ].join("\n");
  const blocked = analyzeKiloPatchDiff(riskyDiff);
  assert.equal(blocked.verdict, "BLOCK");
  assert.ok(blocked.findings.some(f => f.rule === "HARDCODED_CREDENTIAL"));

  const cleanDiff = [
    "+++ b/src/math.js",
    "+export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));",
    "+++ b/test/math.test.js",
    "+assert.equal(clamp(12, 0, 10), 10);"
  ].join("\n");
  const approved = analyzeKiloPatchDiff(cleanDiff);
  assert.equal(approved.verdict, "APPROVE");
  assert.equal(approved.readinessScore, 100);
});

test("2. Red Hat Track ($2,000): auto-hardens container manifest to OpenShift restricted-v2 SCC", () => {
  const rawSpec = { image: "quay.io/demo/api:latest" };
  const res = validateAndHardenContainerSpec(rawSpec);
  assert.equal(res.compliantBefore, false);
  assert.equal(res.openshiftRestrictedV2Ready, true);
  assert.equal(res.hardenedSpec.image, "quay.io/demo/api:1.0.0");
  assert.equal(res.hardenedSpec.securityContext.runAsNonRoot, true);
  assert.equal(res.hardenedSpec.securityContext.allowPrivilegeEscalation, false);
  assert.ok(res.hardenedSpec.resources.limits.memory);
  assert.ok(res.hardenedSpec.readinessProbe);
});

test("3. Crusoe Track ($1,000): selects clean-energy GPU endpoint within latency & cost SLO", () => {
  const route = routeCrusoeCleanInference({ maxLatencyMs: 180, maxCostPer1MUsd: 1.20 });
  assert.equal(route.routed, true);
  assert.equal(route.selected.id, "crusoe-wyoming-l40s");
  assert.ok(route.selected.carbonSavedPct > 90);
});

test("4. SerpApi Track ($1,000): enforces deep HTTPS links and rejects bare homepages & search wrappers", () => {
  const out = buildAndVerifySerpApiCitations({
    topic: "Kubernetes PodSecurity restricted",
    organicResults: [
      { title: "Home", link: "https://kubernetes.io/" },
      { title: "Wrapper", link: "https://www.google.com/search?q=k8s" },
      { title: "Pod Security Standards", link: "https://kubernetes.io/docs/concepts/security/pod-security-standards/", snippet: "Restricted profile." }
    ]
  });
  assert.equal(out.verifiedCount, 1);
  assert.equal(out.rejectedCount, 2);
  assert.equal(out.verifiedCitations[0].url, "https://kubernetes.io/docs/concepts/security/pod-security-standards/");
});

test("5. GitKraken Track ($1,000): detects hotspot branch collisions & orders conflict-free merges first", () => {
  const dag = analyzeGitKrakenBranchGraph([
    { name: "feat/billing-core", files: ["src/router.js", "src/ledger.js"], linesChanged: 180 },
    { name: "feat/auth-guard", files: ["src/router.js", "src/auth.js"], linesChanged: 95 },
    { name: "docs/openapi-spec", files: ["docs/openapi.yaml"], linesChanged: 40 }
  ]);
  assert.equal(dag.conflictHotspots.length, 1);
  assert.deepEqual(dag.conflictHotspots[0].sharedFiles, ["src/router.js"]);
  assert.equal(dag.recommendedMergeOrder[0], "docs/openapi-spec");
});

test("6. MESCIUS Track ($2,000) & Unified 6-Agent Pipeline execution", () => {
  const grid = buildMesciusTelemetryGrid([
    { sponsorTrack: "Crusoe", latencyMs: 145, costUsd: 0.002 },
    { sponsorTrack: "Crusoe", latencyMs: 280, costUsd: 0.003 }
  ], { slaLatencyMs: 250 });
  assert.equal(grid.rows.length, 1);
  assert.equal(grid.rows[0].slaStatus, "SLA_BREACH");
  assert.match(grid.csvExport, /sponsorTrack,runCount/);

  const full = runAgenticWorkbenchPipeline({
    diffText: "+++ b/src/app.js\n+export const ok = true;\n+++ b/test/app.test.js\n+assert(ok);",
    containerSpec: { image: "quay.io/org/svc:2.1.0" },
    inferenceSlo: { maxLatencyMs: 240, maxCostPer1MUsd: 2.0 },
    groundingInput: {
      topic: "OpenShift SCC",
      organicResults: [{ title: "SCC Docs", link: "https://docs.redhat.com/en/documentation/openshift_container_platform/4.17" }]
    },
    branches: [{ name: "feat/clean", files: ["src/app.js"], linesChanged: 12 }]
  });
  assert.equal(full.releaseReady, true);
  assert.equal(full.mescius.rows.length, 5);
});

test("7. Clean-room open-source guard: zero leaked proprietary markers or credentials", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const forbidden = new RegExp(["SKILL\\.md", "gho_[A-Za-z0-9]{10,}", "AIza[A-Za-z0-9_-]{20,}", "PORTONE", "INICIS"].join("|"), "i");
  for (const rel of ["package.json", "src/workbench-engine.mjs"]) {
    const txt = fs.readFileSync(path.join(root, rel), "utf8");
    assert.equal(forbidden.test(txt), false, `Clean-room check failed on ${rel}`);
  }
});
