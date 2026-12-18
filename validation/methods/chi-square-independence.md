# Chi-square test of independence with Cramér's V

*Method card `chi-square-independence` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**In FieldClass:** Statistics Lab → Chi-square  
**Computed by:** `statChi`  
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

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

