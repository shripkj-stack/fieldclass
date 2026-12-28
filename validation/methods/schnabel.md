# Schnabel and Schumacher–Eschmeyer estimates (multiple census)

*Method card `schnabel` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Biology Toolkit → Mark–recapture  
**Computed by:** `markSchnabel`  
**Engine contract:** `fcRun('schnabel', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** FSA::mrClosed formulas

## Specification

Chapman-modified Schnabel N̂ = ΣCₜMₜ/(ΣRₜ + 1); Schumacher–Eschmeyer by regression; Poisson or normal CI by the size of ΣR.

**References:** Schnabel (1938); Ogle FSA

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Closed population over all occasions | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `bt_schnabel` | Schnabel and Schumacher-Eschmeyer - 14 occasions | 20 | FSA::mrClosed formulas (Chapman-modified Schnabel, Poisson CI; Schumacher-Eschmeyer t CI) |
| `bt_schnabel_large` | Schnabel with losses on capture (sum of recaptures >= 50; normal CI) | 9 | FSA::mrClosed formulas (normal CI on 1/N) |
| `bt_schnabel_small` | Schnabel and Schumacher-Eschmeyer - 3 occasions (t on 1 df) | 9 | FSA::mrClosed formulas in base R |
| `bt_schnabel_norecap` | Schnabel with no recaptures: the Chapman-modified estimate and its lower Poisson limit only (the upper limit is infinite) | 6 | FSA::mrClosed formulas in base R (sum m = 0) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Counts have no ranks. |
| Zeros, empty categories or constant data | ✅ covered | `bt_schnabel_norecap` |
| The smallest sample the method allows | ✅ covered | `bt_schnabel_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `bt_schnabel`, `bt_schnabel_large`, `bt_schnabel_small`, `bt_schnabel_norecap` |

## Methodological validation (design scenarios)

- `marked-several-catches`: Snails in a walled garden, caught and marked on six evenings of one week → **Schnabel and Schumacher–Eschmeyer**. Several catches of a closed population are used together (Schnabel 1938; Schumacher & Eschmeyer 1943).

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py schnabel` (see `validation/reviews/README.md`).

