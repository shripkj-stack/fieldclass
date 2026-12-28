# Fixed- and random-effects meta-analysis (inverse variance, DerSimonian–Laird, REML, Knapp–Hartung, prediction interval)

*Method card `meta-random-effects` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Meta-Analysis Studio → Model  
**Computed by:** `metaFit`, `metaReg`, `metaPredict`, `metaTauREML`, `metaTauDL`  
**Engine contract:** `fcRun('meta-random-effects', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** metafor::rma(method = "EE" | "DL" | "REML"); predict()

## Specification

μ̂ = Σwᵢyᵢ/Σwᵢ with wᵢ = 1/(vᵢ + τ̂²); τ̂² by DerSimonian–Laird, max(0, (Q − (k − 1))/(Σw − Σw²/Σw)), or by REML (Fisher scoring to 1e-12). Q, I² = (Q − (k − 1))/Q and H² follow Higgins & Thompson. Knapp–Hartung (modified, "ad hoc") scales the variance by max(1, q/(k − 1)) and uses t with k − 1 df. Prediction interval: μ̂ ± t_{k−2}… as metafor (normal unless Knapp–Hartung).

τ² is truncated at 0; with Knapp–Hartung the variance never falls below the fixed-effect one ("ad hoc" correction, Röver et al. 2015).

**References:** DerSimonian & Laird (1986); Viechtbauer (2005) J Educ Behav Stat 30:261; Knapp & Hartung (2003); IntHout et al. (2016) BMJ Open

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Studies are independent | not checked; use the multilevel model for nested effects |
| Sampling variances are known | built into the method |
| At least 2 studies | checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `ma_bcg_fe` | BCG log RR - fixed effect (inverse variance) | 10 | metafor::rma(method = "EE") |
| `ma_bcg_dl` | BCG log RR - random effects, DerSimonian-Laird | 10 | metafor::rma(method = "DL") |
| `ma_bcg_reml` | BCG log RR - random effects, REML | 10 | metafor::rma(method = "REML") |
| `ma_bcg_kh` | BCG log RR - REML + modified Knapp-Hartung | 10 | metafor::rma(method = "REML", test = "adhoc") |
| `ma_bcg_dl90` | BCG log RR - DL, 90% CI | 10 | metafor::rma(method = "DL", level = 90) |
| `ma_bcg_or_reml` | BCG log OR - REML, 99% CI | 10 | metafor::rma(method = "REML", level = 99) |
| `ma_norm_smd_reml` | Normand Hedges' g - REML | 10 | metafor::rma(method = "REML") |
| `ma_norm_md_dlkh` | Normand MD - DL + modified Knapp-Hartung | 10 | metafor::rma(method = "DL", test = "adhoc") |
| `ma_zero_or_dl` | Zero-cell log OR - DL | 10 | metafor::rma(method = "DL") |
| `pi_bcg_reml` | 95% prediction interval, REML - BCG log RR | 3 | metafor::predict(rma(method = "REML")) |
| `pi_bcg_reml_kh` | 95% prediction interval, REML + modified Knapp-Hartung - BCG log RR | 3 | metafor::predict(rma(method = "REML", test = "adhoc")) |
| `pi_norm_dl` | 95% prediction interval, DL - Normand Hedges' g | 3 | metafor::predict(rma(method = "DL")) |
| `ma_k2_reml` | Random effects with only 2 studies (REML) | 10 | metafor::rma(method = "REML") |
| `ma_k3_dl_kh` | Random effects, 3 studies, DL + modified Knapp-Hartung (t with 2 df) | 10 | metafor::rma(method = "DL", test = "adhoc") |
| `ma_tau0_reml` | Homogeneous studies: tau^2 estimated as 0 (REML at the boundary) | 10 | metafor::rma(method = "REML") |
| `ma_tau0_kh` | Homogeneous studies with modified Knapp-Hartung (variance never below the fixed-effect one) | 10 | metafor::rma(method = "REML", test = "adhoc") |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Studies without an effect size or variance are not included before the fit (see effect sizes). |
| Tied values | — n/a | Estimates have no ranks. |
| Zeros, empty categories or constant data | ✅ covered | `ma_zero_or_dl` |
| The smallest sample the method allows | ✅ covered | `ma_k2_reml`, `ma_k3_dl_kh` |
| Very unequal group sizes | — n/a | Weights are part of the method; there are no groups. |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `ma_tau0_reml`, `ma_tau0_kh` |
| An iterative fit that cannot converge or has no finite estimate | — n/a | τ² is found by a bounded one-dimensional search (golden section on [0, upper bound]) and then polished by Fisher scoring, so the fit always ends at the maximum on the allowed range; we found no data on which metafor's REML fails to converge to compare with. The boundary τ² = 0 is covered under singular. |
| Confidence intervals and their degrees of freedom | ✅ covered | `ma_k2_reml`, `ma_k3_dl_kh`, `ma_tau0_kh` |

## Methodological validation (design scenarios)

- `meta-one-effect`: Effect of shade on seedling growth, one result from each of 18 field studies → **Random-effects model (REML, Knapp–Hartung) with a prediction interval**. True effects differ between species and places, so their mean and variation are estimated; Knapp–Hartung keeps the error rate with few studies (Borenstein et al. 2010; IntHout et al. 2014).

## Simulation studies

Data drawn from a known truth with a fixed seed and analysed through `fcRun` (`tests/simulations.mjs`; results in `validation/simulations.json`, checked in CI).

| Scenario | Runs | Rate | Value | Band | |
|---|---|---|---|---|---|
| Random effects, DerSimonian–Laird, 5 studies, τ² = 0.1 | 2000 | 95% CI coverage | 0.913 | 0.84–0.94 | ✅ |
|  |  | Bias | 0.006 | -0.03–0.03 | ✅ |
| Random effects, REML, 5 studies, τ² = 0.1 | 2000 | 95% CI coverage | 0.902 | 0.84–0.95 | ✅ |
|  |  | Bias | -0.002 | -0.03–0.03 | ✅ |
| Random effects, REML with Knapp–Hartung, 5 studies, τ² = 0.1 | 2000 | 95% CI coverage | 0.975 | 0.935–0.985 | ✅ |
|  |  | Bias | -0.004 | -0.03–0.03 | ✅ |

- *Random effects, DerSimonian–Laird, 5 studies, τ² = 0.1:* Known shortfall: the DL interval is too narrow with few studies (IntHout et al. 2014); its coverage is expected below 95%.
- *Random effects, REML, 5 studies, τ² = 0.1:* Like DL, REML with a z interval undercovers with few studies (IntHout et al. 2014).
- *Random effects, REML with Knapp–Hartung, 5 studies, τ² = 0.1:* The Knapp–Hartung t interval restores coverage to about 95%, and is often slightly conservative with few studies (IntHout et al. 2014; Röver et al. 2015).

## Scientific validation (plausibility checks)

- `meta-tau-zero` (warns when random-effects model and τ² estimated at 0): An estimate on the boundary does not show homogeneity; with few studies the test for heterogeneity has little power. *Viechtbauer W (2007) Stat Med 26: 37–52*
- `meta-few-studies` (warns when random-effects model, fewer than 5 studies, no Knapp–Hartung adjustment): With few studies, normal-based random-effects intervals are too narrow; the Knapp–Hartung adjustment keeps the error rate. *IntHout J, Ioannidis JPA, Borm GF (2014) BMC Med Res Methodol 14: 25*
- `meta-ratio-large` (warns when ratio measure with pooled ratio above 20 or below 1/20): Such a large pooled ratio usually means effect sizes were entered on the wrong scale. *—*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py meta-random-effects` (see `validation/reviews/README.md`).

