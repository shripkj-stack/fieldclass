# Example R scripts exported from the app

Each folder holds a script exported with the **⤓ R script** button, the data file(s) it needs, and `R_output.txt` — what R printed when the script was run (R 4.3.3). The last lines of every output compare R with the app.

| Example | Analysis | Values matching the app |
|---|---|---|
| [ttest_welch](ttest_welch/analysis.R) | t-test (Welch) | 7 / 7 |
| [anova](anova/analysis.R) | One-way ANOVA with Tukey HSD | 18 / 18 |
| [kruskal](kruskal/analysis.R) | Kruskal–Wallis | 4 / 4 |
| [gc_gh](gc_gh/analysis.R) | Group comparison: Welch ANOVA + Games–Howell | 19 / 19 |
| [gc_dunn](gc_dunn/analysis.R) | Group comparison: Kruskal–Wallis + Dunn (Holm) | 18 / 18 |
| [mm_poisson](mm_poisson/analysis.R) | Poisson GLMM with offset and nested random effects (glmmTMB) | 13 / 13 |
| [mm_gauss_nested](mm_gauss_nested/analysis.R) | Linear mixed model, REML (lmerTest) | 14 / 14 |
| [meta_reml_kh](meta_reml_kh/analysis.R) | Random-effects meta-analysis, REML + Knapp–Hartung (metafor) | 9 / 9 |
| [meta_reg](meta_reg/analysis.R) | Meta-regression (metafor) | 13 / 13 |
| [meta_bias](meta_bias/analysis.R) | Egger tests and trim-and-fill (metafor) | 7 / 7 |
| [meta_multilevel](meta_multilevel/analysis.R) | Three-level meta-analysis with a moderator, LRTs, I² per level, CR2 and CR1 robust tests (metafor, clubSandwich; Assink & Wibbelink 2016 data) | 21 / 21 |
| [screening_kappa](screening_kappa/analysis.R) | Two-reviewer screening agreement: Cohen’s kappa with CI, PABAK, Gwet’s AC1 (psych; invented records) | 7 / 7 |
| [ms_median](ms_median/analysis.R) | Cluster analysis, NMDS, PERMANOVA, ANOSIM, PERMDISP, envfit (vegan) | 25 / 25 |
| [div](div/analysis.R) | Diversity indices, Chao1, ACE, rarefaction (vegan) | 12 / 12 |
| [incidence](incidence/analysis.R) | Chao2, jackknife, bootstrap, species accumulation (vegan) | 11 / 11 |
| [selection](selection/analysis.R) | Resource selection (Neu et al.; Manly) | 14 / 14 |
| [mmdiag_od_pois](mmdiag_od_pois/analysis.R) | Simulated-residual checks: overdispersed counts fitted as Poisson (flagged) | 4 / 4 |
| [mmsel_famcmp](mmsel_famcmp/analysis.R) | AICc model selection, Poisson vs negative binomial (glmmTMB) | 16 / 16 |
| [hill_inext](hill_inext/analysis.R) | Hill numbers: rarefaction and extrapolation, spider data (base-R transcription of iNEXT) | 40 / 40 |
| [guide_g3](guide_g3/analysis.R) | Test-choice guide: three groups (Shapiro–Wilk, Brown–Forsythe, then ANOVA + Tukey) | 8 / 8 |
| [guide_table](guide_table/analysis.R) | Test-choice guide: contingency table (expected counts, then chi-square) | 1 / 1 |

To run one: open `analysis.R` in RStudio, set the working directory to its folder (Session → Set Working Directory → To Source File Location) and click *Source*.
