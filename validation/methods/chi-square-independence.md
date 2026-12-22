# Chi-square test of independence with Cramér's V

*Method card `chi-square-independence` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → Chi-square  
**Computed by:** `statChi`  
**Engine contract:** `fcRun('chi-square-independence', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** chisq.test(correct = FALSE)

## Specification

X² = Σ(O − E)²/E with E = row total × column total / N on (r − 1)(c − 1) df; Cramér's V = √(X²/(N(min(r, c) − 1))); smallest expected count reported.

A row or column with no observations makes E = 0 and the test undefined: it is refused. Expected counts below 5 are reported so the user can choose Fisher's exact test.

**References:** Agresti (2007) An Introduction to Categorical Data Analysis

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Expected counts ≥ 5 (or at most 20% below 5) | smallest expected count shown with a warning |
| Independent observations | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `st_chi_haireye` | Chi-square independence - Hair x Eye colour (4 x 4) | 4 | chisq.test(correct = FALSE) |
| `st_chi_2x2` | Chi-square independence - 2 x 2 | 4 | chisq.test(correct = FALSE) |
| `st_chi_v` | Cramer's V - Hair x Eye colour | 1 | sqrt(chisq / (N (min(r, c) - 1))) from chisq.test() |
| `st_chi_lowE` | Chi-square 2 x 3 with expected counts below 5 | 4 | chisq.test(correct = FALSE) |
| `st_chi_zero_cell` | Chi-square 3 x 3 with a zero cell | 4 | chisq.test(correct = FALSE) |
| `st_chi_zero_row` | Chi-square with a row of zeros: no test is possible | refuses (no result) | R: expected counts of 0 give NaN |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Counts have no ranks. |
| Zeros, empty categories or constant data | ✅ covered | `st_chi_lowE`, `st_chi_zero_cell`, `st_chi_zero_row` |
| The smallest sample the method allows | ✅ covered | `st_chi_lowE` |
| Very unequal group sizes | — n/a | Row and column totals may differ; this is ordinary data. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `st_chi_haireye`, `st_chi_2x2`, `st_chi_lowE`, `st_chi_zero_cell` |

## Methodological validation (design scenarios)

- `table-large`: A 2 × 2 table of counts, all expected counts at least 5 → **Chi-square test of independence**. The χ² approximation is good when expected counts are ≥ 5.
- `table-sparse-large`: A 3 × 3 table with many expected counts below 5 → **Chi-square test, with a warning to combine categories**. With more than 20% of expected counts below 5, the χ² test is unreliable: combine sparse categories or use an exact test (Cochran 1954).

## Simulation studies

Data drawn from a known truth with a fixed seed and analysed through `fcRun` (`tests/simulations.mjs`; results in `validation/simulations.json`, checked in CI).

| Scenario | Runs | Rate | Value | Band | |
|---|---|---|---|---|---|
| Chi-square test of independence, 2 × 3 table, n = 120, independent margins | 3000 | Type I error | 0.051 | 0.04–0.06 | ✅ |

- *Chi-square test of independence, 2 × 3 table, n = 120, independent margins:* With every expected count above 5 the chi-square approximation is close to 5% (Cochran 1954).

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py chi-square-independence` (see `validation/reviews/README.md`).

