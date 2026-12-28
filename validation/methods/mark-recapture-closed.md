# Lincoln–Petersen and Chapman estimates

*Method card `mark-recapture-closed` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Biology Toolkit → Mark–recapture  
**Computed by:** `bioChapman`  
**Engine contract:** `fcRun('mark-recapture-closed', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** formulas (Chapman 1951; Seber 1982); Poisson CI via qchisq

## Specification

Chapman N̂ = (M + 1)(C + 1)/(R + 1) − 1 with Seber's variance; Lincoln–Petersen N̂ = MC/R with a normal-approximation CI; Poisson CI on R for small R.

With R = 0 only Chapman's estimate exists (Lincoln–Petersen is infinite).

**References:** Chapman (1951); Seber (1982); Krebs (1999) Ecological Methodology

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Closed population | not checkable from the numbers; stated |
| Marks not lost, equal catchability | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `eco_mr` | Chapman mark-recapture (M = 120, C = 95, R = 18) | 4 | Chapman (1951); Seber (1982) variance; Poisson CI via qchisq (Krebs 1999) |
| `eco_mr_extra` | Lincoln-Petersen and normal-approximation CI (M = 120, C = 95, R = 18) | 3 | Lincoln (1930), Petersen; qnorm() |
| `eco_mr_norecap` | Chapman estimate when no marked animal is recaptured (R = 0) | 2 | Chapman (1951); Seber (1982) variance |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Counts have no ranks. |
| Zeros, empty categories or constant data | ✅ covered | `eco_mr_norecap` |
| The smallest sample the method allows | ✅ covered | `eco_mr_norecap` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `eco_mr` |

## Methodological validation (design scenarios)

- `marked-two-catches`: Turtles of a pond, marked on Monday and caught again on Thursday → **Lincoln–Petersen with Chapman’s correction**. Two catches of a closed population; Chapman’s form has much less bias in small samples, and needs about 7 recaptures (Chapman 1951; Seber 1982).

## Simulation studies

Data drawn from a known truth with a fixed seed and analysed through `fcRun` (`tests/simulations.mjs`; results in `validation/simulations.json`, checked in CI).

| Scenario | Runs | Rate | Value | Band | |
|---|---|---|---|---|---|
| Lincoln–Petersen (Chapman), N = 400, 80 marked, 80 caught: relative bias and Poisson-interval coverage | 3000 | Relative bias | 0.000 | -0.03–0.03 | ✅ |
|  |  | 95% CI coverage | 0.988 | 0.95–1 | ✅ |
|  |  | Coverage, normal interval | 0.924 | 0.92–0.97 | ✅ |

- *Lincoln–Petersen (Chapman), N = 400, 80 marked, 80 caught: relative bias and Poisson-interval coverage:* Chapman’s estimator is nearly unbiased when M·C exceeds 4N (Robson & Regier 1964). The interval from Poisson limits on recaptures ignores that a fifth of the population was caught, so it is conservative here (Seber 1982 advises it only when fewer than a tenth of the catch are recaptures); the normal-approximation interval is a little too narrow (about 92%). Neither is ideal at this design.

## Scientific validation (plausibility checks)

- `mr-few-recaptures` (warns when R < 7 recaptures): Lincoln–Petersen and Chapman estimates are biased and imprecise with few recaptures. *Robson DS, Regier HA (1964) Trans Am Fish Soc 93: 215–226*
- `mr-impossible` (refuses when R > M or R > C): More recaptures than marked or caught animals is impossible. *—*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py mark-recapture-closed` (see `validation/reviews/README.md`).

