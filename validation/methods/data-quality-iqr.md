# Outlier fences (1.5 × IQR)

*Method card `data-quality-iqr` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Data Quality & Excel  
**Computed by:** `dqIQRFences`  
**Engine contract:** `fcRun('data-quality-iqr', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** quantile(type = 7, na.rm = TRUE)

## Specification

Fences Q1 − 1.5·IQR and Q3 + 1.5·IQR with type-7 quartiles.

Missing values are ignored.

**References:** Tukey (1977) Exploratory Data Analysis

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| A flag, not a rule to delete data | stated in the page |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `dq_iqr` | IQR outlier fences - airquality Ozone (with missing values) | 5 | quantile(type = 7, na.rm = TRUE); 1.5 x IQR rule |
| `dq_iqr_ties` | IQR outlier fences with many tied values | 5 | quantile(type = 7, na.rm = TRUE); 1.5 x IQR rule |
| `dq_iqr_constant` | IQR outlier fences when most values are identical (IQR 0: every other value is flagged) | 5 | quantile(type = 7, na.rm = TRUE); 1.5 x IQR rule |
| `dq_iqr_small` | IQR outlier fences with 3 values | 5 | quantile(type = 7, na.rm = TRUE); 1.5 x IQR rule |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `dq_iqr` |
| Tied values | ✅ covered | `dq_iqr_ties` |
| Zeros, empty categories or constant data | ✅ covered | `dq_iqr_constant` |
| The smallest sample the method allows | ✅ covered | `dq_iqr_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `dq_iqr`, `dq_iqr_ties`, `dq_iqr_constant`, `dq_iqr_small` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py data-quality-iqr` (see `validation/reviews/README.md`).

