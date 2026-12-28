# Diversity, richness, evenness and dominance indices

*Method card `diversity-indices` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Biology Toolkit → Diversity  
**Computed by:** `bioDiversity`, `bioRarefy`, `divDominanceHTML`  
**Engine contract:** `fcRun('diversity-indices', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** vegan::diversity(), fisher.alpha(), estimateR(), rarefy(); formulas in base R

## Specification

Shannon H' = −Σpᵢ ln pᵢ; Simpson 1 − Σpᵢ² and its inverse; Hill numbers; Chao1 (bias-corrected) and ACE; rarefaction; Fisher's α; Margalef, Menhinick, Brillouin, Pielou, Berger–Parker; Engelmann dominance classes.

Species with 0 individuals are ignored; a single species gives H' = 0.

**References:** Magurran (2004) Measuring Biological Diversity; Chao (1987); Oksanen et al. vegan

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Individuals sampled at random from the community | not checked |
| Equal sampling effort when comparing sites | rarefaction offered |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `eco_div_bci1` | Diversity - BCI plot 1 (S = 93, N = 448) | 9 | vegan::diversity(), fisher.alpha(), estimateR(), rarefy(), renyi() |
| `eco_div_small` | Diversity - small sample with singletons | 9 | vegan |
| `eco_div_extra_bci1` | Richness, evenness and dominance indices - BCI plot 1 | 8 | vegan::diversity(), simpson.unb(); Margalef, Menhinick, Brillouin (lfactorial), Pielou, Berger-Parker formulas |
| `eco_div_extra_small` | Richness, evenness and dominance indices - small sample | 8 | as above |
| `bt_dom_odonata` | Relative abundance, Shannon-Wiener H (Hutcheson variance) and dominance classes - six damselfly species | 48 | base R; vegan::diversity() for H; Engelmann (1978) class boundaries via findInterval logic |
| `bt_dom_bci` | Relative abundance, Shannon-Wiener H (Hutcheson variance) and dominance classes - BCI plot 1 | 564 | base R; vegan::diversity() for H; Engelmann (1978) class boundaries via findInterval logic |
| `eco_div_one_species` | Diversity of a sample with a single species (H = 0) | 5 | Shannon, Simpson and Hill numbers in base R (as vegan::diversity) |
| `eco_div_even` | Diversity of a perfectly even sample (every species 5 individuals) | 5 | Shannon, Simpson and Hill numbers in base R (as vegan::diversity) |
| `eco_div_with_zeros` | Diversity with absent species (zeros) in the list | 5 | Shannon, Simpson and Hill numbers in base R (as vegan::diversity) |
| `eco_div_missing` | Diversity indices with a blank count (left out) | 9 | Shannon, Simpson, Hill, Margalef, Menhinick, Pielou, Berger-Parker formulas in base R (as vegan::diversity) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `eco_div_missing` |
| Tied values | ✅ covered | `eco_div_even` |
| Zeros, empty categories or constant data | ✅ covered | `eco_div_one_species`, `eco_div_with_zeros` |
| The smallest sample the method allows | ✅ covered | `eco_div_small`, `eco_div_extra_small`, `eco_div_one_species` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | Fisher's α is solved by root finding; not yet tested at its limits. |
| Confidence intervals and their degrees of freedom | ✅ covered | `bt_dom_odonata`, `bt_dom_bci` |

## Methodological validation (design scenarios)

- `diversity-one-sample`: Trees of one forest plot, counted by species → **Diversity indices of one sample**. One sample can be described by its number of species and their evenness; an index is not comparable with other places unless the sampling was equal (Magurran 2004).
- `diversity-replicate-plots`: Plant diversity in ten mown and ten unmown plots → **An index for each plot, then a comparison of the plots**. The plot is the replicate; adding the plots together and testing individuals is pseudoreplication (Hurlbert 1984).

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py diversity-indices` (see `validation/reviews/README.md`).

