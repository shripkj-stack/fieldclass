# Functional diversity (FRic, FEve, FDiv, FDis, Rao’s Q)

*Method card `functional-diversity` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Functional diversity  
**Computed by:** `fdRun`, `fdNull`  
**Engine contract:** `fcRun('functional-diversity', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** FD::dbFD(m = 2); written out in base R (dist, eigen, chull, minimum spanning tree)

## Specification

Indices of Villéger et al. (2008), functional dispersion of Laliberté & Legendre (2010), Rao’s quadratic entropy and community-weighted means, from species traits and abundances.

Standardised Euclidean distance when all traits are numeric and complete, otherwise Gower distance with equal weights. Distances that are not Euclidean are square-rooted for FRic, FEve and FDiv; FDis and Q use the original distances, as in FD. If missing traits leave them non-Euclidean even then, FD stops, and FieldClass keeps the axes with positive eigenvalues and says so. FRic and FDiv use two axes. With traits in words only, FRic is the number of trait combinations. Comparison with chance: traits are reassigned at random among all species (simulation, not compared with R).

**References:** Villéger et al. (2008) Ecology 89: 2290–2301; Laliberté & Legendre (2010) Ecology 91: 299–305; Mason et al. (2013) J Veg Sci 24: 794–806

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| The traits matter for the question | not checked |
| Two axes describe the traits well enough for FRic and FDiv | share shown; warning below 50% |
| Abundances are comparable between sites | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c72_fd_fish` | River fish: numeric traits and traits in words (Gower distance, square-root correction) | 64 | base R (dist, eigen, chull, minimum spanning tree); equal to FD::dbFD(m = 2) |
| `c72_fd_meadow` | Meadow plants: three numeric traits (standardised Euclidean distance) | 65 | base R (dist, eigen, chull, minimum spanning tree); equal to FD::dbFD(m = 2) |
| `c72_fd_small` | Sites with one, two and three species, and one species that makes up 98% of a site | 29 | base R (dist, eigen, chull, minimum spanning tree); equal to FD::dbFD(m = 2) |
| `c72_fd_missing` | Missing trait values: Gower distance over the traits that are known | 22 | base R (dist, eigen, chull, minimum spanning tree); equal to FD::dbFD(m = 2) |
| `c72_fd_ties` | Two species with the same traits: they count as one kind | 15 | base R (dist, eigen, chull, minimum spanning tree); equal to FD::dbFD(m = 2) |
| `c72_fd_const` | All species have the same traits: refused | refuses (no result) | all distances are 0 |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `c72_fd_missing` |
| Tied values | ✅ covered | `c72_fd_ties` |
| Zeros, empty categories or constant data | ✅ covered | `c72_fd_const` |
| The smallest sample the method allows | ✅ covered | `c72_fd_small` |
| Very unequal group sizes | ✅ covered | `c72_fd_small` |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `c72_fd_const` |
| An iterative fit that cannot converge or has no finite estimate | — n/a | Nothing is fitted by iteration. |
| Confidence intervals and their degrees of freedom | — n/a | No interval or degrees of freedom are given. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `fd-quality` (warns when two axes hold less than half of the variation): A hull in a poor projection does not describe the traits. *Villéger S, Mason NWH, Mouillot D (2008) New multidimensional functional diversity indices. Ecology 89: 2290–2301*
- `fd-few-species` (warns when a site with fewer than three different species): A plane needs three points. *Villéger S, Mason NWH, Mouillot D (2008) New multidimensional functional diversity indices. Ecology 89: 2290–2301*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py functional-diversity` (see `validation/reviews/README.md`).

