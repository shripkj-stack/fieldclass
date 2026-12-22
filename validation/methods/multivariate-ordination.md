# Dissimilarities, clustering and ordination (PCoA, PCA, NMDS, envfit)

*Method card `multivariate-ordination` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Many sites  
**Computed by:** `msDistance`, `msTransform`, `msHclust`, `msCophenetic`, `msCutree`, `msPCoA`, `msPCA`, `msNMDS`, `msEnvfit`  
**Engine contract:** `fcRun('multivariate-ordination', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** vegan::vegdist(), decostand(), wisconsin(), metaMDS(), envfit(); stats::hclust(), cmdscale(), prcomp()

## Specification

Each as in R; NMDS must reach at least the global minimum stress that metaMDS finds with 200 tries.

Permutation-based p-values of envfit are not compared (random).

**References:** Legendre & Legendre (2012) Numerical Ecology

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Choice of dissimilarity suits the data | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `ms_dist_dune` | Dissimilarities - dune meadows (20 sites x 30 species) | 1140 | vegan::vegdist(), decostand(), wisconsin() |
| `ms_hclust_dune` | Hierarchical clustering of Bray-Curtis - dune | 120 | stats::hclust(), cophenetic(), cutree() |
| `ms_pcoa_dune` | Principal coordinates (PCoA) of Bray-Curtis - dune | 60 | stats::cmdscale(eig = TRUE) |
| `ms_pca_vare` | PCA - lichen pastures (24 sites x 44 species) | 48 | stats::prcomp() on Hellinger-transformed and on standardised data |
| `ms_nmds_dune` | NMDS global minimum stress - dune | 3 | vegan::metaMDS(trymax = 200) best stress; the app must reach the same minimum |
| `ms_nmds_vare` | NMDS global minimum stress - lichen pastures | 3 | vegan::metaMDS(trymax = 200) best stress; the app must reach the same minimum |
| `ms_envfit_vare` | Environmental vectors fitted to NMDS - lichen pastures | 18 | vegan::envfit() vectors (r² and unit direction) |
| `ms_pcoa_small` | PCoA of Bray-Curtis among 3 sites | 6 | Bray-Curtis in base R; stats::cmdscale(eig = TRUE) (empty sites left out) |
| `ms_pcoa_emptysite` | PCoA with an empty site (left out, as the page does; vegdist would give NaN) | 8 | Bray-Curtis in base R; stats::cmdscale(eig = TRUE) (empty sites left out) |
| `ms_hclust_dupsites` | Hierarchical clustering with duplicate sites (zero distances, tied merges) | 20 | Bray-Curtis in base R; stats::hclust() |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Ties in dissimilarities are ordinary. |
| Zeros, empty categories or constant data | ✅ covered | `ms_pcoa_emptysite` |
| The smallest sample the method allows | ✅ covered | `ms_pcoa_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `ms_hclust_dupsites` |
| An iterative fit that cannot converge or has no finite estimate | ✅ covered | `ms_nmds_dune`, `ms_nmds_vare` |
| Confidence intervals and their degrees of freedom | — n/a | No intervals. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py multivariate-ordination` (see `validation/reviews/README.md`).

