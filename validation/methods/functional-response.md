# Functional response (feeding trials)

*Method card `functional-response` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Functional response  
**Computed by:** `frFit`, `frShape`, `frGroups`  
**Engine contract:** `fcRun('functional-response', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** frair (rogersII, flexpnr, frair_test); likelihood written out in base R

## Specification

Maximum likelihood of type I, II and III curves. Food not replaced: Rogers’ random predator equation with binomial errors. Food replaced: Holling’s disc equation with Poisson errors.

Type III: a = b N^q. Fitted for log a (or log b), log h and q; intervals on the log scale, widened by √ĉ (Pearson χ²/df over all groups) when ĉ is above 1. Types compared by AIC; type III is chosen only when q is above 0 in at least one group. Groups: separate curves against one curve by a likelihood-ratio test, or an F test with ĉ when ĉ is above 1. Shape of the share eaten: logistic regression on N and N².

**References:** Holling (1959) Can Entomol 91: 385–398; Rogers (1972) J Anim Ecol 41: 369–383; Juliano (2001); Pritchard et al. (2017) Methods Ecol Evol 8: 1528–1534

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Trials are independent; one animal per trial | not checked |
| Animals are equally hungry and do not become full during the trial | not checked |
| The variation between trials is that of the binomial or Poisson distribution | ĉ shown and used |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c73_fr_II_1` | Perch feeding for 6 h at 15 C, type II, food not replaced | 13 | Likelihood in base R (uniroot, optim); the same models as frair (rogersII, flexpnr) |
| `c73_fr_III_1` | Perch feeding for 6 h at 15 C, type III, food not replaced | 15 | Likelihood in base R (uniroot, optim); the same models as frair (rogersII, flexpnr) |
| `c73_fr_II_2` | Perch feeding for 6 h at 22 C, type II, food not replaced | 13 | Likelihood in base R (uniroot, optim); the same models as frair (rogersII, flexpnr) |
| `c73_fr_I_2` | Perch feeding for 6 h at 22 C, type I, food not replaced | 11 | Likelihood in base R (uniroot, optim); the same models as frair (rogersII, flexpnr) |
| `c73_fr_disc` | Food replaced as it is eaten: Holling disc equation, Poisson counts | 12 | Likelihood in base R (dpois, optim) |
| `c73_fr_shape` | Share eaten against food offered: linear and quadratic logistic regression | 6 | glm(binomial), as frair::frair_test |
| `c73_fr_groups` | Two temperatures against one common curve | 4 | likelihood ratio and F tests from base R fits |
| `c73_fr_small` | Six trials | 12 | Likelihood in base R (uniroot, optim); the same models as frair (rogersII, flexpnr) |
| `c73_fr_ties` | Few prey: everything or nothing was eaten in many trials, unequal numbers of trials | 13 | Likelihood in base R (uniroot, optim); the same models as frair (rogersII, flexpnr) |
| `c73_fr_one` | One amount of food only: refused | refuses (no result) | attack rate and handling time cannot be separated |
| `c73_fr_none` | Nothing was eaten: refused | refuses (no result) | a = 0 |
| `c73_fr_nolimit` | Food eaten in proportion to food offered: no handling time can be found, so type II falls back on type I | 2 | type II tends to type I as h tends to 0 |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Rows without whole numbers are named and left out by the page. |
| Tied values | ✅ covered | `c73_fr_ties` |
| Zeros, empty categories or constant data | ✅ covered | `c73_fr_ties`, `c73_fr_none` |
| The smallest sample the method allows | ✅ covered | `c73_fr_small` |
| Very unequal group sizes | ✅ covered | `c73_fr_ties` |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `c73_fr_one` |
| An iterative fit that cannot converge or has no finite estimate | ✅ covered | `c73_fr_nolimit` |
| Confidence intervals and their degrees of freedom | ✅ covered | `c73_fr_small` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `fr-no-limit` (warns when handling time close to 0): The curve does not level off in the range offered. *Juliano SA (2001) Nonlinear curve fitting: predation and functional response curves. In: Design and Analysis of Ecological Experiments, 2nd edn. Oxford University Press*
- `fr-extra-variation` (warns when variation more than 3 times that expected): Strong overdispersion points to a missing factor or a wrong curve. *Juliano SA (2001) Nonlinear curve fitting: predation and functional response curves. In: Design and Analysis of Ecological Experiments, 2nd edn. Oxford University Press*
- `fr-few-trials` (warns when fewer than 5 amounts of food or 15 trials in a group): The types differ mainly at low densities. *Juliano SA (2001) Nonlinear curve fitting: predation and functional response curves. In: Design and Analysis of Ecological Experiments, 2nd edn. Oxford University Press*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py functional-response` (see `validation/reviews/README.md`).

