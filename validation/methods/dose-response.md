# Dose–response (probit/logit, LC/LD values, Abbott correction, Finney heterogeneity)

*Method card `dose-response` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Dose–response  
**Computed by:** `drFit`  
**Engine contract:** `fcRun('dose-response', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** glm(binomial(link = "probit" | "logit"), weights = n) on Abbott-corrected proportions

## Specification

Probit or logit regression on log dose; LCp with fiducial (Fieller) limits; Abbott's correction for control mortality; heterogeneity factor applied when the χ² is significant (Finney).

**References:** Finney (1971) Probit Analysis; Abbott (1925)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Response increases with log dose | plot shown |
| Independent subjects | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c40_dr_a` | Dose-response: probit, Abbott (control 6%) | 13 | R glm(binomial, weights = n) on Abbott-corrected proportions; Fieller limits (Finney 1971) |
| `c40_dr_b` | Dose-response: logit, Abbott (control 6%) | 13 | R glm(binomial, weights = n) on Abbott-corrected proportions; Fieller limits (Finney 1971) |
| `c40_dr_c` | Dose-response: probit, heterogeneous data (Finney correction) | 13 | R glm(binomial, weights = n) on Abbott-corrected proportions; Fieller limits (Finney 1971) |
| `c40_dr_d` | Dose-response: probit, unequal group sizes | 13 | R glm(binomial, weights = n) on Abbott-corrected proportions; Fieller limits (Finney 1971) |
| `c40_dr_e` | Dose-response: logit on ln(dose), known control mortality 5%, no heterogeneity correction | 13 | R glm(binomial, weights = n) on Abbott-corrected proportions; Fieller limits (Finney 1971) |
| `c40_dr_nodeaths` | Dose-response with no deaths at any dose: no LC50 can be estimated | refuses (no result) | R glm: no information on the slope |
| `c40_dr_missing` | Dose-response (probit, Abbott) with two incomplete dose rows left out | 13 | R glm(binomial, weights = n) on the complete rows; Fieller limits |
| `c40_dr_small` | Dose-response (logit) from 3 doses, no control (Pearson X2 on 1 df) | 13 | R glm(binomial, weights = n); Fieller limits |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `c40_dr_missing` |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ✅ covered | `c40_dr_nodeaths` |
| The smallest sample the method allows | ✅ covered | `c40_dr_small` |
| Very unequal group sizes | ✅ covered | `c40_dr_d` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | ✅ covered | `c40_dr_nodeaths` |
| Confidence intervals and their degrees of freedom | ✅ covered | `c40_dr_a`, `c40_dr_b`, `c40_dr_c`, `c40_dr_d`, `c40_dr_e`, `c40_dr_missing`, `c40_dr_small` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `dr-extrapolation` (warns when an LCp lies outside the tested dose range): A lethal concentration outside the tested doses is an extrapolation from the fitted curve. *Finney DJ (1971) Probit Analysis*
- `dr-control-mortality` (warns when control mortality above 20 %): High control mortality means the test animals were stressed or diseased; WHO guidelines reject such tests. *WHO (2016) Test procedures for insecticide resistance monitoring*
- `dr-g` (warns when g ≥ 1 (slope too uncertain)): When g ≥ 1 the fiducial interval is unbounded. *Finney DJ (1971) Probit Analysis*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py dose-response` (see `validation/reviews/README.md`).

