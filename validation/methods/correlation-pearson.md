# Pearson correlation

*Method card `correlation-pearson` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → Correlation  
**Computed by:** `statCorr`  
**Engine contract:** `fcRun('correlation-pearson', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** cor.test()

## Specification

r with t = r√((n − 2)/(1 − r²)) on n − 2 df; 95% CI by Fisher's z = atanh(r) ± 1.96/√(n − 3).

Pairs with a missing value are left out.

**References:** Zar (2010) ch. 19

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Linear relationship | scatter plot shown |
| Bivariate normality for the test | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `st_cor_cars` | Pearson correlation - cars (speed vs distance) | 6 | cor.test() |
| `st_cor_iris` | Pearson correlation, extreme p - iris petal length vs width | 6 | cor.test() |
| `st_cor_n4` | Pearson correlation, n = 4 (df = 2; Fisher-z interval) | 6 | cor.test() |
| `st_cor_missing` | Pearson correlation, pairs with a missing value are left out | 6 | cor.test() |
| `st_cor_constant` | Pearson correlation when one variable is constant: no correlation exists | refuses (no result) | R: cor.test gives NA ('the standard deviation is zero') |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `st_cor_missing` |
| Tied values | — n/a | Ties do not affect Pearson's r. |
| Zeros, empty categories or constant data | ✅ covered | `st_cor_constant` |
| The smallest sample the method allows | ✅ covered | `st_cor_n4` |
| Very unequal group sizes | — n/a | Paired data. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `st_cor_n4`, `st_cor_missing` |

## Methodological validation (design scenarios)

- `association-normal`: Two measurements on the same 20 animals, both roughly normal: how strongly related? → **Pearson correlation**. Linear association between two roughly normal measurements.

## Simulation studies

Data drawn from a known truth with a fixed seed and analysed through `fcRun` (`tests/simulations.mjs`; results in `validation/simulations.json`, checked in CI).

| Scenario | Runs | Rate | Value | Band | |
|---|---|---|---|---|---|
| Pearson correlation, n = 20 bivariate normal with ρ = 0.5: Fisher-z 95% interval | 3000 | 95% CI coverage | 0.949 | 0.935–0.965 | ✅ |
|  |  | Bias | -0.016 | -0.04–0.01 | ✅ |

- *Pearson correlation, n = 20 bivariate normal with ρ = 0.5: Fisher-z 95% interval:* The Fisher-z interval is close to nominal for bivariate normal data; r is slightly biased towards 0 (Fisher 1921; bias about −ρ(1−ρ²)/2n = −0.009).

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py correlation-pearson` (see `validation/reviews/README.md`).

