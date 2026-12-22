# Two-sample t-test (Student and Welch) with effect sizes

*Method card `t-test-two-sample` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → t-test  
**Computed by:** `statTTest`  
**Engine contract:** `fcRun('t-test-two-sample', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** t.test(var.equal = TRUE | FALSE)

## Specification

Student: t = (x̄₁ − x̄₂)/(s_p√(1/n₁ + 1/n₂)) with n₁ + n₂ − 2 df; Welch: t = (x̄₁ − x̄₂)/√(s₁²/n₁ + s₂²/n₂) with Welch–Satterthwaite df; two-sided p and 95% CI of the difference; Cohen's d with pooled SD and Hedges' g.

Values typed as NA or left blank are dropped before the test; each group needs two values; when both groups are constant the test is refused (R: "data are essentially constant").

**References:** Welch (1947) Biometrika 34:28; Ruxton (2006) Behav Ecol 17:688

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Independent observations | not checked (study design) |
| Roughly normal data or large samples | Shapiro–Wilk offered in the test guide |
| Equal variances (Student only) | Brown–Forsythe test offered; Welch is the default |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `st_t_welch` | Welch t-test - sleep data (unpaired) | 5 | t.test(var.equal = FALSE) |
| `st_t_student` | Student t-test - sleep data (unpaired) | 5 | t.test(var.equal = TRUE) |
| `st_t_effect` | t-test effect sizes - sleep data (Cohen's d, Hedges' g) | 2 | Cohen's d (pooled SD); metafor::escalc("SMD") for Hedges' g |
| `st_t_small_welch` | Welch t-test, n = 3 per group (smallest usual sample) | 5 | t.test(var.equal = FALSE) |
| `st_t_small_student` | Student t-test, n = 2 vs 3 (df = 3) | 5 | t.test(var.equal = TRUE) |
| `st_t_unbal_welch` | Welch t-test, 3 vs 40 with unequal variances (Welch-Satterthwaite df) | 5 | t.test(var.equal = FALSE) |
| `st_t_unbal_student` | Student t-test, 3 vs 40 (pooled variance) | 5 | t.test(var.equal = TRUE) |
| `st_t_ties` | Welch t-test with many tied values | 5 | t.test(var.equal = FALSE) |
| `st_t_missing` | Welch t-test, values typed with NA and blanks (left out) | 5 | t.test(var.equal = FALSE) |
| `st_t_constant` | Welch t-test when both groups are constant: no test is possible | refuses (no result) | R stops: 'data are essentially constant' |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `st_t_missing` |
| Tied values | ✅ covered | `st_t_ties` |
| Zeros, empty categories or constant data | ✅ covered | `st_t_constant` |
| The smallest sample the method allows | ✅ covered | `st_t_small_welch`, `st_t_small_student` |
| Very unequal group sizes | ✅ covered | `st_t_unbal_welch`, `st_t_unbal_student` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `st_t_small_welch`, `st_t_small_student`, `st_t_unbal_welch`, `st_t_unbal_student` |

## Methodological validation (design scenarios)

- `two-groups-normal`: Two independent groups, a measurement, both roughly normal (n = 15 each) → **Welch’s t-test**. Welch’s test keeps its error rate whether or not variances are equal and loses almost nothing when they are equal (Ruxton 2006; Delacre et al. 2017).
- `tiny-groups`: Two independent groups of 3 → **Welch’s t-test, with a warning that the groups are very small**. With 3 values per group a normality test has almost no power and any test has little power; the user must be told the groups are very small.

## Simulation studies

Data drawn from a known truth with a fixed seed and analysed through `fcRun` (`tests/simulations.mjs`; results in `validation/simulations.json`, checked in CI).

| Scenario | Runs | Rate | Value | Band | |
|---|---|---|---|---|---|
| Student t, equal variances, n = 15 + 15, no difference | 4000 | Type I error | 0.042 | 0.04–0.06 | ✅ |
|  |  | 95% CI coverage | 0.959 | 0.94–0.96 | ✅ |
|  |  | Bias | 0.001 | -0.03–0.03 | ✅ |
| Student t, SD 3 in the smaller group (n = 10) and 1 in the larger (n = 30), no difference | 4000 | Type I error | 0.208 | 0.1–0.3 | ✅ |
| Welch t, the same unequal SDs and sizes, no difference | 4000 | Type I error | 0.053 | 0.04–0.06 | ✅ |
|  |  | 95% CI coverage | 0.947 | 0.94–0.96 | ✅ |
|  |  | Bias | 0.002 | -0.06–0.06 | ✅ |
| Welch t, n = 15 + 15, true difference 1 SD | 4000 | Power | 0.747 | 0.72–0.78 | ✅ |
|  |  | 95% CI coverage | 0.953 | 0.94–0.96 | ✅ |

- *Student t, equal variances, n = 15 + 15, no difference:* Assumptions hold: exact by theory.
- *Student t, SD 3 in the smaller group (n = 10) and 1 in the larger (n = 30), no difference:* Known failure: with the larger variance in the smaller group, Student t rejects far too often (Welch 1947; Ruxton 2006). The band is where it is expected to fall, not a pass.
- *Welch t, the same unequal SDs and sizes, no difference:* Welch’s correction keeps the error rate near 5% (Ruxton 2006).
- *Welch t, n = 15 + 15, true difference 1 SD:* Power by theory (R power.t.test(n = 15, delta = 1) = 0.753).

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py t-test-two-sample` (see `validation/reviews/README.md`).

