# Statistics behind the charts (histogram bins, kernel density, Q–Q, regression band, correlation matrix, summaries, scaling, clustering, axis ticks)

*Method card `dataviz` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Statistics Lab → Data visualisation  
**Computed by:** `dvHist`, `dvKde`, `dvQQ`, `dvLm`, `dvCorMatrix`, `dvSummary`, `dvScale`, `dvHclust`, `dvPretty`  
**Engine contract:** `fcRun('dataviz', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** hist(); bw.nrd0(); density(); qqnorm(); qqline(); lm() + predict(interval = "confidence"); cor.test(); p.adjust(); scale(); hclust(dist()); pretty()

## Specification

Each chart computes what R computes for the same chart, so the drawn values equal R's.

Missing values use pairwise complete observations in the correlation matrix.

**References:** R Core Team (2024) R: A Language and Environment for Statistical Computing

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Per chart, as the underlying method | captions state the method |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `dv_hist_sturges_iris` | Histogram, Sturges rule - iris sepal length (n = 150, values on bin edges) | 25 | graphics::hist(plot = FALSE) |
| `dv_hist_scott_ln` | Histogram, Scott rule - skewed sample (n = 80) | 19 | graphics::hist(plot = FALSE) |
| `dv_hist_fd_ln` | Histogram, Freedman-Diaconis rule - skewed sample (n = 80) | 46 | graphics::hist(plot = FALSE) |
| `dv_hist_fd_iris` | Histogram, Freedman-Diaconis rule - iris sepal length | 25 | graphics::hist(plot = FALSE) |
| `dv_hist_n12` | Histogram, 12 requested bins - skewed sample | 46 | graphics::hist(plot = FALSE) |
| `dv_kde_iris` | Kernel density, bandwidth nrd0 - iris petal length | 10 | stats::bw.nrd0; Gaussian kernel sum |
| `dv_qq_n8` | Normal Q-Q plot, n = 8 (ppoints a = 3/8) | 10 | stats::qqnorm, qqline |
| `dv_qq_n30` | Normal Q-Q plot, n = 30 (ppoints a = 1/2) | 32 | stats::qqnorm, qqline |
| `dv_lm_cars` | Scatter plot fitted line with 95% confidence band - cars | 19 | stats::lm, predict(interval = "confidence") |
| `dv_cor_pearson_mtcars` | Correlation matrix, Pearson - mtcars (5 variables) | 30 | stats::cor.test(method = "pearson", exact = FALSE), p.adjust("none") |
| `dv_cor_spearman_holm` | Correlation matrix, Spearman with Holm adjustment - mtcars (ties) | 30 | stats::cor.test(method = "spearman", exact = FALSE), p.adjust("holm") |
| `dv_cor_pearson_na_bh` | Correlation matrix, Pearson, pairwise complete, BH adjustment - airquality (missing values) | 18 | stats::cor.test(method = "pearson", exact = FALSE), p.adjust("bh") |
| `dv_sum_chick` | Line graph summaries: mean, SD, SE, 95% CI - chick weight at day 21 by diet | 20 | base R: mean, sd, qt |
| `dv_scale_rows` | Heatmap scaling by rows (z-scores) - USArrests | 24 | base::scale (rows) |
| `dv_scale_cols` | Heatmap scaling by columns (z-scores) - USArrests | 24 | base::scale (columns) |
| `dv_hclust_complete` | Heatmap row clustering, complete linkage - USArrests (12 states, scaled) | 23 | stats::hclust(dist(), method = "complete") |
| `dv_hclust_average` | Heatmap row clustering, average linkage - USArrests (12 states, scaled) | 23 | stats::hclust(dist(), method = "average") |
| `dv_pretty_a` | Axis ticks: pretty(c(0.137, 9.86), n = 5) | 6 | base::pretty |
| `dv_pretty_b` | Axis ticks: pretty(c(-3.2, 47), n = 7) | 7 | base::pretty |
| `dv_pretty_c` | Axis ticks: pretty(c(1001, 1009), n = 5) | 6 | base::pretty |
| `dv_hist_ties` | Histogram, Sturges rule - many tied values on the bin edges | 19 | graphics::hist(plot = FALSE) |
| `dv_hist_constant` | Histogram of identical values (one bin around the value) | 4 | graphics::hist(plot = FALSE) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `dv_cor_pearson_na_bh` |
| Tied values | ✅ covered | `dv_hist_ties` |
| Zeros, empty categories or constant data | ✅ covered | `dv_hist_constant` |
| The smallest sample the method allows | ✅ covered | `dv_hist_n12` |
| Very unequal group sizes | — n/a | Groups are summarised separately. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `dv_sum_chick` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py dataviz` (see `validation/reviews/README.md`).

