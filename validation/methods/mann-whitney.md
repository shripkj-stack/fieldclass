# Mann–Whitney U (Wilcoxon rank-sum) test

*Method card `mann-whitney` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → Rank tests  
**Computed by:** `statMannWhitney`  
**Engine contract:** `fcRun('mann-whitney', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** wilcox.test()

## Specification

W = sum of the ranks of group 1 minus n₁(n₁ + 1)/2; exact distribution when both n < 50 and there are no ties, otherwise normal approximation with tie and continuity corrections, as R before 4.6. Exact p-values with ties, as R 4.6, can be chosen (v1.70).

Missing values are left out.

**References:** Hollander, Wolfe & Chicken (2014)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Independent samples | not checked |
| Similar shapes if read as a test of medians | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `np_mw_exact` | Mann-Whitney U - permeability data (exact, 10 vs 5) | 2 | wilcox.test() exact |
| `np_mw_ties` | Mann-Whitney U - depression scores, unpaired (ties; normal approximation) | 2 | wilcox.test() |
| `np_mw_airq` | Mann-Whitney U - airquality ozone, May vs August | 2 | wilcox.test() |
| `np_mw_large` | Mann-Whitney U - simulated 55 vs 45 (no ties; normal approximation) | 2 | wilcox.test() |
| `np_mw_unbal` | Mann-Whitney U, 3 vs 30 (exact) | 2 | wilcox.test() |
| `np_mw_small` | Mann-Whitney U, 2 vs 3 (exact, smallest p = 0.2) | 2 | wilcox.test() |
| `np_mw_heavyties` | Mann-Whitney U with heavy ties (normal approximation with tie correction) | 2 | wilcox.test() |
| `np_mw_missing` | Mann-Whitney U with NA typed in (left out) | 2 | wilcox.test() on complete values |
| `np_mw_constant` | Mann-Whitney U when each group is constant (all ranks tied within groups) | 2 | wilcox.test() (normal approximation with tie correction) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `np_mw_missing` |
| Tied values | ✅ covered | `np_mw_ties`, `np_mw_heavyties` |
| Zeros, empty categories or constant data | ✅ covered | `np_mw_constant` |
| The smallest sample the method allows | ✅ covered | `np_mw_exact`, `np_mw_small` |
| Very unequal group sizes | ✅ covered | `np_mw_unbal` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | R's default output has no interval for this test. |

## Methodological validation (design scenarios)

- `two-groups-outlier`: Two independent groups of 8 with an extreme outlier in one group → **Mann–Whitney U test**. With small samples and an extreme value, a mean-based test is distorted; a rank test is not.
- `two-groups-scores`: Two independent groups, a damage score from 1 to 5 → **Mann–Whitney U test**. Scores are ordinal: differences between steps are not equal, so means are not meaningful.

## Simulation studies

Data drawn from a known truth with a fixed seed and analysed through `fcRun` (`tests/simulations.mjs`; results in `validation/simulations.json`, checked in CI).

| Scenario | Runs | Rate | Value | Band | |
|---|---|---|---|---|---|
| Mann–Whitney (exact), 12 + 12 from one normal distribution | 3000 | Type I error | 0.052 | 0.03–0.055 | ✅ |

- *Mann–Whitney (exact), 12 + 12 from one normal distribution:* The exact test cannot exceed 5% beyond Monte Carlo error; it is slightly conservative because the statistic is discrete.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py mann-whitney` (see `validation/reviews/README.md`).

