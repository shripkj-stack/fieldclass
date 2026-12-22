# Welch ANOVA, Games–Howell, Dunn tests and compact letters

*Method card `welch-anova-posthoc` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → Group comparison chart  
**Computed by:** `gcWelch`, `gcGamesHowell`, `gcDunn`, `gcTukey`, `gcCLD`  
**Engine contract:** `fcRun('welch-anova-posthoc', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** oneway.test(var.equal = FALSE); Games–Howell via ptukey(); Dunn with Holm; multcompView letters

## Specification

Welch's F with Welch–Satterthwaite denominator df; Games–Howell pairwise tests with separate variances; Dunn's z tests on mean ranks with tie correction, p adjusted by Holm; letters by the insert-absorb algorithm.

**References:** Welch (1951); Games & Howell (1976); Dunn (1964); Piepho (2004) J Comput Graph Stat 13:456

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| As for each test | see the specification |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `ph_plant` | Welch ANOVA, Games-Howell, Dunn, Tukey letters - PlantGrowth (3 groups) | 28 | oneway.test(var.equal = FALSE); Games-Howell via ptukey() (checked against rstatix::games_howell_test); rstatix::dunn_test(); multcompView::multcompLetters4(aov, TukeyHSD); quantile(type = 7) |
| `ph_insect` | Welch ANOVA, Games-Howell, Dunn, Tukey letters - InsectSprays (6 groups) | 97 | oneway.test(var.equal = FALSE); Games-Howell via ptukey() (checked against rstatix::games_howell_test); rstatix::dunn_test(); multcompView::multcompLetters4(aov, TukeyHSD); quantile(type = 7) |
| `ph_chick` | Welch ANOVA, Games-Howell, Dunn, Tukey letters - chickwts (6 groups, unequal n) | 97 | oneway.test(var.equal = FALSE); Games-Howell via ptukey() (checked against rstatix::games_howell_test); rstatix::dunn_test(); multcompView::multcompLetters4(aov, TukeyHSD); quantile(type = 7) |
| `ph_missing` | Welch ANOVA, Games-Howell and Dunn with NA typed in (left out) | 27 | oneway.test(var.equal = FALSE); Games-Howell via ptukey(); Dunn's z with tie correction, p.adjust(); quantile(type = 7) |
| `ph_small` | Welch ANOVA, Games-Howell and Dunn with 3 values per group (Welch df near 4) | 27 | oneway.test(var.equal = FALSE); Games-Howell via ptukey(); Dunn's z with tie correction, p.adjust(); quantile(type = 7) |
| `ph_ties` | Welch ANOVA, Games-Howell and Dunn with many tied values (Dunn's tie correction) | 27 | oneway.test(var.equal = FALSE); Games-Howell via ptukey(); Dunn's z with tie correction, p.adjust(); quantile(type = 7) |
| `ph_constant` | Welch ANOVA when a group is constant (variance 0): Welch's weights are infinite, no test is possible | refuses (no result) | oneway.test(var.equal = FALSE): weights 1/0 |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `ph_missing` |
| Tied values | ✅ covered | `ph_ties` |
| Zeros, empty categories or constant data | ✅ covered | `ph_constant` |
| The smallest sample the method allows | ✅ covered | `ph_small` |
| Very unequal group sizes | ✅ covered | `ph_chick` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `ph_small` |

## Methodological validation (design scenarios)

- `three-groups-unequal-spread`: Three independent groups, roughly normal, one group about 7 times as variable → **Welch’s ANOVA + Games–Howell**. Unequal variances inflate the error rate of classical ANOVA, most when group sizes differ; Welch’s ANOVA and Games–Howell do not assume equal variances.

## Simulation studies

Data drawn from a known truth with a fixed seed and analysed through `fcRun` (`tests/simulations.mjs`; results in `validation/simulations.json`, checked in CI).

| Scenario | Runs | Rate | Value | Band | |
|---|---|---|---|---|---|
| Welch ANOVA, groups of 6, 12, 24 with SD 3, 1.5, 1, no difference | 3000 | Type I error | 0.056 | 0.035–0.07 | ✅ |

- *Welch ANOVA, groups of 6, 12, 24 with SD 3, 1.5, 1, no difference:* Welch’s F keeps close to 5%, slightly liberal with groups as small as 6 (Welch 1951; Delacre et al. 2019).

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py welch-anova-posthoc` (see `validation/reviews/README.md`).

