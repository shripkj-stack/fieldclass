# Interaction networks (H2′, d′, NODF)

*Method card `interaction-network` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Interaction networks  
**Computed by:** `niRun`, `niNull`  
**Engine contract:** `fcRun('interaction-network', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** bipartite::H2fun(H2_integer = FALSE), bipartite::dfun(), vegan::nestednodf()

## Specification

Connectance, links per species, nestedness NODF, specialisation H2′ of the network and d′ of each species, species strength, Shannon diversity of interactions and Chao1 of links.

H2′ uses the exact highest diversity (independence of rows and columns), as bipartite with H2_integer = FALSE; the default of bipartite rounds to whole numbers. The lowest diversity comes from filling the largest totals first. d′ follows bipartite::dfun. Chance (simulation, not compared with R): H2′ with fixed totals (Patefield), NODF with link probabilities that are the mean of the shares filled in the row and the column (Bascompte et al. 2003).

**References:** Blüthgen et al. (2006) BMC Ecol 6: 9; Almeida-Neto et al. (2008) Oikos 117: 1227–1239; Bascompte et al. (2003) PNAS 100: 9383–9387

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| All species were watched for a similar time | not checked |
| Interactions are independent observations | not checked |
| Sampling is close to complete | Chao1 of links; warning below 70% |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c73_ni_fruit` | Birds that eat fruits: 9 birds and 10 trees | 36 | base R; equal to bipartite::H2fun(H2_integer = FALSE), dfun and vegan::nestednodf |
| `c73_ni_parasites` | Fish and their parasites: 8 hosts and 8 parasites | 32 | base R; equal to bipartite::H2fun(H2_integer = FALSE), dfun and vegan::nestednodf |
| `c73_ni_small` | Two plants and three visitors | 15 | base R; equal to bipartite::H2fun(H2_integer = FALSE), dfun and vegan::nestednodf |
| `c73_ni_special` | Every visitor has its own plant: H2' and d' are 1 | 20 | base R; equal to bipartite::H2fun(H2_integer = FALSE), dfun and vegan::nestednodf |
| `c73_ni_unbal` | One pair makes up most of the interactions | 21 | base R; equal to bipartite::H2fun(H2_integer = FALSE), dfun and vegan::nestednodf |
| `c73_ni_one` | One plant only: refused | refuses (no result) | no network |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Empty cells are 0. |
| Tied values | ✅ covered | `c73_ni_special` |
| Zeros, empty categories or constant data | ✅ covered | `c73_ni_special` |
| The smallest sample the method allows | ✅ covered | `c73_ni_small` |
| Very unequal group sizes | ✅ covered | `c73_ni_unbal` |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `c73_ni_one` |
| An iterative fit that cannot converge or has no finite estimate | — n/a | Nothing is fitted by iteration. |
| Confidence intervals and their degrees of freedom | — n/a | No interval or degrees of freedom are given. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `ni-few` (warns when fewer than 50 interactions or 4 species in a group): Network indices are unstable in small networks. *Blüthgen N, Menzel F, Blüthgen N (2006) Measuring specialization in species interaction networks. BMC Ecology 6: 9*
- `ni-incomplete` (warns when less than 70% of the links estimated by Chao1 seen): Undersampling makes species look specialised. *Chacoff NP, Vázquez DP, Lomáscolo SB et al. (2012) Evaluating sampling completeness in a desert plant–pollinator network. Journal of Animal Ecology 81: 190–200*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py interaction-network` (see `validation/reviews/README.md`).

