# Jolly–Seber (POPAN) population size

*Method card `popan` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**In FieldClass:** Biology Toolkit → Open population size  
**Computed by:** `popFitGroup`  
**Engine contract:** `fcRun('popan', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** marked / RMark (POPAN)

## Specification

Superpopulation N, entry probabilities, φ and p by maximum likelihood; derived N(t) at each occasion.

**References:** Schwarz & Arnason (1996) Biometrics 52:860

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Equal catchability and survival | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c43_popan_toads_phidot` | POPAN phi(.) p(.) pent(t), common toads at a breeding pond, by sex | 31 | POPAN likelihood (Schwarz & Arnason 1996) written out in base R, maximised with optim (BFGS and Nelder-Mead) |
| `c43_popan_toads_phit` | POPAN phi(t) p(.) pent(t), common toads at a breeding pond, by sex | 31 | POPAN likelihood (Schwarz & Arnason 1996) written out in base R, maximised with optim (BFGS and Nelder-Mead) |
| `c43_popan_mice_phidot` | POPAN phi(.) p(.) pent(t), wood mice, by sex | 31 | POPAN likelihood (Schwarz & Arnason 1996) written out in base R, maximised with optim (BFGS and Nelder-Mead) |
| `c43_popan_dipper_phidot` | POPAN phi(.) p(.) pent(t), European dipper, by sex | 31 | POPAN likelihood (Schwarz & Arnason 1996) written out in base R, maximised with optim (BFGS and Nelder-Mead) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ⬜ open | no case yet |
| The smallest sample the method allows | ⬜ open | no case yet |
| Very unequal group sizes | ⬜ open | no case yet |
| A parameter at its boundary (singular fit, variance 0) | ⬜ open | no case yet |
| An iterative fit that cannot converge or has no finite estimate | ⬜ open | no case yet |
| Confidence intervals and their degrees of freedom | ⬜ open | no case yet |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

