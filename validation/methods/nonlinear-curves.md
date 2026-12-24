# Enzyme kinetics and growth curves (nonlinear least squares)

*Method card `nonlinear-curves` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Enzyme kinetics; Growth curves  
**Computed by:** `cvFit`, `cvGroups`  
**Engine contract:** `fcRun('nonlinear-curves', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** R: nls(), anova() of nested fits; intervals from the profile of the sum of squares (definition of confint.nls, solved with uniroot)

## Specification

Nonlinear least squares of 11 curves: Michaelis–Menten, Hill, inhibition by the substrate; competitive, non-competitive, uncompetitive and mixed inhibition; von Bertalanffy for length and for weight, Gompertz and logistic. Scatter about the same everywhere, or in proportion to the value (log scale).

Levenberg–Marquardt from several starting points; positive parameters on the log scale. Standard errors from s²(JᵀJ)⁻¹ at the solution. 95% limits: the value of a parameter at which the sum of squares, with the other parameters fitted again, has risen by t²s². Curves compared by AICc (the variance counts as a parameter); among enzyme models the simplest within 2 units of the best is used. Groups: F tests of the extra sum of squares for the whole curve and for each parameter shared in turn. A fit is refused when the values do not begin to level off (Km above 100 times the highest concentration, or a final size above 50 times the largest value) or do not determine the curve.

**References:** Michaelis & Menten (1913) Biochem Z 49: 333–369; von Bertalanffy (1938) Hum Biol 10: 181–213; Winsor (1932) PNAS 18: 1–8; Bates & Watts (1988) Nonlinear Regression Analysis and Its Applications; Hurvich & Tsai (1989) Biometrika 76: 297–307

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| The measurements are independent; repeated measurements of the same animal or plant are not | not checked; stated in the guide |
| The scatter is the same everywhere, or proportional to the value | choice of the user; warning when the residuals grow with the fitted value |
| Enzyme: initial rates, with much more substrate than enzyme | not checked; stated in the guide |
| The data reach far enough for the curve to level off | warning below 75% of the final level; refused when nothing levels off |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c78_cv_mm_treated` | Puromycin: reaction rate in treated cells, Michaelis-Menten | 22 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_mm_untreated` | Puromycin: untreated cells, Michaelis-Menten, scatter in proportion to the rate | 21 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_hill` | Puromycin: treated cells, Hill equation | 26 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_comp` | Enzyme with an inhibitor at three concentrations: comp inhibition | 50 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_noncomp` | Enzyme with an inhibitor at three concentrations: noncomp inhibition | 50 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_uncomp` | Enzyme with an inhibitor at three concentrations: uncomp inhibition | 50 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_mixed` | Enzyme with an inhibitor at three concentrations: mixed inhibition | 54 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_subin` | Rate that falls at high concentrations: inhibition by the substrate | 30 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_orange_logis` | Circumference of orange trees with age: logis | 49 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_orange_gomp` | Circumference of orange trees with age: gomp | 49 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_pine_vb` | Height of a loblolly pine with age: von Bertalanffy | 20 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_weight` | Weight with age, scatter in proportion to the weight: von Bertalanffy for weight | 34 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_groups` | Puromycin: treated against untreated cells, the whole curve and each parameter | 6 | anova() of nested nls() fits |
| `c78_cv_small` | Five measurements for two parameters | 15 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_zero` | Rates at a concentration of 0, and equal values | 20 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_unbalanced` | Twenty young fish, one old one | 35 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_open` | Orange trees by von Bertalanffy: the final size has no upper limit | 49 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_order` | Times below 0 and not in order: logistic | 24 | nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot) |
| `c78_cv_line` | Rate rises in a straight line: refused | refuses (no result) | V and K tend to infinity |
| `c78_cv_same` | All rates equal: refused | refuses (no result) | no curve |
| `c78_cv_two` | Two concentrations only: refused | refuses (no result) | not identified |
| `c78_cv_noinh` | The other substance does nothing: refused | refuses (no result) | Ki tends to infinity |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Rows without all values are named and left out by the page. |
| Tied values | ✅ covered | `c78_cv_zero`, `c78_cv_two` |
| Zeros, empty categories or constant data | ✅ covered | `c78_cv_zero`, `c78_cv_same` |
| The smallest sample the method allows | ✅ covered | `c78_cv_small` |
| Very unequal group sizes | ✅ covered | `c78_cv_unbalanced` |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `c78_cv_line`, `c78_cv_two`, `c78_cv_noinh` |
| An iterative fit that cannot converge or has no finite estimate | ✅ covered | `c78_cv_open`, `c78_cv_order`, `c78_cv_line` |
| Confidence intervals and their degrees of freedom | ✅ covered | `c78_cv_small`, `c78_cv_open` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `cv-not-level` (warns when the curve reaches less than 75% of its final level within the data): The final level is then an extrapolation and depends on the chosen curve. *Bates DM, Watts DG (1988) Nonlinear Regression Analysis and Its Applications. Wiley*
- `cv-open` (warns when an end of a 95% interval is infinite): The data do not limit the parameter on that side, so the estimate alone misleads. *Bates DM, Watts DG (1988) Nonlinear Regression Analysis and Its Applications. Wiley*
- `cv-spread` (warns when the size of the residuals rises with the fitted value (p < 0.01) while equal scatter is assumed): Least squares then gives the largest values too much weight, and the standard errors are wrong. *Bates DM, Watts DG (1988) Nonlinear Regression Analysis and Its Applications. Wiley*
- `cv-high-only` (warns when every concentration is above Km): Km is determined by rates below half of Vmax. *Cornish-Bowden A (2012) Fundamentals of Enzyme Kinetics, 4th edn. Wiley-Blackwell*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py nonlinear-curves` (see `validation/reviews/README.md`).

