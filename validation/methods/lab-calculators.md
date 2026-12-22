# Units, coordinates and laboratory formulas

*Method card `lab-calculators` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Units & lab  
**Computed by:** `unitConvert`, `coordParse`, `haversineKm`, `bearingDeg`, `solveMolar`, `solveC1V1`, `rcfFromRpm`  
**Engine contract:** `fcRun('lab-calculators', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** SI / NIST SP 811 exact factors; haversine formula; textbook formulas

## Specification

Exact conversion factors; great-circle distance with R = 6371.0088 km; mass = MVW, C₁V₁ = C₂V₂, RCF = 1.118×10⁻⁵ r RPM².

**References:** NIST SP 811 (2008)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Inputs in the stated units | labelled |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `bt_units` | Unit conversions - 25 conversions across 18 quantities (exact definitions) | 25 | SI / NIST SP 811 exact factors; 1 ft = 0.3048 m |
| `bt_geo` | Coordinates - DMS to decimal, haversine distance and bearing (Debra to Digha) | 6 | haversine formula (R = 6371.0088 km) |
| `bt_molar` | Molarity, dilution and centrifuge formulas | 3 | mass = MVW; C1V1 = C2V2; RCF = 1.118e-5 r RPM^2 |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Deterministic formulas on single values. |
| Tied values | — n/a | Deterministic formulas on single values. |
| Zeros, empty categories or constant data | — n/a | Deterministic formulas on single values. |
| The smallest sample the method allows | — n/a | Deterministic formulas on single values. |
| Very unequal group sizes | — n/a | Deterministic formulas on single values. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | Deterministic formulas on single values. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | Deterministic formulas on single values. |
| Confidence intervals and their degrees of freedom | — n/a | Deterministic formulas on single values. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `dilution-impossible` (refuses when final concentration above stock): A dilution cannot raise concentration. *—*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py lab-calculators` (see `validation/reviews/README.md`).

