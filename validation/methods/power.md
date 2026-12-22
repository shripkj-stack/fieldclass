# Power and sample size (t-tests, one-way ANOVA, proportions, correlation)

*Method card `power` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Statistics Lab → Power & sample size  
**Computed by:** `pwT`, `pwAnova`, `pwProp`, `pwR`  
**Engine contract:** `fcRun('power', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** pwr / power.t.test(), power.anova.test(), power.prop.test()

## Specification

Non-central t, F and normal distributions; solving for n, power or effect by root finding.

**References:** Cohen (1988)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Assumptions of the planned test | not applicable |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c40_pw_t_power` | Two-sample t: power (n = 15, delta = 1.2, sd = 1.5) | 1 | R stats power.t.test / power.anova.test / power.prop.test; pwr::pwr.r.test |
| `c40_pw_t_n` | Two-sample t: n for 80% power (delta = 0.8, sd = 1) | 1 | R stats power.t.test / power.anova.test / power.prop.test; pwr::pwr.r.test |
| `c40_pw_t_delta` | Two-sample t: detectable difference (n = 12, sd = 2, power 0.9) | 1 | R stats power.t.test / power.anova.test / power.prop.test; pwr::pwr.r.test |
| `c40_pw_t_paired` | Paired t: number of pairs (delta = 3, sd = 4) | 1 | R stats power.t.test / power.anova.test / power.prop.test; pwr::pwr.r.test |
| `c40_pw_t_one` | One-sample t, one-sided: power (n = 20) | 1 | R stats power.t.test / power.anova.test / power.prop.test; pwr::pwr.r.test |
| `c40_pw_a_power` | One-way ANOVA: power (4 groups, n = 6) | 1 | R stats power.t.test / power.anova.test / power.prop.test; pwr::pwr.r.test |
| `c40_pw_a_n` | One-way ANOVA: n per group (3 groups, 80% power) | 1 | R stats power.t.test / power.anova.test / power.prop.test; pwr::pwr.r.test |
| `c40_pw_p_power` | Two proportions: power (0.5 vs 0.75, n = 50) | 1 | R stats power.t.test / power.anova.test / power.prop.test; pwr::pwr.r.test |
| `c40_pw_p_n` | Two proportions: n per group (0.2 vs 0.35, 90% power) | 1 | R stats power.t.test / power.anova.test / power.prop.test; pwr::pwr.r.test |
| `c40_pw_p_one` | Two proportions, one-sided: power | 1 | R stats power.t.test / power.anova.test / power.prop.test; pwr::pwr.r.test |
| `c40_pw_r_power` | Correlation: power (r = 0.4, n = 30) | 1 | R stats power.t.test / power.anova.test / power.prop.test; pwr::pwr.r.test |
| `c40_pw_r_one` | Correlation, one-sided: power (r = 0.5, n = 25) | 1 | R stats power.t.test / power.anova.test / power.prop.test; pwr::pwr.r.test |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Inputs are planning values. |
| Tied values | — n/a | No data. |
| Zeros, empty categories or constant data | — n/a | No data. |
| The smallest sample the method allows | ✅ covered | `c40_pw_t_n` |
| Very unequal group sizes | — n/a | Equal group sizes are assumed, as the R functions. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | Root finding on a bracketed interval. |
| Confidence intervals and their degrees of freedom | — n/a | Power and sample size have no interval. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py power` (see `validation/reviews/README.md`).

