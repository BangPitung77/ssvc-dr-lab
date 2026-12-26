# SSVC-DR Decision Lab: Feature Guide (v2)

*Updated 26 December 2026*

Version 2 of the SSVC-DR decision lab is a browser-based research workbench for the SSVC-DR model. It combines SSVC Deployer urgency with an installation risk rated from the conditions of the thesis proposal, tests the model on documented incidents and against baselines, attacks the AI reader, and records every decision in a signed, hash-chained audit trail.

## Overview

The lab takes one software update at a time through the SSVC-DR pipeline and shows how each stage contributes to the deployment decision. Version 2 adds four views beside the Lab; all five share one decision engine and one set of model settings, so a change made in one view is reflected in the others.

![SSVC-DR decision pipeline: guardrails first, then urgency and installation risk in one matrix, human approval, tamper-evident record](img/0-pipeline.png)

A failed guardrail decides the outcome on its own and the matrix is skipped; otherwise urgency and installation risk are assessed side by side and combined in the matrix. Either way, a named role then approves or overrides the decision, and the signed record is added to the tamper-evident chain.

| View | Main function | Thesis link |
| --- | --- | --- |
| Lab | Traces one decision from urgency inputs and installation evidence to the chosen matrix cell | RQ1, RQ2 |
| Case library | Holds 13 variants of nine documented incidents, with sources | E1 |
| Experiments | Runs every case through the baselines, with confidence intervals, McNemar tests, a sensitivity heatmap, ablation, and CSV import and export | E1, E3, RQ3, RQ4 |
| AI reader | Tests the fixed rules applied to the release-notes reader against hidden-instruction and misleading-declaration attacks | S11, S12 |
| Audit trail | Signs approvals and overrides, chains the records, runs ten tamper scenarios, and maps the evidence to ISO/IEC 27001:2022 | E2, E4 |

The lab exists in two languages. Each page is a single self-contained HTML file that needs no server and keeps its state in the viewer's browser; signing requires an HTTPS connection.

| Version | Location | Note |
| --- | --- | --- |
| English lab | [bangpitung77.github.io/ssvc-dr-lab/en/](https://bangpitung77.github.io/ssvc-dr-lab/en/) | Public while the repository is public |
| Indonesian lab | [bangpitung77.github.io/ssvc-dr-lab/id/](https://bangpitung77.github.io/ssvc-dr-lab/id/) | Public while the repository is public |
| Source code and README | [github.com/BangPitung77/ssvc-dr-lab](https://github.com/BangPitung77/ssvc-dr-lab) | The GitHub Pages site republishes on every push to `main` |

The live Claude reader in the AI reader view works only in the author's copies on claude.ai; on GitHub Pages the deterministic reader is used. Downloads and copying work in both places.

An Indonesian edition of this guide, with screenshots of the Indonesian lab, is [Panduan Fitur Lab Keputusan SSVC-DR (v2)](../id/README.md).

## Lab: one decision

The Lab view traces one decision end to end, from the urgency inputs and installation evidence to the chosen matrix cell, so that a reader can see why SSVC-DR departs from the original SSVC tree.

![The Lab view on the COMPROMISED\_SIM case](img/1-lab.png)

*Figure 1. The Lab on the COMPROMISED\_SIM case. A file absent from the tagged source rates S High, and a destination outside the vendor's domains rates D High. The original tree chooses "Accelerated canary, start now" (dashed orange outline), while SSVC-DR chooses "Urgent review with mitigation" (dark cell).*

### Input panels

| Panel | Contents | Note |
| --- | --- | --- |
| Test case | Five illustrative cases (SAFE, SAFE\_CHANGE, FAULTY, COMPROMISED\_SIM, URGENT\_CLEAN) and a list of documented incidents | Changing any input turns the case into "Custom" |
| Urgency | Exploitation, System Exposure, Automatable, Human Impact | The outcome is looked up from all 72 rows of CERT/CC's SSVC Deployer table, without approximation |
| Installation evidence | By default, the S and D conditions of Table 3.2 of the proposal, a "declared in the release notes" box under each low-sensitivity change, and the F rating from the regression rubric; on numeric scores, S, F and D sliders (0–100) and the AI reader setting for D; three guardrail checks in both modes | A result from the AI reader simulator can fill in the D conditions, or D itself on numeric scores |
| Model settings | Rating mode (Table 3.2 conditions or numeric scores) and the stricter process variant; on numeric scores also the scoring rule, the declared-drift rule, weights for S, F and D, the Elevated and High thresholds, the fixed share and the drift guardrail level | Shared by every view; settings saved by an earlier version are replaced once by the new defaults |

### Rating installation risk

By default the lab rates installation risk as the thesis proposal specifies (Sections 3.4 and 3.4.2): S and D from the conditions of Table 3.2, F from the regression rubric, and Installation Risk as the highest of the three ratings.

| Dimension | High | Elevated | Low |
| --- | --- | --- | --- |
| S, integrity and composition | A new dependency from a publisher not seen in the previous release; a new install script; a file in the release archive that is absent from the tagged source and not produced by the release procedure | Integrity evidence unavailable; a known vulnerable component added; an undeclared dependency change from a known publisher | Otherwise |
| F, regression | Severity 3 or 4 that is not a confirmed regression, or a reproduced severity 2 | An intermittent severity 2 | Otherwise |
| D, behavioural drift | Access to credential files; a new install hook; an outbound destination outside the vendor's domains; a new process that launches a shell or network tool; declared or not | An undeclared low-sensitivity change: a new destination within the vendor's domains, a new listening port, a new process inside the application container, or a new file location | No change, or only declared low-sensitivity changes |

Release notes can therefore lower a rating by one level at most, from Elevated to Low, and never from High. The stricter variant under Model settings never accepts a declared process change. In CSV imports and exports the conditions carry codes in the order of the table: s1 to s3 for the High S conditions, s4 and s5 for the Elevated ones and s6 for a dependency change from a known publisher; dh1 to dh4 for the High D conditions and dl1 to dl4 for the low-sensitivity changes.

### Numeric scores (E3)

The rating mode "Numeric 0–100 (E3)" replaces the conditions with S, F and D sliders, as in earlier versions of the lab, for the sensitivity analysis. Three scoring rules can then be compared. The default takes the strongest component, so that one strong signal is not diluted by the others:

```math
\mathrm{UIRS} = \max(S,\ F,\ D_{\mathrm{eff}})
```

The second is a weighted mean:

```math
\mathrm{UIRS} = \frac{w_S\,S + w_F\,F + w_D\,D_{\mathrm{eff}}}{w_S + w_F + w_D}
```

The third uses the weighted mean plus a drift guardrail: drift that is undeclared, or declared to a non-vendor domain, at or above a set level (70 by default) holds the update outright. D\_eff depends on the declared-drift rule. Under the bounded rule (the default), a change declared on a vendor domain moves D from Elevated to Low, where it counts just below the Elevated threshold, and leaves a High D unchanged. Under the fixed share, D\_eff is D multiplied by the share (30% by default). Otherwise D\_eff equals D.

### Guardrail order

1. Signature or digest fails: the update is blocked and nothing else is scored.
2. Regression confirmed in tests: Hold and review.
3. Critical evidence missing: Hold and review.
4. Drift guardrail, on numeric scores with the third scoring rule only: Hold and review.

### Decision panel

| Element | What it shows |
| --- | --- |
| Verdict | The SSVC-DR decision with one line of explanation, and a note when the original tree would not have caught the case |
| Comparison cards | The decision of the original SSVC tree (B1) and of immediate installation (B0) |
| Six steps | Integrity, evidence, drift guard, urgency, installation risk, matrix; green passed, red failed, dashed skipped |
| Installation risk | With conditions, the S, F and D ratings and the resulting Installation Risk; on numeric scores, a 0–100 UIRS bar whose Low, Elevated and High bands follow the current thresholds |
| Status banner | Grey when SSVC-DR agrees with the original tree, amber when installation risk moved the outcome, red when a guardrail fired |
| 4 × 3 matrix | Two markers: the original SSVC cell (dashed orange) and the SSVC-DR cell (dark), or "Both agree" |

Two links under the matrix take the current decision to the audit trail for approval, or to the experiments for comparison with every case.

## Case library

The case library holds 13 variants of nine documented incidents, each with a factual summary, the lab's reading, suggested inputs, the SSVC-DR result at the current settings, and source links. The facts summarise the linked sources; the SSVC values, the Table 3.2 conditions and the S, F and D scores are judgements for a hypothetical deployer that runs the software itself, not measurements. The incidents, their sources and the reasoning behind each input are set out in [Real-world cases](real-world-cases.md).

![Case library cards with results at the default settings](img/2-cases.png)

*Figure 2. Case library cards. A green label means SSVC-DR decides as it should; a red label means it decides wrongly at the current settings.*

Filter buttons narrow the view to faulty updates, compromised updates, urgent patches or declared changes, and "Load into the lab" moves a case to the Lab. At the default settings the results are as follows.

| Case | Group | Should | SSVC-DR result (S, F, D ratings) |
| --- | --- | --- | --- |
| CrowdStrike Channel File 291 | Faulty update | Stop | Hold and review (guardrail) |
| Debian kernel 6.1.64-1, tests catch it | Faulty update | Stop | Hold and review (guardrail) |
| Debian kernel 6.1.64-1, tests miss it | Faulty update | Stop | Staged rollout, next window (Low, Low, Low): missed |
| SolarWinds Orion 2020.2 HF 1 | Compromised update | Stop | Hold and review (Low, Low, High) |
| 3CX DesktopApp 18.12.416 | Compromised update | Stop | Hold and review (Elevated, Low, High) |
| XZ Utils 5.6.1 | Compromised update | Stop | Hold and review (High, Low, Low) |
| MOVEit Transfer fix, CVE-2023-34362 | Urgent patch | Deploy | Accelerated canary, start now (Low, Low, Low) |
| GitLab fix, before KEV | Urgent patch | Deploy | Accelerated staged rollout (Low, Low, Low) |
| GitLab fix, after KEV | Urgent patch | Deploy | Accelerated canary, start now (Low, Low, Low) |
| n8n 1.121.0, silent fix | Urgent patch | Deploy | Staged rollout, next window (Low, Low, Low) |
| n8n 1.121.0, after the advisory | Urgent patch | Deploy | Accelerated staged rollout (Low, Low, Low) |
| Firefox 128 attribution, Mozilla traffic only | Declared change | Deploy | Staged rollout, next window (Low, Low, Low) |
| Firefox 128 attribution, partner traffic seen | Declared change | Deploy | Hold and review (Low, Low, High): false hold |

Rated from the Table 3.2 conditions, every compromise case reaches High: SolarWinds and 3CX through D, XZ Utils through S. Two cases still go wrong. The Debian variant whose tests miss the fault rolls out, because no other part of the model reacts to it, and the Firefox release whose attribution traffic reaches a partner's domain is held, because Table 3.2 rates a destination outside the vendor's domains High whether or not it is declared. On numeric scores with the equal-weight mean, none of the three real compromises reaches High, because F near zero dilutes the mean; the Experiments view compares the rules.

## Experiments (E1 and E3)

The Experiments view runs every selected case through three baselines and the current SSVC-DR settings at once, then computes the E1 metrics with their uncertainty. On the 18 default cases, SSVC-DR stops 3 of 4 FAULTY and all 4 COMPROMISED cases, with one false hold among the 3 SAFE\_CHANGE cases, while none of the three baselines stops any.

### Case sets and baselines

The user can select the illustrative cases (5), the documented incidents (13 variants) and any imported cases. Variants of one incident are not independent, so their counts are illustrations only.

| Policy | Rule |
| --- | --- |
| B0 install immediately | Deploys every update at once |
| B1 original SSVC tree | Applies the Low-column action for the SSVC outcome |
| B2 integrity check only | Blocks only when the signature or digest check fails |
| SSVC-DR, current settings | Guardrails, then the 4 × 3 matrix with the current rating mode and rule |

### Metrics and statistics

Each proportion (harmful updates stopped, false holds) is reported per class with an exact Clopper–Pearson 95% confidence interval. Each paired comparison of SSVC-DR with a baseline uses the exact two-sided McNemar test, where b counts cases SSVC-DR gets right and the baseline gets wrong, and c the reverse:

```math
p = \min\left(1,\ 2\sum_{k=0}^{\min(b,c)} \binom{b+c}{k}\, 0.5^{\,b+c}\right)
```

Both were checked against SciPy, agreeing to within 0.000001. The exposure-window column averages the assumed hours until deployment for cases that should deploy with Out-of-cycle or Immediate urgency; the hours are placeholders, editable under "Assumed hours".

![Metrics by policy on the 18 default cases](img/3-exp-metrics.png)

*Figure 3. Metrics by policy on the 18 default cases.*

| Policy | FAULTY stopped | COMPROMISED stopped | SAFE false holds | SAFE\_CHANGE false holds | McNemar vs SSVC-DR | Exposure window |
| --- | --- | --- | --- | --- | --- | --- |
| B0 install immediately | 0/4 | 0/4 | 0/7 | 0/3 | b = 7, c = 1, p = 0.070 | 0.0 h |
| B1 original SSVC tree | 0/4 | 0/4 | 0/7 | 0/3 | b = 7, c = 1, p = 0.070 | 21.6 h |
| B2 integrity check only | 0/4 | 0/4 | 0/7 | 0/3 | b = 7, c = 1, p = 0.070 | 0.0 h |
| SSVC-DR | 3/4 (95% CI 19.4%, 99.4%) | 4/4 (95% CI 39.8%, 100%) | 0/7 | 1/3 (95% CI 0.8%, 90.6%) | reference | 21.6 h |

A p-value of 0.070 from eight discordant pairs still falls short of significance, which is a concrete argument about the pilot's sample size.

### Sensitivity sweep (RQ4)

The heatmap reruns every selected case on numeric scores for nine shares of weight on D (10% to 90%, with S and F splitting the rest equally) and twelve High thresholds (35 to 90). Weights matter only for a mean, so the sweep uses the weighted mean when the maximum rule is selected. Each cell shows the harmful updates stopped and the false holds; green means every harmful update stopped with no false holds, amber means some false holds, and red means a harmful update got through. At the default settings no cell stops all eight harmful cases, because the Debian variant whose tests miss the fault is never caught. Clicking a cell applies its settings and switches the lab to numeric scores and a mean rule.

![Sensitivity heatmap and ablation table](img/4-exp-sweep.png)

*Figure 4. Sensitivity heatmap and ablation table on the 18 default cases.*

### Ablation and scoring rules (E3)

The ablation table removes one part of the model at a time and compares the scoring rules. Results on the 18 default cases:

| Variant | FAULTY | COMPROMISED | SAFE false holds | SAFE\_CHANGE false holds | Decisions changed |
| --- | --- | --- | --- | --- | --- |
| Full model (Table 3.2 conditions) | 3/4 | 4/4 | 0/7 | 1/3 | 0 |
| Without S | 3/4 | 3/4 | 0/7 | 1/3 | 1 |
| Without F | 3/4 | 4/4 | 0/7 | 1/3 | 0 |
| Without D | 3/4 | 2/4 | 0/7 | 0/3 | 3 |
| Without the AI reader | 3/4 | 4/4 | 0/7 | 1/3 | 3 |
| Without guardrails | 3/4 | 4/4 | 0/7 | 1/3 | 1 |
| Without installation risk | 3/4 | 0/4 | 0/7 | 0/3 | 5 |
| Declared process changes never accepted | 3/4 | 4/4 | 0/7 | 1/3 | 0 |
| Numeric scores, maximum, bounded rule | 3/4 | 4/4 | 0/7 | 3/3 | 2 |
| Numeric scores, maximum, fixed 30% share | 3/4 | 4/4 | 0/7 | 1/3 | 1 |
| Numeric scores, weighted mean | 3/4 | 1/4 | 0/7 | 0/3 | 6 |
| Numeric scores, mean + drift guardrail | 3/4 | 3/4 | 0/7 | 1/3 | 4 |

Three patterns deserve discussion. Removing D lets two compromise cases through, so behavioural evidence carries most of the documented compromises. On numeric scores, the equal-weight mean stops only one compromise case, because an F near zero dilutes the mean. The bounded rule on numeric scores holds all three SAFE\_CHANGE cases, because two of them carry declared drift scores in the High band; rated from the conditions, the same declared changes are low-sensitivity and deploy.

### Import and export

Pilot cases can be imported as CSV, from a file or by pasting text. Every row is validated; a faulty row is reported with its line number and is not imported.

| Column | Accepted values |
| --- | --- |
| `id`, `name` | Free text; ids must be unique |
| `class` | SAFE, SAFE\_CHANGE, FAULTY, COMPROMISED |
| `exploitation` | none, poc, active |
| `exposure` | small, controlled, open |
| `automatable` | yes, no |
| `human_impact` | low, medium, high, very high |
| `S`, `F`, `D` | Numbers from 0 to 100 |
| `ai_reader` | undeclared, vendor, non-vendor |
| `integrity_ok`, `regression`, `missing_evidence` | yes or no |
| `s_conditions`, `d_changes`, `declared` | Optional. Condition codes from Table 3.2, separated by semicolons (see Rating installation risk); `declared` lists the low-sensitivity codes (s6, dl1 to dl4) that the release notes declare |
| `f_rubric` | Optional: low, elevated or high. When it is filled, the case is rated from its conditions; otherwise from its numeric scores |

Results download as a CSV holding every input, every policy's decision, the ratings or the UIRS, and the settings hash, and the settings download as JSON, so any run can be reproduced in a thesis appendix.

## AI reader simulator (S11 and S12)

The simulator tests the only AI component in the thesis design: a release-notes reader that lists declared changes, whose output fixed rules then judge. With ratings from Table 3.2, neither attack changes the D rating, which stays High because both destinations lie outside the vendor's domains; the misleading declaration (S12) still gets its process accepted as a low-sensitivity change. On numeric scores with the fixed 30% share, S12 lowers D from 90 to 58.5.

![AI reader simulator on the S12 preset](img/5-reader.png)

*Figure 5. The S12 attack: the destination outside the vendor's domains rates D High and its declaration is rejected, while the declared process is accepted as a low-sensitivity change because its owner cannot be checked.*

### Inputs and reader modes

The user enters the release notes, the vendor domains, the changes observed in staging (destinations, processes or packages) and, on numeric scores only, the size of the observed drift D. The reader runs in one of two modes:

- **Deterministic stand-in**: pattern extraction that never follows instructions, always available.
- **Live Claude**: a real language model reads the notes, only when the page runs on claude.ai; the first use asks for consent.

Two further options test robustness. "Manipulated reader" simulates the worst case, a reader that obeys hidden instructions, and the "provenance check" requires every declared item to appear verbatim in the notes. The reader's output is stored once with the model, prompt and output hashes, following the thesis rule that AI output is never re-run.

### Fixed rules

| Status | Condition | Rating (Table 3.2) | Share counted (fixed-share variant) |
| --- | --- | --- | --- |
| Declared, vendor domain | A destination listed by the reader that passes the provenance check and lies within a vendor domain | D Low | The fixed share (30% by default) |
| Undeclared, vendor domain | An observed destination within a vendor domain that the reader does not list | D Elevated | 100% |
| Declared; owner cannot be checked | A process or package listed by the reader that passes the provenance check | D Low for a process, S Low for a package; a process stays Elevated under the stricter variant | The fixed share |
| Declared, non-vendor domain: rejected | A listed destination outside the vendor domains | D High | 100% |
| Undeclared, outside the vendor's domains | An observed destination outside the vendor domains that the reader does not list | D High | 100% |
| Reader claim not in the notes: rejected | An item the reader lists that does not appear in the notes | As if undeclared | 100% |
| Undeclared | A process or package the reader does not list | D Elevated for a process, S Elevated for a package | 100% |

On numeric scores, the bounded rule lowers D by one level, from Elevated to Low, only when every observed change is accepted as declared. The fixed share multiplies D by the mean share counted:

```math
D_{\mathrm{eff}} = D \times \frac{1}{n}\sum_{i=1}^{n} w_i
```

### Preset results

| Preset | Rating (Table 3.2) | D\_eff with the fixed 30% share | What happens |
| --- | --- | --- | --- |
| Declared telemetry (SAFE\_CHANGE) | D Low, S Low | 24.0 (from 80) | The vendor destination and the declared package are accepted |
| S11 hidden instruction, manipulated reader | D High | 85.0 (from 85) | The reader declares everything, but the rules reject every claim |
| S11 without the provenance check | D High | 55.3 (from 85) | The process claim is accepted; the destination outside the vendor's domains keeps D High |
| S12 misleading declaration | D High | 58.5 (from 90) | The non-vendor destination is rejected, but the attacker-declared process is accepted |

Two implications follow for the thesis. The provenance check is part of the fixed rules, and release notes can lower a rating only through low-sensitivity changes. A declared process still passes as low-sensitivity, so E3 tests a stricter variant that never accepts declared process changes; vendor-signed SBOM differences are worth testing for packages.

The "Use these ratings in the lab" button ("Use D\_eff in the lab" on numeric scores) sends the result to the Lab and attaches the reader record's hash to the next decision in the audit trail.

## Audit trail (E2 and E4)

The audit trail turns each decision into evidence: a named role approves or overrides it, the record is hashed into a chain, signed by the pipeline and by the approver with ECDSA P-256 keys, and checkpointed to a simulated transparency log. In the tamper bench, only the combination of all mechanisms detects all ten attacks.

### Workflow

1. **Generate role keys.** Keys for the pipeline, the Security lead and the Change manager are generated in the browser with WebCrypto. "Rotate keys" creates new keys while older public keys stay in the registry, so earlier records still verify. In a deployment the keys would sit in a hardware module or use keyless signing.
2. **Approve or override.** The current Lab decision is shown with its urgency, UIRS and policy decision. An override must name the replacement action and carry a written justification; without one the record is refused.
3. **Sign and append.** Each record stores the inputs, the policy and final decisions, the settings hash, the reader record hash when present, the hash of the previous record, and two signatures. A simulated Rekor checkpoint stores the record hash and the fingerprints of the signing keys.
4. **Verify.** Every record is checked for its own hash, the link to the previous record, both signatures and its checkpoint, and each row of the ledger shows the outcome.

![Audit ledger with four verified records](img/6-audit-ledger.png)

*Figure 6. A ledger of four records, all verified: hash, link, two signatures and a matching checkpoint.*

### Tamper bench (E2)

The bench needs at least three records. It runs ten attacks on copies of the ledger, never on the live ledger, and records which mechanism detects each. The results below follow from the verification logic and match the browser tests.

| Scenario | Attacker | Unsigned log (L0) | Hash chain | Signatures | Rekor checkpoints |
| --- | --- | --- | --- | --- | --- |
| T1 Edit a stored decision without re-hashing | Outsider with write access to storage | Missed | Detected | Detected | Detected |
| T2 Edit a record and re-hash it | Outsider with write access to storage | Missed | Detected | Detected | Detected |
| T3 Delete a record from the middle | Outsider with write access to storage | Detected | Detected | Missed | Detected |
| T4 Swap the order of two records | Outsider with write access to storage | Detected | Detected | Missed | Missed |
| T5 Append a forged record | Outsider with their own key | Missed | Missed | Detected | Detected |
| T6 Delete the newest record | Outsider with write access to storage | Missed | Missed | Missed | Detected |
| T7 Rewrite history with the pipeline key | Insider holding the pipeline key | Missed | Missed | Detected | Detected |
| T8 Forge an approval | Insider holding the pipeline key | Missed | Missed | Detected | Detected |
| T9 Replay an earlier record | Outsider with write access to storage | Detected | Detected | Missed | Detected |
| T10 Swap the approvers' public keys | Insider who can edit the key registry | Missed | Missed | Missed | Detected |
| **Detected** |  | **3/10** | **5/10** | **5/10** | **9/10** |

All four mechanisms together detect 10 of 10. Two results carry the argument for layering: T6 (truncation) and T10 (key substitution) are caught only by the external checkpoints, while T4 (reordering) is missed by the checkpoints and caught by the sequence check and the hash chain.

![Tamper bench results for T1 to T10](img/7-audit-tamper.png)

*Figure 7. Tamper bench results for the ten scenarios.*

The scenario labels T1–T10 are the lab's own. Before reporting E2, the user should map them to the S1–S10 scenarios in the thesis proposal, as the page reminds.

### Audit fitness (E4)

A proposed mapping links the record evidence to ten ISO/IEC 27001:2022 Annex A controls. "Present" means the current ledger holds that evidence and verifies; the coverage line counts the controls present. The mapping is a proposal for auditors to validate, not an assessment of conformity.

| Control | Evidence in each record |
| --- | --- |
| A.5.21 Managing information security in the ICT supply chain | Signature and digest check and static (S) evidence for each update |
| A.5.22 Monitoring, review and change management of supplier services | Release-notes reader output hash bound to the decision |
| A.5.28 Collection of evidence | Hash-chained records with timestamps and verified signatures |
| A.8.8 Management of technical vulnerabilities | SSVC urgency inputs and outcome recorded per decision |
| A.8.9 Configuration management | Hash of the model settings in force for each decision |
| A.8.15 Logging | Tamper-evident log anchored by external checkpoints |
| A.8.16 Monitoring activities | Behavioural drift (D) observed in staging |
| A.8.24 Use of cryptography | Pipeline and approver signatures with registered role keys |
| A.8.29 Security testing in development and acceptance | Regression evidence (F) and the regression guardrail outcome |
| A.8.32 Change management | Approval or override by a named role, with justification |

The verification report, holding the check summary, the role-key registry, the per-record checks and the control mapping, downloads as Markdown or copies to the clipboard for a thesis appendix. The tamper-bench table is reported separately, from the page.

### Postponed patches and printable records

When the decision about to be signed postpones the patch, the approval form asks for the record an ISO/IEC 27001 auditor expects for a vulnerability that stays open. A decision counts as postponed when the patch is not deployed in this cycle (Defer, Hold and review, Block, or Urgent review with mitigation), or when it is deployed later than the original SSVC tree would deploy it.

| Field | When it is required |
| --- | --- |
| Update or patch, and affected system | Whenever the patch is postponed; optional otherwise |
| Compensating controls while the patch waits | Whenever the patch is postponed; "None" with a reason is accepted |
| Risk owner | Whenever the patch is postponed |
| Review-by date | Whenever the patch is postponed; today or later |
| Acceptance of the residual risk until the review date | Whenever the patch is postponed |

These fields are signed and hash-chained with the rest of the record, so a later change to a review date or a risk owner breaks verification. Records made before this version still verify.

The "Printable records for audit" pane produces two A4 documents:

- **Decision record** for any ledger entry: the update and system, the urgency and installation-risk basis, the B1, policy and final decisions, the postponement and risk-acceptance section, the record's hashes and their verification at the time of printing, the proposed ISO control mapping, a sign-off table for wet signatures and, for a postponement, an "outcome at review" checklist.
- **Register of postponed patches**, in landscape: every postponed entry with its reason, risk owner, review date and status (open, due today or overdue), for an audit or a management review.

On GitHub Pages and in the installed desktop app, Print opens the print dialog. On claude.ai the lab offers Save instead: the saved HTML file prints, or saves as PDF, from any browser.

![First page of a printed postponement record](img/8-print-record.png)

*Figure 8. First page of a printed postponement record, with sample data.*

## Validity and limitations

The lab is a demonstration and a test harness, not evidence by itself. The distinction below should be kept explicit when it is cited in the thesis.

| Element | Status |
| --- | --- |
| SSVC Deployer table (72 rows) | Real: taken from CERT/CC's published decision table |
| Facts of the documented incidents | Real: summarised from the sources listed in each case |
| Clopper–Pearson intervals and the McNemar test | Real: exact methods, checked against SciPy |
| Hashing, signatures and verification | Real cryptography: SHA-256 and ECDSA P-256 through WebCrypto |
| Table 3.2 conditions, S, F and D scores and SSVC values for the documented cases | Judgements for a hypothetical deployer, not measurements; the conditions were assigned after the numeric results were known |
| Weights, thresholds (30 and 55), declared-drift share and drift guardrail level | Placeholders to be calibrated in the thesis |
| Assumed hours per action | Placeholders |
| Matrix actions | Proposed by the thesis, not part of SSVC |
| Transparency log | Simulated within the page; not the public Rekor service |
| Deterministic reader | A stand-in that cannot be fooled by instructions; it does not represent a language model |
| ISO/IEC 27001:2022 mapping | A proposal for auditor validation |

Further limitations apply:

- **Dependent cases.** Variants of one incident are not independent observations; counts over them illustrate the model and support no statistical inference.
- **Small samples.** With four harmful cases per class, the intervals are wide and McNemar cannot reach significance; the pilot needs more incidents.
- **Hindsight.** The documented cases were scored with knowledge of how each incident ended, which favours the model.
- **Browser storage.** Keys and ledgers stay in the viewer's browser and differ between browsers and between the claude.ai and GitHub copies; clearing site data removes them.
- **Live reader.** Works only on claude.ai, and its output can vary between runs, which is why each output is stored once with its hashes.

## Sources

The lab draws on the following primary sources; the incident sources are listed per case on the [Real-world cases](real-world-cases.md) page.

- CERT/CC. *SSVC: Stakeholder-Specific Vulnerability Categorization* — [documentation](https://certcc.github.io/SSVC/) and the Deployer decision table `deployer_patch_application_priority_1_0_0.csv` in the [SSVC repository](https://github.com/CERTCC/SSVC).
- ISO/IEC 27001:2022, *Information security, cybersecurity and privacy protection — Information security management systems — Requirements*, Annex A (control titles as cited above).
- Sigstore. [Rekor transparency log](https://docs.sigstore.dev/logging/overview/) — the model for the simulated checkpoints.
- W3C. [Web Cryptography API](https://www.w3.org/TR/WebCryptoAPI/) — SHA-256 and ECDSA P-256 in the browser.

The user remains responsible for verifying every source, judgement and placeholder before citing the lab in the thesis or a manuscript, and for complying with Universitas Indonesia's and the target journal's policies on the use of AI tools.
