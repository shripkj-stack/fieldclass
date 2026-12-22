# Shapiro–Wilk normality test

*Method card `shapiro-wilk` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Statistics Lab → Test guide (assumption checks)  
**Computed by:** `tgSW`  
**Engine contract:** `fcRun('shapiro-wilk', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** shapiro.test()

## Specification

W statistic with Royston's (1995) algorithm AS R94 coefficients and p-value approximation, for 3 ≤ n ≤ 5000.

Identical values make the test undefined: refused, as R.

**References:** Royston (1995) Applied Statistics AS R94

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Independent observations | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `tg_sw_n3` | Shapiro–Wilk test, n = 3 | 2 | R stats::shapiro.test |
| `tg_sw_n4` | Shapiro–Wilk test, n = 4 | 2 | R stats::shapiro.test |
| `tg_sw_n7` | Shapiro–Wilk test, n = 7 | 2 | R stats::shapiro.test |
| `tg_sw_n11` | Shapiro–Wilk test, n = 11 | 2 | R stats::shapiro.test |
| `tg_sw_n12` | Shapiro–Wilk test, n = 12 | 2 | R stats::shapiro.test |
| `tg_sw_n20_ties` | Shapiro–Wilk test, n = 20 (ties) | 2 | R stats::shapiro.test |
| `tg_sw_n50` | Shapiro–Wilk test, n = 50 | 2 | R stats::shapiro.test |
| `tg_sw_n200` | Shapiro–Wilk test, n = 200 | 2 | R stats::shapiro.test |
| `tg_sw_n1000` | Shapiro–Wilk test, n = 1000 | 2 | R stats::shapiro.test |
| `tg_sw_constant` | Shapiro-Wilk on identical values: no test is possible | refuses (no result) | R stops: 'all x values are identical' |
| `tg_sw_missing` | Shapiro-Wilk with NA typed in (left out) | 2 | shapiro.test() on the values given |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `tg_sw_missing` |
| Tied values | ✅ covered | `tg_sw_n20_ties` |
| Zeros, empty categories or constant data | ✅ covered | `tg_sw_constant` |
| The smallest sample the method allows | ✅ covered | `tg_sw_n3` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | A test without an interval. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py shapiro-wilk` (see `validation/reviews/README.md`).

