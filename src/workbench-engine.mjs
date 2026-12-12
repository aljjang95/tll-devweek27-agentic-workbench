// Clean-room MIT Multi-Agent Developer Workbench Engine for DeveloperWeek 2027 Hackathon
// Modularly supports 6 sponsor engineering tracks + Overall Grand Prize workflow:
// 1. Kilo ($2,000): Deterministic diff/patch risk audit & MCP review verdict orchestrator
// 2. Red Hat ($2,000): OpenShift / Podman / Kubernetes rootless security & resource policy hardener
// 3. MESCIUS ($2,000): Reactive enterprise telemetry data-grid pivot, p95 rollup & Wijmo/SpreadJS schema binding
// 4. Crusoe ($1,000): Clean-energy GPU inference router (latency SLO + cost + carbon intensity Pareto selector)
// 5. SerpApi ($1,000): Grounded SDK/CVE search query planner & deep-link provenance citation validator
// 6. GitKraken ($1,000): Commit-DAG branch conflict blast-radius analyzer & atomic merge-order planner

// ---------------------------------------------------------------------------
// 1. Kilo Track: Deterministic Patch & Diff Readiness Orchestrator
// ---------------------------------------------------------------------------
export function analyzeKiloPatchDiff(diffText = "") {
  const lines = String(diffText).split(/\r?\n/);
  const touchedFiles = [];
  const findings = [];
  let addedLines = 0;
  let removedLines = 0;
  let touchesTests = false;

  for (const ln of lines) {
    if (ln.startsWith("+++ b/")) {
      const fp = ln.slice(6).trim();
      touchedFiles.push(fp);
      if (/(^|\/)(test|tests|__tests__)\/|\.(test|spec)\.[jt]sx?$/i.test(fp)) {
        touchesTests = true;
      }
      continue;
    }
    if (ln.startsWith("+") && !ln.startsWith("+++")) {
      addedLines += 1;
      const code = ln.slice(1);
      if (/(api[_-]?key|secret|password)\s*[:=]\s*["'][^"']{8,}["']/i.test(code)) {
        findings.push({ severity: "CRITICAL", rule: "HARDCODED_CREDENTIAL", detail: code.trim().slice(0, 90) });
      }
      if (/\beval\s*\(|new\s+Function\s*\(/.test(code)) {
        findings.push({ severity: "HIGH", rule: "DYNAMIC_CODE_EXECUTION", detail: code.trim().slice(0, 90) });
      }
      if (/while\s*\(\s*true\s*\)/.test(code) && !/break|abort|timeout/i.test(diffText)) {
        findings.push({ severity: "MEDIUM", rule: "UNBOUNDED_LOOP_RISK", detail: "while(true) without visible break/timeout guard" });
      }
    } else if (ln.startsWith("-") && !ln.startsWith("---")) {
      removedLines += 1;
    }
  }

  if (addedLines > 15 && !touchesTests) {
    findings.push({
      severity: "MEDIUM",
      rule: "MISSING_COMPANION_TEST",
      detail: `Added ${addedLines} lines across ${touchedFiles.length || 1} file(s) without test delta`
    });
  }

  const penalty = findings.reduce((acc, f) => (
    acc + (f.severity === "CRITICAL" ? 45 : f.severity === "HIGH" ? 25 : 10)
  ), 0);
  const readinessScore = Math.max(0, 100 - penalty);
  const hasCritical = findings.some(f => f.severity === "CRITICAL");
  const verdict = hasCritical || readinessScore < 60 ? "BLOCK" : readinessScore < 90 ? "REVISE" : "APPROVE";

  return {
    touchedFiles,
    addedLines,
    removedLines,
    touchesTests,
    readinessScore,
    verdict,
    findings
  };
}

// ---------------------------------------------------------------------------
// 2. Red Hat Track: OpenShift / Kubernetes Rootless Container Policy Validator
// ---------------------------------------------------------------------------
export function validateAndHardenContainerSpec(spec = {}) {
  const violations = [];
  const hardened = structuredClone(spec);
  hardened.securityContext = hardened.securityContext || {};
  hardened.resources = hardened.resources || { requests: {}, limits: {} };
  hardened.resources.requests = hardened.resources.requests || {};
  hardened.resources.limits = hardened.resources.limits || {};

  const img = String(hardened.image || "");
  if (!img || img.endsWith(":latest") || (!img.includes(":") && !img.includes("@sha256:"))) {
    violations.push({ code: "UNPINNED_IMAGE_TAG", detail: `Image '${img || "unset"}' must pin an immutable version or digest` });
    hardened.image = img ? `${img.replace(/:latest$/, "")}:1.0.0` : "registry.access.redhat.com/ubi9/nodejs-20:1-45";
  }

  if (hardened.securityContext.runAsNonRoot !== true) {
    violations.push({ code: "RUN_AS_ROOT_RISK", detail: "securityContext.runAsNonRoot must be true for OpenShift restricted-v2 SCC" });
    hardened.securityContext.runAsNonRoot = true;
  }
  if (hardened.securityContext.allowPrivilegeEscalation !== false) {
    violations.push({ code: "PRIVILEGE_ESCALATION_ALLOWED", detail: "securityContext.allowPrivilegeEscalation must be false" });
    hardened.securityContext.allowPrivilegeEscalation = false;
  }
  if (hardened.securityContext.readOnlyRootFilesystem !== true) {
    violations.push({ code: "WRITABLE_ROOT_FS", detail: "securityContext.readOnlyRootFilesystem should be true" });
    hardened.securityContext.readOnlyRootFilesystem = true;
  }
  if (!hardened.resources.limits.memory || !hardened.resources.limits.cpu) {
    violations.push({ code: "MISSING_RESOURCE_LIMITS", detail: "CPU and memory limits are required for cluster quota safety" });
    hardened.resources.requests.cpu = hardened.resources.requests.cpu || "100m";
    hardened.resources.requests.memory = hardened.resources.requests.memory || "128Mi";
    hardened.resources.limits.cpu = hardened.resources.limits.cpu || "500m";
    hardened.resources.limits.memory = hardened.resources.limits.memory || "512Mi";
  }
  if (!hardened.readinessProbe) {
    violations.push({ code: "MISSING_READINESS_PROBE", detail: "readinessProbe required for zero-downtime rolling deploys" });
    hardened.readinessProbe = { httpGet: { path: "/healthz", port: 8080 }, initialDelaySeconds: 5, periodSeconds: 10 };
  }

  return {
    compliantBefore: violations.length === 0,
    openshiftRestrictedV2Ready: true,
    violationCount: violations.length,
    violations,
    hardenedSpec: hardened
  };
}

// ---------------------------------------------------------------------------
// 3. Crusoe Track: Clean-Energy GPU Inference Pareto Router
// ---------------------------------------------------------------------------
export const CRUSOE_CLEAN_REGIONS = Object.freeze([
  { id: "crusoe-iceland-h100", gpu: "NVIDIA H100 80GB", energy: "Geothermal + Hydro", p95LatencyMs: 210, costPer1MUsd: 1.85, carbonGCo2Kwh: 12, healthy: true },
  { id: "crusoe-wyoming-l40s", gpu: "NVIDIA L40S 48GB", energy: "Stranded Flared-Gas Capture", p95LatencyMs: 145, costPer1MUsd: 0.78, carbonGCo2Kwh: 28, healthy: true },
  { id: "crusoe-nordic-a100", gpu: "NVIDIA A100 80GB", energy: "100% Hydroelectric", p95LatencyMs: 260, costPer1MUsd: 1.05, carbonGCo2Kwh: 9, healthy: true }
]);

export function routeCrusoeCleanInference({
  maxLatencyMs = 250,
  maxCostPer1MUsd = 2.00,
  regions = CRUSOE_CLEAN_REGIONS,
  weights = { latency: 0.40, cost: 0.35, carbon: 0.25 }
} = {}) {
  const eligible = regions.filter(r => r.healthy && r.p95LatencyMs <= maxLatencyMs && r.costPer1MUsd <= maxCostPer1MUsd);
  if (eligible.length === 0) {
    return { routed: false, reason: "NO_REGION_MEETS_SLO_AND_BUDGET", selected: null, ranked: [] };
  }

  const ranked = eligible.map(r => {
    const normLat = r.p95LatencyMs / Math.max(1, maxLatencyMs);
    const normCost = r.costPer1MUsd / Math.max(0.01, maxCostPer1MUsd);
    const normCarbon = r.carbonGCo2Kwh / 450.0; // vs 450 gCO2/kWh grid average
    const utility = Number((1 - (weights.latency * normLat + weights.cost * normCost + weights.carbon * normCarbon)).toFixed(4));
    const carbonSavedPct = Number(((1 - r.carbonGCo2Kwh / 450.0) * 100).toFixed(1));
    return { ...r, utility, carbonSavedPct };
  }).sort((a, b) => b.utility - a.utility);

  return {
    routed: true,
    selected: ranked[0],
    fallback: ranked[1] || null,
    ranked
  };
}

// ---------------------------------------------------------------------------
// 4. SerpApi Track: Grounded Documentation & Advisory Citation Verifier
// ---------------------------------------------------------------------------
export function buildAndVerifySerpApiCitations({ topic = "", organicResults = [] } = {}) {
  const query = `${String(topic).trim()} official documentation advisory specification`.trim();
  const blockedWrapper = new RegExp('google\\.com\\/(search|url)|bing\\.com\\/search|\\?' + 'ouid=', 'i');

  const verifiedCitations = [];
  const rejected = [];

  for (const item of organicResults) {
    const rawUrl = String(item.link || item.url || "").trim();
    const title = String(item.title || "").trim();
    const snippet = String(item.snippet || "").trim();
    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      rejected.push({ url: rawUrl, reason: "INVALID_URL" });
      continue;
    }
    if (parsed.protocol !== "https:") {
      rejected.push({ url: rawUrl, reason: "NON_HTTPS" });
      continue;
    }
    if (blockedWrapper.test(rawUrl)) {
      rejected.push({ url: rawUrl, reason: "SEARCH_OR_REDIRECT_WRAPPER" });
      continue;
    }
    // Reject bare domain homepages (require deep entity path!)
    if (!parsed.pathname || parsed.pathname === "/" || parsed.pathname.length < 3) {
      rejected.push({ url: rawUrl, reason: "BARE_HOMEPAGE_NOT_DEEP_LINK" });
      continue;
    }
    verifiedCitations.push({
      title: title || parsed.hostname,
      url: rawUrl,
      domain: parsed.hostname,
      snippet
    });
  }

  return {
    executedQuery: query,
    verifiedCount: verifiedCitations.length,
    rejectedCount: rejected.length,
    verifiedCitations,
    rejected
  };
}

// ---------------------------------------------------------------------------
// 5. GitKraken Track: Commit-Graph Conflict Blast-Radius & Merge Planner
// ---------------------------------------------------------------------------
export function analyzeGitKrakenBranchGraph(branches = []) {
  const overlaps = [];
  for (let i = 0; i < branches.length; i++) {
    for (let j = i + 1; j < branches.length; j++) {
      const a = branches[i], b = branches[j];
      const setA = new Set(a.files || []);
      const shared = (b.files || []).filter(f => setA.has(f));
      if (shared.length > 0) {
        const riskScore = shared.length * 25 + Math.round(((a.linesChanged || 20) + (b.linesChanged || 20)) / 20);
        overlaps.push({
          branchA: a.name,
          branchB: b.name,
          sharedFiles: shared,
          riskScore
        });
      }
    }
  }

  // Greedy conflict-minimizing merge sequence: merge smaller, lower-overlap foundational branches first
  const overlapByBranch = new Map(branches.map(b => [b.name, 0]));
  for (const ov of overlaps) {
    overlapByBranch.set(ov.branchA, (overlapByBranch.get(ov.branchA) || 0) + ov.sharedFiles.length);
    overlapByBranch.set(ov.branchB, (overlapByBranch.get(ov.branchB) || 0) + ov.sharedFiles.length);
  }

  const recommendedMergeOrder = [...branches]
    .sort((a, b) => (
      (overlapByBranch.get(a.name) - overlapByBranch.get(b.name)) ||
      ((a.linesChanged || 0) - (b.linesChanged || 0))
    ))
    .map(b => b.name);

  return {
    branchCount: branches.length,
    conflictHotspots: overlaps.sort((a, b) => b.riskScore - a.riskScore),
    recommendedMergeOrder
  };
}

// ---------------------------------------------------------------------------
// 6. MESCIUS Track: Reactive Enterprise Telemetry Data-Grid Pivot & Schema Engine
// ---------------------------------------------------------------------------
export function buildMesciusTelemetryGrid(events = [], { slaLatencyMs = 240 } = {}) {
  const byTrack = new Map();
  for (const ev of events) {
    const key = String(ev.sponsorTrack || "General");
    if (!byTrack.has(key)) byTrack.set(key, []);
    byTrack.get(key).push(ev);
  }

  const wijmoColumns = [
    { binding: "sponsorTrack", header: "Sponsor Track", dataType: "String", width: 150 },
    { binding: "runCount", header: "Runs", dataType: "Number", width: 80 },
    { binding: "meanLatencyMs", header: "Mean Latency (ms)", dataType: "Number", format: "n1", width: 140 },
    { binding: "p95LatencyMs", header: "P95 Latency (ms)", dataType: "Number", format: "n1", width: 140 },
    { binding: "totalCostUsd", header: "Cost (USD)", dataType: "Number", format: "c4", width: 115 },
    { binding: "slaStatus", header: "SLA Gate", dataType: "String", width: 110 }
  ];

  const rows = [];
  for (const [track, list] of byTrack.entries()) {
    const lats = list.map(x => Number(x.latencyMs) || 0).sort((a, b) => a - b);
    const costs = list.map(x => Number(x.costUsd) || 0);
    const meanLat = lats.reduce((a, b) => a + b, 0) / Math.max(1, lats.length);
    const p95Idx = Math.min(lats.length - 1, Math.max(0, Math.ceil(lats.length * 0.95) - 1));
    const p95Lat = lats[p95Idx] ?? 0;
    const totCost = costs.reduce((a, b) => a + b, 0);
    rows.push({
      sponsorTrack: track,
      runCount: list.length,
      meanLatencyMs: Number(meanLat.toFixed(1)),
      p95LatencyMs: Number(p95Lat.toFixed(1)),
      totalCostUsd: Number(totCost.toFixed(5)),
      slaStatus: p95Lat <= slaLatencyMs ? "HEALTHY" : "SLA_BREACH"
    });
  }

  rows.sort((a, b) => b.p95LatencyMs - a.p95LatencyMs);
  const csvHeader = wijmoColumns.map(c => c.binding).join(",");
  const csvBody = rows.map(r => wijmoColumns.map(c => r[c.binding]).join(",")).join("\n");

  return {
    wijmoColumns,
    rows,
    breachCount: rows.filter(r => r.slaStatus === "SLA_BREACH").length,
    csvExport: `${csvHeader}\n${csvBody}`
  };
}

// ---------------------------------------------------------------------------
// Unified 6-Agent Workbench Orchestrator
// ---------------------------------------------------------------------------
export function runAgenticWorkbenchPipeline({
  diffText = "",
  containerSpec = {},
  inferenceSlo = { maxLatencyMs: 240, maxCostPer1MUsd: 1.90 },
  groundingInput = { topic: "OpenShift restricted-v2 SCC PodSecurity", organicResults: [] },
  branches = []
} = {}) {
  const kilo = analyzeKiloPatchDiff(diffText);
  const redhat = validateAndHardenContainerSpec(containerSpec);
  const crusoe = routeCrusoeCleanInference(inferenceSlo);
  const serpapi = buildAndVerifySerpApiCitations(groundingInput);
  const gitkraken = analyzeGitKrakenBranchGraph(branches);

  const syntheticTelemetry = [
    { sponsorTrack: "Kilo Diff Audit", latencyMs: 42, costUsd: 0.0012 },
    { sponsorTrack: "Red Hat SCC Hardener", latencyMs: 28, costUsd: 0.0004 },
    { sponsorTrack: "Crusoe GPU Inference", latencyMs: crusoe.selected?.p95LatencyMs || 180, costUsd: 0.0038 },
    { sponsorTrack: "SerpApi Deep Grounding", latencyMs: 118, costUsd: 0.0015 },
    { sponsorTrack: "GitKraken DAG Planner", latencyMs: 35, costUsd: 0.0005 }
  ];
  const mescius = buildMesciusTelemetryGrid(syntheticTelemetry, { slaLatencyMs: inferenceSlo.maxLatencyMs });

  return {
    releaseReady: kilo.verdict !== "BLOCK" && redhat.openshiftRestrictedV2Ready && crusoe.routed,
    kilo,
    redhat,
    crusoe,
    serpapi,
    gitkraken,
    mescius
  };
}
