# Jolly–Seber (POPAN) population size

*Method card `popan` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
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
| `c43_popan_small` | POPAN phi(.) p(.) pent(t) with 4 occasions | 6 | POPAN likelihood (Schwarz & Arnason 1996) written out in base R, maximised with optim (BFGS and Nelder-Mead) |
| `c43_popan_unbal` | POPAN phi(.) p(.) pent(t) for groups of about 20 and 110 animals caught | 13 | POPAN likelihood (Schwarz & Arnason 1996) written out in base R, maximised with optim (BFGS and Nelder-Mead) |
| `c43_popan_norecap` | POPAN when no animal is ever recaptured: no estimate | refuses (no result) | the likelihood has no interior maximum (capture and survival not separable) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ✅ covered | `c43_popan_norecap` |
| The smallest sample the method allows | ✅ covered | `c43_popan_small` |
| Very unequal group sizes | ✅ covered | `c43_popan_unbal` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | Estimates on the boundary (φ or p at 1, pent at 0) stop at arbitrary values in R and FieldClass alike, so they cannot be compared; the unidentifiable case with no recaptures is refused (c43_popan_norecap). |
| An iterative fit that cannot converge or has no finite estimate | — n/a | The likelihood is maximised by BFGS, then Nelder-Mead, then BFGS again (as the R reference does), so a stalled first fit is restarted; boundary fits are covered under singular. |
| Confidence intervals and their degrees of freedom | — n/a | Wald intervals on the link scale; no degrees of freedom are used. |

## Methodological validation (design scenarios)

- `marked-open-number`: Voles in a meadow, trapped every month for two years; how many are there? → **Jolly–Seber (POPAN)**. Animals are born, die and move during two years, so estimators for closed populations are biased (Schwarz & Arnason 1996).

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py popan` (see `validation/reviews/README.md`).

