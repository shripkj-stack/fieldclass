# Tukey HSD and Tukey–Kramer comparisons

*Method card `tukey-hsd` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**In FieldClass:** Statistics Lab → Post-hoc tests  
**Computed by:** `statTukeyHSD`, `ptukeyR`, `qtukeyR`  
**Engine contract:** `fcRun('tukey-hsd', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** TukeyHSD(aov()); ptukey(); qtukey()

## Specification

Differences of means with the studentized range distribution on N − k df; Tukey–Kramer standard error √(MS_w/2·(1/nᵢ + 1/nⱼ)) for unequal groups.

ptukey/qtukey follow R's algorithms (Copenhaver & Holland 1988).

**References:** Tukey (1953); Kramer (1956)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| As for one-way ANOVA | see the specification |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `np_tukey_plant` | Tukey HSD - PlantGrowth (balanced, 3 groups) | 12 | TukeyHSD(aov()) |
| `np_tukey_chick` | Tukey-Kramer HSD - chickwts (unbalanced, 6 feeds, 15 pairs) | 60 | TukeyHSD(aov()) |
| `np_ptukey_grid` | Studentized range - ptukey upper tail and qtukey(0.95) grid | 16 | ptukey(), qtukey() |
| `np_tukey_unbal` | Tukey-Kramer HSD, groups of 3, 10 and 30 | 12 | TukeyHSD(aov()) |
| `np_tukey_small_ties` | Tukey HSD with 2 tied values per group | 12 | TukeyHSD(aov()) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ⬜ open | no case yet |
| Tied values | ✅ covered | `np_tukey_small_ties` |
| Zeros, empty categories or constant data | ⬜ open | no case yet |
| The smallest sample the method allows | ✅ covered | `np_tukey_small_ties` |
| Very unequal group sizes | ✅ covered | `np_tukey_chick`, `np_tukey_unbal` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `np_tukey_unbal`, `np_tukey_small_ties` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

