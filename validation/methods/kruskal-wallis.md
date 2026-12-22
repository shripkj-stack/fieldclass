# Kruskal–Wallis test

*Method card `kruskal-wallis` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → Rank tests  
**Computed by:** `statKruskal`  
**Engine contract:** `fcRun('kruskal-wallis', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** kruskal.test()

## Specification

H = 12/(N(N + 1))·Σ Rᵢ²/nᵢ − 3(N + 1), divided by the tie correction 1 − Σ(t³ − t)/(N³ − N); χ² with k − 1 df.

**References:** Hollander, Wolfe & Chicken (2014)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Independent samples | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `np_kw_plant` | Kruskal-Wallis - PlantGrowth (3 groups) | 3 | kruskal.test() |
| `np_kw_airq` | Kruskal-Wallis - airquality ozone by month (5 groups, many ties) | 3 | kruskal.test() |
| `np_kw_unbal` | Kruskal-Wallis, groups of 2, 6 and 25 | 3 | kruskal.test() |
| `np_kw_ties` | Kruskal-Wallis with many ties | 3 | kruskal.test() |
| `np_kw_small` | Kruskal-Wallis with 2 values per group | 3 | kruskal.test() |
| `np_kw_missing` | Kruskal-Wallis, values typed with NA (left out) | 3 | kruskal.test() on the values given |
| `np_kw_constant` | Kruskal-Wallis when every value is the same: no test is possible | refuses (no result) | kruskal.test(): statistic NaN |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `np_kw_missing` |
| Tied values | ✅ covered | `np_kw_airq`, `np_kw_ties` |
| Zeros, empty categories or constant data | ✅ covered | `np_kw_constant` |
| The smallest sample the method allows | ✅ covered | `np_kw_small` |
| Very unequal group sizes | ✅ covered | `np_kw_unbal` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `np_kw_plant`, `np_kw_airq`, `np_kw_unbal`, `np_kw_ties`, `np_kw_small`, `np_kw_missing` |

## Methodological validation (design scenarios)

- `three-groups-skewed`: Three independent groups of 8, two with extreme outliers → **Kruskal–Wallis + Dunn test (Holm)**. Outliers in small groups make means unreliable; rank-based tests are robust to them.
- `three-groups-scores`: Three independent groups, scores → **Kruskal–Wallis + Dunn test (Holm)**. Ordinal outcome.

## Simulation studies

Data drawn from a known truth with a fixed seed and analysed through `fcRun` (`tests/simulations.mjs`; results in `validation/simulations.json`, checked in CI).

| Scenario | Runs | Rate | Value | Band | |
|---|---|---|---|---|---|
| Kruskal–Wallis, 3 groups of 8 from one skewed (exponential) distribution | 3000 | Type I error | 0.044 | 0.035–0.06 | ✅ |

- *Kruskal–Wallis, 3 groups of 8 from one skewed (exponential) distribution:* The chi-square approximation is close to 5%, slightly conservative with small groups (Kruskal & Wallis 1952).

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py kruskal-wallis` (see `validation/reviews/README.md`).

