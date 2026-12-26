# SSVC-DR decision lab

An interactive research workbench for the SSVC-DR decision model from the Master's thesis *Beyond Urgency: Extending SSVC with Update Installation Risk* (Universitas Indonesia).

SSVC-DR extends the SSVC Deployer decision tree with an Installation Risk decision point. Guardrails run first, the SSVC tree gives urgency, installation risk is rated from the conditions in Table 3.2 of the thesis proposal (numeric UIRS scores remain for the sensitivity analysis), and a 4×3 matrix combines the two. Every decision is approved or overridden by a named role and written to a signed, hash-chained record.

| Version | Path |
| --- | --- |
| English, v2 | [`en/index.html`](en/index.html) |
| Bahasa Indonesia, v2 | [`id/index.html`](id/index.html) |

Live site: <https://bangpitung77.github.io/ssvc-dr-lab/>

## Feature guides

Each guide explains every view of the lab, with screenshots of the lab in its own language, a diagram of the decision pipeline, and the default-setting results of the experiments.

| Guide | Path |
| --- | --- |
| English | [`guide/en/`](guide/en/README.md) |
| Bahasa Indonesia | [`guide/id/`](guide/id/README.md) |
| Real-world cases: the documented incidents, their sources and suggested inputs (English) | [`guide/en/real-world-cases.md`](guide/en/real-world-cases.md) |

## Views in v2

| View | What it does | Thesis link |
| --- | --- | --- |
| Lab | One decision: SSVC inputs, S/F/D evidence rated from the Table 3.2 conditions (or numeric scores with three scoring rules), guardrails, the 4×3 matrix | RQ1, RQ2 |
| Case library | 13 variants of 9 documented incidents (CrowdStrike, Debian, SolarWinds, 3CX, XZ Utils, MOVEit, GitLab, n8n, Firefox) with sources | E1 |
| Experiments | All cases × baselines B0–B2 and SSVC-DR; Clopper–Pearson 95% intervals; exact McNemar; exposure window; weight × threshold heatmap; ablation; CSV import and export | E1, E3, RQ3, RQ4 |
| AI reader | Release-notes reader with fixed matching rules, vendor-domain and provenance checks; hidden-instruction and misleading-declaration attacks; optional live Claude reader on claude.ai | S11, S12 |
| Case files (EN) / Berkas kasus (ID) | One file per real patch decision: intake, SSVC urgency with evidence, staging evidence, recommendation and decision, deployment behind a digest gate, review of postponements, closure; each step signed by its role (Security lead, PIC, Change manager, Risk owner) in the same hash chain; case dossier, case register, ledger export with verification and restore | RQ3, RQ4 |
| Audit trail | ECDSA P-256 role keys, approve or override with justification, hash chain, simulated transparency-log checkpoints, ten tamper scenarios, verification report, proposed ISO/IEC 27001:2022 evidence mapping | E2, E4 |

## Documents

| Document | Path |
| --- | --- |
| Case files and the decision flow for a newly released critical patch (Word) | [`docs/SSVC-DR_Case_Files_and_Patch_Flow.docx`](docs/SSVC-DR_Case_Files_and_Patch_Flow.docx) |

## Importing your own cases

The Experiments view accepts CSV with these columns:

`id,name,class,exploitation,exposure,automatable,human_impact,S,F,D,ai_reader,integrity_ok,regression,missing_evidence`

Four optional columns rate a case from the Table 3.2 conditions: `s_conditions,f_rubric,d_changes,declared` (condition codes are explained in the feature guide).

`class` is SAFE, SAFE_CHANGE, FAULTY or COMPROMISED. Use "Copy CSV template" in the page for accepted values.

## What is real and what is a placeholder

| Real | Placeholder |
| --- | --- |
| SSVC Deployer outcomes (CERT/CC table, 72 rows) | Table 3.2 conditions, S, F and D values, and SSVC judgements for documented cases |
| Guardrail order, 4×3 matrix, Table 3.2 rating conditions and bounded influence of release notes from the thesis design | Thresholds, weights, declared-drift share, drift guardrail level, assumed hours (numeric scores only, except the hours) |
| SHA-256, ECDSA P-256 signing and verification (Web Crypto) | The transparency log (simulated in the page) and browser key storage |
| Exact binomial statistics (checked against SciPy to within 1e-6) | The deterministic reader, standing in for the locally run model |

Documented cases summarise their linked sources; verify each primary source before citing it.

## Prototype studies

[`studies/`](studies/) holds the script that reruns the pilot on the 18 built-in cases and the critical-patch simulation (four 2026 patches × five evidence scenarios) reported in Section 3.11 of the thesis proposal, v6. It loads the decision engine exactly as `en/index.html` ships it, checks each result against a separate implementation of the proposal's rules, and writes [`studies/results-v6.json`](studies/results-v6.json).

```
node studies/ssvc-dr-studies-v6.js en/index.html studies/results-v6.json deployer_patch_application_priority_1_0_0.csv
```

The last argument is CERT/CC's Deployer table, downloaded from the SSVC repository listed under Source data.

## Running it

Each page is one self-contained HTML file with no build step. Open it in a browser served over HTTPS or localhost (Web Crypto needs a secure context). State is kept in the browser's local storage.

The author's copies on claude.ai can also be installed as desktop apps from the Claude desktop app (an "Install as app" button appears in the page header there). On GitHub Pages the button stays hidden and the lab runs as a web page.

## Source data

SSVC urgency outcomes come from CERT/CC's `deployer_patch_application_priority_1_0_0.csv` in the [CERTCC/SSVC repository](https://github.com/CERTCC/SSVC/blob/main/data/csv/ssvc/deployer_patch_application_priority_1_0_0.csv).

## Status

Research prototype for a thesis. It gives illustrative recommendations only and is not intended for production patch decisions.
