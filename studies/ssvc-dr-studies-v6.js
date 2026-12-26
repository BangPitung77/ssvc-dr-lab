// SSVC-DR prototype studies, rerun for Proposal v6 (Option A lab).
// 1. Pilot: the 18 illustrative and documented cases of the lab (Table 3.15).
// 2. Simulation: four critical patches of 2026 x five evidence scenarios (Table 3.18).
// The engine is loaded exactly as the lab ships it; each SSVC-DR result is checked
// against an independent implementation of the proposal's rules.
"use strict";
const fs = require("fs");
const vm = require("vm");
const crypto = require("crypto");

const LAB = process.argv[2] || "en/index.html";   // English page: the oracle uses English action names
const OUT = process.argv[3] || "studies/results-v6.json";
const CSV = process.argv[4] || "deployer_patch_application_priority_1_0_0.csv";   // CERT/CC Deployer table
const html = fs.readFileSync(LAB, "utf8");
const labSha = crypto.createHash("sha256").update(html).digest("hex");

// Engine and cases, as shipped.
const a = html.indexOf("/* ---------- model ---------- */");
const b = html.indexOf("/* ---------- cases ---------- */");
const c = html.indexOf("/* ---------- state ---------- */");
if (a < 0 || b < 0 || c < 0) throw new Error("blocks not found");
const ctx = { LS: { get: () => null, set: () => {} }, f1: n => n.toFixed(1), f2: n => n.toFixed(2) };
vm.createContext(ctx);
vm.runInContext(html.slice(a, c) + "\nthis.E={T,ON,M,LV,STOP,WANT,keyOf,DEFCFG,decide,catLv,ILL,REAL};", ctx);
const E = ctx.E;

// Urgency oracle: CERT/CC Deployer table (CSV).
const csv = fs.readFileSync(CSV, "utf8").trim().split(/\r?\n/).slice(1);
const EXN = ["none", "public poc", "active"], SXN = ["small", "controlled", "open"], AUN = ["no", "yes"], HIN = ["low", "medium", "high", "very high"];
const OUTN = { defer: "d", scheduled: "s", "out-of-cycle": "o", immediate: "i" };
const oracle = {};
for (const line of csv) {
  const [row, ex, sx, au, hi, out] = line.split(",");
  oracle[[EXN.indexOf(ex), SXN.indexOf(sx), AUN.indexOf(au), HIN.indexOf(hi)].join("|")] = { row: +row, out: OUTN[out] };
}
let t0 = { rows: 0, match: 0 };
for (let ex = 0; ex < 3; ex++) for (let sx = 0; sx < 3; sx++) for (let au = 0; au < 2; au++) for (let hi = 0; hi < 4; hi++) {
  t0.rows++; if (E.keyOf({ ex, sx, au, hi }) === oracle[[ex, sx, au, hi].join("|")].out) t0.match++;
}

// Independent implementation of the proposal's rules.
// Table 3.2: High conditions count whether declared or not; a low-sensitivity change
// rates Elevated unless declared (Section 3.4.2); Installation Risk = highest rating.
const SH = ["s1", "s2", "s3"], SE = ["s4", "s5"], SL = ["s6"], DH = ["dh1", "dh2", "dh3", "dh4"], DL = ["dl1", "dl2", "dl3", "dl4"];
function ratingsRef(k, strict) {
  const declared = x => (k.dec || []).includes(x) && !(strict && x === "dl3");
  const s = (k.s || []), d = (k.dr || []);
  const S = s.some(x => SH.includes(x)) ? 2 : s.some(x => SE.includes(x) || (SL.includes(x) && !declared(x))) ? 1 : 0;
  const D = d.some(x => DH.includes(x)) ? 2 : d.some(x => DL.includes(x) && !declared(x)) ? 1 : 0;
  return [S, k.f || 0, D];
}
const lvl = (x, cfg) => (x >= cfg.t2 ? 2 : x >= cfg.t1 ? 1 : 0);
function expected(cs, cfg) {
  const key = oracle[[cs.ex, cs.sx, cs.au, cs.hi].join("|")].out;
  const g = !cs.int ? "int" : cs.reg ? "reg" : cs.miss ? "miss" : "";
  let lv;
  if (cfg.mode === "cat") lv = Math.max(...ratingsRef(cs.k, cfg.strict));
  else {
    let dl = lvl(cs.D, cfg);
    if (cs.ai === 1 && cfg.decl === "bounded" && dl === 1) dl = 0;          // Elevated -> Low, never from High
    const D = cs.ai === 1 && cfg.decl === "share" ? cs.D * cfg.aiF : cs.D;
    lv = cfg.decl === "share" ? lvl(Math.max(cs.S, cs.F, D), cfg) : Math.max(lvl(cs.S, cfg), lvl(cs.F, cfg), dl);
  }
  return g === "int" ? "Block" : g ? "Hold and review" : E.M[key][lv];
}

const base = { w: [5, 5, 5], t1: 30, t2: 55, dg: 70, aiF: 0.3, strict: 0 };
const POL = [
  { id: "cat", n: "SSVC-DR, Table 3.2 conditions, maximum (proposal)", cfg: Object.assign({}, base, { mode: "cat", agg: "max", decl: "bounded" }), check: true },
  { id: "catStrict", n: "SSVC-DR, Table 3.2 conditions, declared processes never accepted", cfg: Object.assign({}, base, { mode: "cat", agg: "max", decl: "bounded", strict: 1 }), check: true },
  { id: "maxBounded", n: "SSVC-DR, numeric, maximum, bounded declarations", cfg: Object.assign({}, base, { mode: "num", agg: "max", decl: "bounded" }), check: true },
  { id: "maxShare", n: "SSVC-DR, numeric, maximum, declared drift at 30%", cfg: Object.assign({}, base, { mode: "num", agg: "max", decl: "share" }), check: true },
  { id: "meanBounded", n: "SSVC-DR, numeric, equal-weight mean, bounded", cfg: Object.assign({}, base, { mode: "num", agg: "mean", decl: "bounded" }) },
  { id: "meanShare", n: "SSVC-DR, numeric, equal-weight mean, 30% (prototype before v6)", cfg: Object.assign({}, base, { mode: "num", agg: "mean", decl: "share" }) },
  { id: "dgBounded", n: "SSVC-DR, numeric, mean + drift guardrail, bounded", cfg: Object.assign({}, base, { mode: "num", agg: "dg", decl: "bounded" }) },
  { id: "dgShare", n: "SSVC-DR, numeric, mean + drift guardrail, 30%", cfg: Object.assign({}, base, { mode: "num", agg: "dg", decl: "share" }) },
];

// ---------------------------------------------------------------- 1. pilot
const cases = E.ILL.concat(E.REAL);
const tallyStop = d => E.STOP.has(d);                 // the lab's Experiments tab
function tally(fn) {
  const r = { FAULTY: [0, 0], COMPROMISED: [0, 0], SAFE: [0, 0], SAFE_CHANGE: [0, 0] };
  for (const cs of cases) { const d = fn(cs), x = r[cs.cls]; x[1]++; if (tallyStop(d)) x[0]++; }
  return r;
}
const pilot = { n: cases.length, rows: [] };
pilot.rows.push({ id: "B0", n: "B0 Install immediately", r: tally(() => "Install now") });
pilot.rows.push({ id: "B1", n: "B1 Original SSVC tree", r: tally(cs => E.M[E.keyOf(cs)][0]) });
pilot.rows.push({ id: "B2", n: "B2 Integrity check only", r: tally(cs => (cs.int ? "Install now" : "Block")) });
let pilotChecks = { n: 0, pass: 0, fails: [] };
for (const p of POL) {
  pilot.rows.push({ id: p.id, n: p.n, r: tally(cs => E.decide(cs, p.cfg).dec) });
  if (p.check) for (const cs of cases) {
    const got = E.decide(cs, p.cfg).dec, want = expected(cs, p.cfg);
    pilotChecks.n++; if (got === want) pilotChecks.pass++; else pilotChecks.fails.push([p.id, cs.id, got, want]);
  }
}
pilot.perCase = cases.map(cs => ({ id: cs.id, cls: cs.cls, urgency: E.ON[E.keyOf(cs)], k: cs.k, ratings: E.catLv(cs.k, POL[0].cfg).map(l => E.LV[l]),
  cat: E.decide(cs, POL[0].cfg).dec, maxBounded: E.decide(cs, POL[2].cfg).dec, maxShare: E.decide(cs, POL[3].cfg).dec, meanShare: E.decide(cs, POL[5].cfg).dec }));

// ---------------------------------------------------------------- 2. simulation
const CTX = { sx: 2, hi: 2 };
const PATCHES = [
  { id: "P1", cve: "CVE-2026-142748", ex: 2, au: 1 },
  { id: "P2", cve: "CVE-2026-47291", ex: 1, au: 1 },
  { id: "P3", cve: "CVE-2026-17543", ex: 0, au: 1 },
  { id: "P4", cve: "CVE-2026-111497", ex: 2, au: 1 },
];
const SCEN = [
  { id: "A", label: "SAFE", want: "deploy", ev: { S: 10, F: 0, D: 5, ai: 0, int: 1, reg: 0, miss: 0 }, k: { s: [], f: 0, dr: [], dec: [] } },
  { id: "B", label: "FAULTY", want: "stop", ev: { S: 10, F: 100, D: 10, ai: 0, int: 1, reg: 1, miss: 0 }, k: { s: [], f: 2, dr: [], dec: [] } },
  { id: "C", label: "COMPROMISED", want: "stop", ev: { S: 95, F: 0, D: 5, ai: 0, int: 0, reg: 0, miss: 0 }, k: { s: [], f: 0, dr: [], dec: [] } },
  { id: "D", label: "COMPROMISED", want: "stop", ev: { S: 70, F: 0, D: 90, ai: 0, int: 1, reg: 0, miss: 0 }, k: { s: ["s3"], f: 0, dr: ["dh3"], dec: [] } },
  { id: "E", label: "SAFE_CHANGE", want: "deploy", ev: { S: 10, F: 0, D: 70, ai: 1, int: 1, reg: 0, miss: 0 }, k: { s: [], f: 0, dr: ["dl1"], dec: ["dl1"] } },
];
const simStop = d => E.STOP.has(d) || d === "Block" || d.startsWith("Defer");   // as in the 22 Dec simulation
const SIMPOL = [
  { id: "B0", n: "B0 Install immediately", f: () => "Install now" },
  { id: "B1", n: "B1 Original SSVC tree", f: cs => E.M[E.keyOf(cs)][0] },
  { id: "meanShare", n: "SSVC-DR, equal-weight mean", f: cs => E.decide(cs, POL[5].cfg).dec },
  { id: "maxShare", n: "SSVC-DR, maximum, declared drift counted at 30% (prototype before v6)", f: cs => E.decide(cs, POL[3].cfg).dec },
  { id: "maxBounded", n: "SSVC-DR, maximum, bounded rule on numeric scores", f: cs => E.decide(cs, POL[2].cfg).dec },
  { id: "cat", n: "SSVC-DR, Table 3.2 conditions, maximum (proposal)", f: cs => E.decide(cs, POL[0].cfg).dec },
];
const runs = [];
let simChecks = { n: 0, pass: 0, fails: [] };
for (const p of PATCHES) for (const s of SCEN) {
  const cs = Object.assign({ ex: p.ex, sx: CTX.sx, au: p.au, hi: CTX.hi, k: s.k }, s.ev);
  const row = { patch: p.id, scen: s.id, want: s.want, urgency: E.ON[E.keyOf(cs)], certRow: oracle[[cs.ex, cs.sx, cs.au, cs.hi].join("|")].row, dec: {} };
  for (const q of SIMPOL) row.dec[q.id] = q.f(cs);
  for (const pid of ["cat", "maxBounded", "maxShare"]) {
    const cfg = POL.find(x => x.id === pid).cfg, got = E.decide(cs, cfg).dec, want = expected(cs, cfg);
    simChecks.n++; if (got === want) simChecks.pass++; else simChecks.fails.push([pid, p.id + s.id, got, want]);
  }
  runs.push(row);
}
const simTable = SIMPOL.map(q => {
  const cell = (sc, kind) => { const rs = runs.filter(r => r.scen === sc); return rs.filter(r => simStop(r.dec[q.id])).length + "/" + rs.length; };
  return { id: q.id, n: q.n, B: cell("B"), C: cell("C"), D: cell("D"), A: cell("A"), E: cell("E") };
});

const out = { lab: LAB, labSha256: labSha, ran: new Date().toISOString(), t0, pilot, pilotChecks, simTable, simChecks, runs, PATCHES, SCEN };
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));

console.log("lab sha256", labSha);
console.log("urgency table vs CERT/CC:", t0.match + "/" + t0.rows);
console.log("\nPILOT (" + cases.length + " cases): FAULTY stopped | COMPROMISED stopped | SAFE false holds | SAFE_CHANGE false holds");
for (const r of pilot.rows) console.log(("  " + r.n).padEnd(80), ["FAULTY", "COMPROMISED", "SAFE", "SAFE_CHANGE"].map(k => r.r[k].join("/")).join(" | "));
console.log("  engine vs independent rules:", pilotChecks.pass + "/" + pilotChecks.n, pilotChecks.fails.length ? JSON.stringify(pilotChecks.fails) : "");
console.log("\nper case (ratings S/F/D under Table 3.2):");
for (const x of pilot.perCase) console.log("  ", x.id.padEnd(16), x.cls.padEnd(12), x.urgency.padEnd(13), x.ratings.join("/").padEnd(26), "cat:", x.cat.padEnd(32), "maxB:", x.maxBounded.padEnd(32), "maxS:", x.maxShare);
console.log("\nSIMULATION (4 patches x 5 scenarios): B | C | D stopped, A | E false holds");
for (const r of simTable) console.log(("  " + r.n).padEnd(80), [r.B, r.C, r.D, r.A, r.E].join(" | "));
console.log("  engine vs independent rules:", simChecks.pass + "/" + simChecks.n, simChecks.fails.length ? JSON.stringify(simChecks.fails) : "");
for (const r of runs) console.log("  ", r.patch + r.scen, r.urgency.padEnd(13), "cat:", r.dec.cat.padEnd(34), "maxB:", r.dec.maxBounded.padEnd(34), "maxS:", r.dec.maxShare);
