# Water quality from invertebrates (CPCB saprobic score, BMWP and ASPT, family biotic index, EPT)

*Method card `biotic-index` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Water quality (invertebrates)  
**Computed by:** `biRun`  
**Engine contract:** `fcRun('biotic-index', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** base R with the score tables; BMWP, number of taxa and ASPT equal to biotic::calcindex()

## Specification

Mean of the family scores (CPCB 2021; ASPT of BMWP) or mean tolerance of the animals (Hilsenhoff 1988), with classes, the range when any one family is left out, and the number and share of EPT families.

Family names are matched after common spelling variants and older names (also those printed in the CPCB table) are replaced. BMWP: worm families count as Oligochaeta, and of the paired families only one counts, as in the R package biotic. In the CPCB table Hirudinidae has the score 4 and the entry printed “Hirudidae” 3; 4 is used. The table was read from the published report and checked by eye, not by CPCB. Users can replace or add scores.

**References:** CPCB (2021) An Introduction to Aquatic Bio-monitoring using Macro-invertebrates; Armitage et al. (1983) Water Research 17: 333–347; Hawkes (1998) Water Research 32: 964–968; Hilsenhoff (1988) J N Am Benthol Soc 7: 65–68

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| All sites were sampled in the same way, season and habitat | not checked |
| Names are families | names without a score are listed |
| The scores suit the region | choice of the user; warning when many families have no score |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c75_bi_cpcb` | A river with a town, 4 sites: cpcb | 32 | base R; BMWP and ASPT equal to biotic::calcindex() |
| `c75_bi_bmwp` | A river with a town, 4 sites: bmwp | 32 | base R; BMWP and ASPT equal to biotic::calcindex() |
| `c75_bi_fbi` | A river with a town, 4 sites: fbi | 28 | base R; BMWP and ASPT equal to biotic::calcindex() |
| `c75_bi_names` | Older names, other spellings, and adults and larvae in two rows | 16 | base R; BMWP and ASPT equal to biotic::calcindex() |
| `c75_bi_groups` | BMWP: worm families and paired families count once | 16 | base R; BMWP and ASPT equal to biotic::calcindex() |
| `c75_bi_one` | One family at one site, none at the other | 16 | base R; BMWP and ASPT equal to biotic::calcindex() |
| `c75_bi_presence` | Presence and absence only, with a family that has no score | 16 | base R; BMWP and ASPT equal to biotic::calcindex() |
| `c75_bi_red` | Family biotic index: red and other midge larvae, own score for snails | 14 | base R; BMWP and ASPT equal to biotic::calcindex() |
| `c75_bi_border` | Scores exactly on the border of two classes | 24 | base R; BMWP and ASPT equal to biotic::calcindex() |
| `c75_bi_fbi01` | Family biotic index from presence and absence: refused | refuses (no result) | needs numbers of animals |
| `c75_bi_unknown` | No name is a known family: refused | refuses (no result) | no score |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `c75_bi_presence`, `c75_bi_unknown` |
| Tied values | ✅ covered | `c75_bi_names`, `c75_bi_groups`, `c75_bi_border` |
| Zeros, empty categories or constant data | ✅ covered | `c75_bi_one`, `c75_bi_fbi01` |
| The smallest sample the method allows | ✅ covered | `c75_bi_one`, `c75_bi_border` |
| Very unequal group sizes | ✅ covered | `c75_bi_groups`, `c75_bi_red` |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `c75_bi_one` |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: nothing is fitted by iteration. |
| Confidence intervals and their degrees of freedom | ✅ covered | `c75_bi_cpcb`, `c75_bi_bmwp`, `c75_bi_fbi`, `c75_bi_names`, `c75_bi_groups`, `c75_bi_one`, `c75_bi_presence`, `c75_bi_red`, `c75_bi_border` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `bi-few-families` (warns when fewer than 5 scored families at a site): A mean of very few family scores changes greatly with one family. *Armitage PD, Moss D, Wright JF, Furse MT (1983) The performance of a new biological water quality score system. Water Research 17: 333–347*
- `bi-unscored` (warns when more than 25% of the families of a site without a score): Score lists are made for a region; families that are missing from the list do not contribute. *Mandaville SM (2002) Benthic Macroinvertebrates in Freshwaters. Soil & Water Conservation Society of Metro Halifax*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py biotic-index` (see `validation/reviews/README.md`).

