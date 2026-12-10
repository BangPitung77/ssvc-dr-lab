# SSVC-DR decision lab

An interactive prototype of the SSVC-DR decision model from the Master's thesis *Beyond Urgency: Extending SSVC with Update Installation Risk* (Universitas Indonesia).

SSVC-DR extends the SSVC Deployer decision tree with an Installation Risk decision point. Guardrails run first, the SSVC tree gives urgency, the Update Installation Risk Score (UIRS) gives installation risk, and a 4×3 matrix combines the two. Every decision is written to a hash-chained record.

| Version | Path |
| --- | --- |
| English | [`en/index.html`](en/index.html) |
| Bahasa Indonesia | [`id/index.html`](id/index.html) |

## What the lab does

- Runs five labelled test cases (SAFE, SAFE_CHANGE, FAULTY, COMPROMISED_SIM, URGENT_CLEAN) or custom inputs.
- Computes the SSVC Deployer outcome from all 72 rows of the official CERT/CC decision table.
- Computes UIRS = 100 × (w<sub>S</sub>·S + w<sub>F</sub>·F + w<sub>D</sub>·D) and maps it to Low, Elevated or High.
- Shows the original SSVC cell and the SSVC-DR cell on the same matrix.
- Compares all five cases against baselines B0 (install immediately), B1 (original SSVC tree) and B2 (integrity check only), recomputed as weights and thresholds change.
- Keeps a tamper-evident decision record: each record stores the SHA-256 hash of the previous one, and each head is checkpointed to a simulated Rekor log. Two attacks can be simulated: editing an old record, and an insider rewriting the whole chain.

## What is real and what is a placeholder

| Real | Placeholder |
| --- | --- |
| SSVC Deployer outcomes (CERT/CC table, 72 rows) | S, F and D values for each test case |
| Guardrail order and the 4×3 decision matrix from the thesis design | Thresholds of 30 and 55, to be tuned on pilot data and then locked |
| UIRS formula from the proposal | 30% weight for drift declared on a vendor domain |
| SHA-256 hashing, computed in the browser | Role-key signatures and the Rekor log |

The five test cases are hand-made illustrations, not experimental results.

## Running it

Each page is one self-contained HTML file with no build step and no server. Open it in a browser. The only outside request is for Google Fonts. The decision record is kept in the browser's local storage only.

To publish with GitHub Pages: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / root**. The root `index.html` links to both language versions.

## Source data

The SSVC urgency outcomes come from CERT/CC's `deployer_patch_application_priority_1_0_0.csv` in the [CERTCC/SSVC repository](https://github.com/CERTCC/SSVC/blob/main/data/csv/ssvc/deployer_patch_application_priority_1_0_0.csv). The lab stores its 72 outcomes as a lookup string.

## Status

Research prototype for a thesis. It gives illustrative recommendations only and is not intended for production patch decisions.
