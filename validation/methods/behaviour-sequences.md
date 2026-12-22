# Sequences of behaviour (transition matrix)

*Method card `behaviour-sequences` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Behaviour  
**Computed by:** `bhSeqCounts`, `bhQuasi`  
**Engine contract:** `fcRun('behaviour-sequences', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** stats::loglin(start = 1 - diag), glm(family = poisson), rstandard(type = "pearson")

## Specification

Transitions between one behaviour and the next different one, tested against quasi-independence (independence with the diagonal left out): χ², G², adjusted residuals with Holm-adjusted p.

Expected numbers by iterative proportional fitting; df = cells − (rows + columns − connected parts); for k behaviours that all occur, (k − 1)² − k. Behaviours never followed or never preceded by another leave the table.

**References:** Goodman (1968) JASA 63: 1091–1131; Lemon & Chatfield (1971) Anim Behav 19: 1–17

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Transitions are independent of each other | not checked; the page says that transitions of one animal are pooled |
| Expected numbers are not too small | warning when more than 20% are below 5 |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c71_sq_langur` | Transitions between five behaviours, quasi-independence | 89 | loglin(start = 1 - diag), glm(poisson), rstandard(type = "pearson") |
| `c71_sq_zero` | Transitions: one behaviour is never followed by another, and some transitions never occur | 31 | loglin(start = 1 - diag), glm(poisson), rstandard(type = "pearson") |
| `c71_sq_three` | Transitions between three behaviours (df = 1) | 22 | loglin(start = 1 - diag), glm(poisson), rstandard(type = "pearson") |
| `c71_sq_unbal` | Transitions: one common and four rare behaviours | 64 | loglin(start = 1 - diag), glm(poisson), rstandard(type = "pearson") |
| `c71_sq_two` | Only two behaviours: each can only be followed by the other, so nothing can be tested | refuses (no result) | df = 0 |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `c71_sq_zero` |
| Tied values | — n/a | Counts only. |
| Zeros, empty categories or constant data | ✅ covered | `c71_sq_zero` |
| The smallest sample the method allows | ✅ covered | `c71_sq_three` |
| Very unequal group sizes | ✅ covered | `c71_sq_unbal` |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `c71_sq_two` |
| An iterative fit that cannot converge or has no finite estimate | — n/a | The fitting has a unique solution whenever one exists; a table without one (one behaviour in almost every transition) is refused with a message. |
| Confidence intervals and their degrees of freedom | ✅ covered | `c71_sq_three` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `sq-small-expected` (warns when more than 20% of the expected transitions below 5): The χ² distribution is a poor approximation when many expected counts are small. *Cochran WG (1954) Some methods for strengthening the common χ² tests. Biometrics 10: 417–451*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py behaviour-sequences` (see `validation/reviews/README.md`).

