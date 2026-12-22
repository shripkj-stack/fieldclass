# Effect sizes from means (mean difference, Hedges' g, log response ratio)

*Method card `effect-sizes-continuous` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Meta-Analysis Studio → Effect sizes  
**Computed by:** `metaEffect`, `metaMDFromRaw`  
**Engine contract:** `fcRun('effect-sizes-continuous', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** metafor::escalc(measure = "MD" | "SMD" | "ROM")

## Specification

MD = m1 − m2, vi = s1²/n1 + s2²/n2; Hedges' g = J·(m1 − m2)/sp with J = 1 − 3/(4(n1 + n2) − 9), vi = 1/n1 + 1/n2 + g²/(2(n1 + n2)); ROM = log(m1/m2), vi = s1²/(n1 m1²) + s2²/(n2 m2²).

The SMD uses the exact small-sample correction factor, as escalc; the raw-data route computes means and SDs (n − 1 denominator) first.

**References:** Hedges & Olkin (1985); Hedges, Gurevitch & Curtis (1999) Ecology 80:1150

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Means are positive for the log response ratio | checked on entry |
| Outcomes roughly normal within groups | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `es_norm_md` | Mean difference - Normand 1999 (k = 9) | 18 | metafor::escalc(measure = "MD") |
| `es_norm_smd` | Hedges' g - Normand 1999 (k = 9) | 18 | metafor::escalc(measure = "SMD") |
| `es_norm_rom` | Log response ratio - Normand 1999 (k = 9) | 18 | metafor::escalc(measure = "ROM") |
| `es_md_raw` | Mean difference from raw data - PlantGrowth trt2 vs ctrl | 2 | metafor::escalc("MD") on mean(), sd(), length() of raw values |
| `es_small_smd` | Hedges' g from studies with 2 and 3 animals per group (exact small-sample correction) | 4 | metafor::escalc(measure = "SMD") |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | A study with a missing mean, SD or n is refused with a message naming it, rather than dropped silently as escalc() (NA) and rma() would do. |
| Tied values | — n/a | Means and SDs have no ranks. |
| Zeros, empty categories or constant data | — n/a | A zero SD is accepted by the formulas; a zero mean is refused for the log response ratio. |
| The smallest sample the method allows | ✅ covered | `es_small_smd` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | An effect size and its variance; intervals come from the models. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py effect-sizes-continuous` (see `validation/reviews/README.md`).

