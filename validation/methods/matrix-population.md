# Matrix population models

*Method card `matrix-population` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Matrix population model  
**Computed by:** `mpAnalyse`, `mpProject`, `mpWhatIf`, `mpBoot`, `mpStoch`, `mpStochSim`  
**Engine contract:** `fcRun('matrix-population', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** popbio (lambda, stable.stage, reproductive.value, elasticity, generation.time, net.reproductive.rate, damping.ratio, stoch.growth.rate); base R eigen

## Specification

Dominant eigenvalue λ of the projection matrix with stable stages, reproductive values, sensitivities, elasticities, R₀, generation time ln R₀ / ln λ and damping ratio; projection; several yearly matrices for a changing environment.

Reproduction is the first row without its first cell (or with it, as chosen). λ by repeated squaring of A + sI, which also converges for life cycles with one reproduction. Changing environment: Tuljapurkar’s approximation with the covariance of the matrix elements between years, and a simulation of 50,000 years with equally likely, independent matrices; risk of falling below a number from 2000 trajectories (simulations are not compared with R). Interval of λ: parametric bootstrap of the fates of the individuals followed, reproduction held fixed (simulation).

**References:** Caswell (2001) Matrix Population Models; Tuljapurkar (1990) Population Dynamics in Variable Environments; Stubben & Milligan (2007) J Stat Softw 22(11)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Survival and reproduction do not depend on the number of individuals | stated on the page |
| Individuals of a stage are alike | not checked |
| Survival is at most 100% | warning |
| Years are independent and equally likely | stated on the page |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c73_mp_turtle` | Loggerhead turtle, 7 stages (Crouse, Crowder & Caswell 1987) | 123 | base R: eigen, solve; definitions of popbio |
| `c73_mp_years` | Herb in four years: growth rate in a changing environment (Tuljapurkar) | 6 | base R: eigen, cov; equal to popbio::stoch.growth.rate()$approx |
| `c73_mp_small` | Two stages; adults breed in their first cell too | 18 | base R: eigen, solve; definitions of popbio |
| `c73_mp_near1` | A growth rate very close to 1 | 31 | base R: eigen, solve; definitions of popbio |
| `c73_mp_scale` | Values of very different size: a million seeds, one survivor in 100000 | 31 | base R: eigen, solve; definitions of popbio |
| `c73_mp_cycle` | Semelparous life cycle: the numbers never settle (three eigenvalues of the same size) | 6 | closed form: lambda = R0^(1/3) |
| `c73_mp_dies` | Nothing survives or reproduces: refused | refuses (no result) | lambda = 0 |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Empty cells of a matrix are 0; anything that is not a number is refused. |
| Tied values | ✅ covered | `c73_mp_cycle` |
| Zeros, empty categories or constant data | ✅ covered | `c73_mp_dies` |
| The smallest sample the method allows | ✅ covered | `c73_mp_small` |
| Very unequal group sizes | ✅ covered | `c73_mp_scale` |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `c73_mp_cycle` |
| An iterative fit that cannot converge or has no finite estimate | ✅ covered | `c73_mp_near1` |
| Confidence intervals and their degrees of freedom | — n/a | The interval comes from a simulation. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `mp-survival` (warns when survival and growth of a stage add up to more than 1): A probability cannot exceed 1. *Caswell H (2001) Matrix Population Models, 2nd edn. Sinauer Associates*
- `mp-reducible` (warns when the life cycle graph is not strongly connected): The dominant eigenvalue then belongs to a part of the life cycle. *Caswell H (2001) Matrix Population Models, 2nd edn. Sinauer Associates*
- `mp-few-years` (warns when 2 to 4 yearly matrices): The variance between years is poorly known from few years. *Tuljapurkar S (1990) Population Dynamics in Variable Environments. Springer*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py matrix-population` (see `validation/reviews/README.md`).

