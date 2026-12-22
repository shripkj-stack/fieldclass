# Importance Value Index and point-centred quarter method

*Method card `importance-value` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Vegetation  
**Computed by:** `bioIVI`, `pcqAnalysis`  
**Engine contract:** `fcRun('importance-value', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** formulas (Curtis & McIntosh 1951; Cottam & Curtis 1956; Pollard 1971)

## Specification

IVI = relative density + relative frequency + relative dominance; PCQ density from mean point-to-plant distance, with Pollard's estimator.

**References:** Mueller-Dombois & Ellenberg (1974)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Random points, nearest plant per quarter | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `eco_ivi` | Importance Value Index - 5 species, 10 quadrats | 25 | Curtis & McIntosh (1951); Whitford (1949) A/F - formulas in base R |
| `bt_pcq` | Point-centred quarter method - Cottam-Curtis and Pollard densities | 4 | Cottam & Curtis (1956); Pollard (1971) |
| `eco_ivi_small` | Importance Value Index - 2 species, 2 quadrats | 10 | Curtis & McIntosh (1951) formulas in base R |
| `eco_ivi_ties` | Importance Value Index - two species with identical records | 15 | as above |
| `eco_ivi_zero_ba` | Importance Value Index - a species with no basal area (seedlings only) | 15 | as above |
| `bt_pcq_missing` | Point-centred quarter with a blank distance (left out) | 4 | Cottam & Curtis (1956); Pollard (1971) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `bt_pcq_missing` |
| Tied values | ✅ covered | `eco_ivi_ties` |
| Zeros, empty categories or constant data | ✅ covered | `eco_ivi_zero_ba` |
| The smallest sample the method allows | ✅ covered | `eco_ivi_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `bt_pcq`, `bt_pcq_missing` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py importance-value` (see `validation/reviews/README.md`).

