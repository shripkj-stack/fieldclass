# Time budgets of behaviour

*Method card `behaviour-time-budget` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Behaviour  
**Computed by:** `bhBudget`, `bhCompare`  
**Engine contract:** `fcRun('behaviour-time-budget', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** base R: tapply, qt; exact rank-sum by enumeration, kruskal.test, p.adjust

## Specification

Percentage of time (or scans) per behaviour for each subject, then the mean, SE and t interval over subjects; bouts per hour and mean bout length in the same way; groups compared on the subject percentages.

Two groups: exact Mann–Whitney test, allowing for ties; three or more: Kruskal–Wallis; Holm adjustment over the behaviours. The same behaviour continued without a gap is one bout. Overlapping behaviours are refused. Behaviours marked to be left out (such as “Out of sight”) do not count as observation time.

**References:** Altmann (1974) Behaviour 49: 227–267; Machlis et al. (1985) Z Tierpsychol 68: 201–214; Martin & Bateson (2021) Measuring Behaviour, 4th ed.

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Subjects are independent | not checked; a subject in two groups is refused |
| Behaviours exclude each other | overlapping records are refused |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c71_bh_langur` | Time budget of 12 langurs in two troops, exact rank-sum tests with Holm | 40 | base R: tapply, qt, combn (exact rank-sum), p.adjust |
| `c71_bh_small` | 3 against 3 cattle, a behaviour repeated without a gap joined into one bout | 24 | base R: tapply, qt, combn (exact rank-sum) or kruskal.test, p.adjust |
| `c71_bh_unbal` | Three groups of 3, 5 and 3 birds with 3 to 30 bouts each (Kruskal-Wallis) | 32 | base R: tapply, qt, combn (exact rank-sum) or kruskal.test, p.adjust |
| `c71_bh_ties` | Every subject spends 50% on each behaviour: no difference, exact p = 1 | 16 | base R: tapply, qt, combn (exact rank-sum) or kruskal.test, p.adjust |
| `c71_bh_overlap` | Two behaviours at the same time in one animal: refused | refuses (no result) | shares of time are not defined for overlapping states |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Rows without a subject, a behaviour or readable times are named and left out by the page. |
| Tied values | ✅ covered | `c71_bh_ties` |
| Zeros, empty categories or constant data | ✅ covered | `c71_bh_ties` |
| The smallest sample the method allows | ✅ covered | `c71_bh_small` |
| Very unequal group sizes | ✅ covered | `c71_bh_unbal` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | No model is fitted. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | Nothing is fitted by iteration. |
| Confidence intervals and their degrees of freedom | ✅ covered | `c71_bh_small` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `bh-few-subjects` (warns when fewer than 5 subjects): Bouts of one animal are not independent: treating them as the sample is the pooling fallacy. *Machlis L, Dodd PWD, Fentress JC (1985) The pooling fallacy: problems arising when individuals contribute more than one observation to the data set. Zeitschrift für Tierpsychologie 68: 201–214*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py behaviour-time-budget` (see `validation/reviews/README.md`).

