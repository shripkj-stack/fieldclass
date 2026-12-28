# Removal (depletion) estimates (Carle–Strub, Zippin, Seber)

*Method card `removal` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Biology Toolkit → Removal  
**Computed by:** `removalEst`  
**Engine contract:** `fcRun('removal', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** FSA::removal formulas

## Specification

Maximum-likelihood population size from declining catches; Carle–Strub weighted ML; Seber two- and three-pass closed forms; SEs and normal CIs.

When catches do not decline no estimate exists: refused.

**References:** Carle & Strub (1978); Zippin (1958); Seber (1982)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Equal catchability on every pass | not checked |
| Closed population | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `bt_removal_CarleStrub_3` | Removal - CarleStrub, catches 38, 26, 12 | 6 | FSA::removal formulas |
| `bt_removal_Zippin_3` | Removal - Zippin, catches 38, 26, 12 | 6 | FSA::removal formulas |
| `bt_removal_Seber3_3` | Removal - Seber3, catches 38, 26, 12 | 6 | FSA::removal formulas |
| `bt_removal_Seber2_2` | Removal - Seber2, catches 45, 17 | 6 | FSA::removal formulas |
| `bt_removal_CarleStrub_4` | Removal - CarleStrub, catches 120, 71, 48, 30 | 6 | FSA::removal formulas |
| `bt_removal_Zippin_4` | Removal - Zippin, catches 120, 71, 48, 30 | 6 | FSA::removal formulas |
| `bt_removal_Zippin_rising` | Removal estimate when catches rise (no depletion): no estimate is possible | refuses (no result) | FSA::removal fails: the population is not being depleted |
| `bt_removal_CarleStrub_zero` | Removal (Carle-Strub) when the last pass catches nothing | 6 | FSA::removal formulas in base R |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Counts have no ranks. |
| Zeros, empty categories or constant data | ✅ covered | `bt_removal_CarleStrub_zero` |
| The smallest sample the method allows | ✅ covered | `bt_removal_Seber2_2` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | No boundary parameters. |
| An iterative fit that cannot converge or has no finite estimate | ✅ covered | `bt_removal_Zippin_rising` |
| Confidence intervals and their degrees of freedom | ✅ covered | `bt_removal_CarleStrub_3`, `bt_removal_Zippin_3`, `bt_removal_Seber3_3`, `bt_removal_Seber2_2`, `bt_removal_CarleStrub_4`, `bt_removal_Zippin_4`, `bt_removal_CarleStrub_zero` |

## Methodological validation (design scenarios)

- `removal-passes`: Trout in a closed stretch of a stream, three passes with electrofishing → **Removal estimate**. The decline of the catch at equal effort gives the number at the start (Zippin 1958; Carle & Strub 1978).

## Scientific validation (plausibility checks)

- `removal-low-p` (warns when capture probability below 0.2): Removal estimates are unstable when few animals are caught on each pass. *Carle FL, Strub MR (1978) Biometrics 34: 621–630*
- `removal-no-decline` (warns when catch does not decline): A catch that does not fall suggests unequal effort or an open population, breaking the method’s assumptions. *Zippin C (1958) J Wildl Manage 22: 82–90*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py removal` (see `validation/reviews/README.md`).

