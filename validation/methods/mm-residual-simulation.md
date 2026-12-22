# Simulated (DHARMa-style) residual checks for mixed models

*Method card `mm-residual-simulation` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 1 of 5 — Implemented (next: no R reference case yet (Results depend on random simulations, so they cannot match R value for value; the Kolmogorov–Smirnov test they use is validated against R (ks-uniform).)).  
**In FieldClass:** Statistics Lab → Mixed models (model checking)  
**Computed by:** `mmSimulate`, `mmSimCheck`  
**Engine contract:** `fcRun('mm-residual-simulation', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** DHARMa::simulateResiduals()

## Specification

Simulates new responses from the fitted model, computes randomised quantile residuals and tests uniformity, dispersion and zero inflation.

The result depends on the random simulations; the uniformity test (Kolmogorov–Smirnov) is validated separately.

**References:** Hartig (2022) DHARMa

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| The model is the one being checked | built into the method |

## Numerical validation (reference cases)

No R reference: Results depend on random simulations, so they cannot match R value for value; the Kolmogorov–Smirnov test they use is validated against R (ks-uniform).

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Simulation-based: compared by the method checks of the KS test. |
| Tied values | — n/a | Simulation-based: compared by the method checks of the KS test. |
| Zeros, empty categories or constant data | — n/a | Simulation-based: compared by the method checks of the KS test. |
| The smallest sample the method allows | — n/a | Simulation-based: compared by the method checks of the KS test. |
| Very unequal group sizes | — n/a | Simulation-based: compared by the method checks of the KS test. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | Simulation-based: compared by the method checks of the KS test. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | Simulation-based: compared by the method checks of the KS test. |
| Confidence intervals and their degrees of freedom | — n/a | Simulation-based: compared by the method checks of the KS test. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py mm-residual-simulation` (see `validation/reviews/README.md`).

