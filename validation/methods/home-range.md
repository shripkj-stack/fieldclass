# Home range: minimum convex polygons and kernel areas

*Method card `home-range` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Home range  
**Computed by:** `hrAnimal`, `hrOverlap`, `hrProject`  
**Engine contract:** `fcRun('home-range', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** adehabitatHR::mcp(), kernelUD(h = "href"), kernel.area(), kerneloverlap(method = "HR", "BA"); sf::st_transform() for UTM coordinates

## Specification

Minimum convex polygons round all positions or the given share closest to the centre; kernel areas of the utilisation distribution with a bivariate normal kernel; share of the home range used by another animal; Bhattacharyya's affinity; Schoener's ratio.

MCP: positions whose distance from the arithmetic centre is not above its quantile (type 7). Kernel: reference bandwidth h = sqrt((var x + var y) / 2) n^(-1/6), 80% or 60% of it, or the user's own; the density of a position counts within 4 h; the area is that of the grid cells with the highest density that together hold the wanted share. Grid: cells of h / 5 (at most 400 along a side) and a margin of 4.2 h. Overlap on one grid for all animals, each with its own bandwidth. Latitude and longitude are projected to the UTM zone of the mean longitude (WGS 84, series of Krüger). Outlines for the map are marching-squares contours at the level that divides the cells.

**References:** Mohr (1947) Am Midl Nat 37: 223–249; Worton (1989) Ecology 70: 164–168; Calenge (2006) Ecol Modell 197: 516–519; Fieberg & Kochanny (2005) J Wildl Manage 69: 1346–1359; Swihart & Slade (1985) Ecology 66: 1176–1184; Karney (2011) J Geod 85: 475–485

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Positions represent the use of the area over the period | not checked; stated in the guide |
| Successive positions are independent (kernel) | Schoener's ratio when dates are given; warning below 1.6 |
| Enough positions | warning below 30, and when the polygon still grew by more than 5% with the last fifth; refused below 5 |
| One centre, or a bandwidth that suits several | warning when the 95% kernel shrinks strongly with 60% of the reference bandwidth; 80%, 60% or an own bandwidth possible |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c93_home_boar` | Wild boar Chou: polygons, kernel areas, growth of the polygon | 13 | adehabitatHR::mcp, kernelUD (h = href), kernel.area, kerneloverlap |
| `c93_home_boar2` | Wild boar Jean, with an own bandwidth of 150 m | 9 | adehabitatHR::mcp, kernelUD (h = href), kernel.area, kerneloverlap |
| `c93_home_overlap` | Overlap of four wild boar, each with its own reference bandwidth | 32 | adehabitatHR::mcp, kernelUD (h = href), kernel.area, kerneloverlap |
| `c93_home_two` | Two centres of activity, UTM coordinates, a small bandwidth | 12 | adehabitatHR::mcp, kernelUD (h = href), kernel.area, kerneloverlap |
| `c93_home_utm` | Latitude and longitude to UTM zone 45N | 11 | sf::st_transform (PROJ), EPSG:4326 to EPSG:32645 |
| `c93_home_dateline` | Positions south of the equator on both sides of 180 degrees | 9 | sf::st_transform (PROJ), EPSG:4326 to EPSG:32760 |
| `c93_home_five` | Five positions, the smallest number accepted | 11 | adehabitatHR::mcp, kernelUD (h = href), kernel.area, kerneloverlap |
| `c93_home_ties` | Positions read from a map to the nearest 100 m: many are equal | 9 | adehabitatHR::mcp, kernelUD (h = href), kernel.area, kerneloverlap |
| `c93_home_far` | One position 60 km from the others | 9 | adehabitatHR::mcp, kernelUD (h = href), kernel.area, kerneloverlap |
| `c93_home_unbalanced` | Overlap of an animal with 200 and one with 6 positions | 8 | adehabitatHR::mcp, kernelUD (h = href), kernel.area, kerneloverlap |
| `c93_home_apart` | Two animals that share nothing: overlap 0 | 8 | adehabitatHR::mcp, kernelUD (h = href), kernel.area, kerneloverlap |
| `c93_home_same` | All positions at one place: refused | refuses (no result) | kernelUD: bandwidth 0 |
| `c93_home_four` | Four positions: refused | refuses (no result) | mcp: at least 5 relocations are required |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Rows without a usable position are named and left out by the page. |
| Tied values | ✅ covered | `c93_home_ties` |
| Zeros, empty categories or constant data | ✅ covered | `c93_home_apart`, `c93_home_same` |
| The smallest sample the method allows | ✅ covered | `c93_home_five`, `c93_home_far`, `c93_home_unbalanced`, `c93_home_four` |
| Very unequal group sizes | ✅ covered | `c93_home_unbalanced` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | No matrix is inverted. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | No iteration that can fail: every value is calculated directly. |
| Confidence intervals and their degrees of freedom | — n/a | No interval or test is given. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `hr-few-positions` (warns when fewer than 30 positions of an animal): Kernel areas from few positions are biased, mostly upwards, and vary much. *Seaman DE et al. (1999) J Wildl Manage 63: 739–747*
- `hr-wide-kernel` (warns when with 60% of the reference bandwidth the 95% kernel is smaller than 1.21 − 1.085 n^(−1/6) (at most 0.85) of that with the reference bandwidth): The reference bandwidth suits one round centre. With several centres or a narrow strip it smooths too much and the area is far too large. *Gitzen RA et al. (2006) J Wildl Manage 70: 1334–1344; the limit is from simulated animals with one centre (FieldClass)*
- `hr-still-growing` (warns when the first 80% of the positions give less than 95% of the final polygon): The area still depends on how long the animal was observed. *Harris S et al. (1990) Mammal Review 20: 97–123*
- `hr-not-independent` (warns when Schoener's ratio below 1.6 when dates are given (2 is expected for independent positions)): Autocorrelated positions carry less information than their number suggests, and areas are often too small. *Swihart RK, Slade NA (1985) Ecology 66: 1176–1184*
- `hr-far-position` (warns when a position more than 8 times as far from the centre as the median position): A typing or GPS error changes the 100% polygon and the bandwidth strongly. *Rule of thumb of FieldClass*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py home-range` (see `validation/reviews/README.md`).

