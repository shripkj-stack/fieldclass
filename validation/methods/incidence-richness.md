# Incidence-based richness estimators and species accumulation

*Method card `incidence-richness` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Biology Toolkit → Species richness  
**Computed by:** `specPool`, `specAccumExact`  
**Engine contract:** `fcRun('incidence-richness', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** vegan::specpool(); specaccum(method = "exact")

## Specification

Chao2, first- and second-order jackknife and bootstrap estimators; exact (Kindt) accumulation curve and its SD.

**References:** Colwell & Coddington (1994); Oksanen et al. vegan

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Sampling units are a random sample | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `bt_specpool_dune` | Incidence richness estimators and exact accumulation - dune meadows (20 sites x 30 species, vegan) | 48 | vegan::specpool(); vegan::specaccum(method = 'exact') |
| `bt_specpool_odonata` | Incidence richness estimators and exact accumulation - 6 transects x 6 damselfly species | 20 | vegan::specpool(); vegan::specaccum(method = 'exact') |
| `bt_specpool_small` | Incidence richness estimators from 3 sites | 8 | specpool() point estimates and exact accumulation (Kindt) written out in base R; checked against vegan::specpool and specaccum on case bt_specpool_dune |
| `bt_specpool_zerocol` | Incidence richness with a species never recorded (zero column) and no species seen exactly twice | 9 | specpool() point estimates and exact accumulation (Kindt) written out in base R; checked against vegan::specpool and specaccum on case bt_specpool_dune |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ✅ covered | `bt_specpool_zerocol` |
| The smallest sample the method allows | ✅ covered | `bt_specpool_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | The estimators are reported with standard errors only; no t-based interval or degrees of freedom are used. |

## Methodological validation (design scenarios)

- `richness-from-visits`: Butterflies of a reserve, presence or absence on 15 visits → **Chao2 and jackknife with an accumulation curve**. Species seen on only one or two visits carry the information on the missing ones; no counts are needed (Chao 1987).

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py incidence-richness` (see `validation/reviews/README.md`).

