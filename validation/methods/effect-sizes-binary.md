# Effect sizes from 2 × 2 tables (log odds ratio, log risk ratio)

*Method card `effect-sizes-binary` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Meta-Analysis Studio → Effect sizes  
**Computed by:** `metaEffect`  
**Engine contract:** `fcRun('effect-sizes-binary', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** metafor::escalc(measure = "OR" | "RR")

## Specification

yi = log[(a·d)/(b·c)] (OR) or log[(a/n1)/(c/n0)] (RR), with sampling variance vi = 1/a + 1/b + 1/c + 1/d (OR) or 1/a − 1/n1 + 1/c − 1/n0 (RR).

When any cell of a study's table is 0, 0.5 is added to every cell of that table (metafor's default add = 1/2, to = "only0"); studies with no events in either group are kept (drop00 = FALSE), as escalc does.

**References:** Viechtbauer (2010) J Stat Softw 36(3); Borenstein et al. (2009) Introduction to Meta-Analysis, ch. 5

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Each study contributes one independent 2 × 2 table | not checked (study design) |
| Counts are whole numbers with events ≤ group size | checked on entry |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `es_bcg_or` | Log odds ratio - BCG vaccine trials (k = 13) | 26 | metafor::escalc(measure = "OR") |
| `es_bcg_rr` | Log risk ratio - BCG vaccine trials (k = 13) | 26 | metafor::escalc(measure = "RR") |
| `es_zero_or` | Log odds ratio with zero cells (0.5 correction) | 10 | metafor::escalc(measure = "OR") |
| `es_zero_rr` | Log risk ratio with zero cells (0.5 correction) | 10 | metafor::escalc(measure = "RR") |
| `es_double_zero_or` | Log odds ratio when a study has no events in either group (0.5 added) | 6 | metafor::escalc(measure = "OR", drop00 = FALSE) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Each study is one row of four counts; an incomplete row is not a study. |
| Tied values | — n/a | Counts have no ranks; ties do not arise. |
| Zeros, empty categories or constant data | ✅ covered | `es_zero_or`, `es_zero_rr`, `es_double_zero_or` |
| The smallest sample the method allows | — n/a | One study gives one effect size; the number of studies is tested in the models. |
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

To review this method, generate its packet with `python tools/review_packet.py effect-sizes-binary` (see `validation/reviews/README.md`).

