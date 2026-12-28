# Three-level (multilevel) meta-analysis

*Method card `meta-multilevel` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Meta-Analysis Studio → Multilevel model  
**Computed by:** `mlFit`, `mlPredict`  
**Engine contract:** `fcRun('meta-multilevel', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** metafor::rma.mv(random = ~ 1 | study/es_id); robust() with clubSandwich

## Specification

Effects nested in studies: y = Xβ + u_study + u_effect + e, fitted by REML; likelihood-ratio tests of each variance component; cluster-robust (CR2) standard errors.

Variance components may be estimated at 0 (boundary); the likelihood-ratio test then uses the boundary mixture as metafor.

**References:** Konstantopoulos (2011) Res Synth Methods 2:61; Assink & Wibbelink (2016); Pustejovsky & Tipton (2018)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Effects within a study are exchangeable | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `ml_konst_z` | Three-level model, school-calendar effects (Konstantopoulos 2011; 56 schools in 11 districts) | 28 | metafor::rma.mv(random = ~ 1 | district/effect), robust(adjust = TRUE) and robust(clubSandwich = TRUE); metafor 4.4.0, clubSandwich 0.5.10 |
| `ml_konst_t_year` | Three-level meta-regression on year, t-tests (Konstantopoulos 2011) | 42 | metafor::rma.mv(random = ~ 1 | district/effect), robust(adjust = TRUE) and robust(clubSandwich = TRUE); metafor 4.4.0, clubSandwich 0.5.10 |
| `ml_assink_z` | Three-level model, delinquency effects (Assink & Wibbelink 2016; 100 effects in 17 studies) | 28 | metafor::rma.mv(random = ~ 1 | study/effect), robust(adjust = TRUE) and robust(clubSandwich = TRUE); metafor 4.4.0, clubSandwich 0.5.10 |
| `ml_assink_deltype` | Three-level meta-regression on delinquency type (Assink & Wibbelink 2016) | 74 | metafor::rma.mv(random = ~ 1 | study/effect), robust(adjust = TRUE) and robust(clubSandwich = TRUE); metafor 4.4.0, clubSandwich 0.5.10 |
| `ml_boundary` | Three-level model with a between-cluster variance of zero (Konstantopoulos 2011 schools in 10 arbitrary groups) | 28 | metafor::rma.mv(random = ~ 1 | grp/effect), robust(adjust = TRUE) and robust(clubSandwich = TRUE); metafor 4.4.0, clubSandwich 0.5.10 |
| `ml_unbal` | Three-level model with clusters of 1 to 15 effects | 10 | metafor::rma.mv(random = ~ 1 | cluster/effect), REML |
| `ml_small` | Three-level model with 3 clusters | 10 | metafor::rma.mv(random = ~ 1 | cluster/effect), REML |
| `ml_identical` | Three-level model when every effect size is the same (both variances 0) | 10 | metafor::rma.mv(random = ~ 1 | cluster/effect), REML |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Effects without a study or variance are left out. |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ✅ covered | `ml_identical` |
| The smallest sample the method allows | ✅ covered | `ml_small` |
| Very unequal group sizes | ✅ covered | `ml_unbal` |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `ml_boundary` |
| An iterative fit that cannot converge or has no finite estimate | — n/a | The two variance components are maximised from three starts (an interior start and both boundaries) and the best is kept; boundary fits are covered by ml_boundary and ml_identical. |
| Confidence intervals and their degrees of freedom | ✅ covered | `ml_konst_z`, `ml_konst_t_year`, `ml_assink_z`, `ml_assink_deltype`, `ml_boundary`, `ml_unbal`, `ml_small`, `ml_identical` |

## Methodological validation (design scenarios)

- `meta-several-effects`: Effect of nitrogen on soil respiration, with several doses and years per study → **Three-level meta-analysis**. Results of one study are not independent; a level for the study keeps the interval honest (Van den Noortgate et al. 2013).
- `meta-moderator-several`: Does the effect of grazing depend on rainfall? Several plant groups per study → **Three-level model with moderators**. Several results per study and a moderator need both in one model (Nakagawa & Santos 2012).

## Simulation studies

Data drawn from a known truth with a fixed seed and analysed through `fcRun` (`tests/simulations.mjs`; results in `validation/simulations.json`, checked in CI).

| Scenario | Runs | Rate | Value | Band | |
|---|---|---|---|---|---|
| Three-level meta-analysis, 5 clusters of 3 effects, t test with k − p df | 400 | 95% CI coverage | 0.950 | 0.9–0.985 | ✅ |
|  |  | Bias | 0.011 | -0.05–0.05 | ✅ |
|  |  | Convergence | 1.000 | 0.99–1 | ✅ |

- *Three-level meta-analysis, 5 clusters of 3 effects, t test with k − p df:* With few clusters a t-based interval is close to nominal (Van den Noortgate et al. 2013); the band is wide because of Monte Carlo error at 400 runs.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py meta-multilevel` (see `validation/reviews/README.md`).

