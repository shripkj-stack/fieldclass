# Meta-regression (continuous and categorical moderators)

*Method card `meta-regression` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Meta-Analysis Studio → Meta-regression  
**Computed by:** `metaReg`, `metaDesign`  
**Engine contract:** `fcRun('meta-regression', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** metafor::rma(mods = , method = "EE" | "DL" | "REML", test = "z" | "adhoc")

## Specification

Weighted least squares with weights 1/(vᵢ + τ̂²); τ̂² by the method of moments (DL) or REML; omnibus QM test of the moderators (χ², or F with Knapp–Hartung); residual heterogeneity QE; pseudo-R² = (τ̂²₀ − τ̂²)/τ̂²₀.

Categorical moderators use treatment coding with the first level as reference, as model.matrix().

**References:** Thompson & Higgins (2002) Stat Med 21:1559; Viechtbauer (2010)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Moderators are study-level, not chosen after looking at the data | not checked |
| Enough studies per moderator (rule of thumb ≥ 10) | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `mr_bcg_ablat_reml` | Meta-regression on latitude (REML) - BCG log RR | 16 | metafor::rma(mods = ~ablat, method = "REML") |
| `mr_bcg_ablat_dl` | Meta-regression on latitude (DL) - BCG log RR | 16 | metafor::rma(mods = ~ablat, method = "DL") |
| `mr_bcg_ablat_fe` | Meta-regression on latitude (fixed effect) - BCG log RR | 16 | metafor::rma(mods = ~ablat, method = "EE") |
| `mr_bcg_alloc_reml` | Categorical moderator: allocation (REML) - BCG log RR | 20 | metafor::rma(mods = ~factor(alloc), method = "REML") |
| `mr_bcg_two_kh` | Latitude + year, REML + modified Knapp-Hartung - BCG log RR | 20 | metafor::rma(mods = ~ablat + year, method = "REML", test = "adhoc") |
| `mr_bcg_alloc_dl_kh` | Allocation, DL + modified Knapp-Hartung (F test) - BCG log RR | 20 | metafor::rma(mods = ~factor(alloc), method = "DL", test = "adhoc") |
| `mr_k4_reml` | Meta-regression with only 4 studies (REML; tau^2 at 0) | 13 | metafor::rma(mods = ~mk, method = "REML") |
| `mr_constant_mod` | Meta-regression on a moderator that takes one value in every study: not identifiable | refuses (no result) | metafor::rma(mods = ~ lat): the moderator is constant (redundant with the intercept) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Studies with a missing moderator are left out of the fit. |
| Tied values | — n/a | Moderator ties are ordinary data. |
| Zeros, empty categories or constant data | ✅ covered | `mr_constant_mod` |
| The smallest sample the method allows | ✅ covered | `mr_k4_reml` |
| Very unequal group sizes | — n/a | Categories may have different numbers of studies; this is ordinary data. |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `mr_k4_reml` |
| An iterative fit that cannot converge or has no finite estimate | — n/a | As for the random-effects model: τ² comes from a bounded search polished by Fisher scoring, which cannot run away; the boundary τ² = 0 is covered under singular. |
| Confidence intervals and their degrees of freedom | ✅ covered | `mr_k4_reml` |

## Methodological validation (design scenarios)

- `meta-moderator`: Does the effect of warming on plant height depend on latitude? One result from each of 45 studies → **Meta-regression**. A moderator is tested in a model that keeps the remaining variation between studies (Thompson & Higgins 2002).

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py meta-regression` (see `validation/reviews/README.md`).

