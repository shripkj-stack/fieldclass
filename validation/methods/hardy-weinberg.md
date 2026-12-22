# Hardy–Weinberg test (exact and χ²)

*Method card `hardy-weinberg` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Genetics  
**Computed by:** `hweTest`  
**Engine contract:** `fcRun('hardy-weinberg', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** full enumeration of the heterozygote distribution (Levene 1949; Wigginton et al. 2005); chisq

## Specification

Exact p by enumerating heterozygote counts given the allele counts; χ² on 1 df; inbreeding coefficient F.

**References:** Wigginton, Cutler & Abecasis (2005) Am J Hum Genet 76:887

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Random mating, no selection | not checkable |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `bt_hwe_298_489_213` | Hardy-Weinberg exact and chi-square test - AA/Aa/aa = 298/489/213 | 5 | full enumeration of the heterozygote distribution (Levene 1949; Wigginton et al. 2005) |
| `bt_hwe_5_2_9` | Hardy-Weinberg exact and chi-square test - AA/Aa/aa = 5/2/9 | 5 | full enumeration of the heterozygote distribution (Levene 1949; Wigginton et al. 2005) |
| `bt_hwe_14_2_0` | Hardy-Weinberg exact and chi-square test - AA/Aa/aa = 14/2/0 | 5 | full enumeration of the heterozygote distribution (Levene 1949; Wigginton et al. 2005) |
| `bt_hwe_0_21_0` | Hardy-Weinberg exact and chi-square test - AA/Aa/aa = 0/21/0 | 5 | full enumeration of the heterozygote distribution (Levene 1949; Wigginton et al. 2005) |
| `bt_hwe_1_1_1` | Hardy-Weinberg with 3 individuals - AA/Aa/aa = 1/1/1 | 5 | Wigginton et al. (2005) exact test; chi-square |
| `bt_hwe_2_0_1` | Hardy-Weinberg with 3 individuals - AA/Aa/aa = 2/0/1 | 5 | Wigginton et al. (2005) exact test; chi-square |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Counts have no ranks. |
| Zeros, empty categories or constant data | ✅ covered | `bt_hwe_14_2_0`, `bt_hwe_0_21_0` |
| The smallest sample the method allows | ✅ covered | `bt_hwe_1_1_1`, `bt_hwe_2_0_1` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | A test without an interval. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py hardy-weinberg` (see `validation/reviews/README.md`).

