# Agreement between two screeners (Cohen's κ, PABAK, Gwet's AC1)

*Method card `screening-agreement` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Research Hub → Two-reviewer screening  
**Computed by:** `scAgreement`  
**Engine contract:** `fcRun('screening-agreement', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** irr / formulas in base R

## Specification

κ = (p_o − p_e)/(1 − p_e) with its large-sample SE and 95% CI; PABAK = 2p_o − 1 (two categories) or (q·p_o − 1)/(q − 1); AC1 = (p_o − p_e*)/(1 − p_e*).

Records screened by only one reviewer are left out.

**References:** Cohen (1960); Byrt et al. (1993); Gwet (2008) Br J Math Stat Psychol 61:29

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Both reviewers screen the same records independently | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `ka_ta_binary` | Title/abstract screening, Include/Exclude (200 records) | 8 | psych::cohen.kappa (psych 2.4.1); PABAK and AC1 in base R |
| `ka_ta_three` | Title/abstract screening with Maybe (180 records) | 8 | psych::cohen.kappa (psych 2.4.1); PABAK and AC1 in base R |
| `ka_ft_binary` | Full-text screening, Include/Exclude (40 reports) | 8 | psych::cohen.kappa (psych 2.4.1); PABAK and AC1 in base R |
| `ka_paradox` | High agreement, low kappa: one decision dominates (100 records) | 8 | psych::cohen.kappa (psych 2.4.1); PABAK and AC1 in base R |
| `ka_missing` | Agreement when some records lack one reviewer's decision (complete pairs only) | 8 | psych::cohen.kappa on records screened by both; PABAK and AC1 in base R |
| `ka_small` | Agreement from 8 records | 8 | psych::cohen.kappa; PABAK and AC1 in base R |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `ka_missing` |
| Tied values | — n/a | Decisions are categories; ties do not arise. |
| Zeros, empty categories or constant data | ✅ covered | `ka_paradox` |
| The smallest sample the method allows | ✅ covered | `ka_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `ka_ta_binary`, `ka_ta_three`, `ka_ft_binary`, `ka_paradox`, `ka_missing`, `ka_small` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py screening-agreement` (see `validation/reviews/README.md`).

