# Cox proportional-hazards regression

*Method card `cox-regression` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Cox regression  
**Computed by:** `coxFit`, `coxCurves`  
**Engine contract:** `fcRun('cox-regression', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** survival::coxph(ties = "efron"), drop1(), cox.zph(transform = "km"), survfit(coxph)

## Specification

Partial likelihood with Efron's treatment of ties; numbers and groups as factors, strata with separate baselines; hazard ratios with Wald intervals; likelihood-ratio, Wald and score tests; test of proportional hazards; concordance; expected curves.

Newton–Raphson on centred columns with step halving. Each factor as a whole: likelihood ratio without it. With several rows of one individual: sandwich standard errors from the score residuals, summed over individuals, and Wald tests. Proportional hazards: the score test for an interaction of each effect with 1 − Kaplan–Meier (survival 3). Curves: exp(−cumulative hazard) with the Efron increments. A fit is refused when a group has no event, when a factor separates early events completely, when factors overlap completely, or when there are not more events than effects.

**References:** Cox (1972) JRSS B 34: 187–220; Efron (1977) JASA 72: 557–565; Lin & Wei (1989) JASA 84: 1074–1078; Grambsch & Therneau (1994) Biometrika 81: 515–526; Therneau & Grambsch (2000) Modeling Survival Data

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Proportional hazards: each effect is the same early and late | tested for each factor and for all together; warning below p = 0.05 |
| Censoring independent of the event | not checked; stated in the guide |
| Rows are independent, or the individual is named | choice of the user (robust standard errors) |
| The effect of a number is linear on the log hazard | not checked; stated in the guide |
| Enough events for the number of effects | warning below 10 for each effect; refused when there are not more events than effects |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c92_cox_lung` | Lung cancer: age, sex, state of health and weight loss | 29 | survival::coxph (Efron ties), drop1, cox.zph, survfit |
| `c92_cox_strata` | Lung cancer: a separate baseline for each sex, with an expected curve | 22 | survival::coxph (Efron ties), drop1, cox.zph, survfit |
| `c92_cox_veteran` | Veterans: four types of cells and the Karnofsky score; the hazards are not proportional | 26 | survival::coxph (Efron ties), drop1, cox.zph, survfit |
| `c92_cox_repeated` | Kidney catheters: two infections of each patient, robust standard errors | 28 | survival::coxph (Efron ties), drop1, cox.zph, survfit |
| `c92_cox_ovarian` | Ovarian cancer: age and treatment, 12 events | 19 | survival::coxph (Efron ties), drop1, cox.zph, survfit |
| `c92_cox_ties` | Four times only, many events at each, and individuals censored at the time of an event | 19 | survival::coxph (Efron ties), drop1, cox.zph, survfit |
| `c92_cox_small` | Six individuals, five events, one factor | 14 | survival::coxph (Efron ties), drop1, cox.zph, survfit |
| `c92_cox_unbalanced` | 94 against 6 individuals, events at time 0, and a number far from 0 | 19 | survival::coxph (Efron ties), drop1, cox.zph, survfit |
| `c92_cox_noevent` | Nobody died in one group: refused | refuses (no result) | coxph: coefficient may be infinite |
| `c92_cox_separated` | The heavier, the later, without exception: refused | refuses (no result) | coxph: loglik converged before the coefficient |
| `c92_cox_overlap` | Two factors that say the same: refused | refuses (no result) | coxph: coefficient NA (singular) |
| `c92_cox_constant` | A factor with one value: refused | refuses (no result) | coxph: coefficient NA |
| `c92_cox_censored` | No event at all: refused | refuses (no result) | coxph: no non-missing observations of an event |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Rows without all values are named and left out by the page. |
| Tied values | ✅ covered | `c92_cox_ties` |
| Zeros, empty categories or constant data | ✅ covered | `c92_cox_unbalanced`, `c92_cox_noevent`, `c92_cox_constant`, `c92_cox_censored` |
| The smallest sample the method allows | ✅ covered | `c92_cox_small` |
| Very unequal group sizes | ✅ covered | `c92_cox_unbalanced` |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `c92_cox_overlap` |
| An iterative fit that cannot converge or has no finite estimate | ✅ covered | `c92_cox_noevent`, `c92_cox_separated` |
| Confidence intervals and their degrees of freedom | ✅ covered | `c92_cox_small` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `cox-few-events` (warns when fewer than 10 events for each estimated effect): With few events for each effect the estimates are biased away from no effect and the intervals cover too rarely. *Peduzzi P, Concato J, Feinstein AR, Holford TR (1995) Importance of events per independent variable in proportional hazards regression analysis II. J Clin Epidemiol 48: 1503–1510*
- `cox-hazards-change` (warns when the score test of proportional hazards gives p < 0.05 for a factor): One hazard ratio is then only an average over the study period. *Grambsch PM, Therneau TM (1994) Biometrika 81: 515–526*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py cox-regression` (see `validation/reviews/README.md`).

