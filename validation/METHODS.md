# Statistical methods in FieldClass

*Generated from `validation/methods.json` by `python tools/methods.py`; checked on every change.*

88 methods · 650 R reference cases · 88 on the engine contract · hard cases: 353 covered, 0 open · 0 of 88 reviewed.

Status ladder: 1 = Implemented (1) · 2 = Benchmarked (0) · 3 = Hard cases complete (52) · 4 = Design checked (35) · 5 = Independently reviewed (0). A level counts only when every level below it is reached; nothing is marked as checked below level 4.

Each method has a card with its mathematical specification, R reference implementation, assumptions, reference cases, hard cases, design scenarios, plausibility checks and review status.

Hard cases: 1 = Missing values: blanks and NA are left out the way the page does it · 2 = Tied values · 3 = Zeros, empty categories or constant data · 4 = The smallest sample the method allows · 5 = Very unequal group sizes · 6 = A parameter at its boundary (singular fit, variance 0) · 7 = An iterative fit that cannot converge or has no finite estimate · 8 = Confidence intervals and their degrees of freedom. ✅ covered by a case, — not applicable, ⬜ open.

fcRun: ✅ the method runs through the engine contract (one path for page, R script and validation).

| Method | Level | Cases | fcRun | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | Review |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [Effect sizes from 2 × 2 tables (log odds ratio, log risk ratio)](methods/effect-sizes-binary.md) | 3 | 5 | ✅ | — | — | ✅ | — | — | — | — | — | awaiting review |
| [Effect sizes from means (mean difference, Hedges' g, log response ratio)](methods/effect-sizes-continuous.md) | 3 | 5 | ✅ | — | — | — | ✅ | — | — | — | — | awaiting review |
| [Log choice ratio (choice experiments)](methods/effect-size-choice.md) | 3 | 1 | ✅ | — | — | — | — | — | — | — | — | awaiting review |
| [Fixed- and random-effects meta-analysis (inverse variance, DerSimonian–Laird, REML, Knapp–Hartung, prediction interval)](methods/meta-random-effects.md) | 4 | 16 | ✅ | — | — | ✅ | ✅ | — | ✅ | — | ✅ | awaiting review |
| [Leave-one-out and subgroup analysis](methods/meta-sensitivity.md) | 3 | 3 | ✅ | — | — | — | — | — | — | — | ✅ | awaiting review |
| [Meta-regression (continuous and categorical moderators)](methods/meta-regression.md) | 4 | 8 | ✅ | — | — | ✅ | ✅ | — | ✅ | — | ✅ | awaiting review |
| [Egger's regression test](methods/publication-bias-egger.md) | 3 | 6 | ✅ | — | — | ✅ | ✅ | — | ✅ | — | ✅ | awaiting review |
| [Trim-and-fill](methods/publication-bias-trimfill.md) | 3 | 9 | ✅ | — | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | awaiting review |
| [Three-level (multilevel) meta-analysis](methods/meta-multilevel.md) | 4 | 8 | ✅ | — | — | ✅ | ✅ | ✅ | ✅ | — | ✅ | awaiting review |
| [Agreement between two screeners (Cohen's κ, PABAK, Gwet's AC1)](methods/screening-agreement.md) | 3 | 6 | ✅ | ✅ | — | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Descriptive statistics (mean, SD, quantiles, CI of the mean, CV, IQR, skewness)](methods/descriptive.md) | 3 | 7 | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Two-sample t-test (Student and Welch) with effect sizes](methods/t-test-two-sample.md) | 4 | 10 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | ✅ | awaiting review |
| [Paired t-test](methods/t-test-paired.md) | 4 | 5 | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Pearson correlation](methods/correlation-pearson.md) | 4 | 5 | ✅ | ✅ | — | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [One-way ANOVA with effect sizes](methods/anova-one-way.md) | 4 | 6 | ✅ | ✅ | — | ✅ | ✅ | ✅ | — | — | ✅ | awaiting review |
| [Chi-square test of independence with Cramér's V](methods/chi-square-independence.md) | 4 | 6 | ✅ | — | — | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Wilcoxon signed-rank test](methods/wilcoxon-signed-rank.md) | 4 | 6 | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | — | awaiting review |
| [Mann–Whitney U (Wilcoxon rank-sum) test](methods/mann-whitney.md) | 4 | 9 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | awaiting review |
| [Kruskal–Wallis test](methods/kruskal-wallis.md) | 4 | 7 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | ✅ | awaiting review |
| [Spearman rank correlation](methods/spearman.md) | 4 | 6 | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | — | awaiting review |
| [Tukey HSD and Tukey–Kramer comparisons](methods/tukey-hsd.md) | 3 | 7 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | ✅ | awaiting review |
| [Welch ANOVA, Games–Howell, Dunn tests and compact letters](methods/welch-anova-posthoc.md) | 4 | 7 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | ✅ | awaiting review |
| [Shapiro–Wilk normality test](methods/shapiro-wilk.md) | 3 | 11 | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | — | awaiting review |
| [Brown–Forsythe and Levene tests of equal variances](methods/levene-brown-forsythe.md) | 3 | 6 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | awaiting review |
| [Fisher's exact test (2 × 2) with conditional odds ratio](methods/fisher-exact.md) | 4 | 7 | ✅ | — | — | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Chi-square goodness of fit and exact binomial test](methods/goodness-of-fit.md) | 4 | 27 | ✅ | — | — | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Friedman test](methods/friedman.md) | 4 | 5 | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | — | awaiting review |
| [Simple linear regression](methods/linear-regression-simple.md) | 4 | 6 | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [McNemar test](methods/mcnemar.md) | 4 | 4 | ✅ | — | — | ✅ | ✅ | — | — | — | — | awaiting review |
| [Kolmogorov–Smirnov test against the uniform distribution](methods/ks-uniform.md) | 3 | 2 | ✅ | — | — | — | ✅ | — | — | — | — | awaiting review |
| [Linear models: two-way ANOVA, ANCOVA, Type II and III tests, estimated marginal means](methods/linear-models.md) | 4 | 8 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | ✅ | awaiting review |
| [Generalised linear models (Poisson, negative binomial, binomial; offsets)](methods/glm.md) | 4 | 13 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | awaiting review |
| [Zero-inflated and hurdle count models (ZIP, ZINB, hurdle Poisson and NB)](methods/zero-inflated-hurdle.md) | 3 | 12 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | awaiting review |
| [Power and sample size (t-tests, one-way ANOVA, proportions, correlation)](methods/power.md) | 3 | 12 | ✅ | — | — | — | ✅ | — | — | — | — | awaiting review |
| [Linear mixed models (REML/ML, Satterthwaite df, R², crossed and nested random effects, random slopes)](methods/lmm.md) | 4 | 9 | ✅ | — | — | ✅ | ✅ | ✅ | ✅ | — | ✅ | awaiting review |
| [Generalised linear mixed models (binomial, Poisson, negative binomial; Laplace and adaptive quadrature)](methods/glmm.md) | 4 | 7 | ✅ | — | — | ✅ | ✅ | ✅ | ✅ | — | — | awaiting review |
| [Model selection by AIC and AICc](methods/model-selection.md) | 3 | 2 | ✅ | — | — | — | — | — | — | — | — | awaiting review |
| [Simulated (DHARMa-style) residual checks for mixed models](methods/mm-residual-simulation.md) | 1 | 0 | ✅ | — | — | — | — | — | — | — | — | awaiting review |
| [Statistics behind the charts (histogram bins, kernel density, Q–Q, regression band, correlation matrix, summaries, scaling, clustering, axis ticks)](methods/dataviz.md) | 3 | 22 | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Outlier fences (1.5 × IQR)](methods/data-quality-iqr.md) | 3 | 4 | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Diversity, richness, evenness and dominance indices](methods/diversity-indices.md) | 4 | 10 | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Similarity between two samples (Bray–Curtis, Morisita–Horn, Jaccard, Sørensen)](methods/similarity-indices.md) | 4 | 4 | ✅ | — | — | ✅ | ✅ | — | — | — | — | awaiting review |
| [Hutcheson t-test comparing Shannon diversity](methods/hutcheson.md) | 3 | 3 | ✅ | — | — | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Lincoln–Petersen and Chapman estimates](methods/mark-recapture-closed.md) | 4 | 3 | ✅ | — | — | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Dispersion indices (variance/mean, Morisita, standardised Morisita, Green, Lloyd)](methods/dispersion-indices.md) | 3 | 6 | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Importance Value Index and point-centred quarter method](methods/importance-value.md) | 3 | 6 | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Schnabel and Schumacher–Eschmeyer estimates (multiple census)](methods/schnabel.md) | 4 | 4 | ✅ | — | — | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Removal (depletion) estimates (Carle–Strub, Zippin, Seber)](methods/removal.md) | 4 | 8 | ✅ | — | — | ✅ | ✅ | — | — | ✅ | ✅ | awaiting review |
| [Population growth rate, logistic projection and life tables](methods/population-growth.md) | 3 | 6 | ✅ | ✅ | — | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Degree-days (single sine method)](methods/degree-days.md) | 3 | 2 | ✅ | — | — | ✅ | — | — | — | — | — | awaiting review |
| [Length–weight relationship and test of isometry](methods/length-weight.md) | 3 | 3 | ✅ | ✅ | — | — | ✅ | — | — | — | ✅ | awaiting review |
| [Resource selection (Ivlev, Jacobs, Manly α, Neu test)](methods/resource-selection.md) | 3 | 3 | ✅ | — | — | ✅ | ✅ | — | — | — | ✅ | awaiting review |
| [Niche breadth and overlap](methods/niche.md) | 3 | 3 | ✅ | — | — | ✅ | ✅ | — | — | — | — | awaiting review |
| [Incidence-based richness estimators and species accumulation](methods/incidence-richness.md) | 4 | 4 | ✅ | — | — | ✅ | ✅ | — | — | — | — | awaiting review |
| [Species association (2 × 2 presence–absence)](methods/species-association.md) | 3 | 3 | ✅ | — | — | ✅ | ✅ | — | — | — | — | awaiting review |
| [Hardy–Weinberg test (exact and χ²)](methods/hardy-weinberg.md) | 3 | 6 | ✅ | — | — | ✅ | ✅ | — | — | — | — | awaiting review |
| [Units, coordinates and laboratory formulas](methods/lab-calculators.md) | 3 | 3 | ✅ | — | — | — | — | — | — | — | — | awaiting review |
| [Hill numbers: rarefaction and extrapolation (iNEXT)](methods/hill-numbers.md) | 4 | 8 | ✅ | — | — | ✅ | ✅ | — | — | — | — | awaiting review |
| [Dissimilarities, clustering and ordination (PCoA, PCA, NMDS, envfit)](methods/multivariate-ordination.md) | 3 | 10 | ✅ | — | — | ✅ | ✅ | — | ✅ | ✅ | — | awaiting review |
| [PERMANOVA, ANOSIM and PERMDISP](methods/multivariate-groups.md) | 4 | 5 | ✅ | — | — | ✅ | ✅ | ✅ | — | — | — | awaiting review |
| [Mantel test](methods/mantel.md) | 3 | 5 | ✅ | — | ✅ | ✅ | ✅ | — | — | — | — | awaiting review |
| [Indicator species (IndVal) and SIMPER](methods/indicator-species.md) | 3 | 6 | ✅ | — | ✅ | ✅ | ✅ | ✅ | — | — | — | awaiting review |
| [Constrained ordination (CCA, RDA)](methods/constrained-ordination.md) | 3 | 7 | ✅ | — | — | ✅ | ✅ | — | ✅ | — | — | awaiting review |
| [Beta-diversity partitioning (turnover and nestedness)](methods/beta-partitioning.md) | 3 | 5 | ✅ | — | — | ✅ | ✅ | — | — | — | — | awaiting review |
| [Dose–response (probit/logit, LC/LD values, Abbott correction, Finney heterogeneity)](methods/dose-response.md) | 3 | 8 | ✅ | ✅ | — | ✅ | ✅ | ✅ | — | ✅ | ✅ | awaiting review |
| [Kaplan–Meier survival and log-rank tests](methods/survival.md) | 3 | 10 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | ✅ | awaiting review |
| [Cox proportional-hazards regression](methods/cox-regression.md) | 3 | 13 | ✅ | — | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | awaiting review |
| [Home range: minimum convex polygons and kernel areas](methods/home-range.md) | 3 | 13 | ✅ | — | ✅ | ✅ | ✅ | ✅ | — | — | — | awaiting review |
| [Point pattern: Ripley's K and L, Clark–Evans index](methods/point-pattern.md) | 3 | 7 | ✅ | — | ✅ | ✅ | ✅ | — | — | — | — | awaiting review |
| [Spatial autocorrelation: Moran's I and correlogram](methods/spatial-autocorrelation.md) | 3 | 6 | ✅ | — | ✅ | ✅ | ✅ | ✅ | — | — | — | awaiting review |
| [Bayesian t-test (two groups and pairs)](methods/bayes-t-test.md) | 3 | 13 | ✅ | — | ✅ | ✅ | ✅ | ✅ | — | — | ✅ | awaiting review |
| [Bayesian correlation](methods/bayes-correlation.md) | 3 | 9 | ✅ | — | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | awaiting review |
| [One or two proportions with a beta prior](methods/bayes-proportion.md) | 3 | 9 | ✅ | — | — | ✅ | ✅ | ✅ | — | — | ✅ | awaiting review |
| [Bayesian random-effects meta-analysis](methods/bayes-meta.md) | 3 | 8 | ✅ | — | ✅ | ✅ | ✅ | ✅ | ✅ | — | ✅ | awaiting review |
| [Circular statistics (mean direction, Rayleigh test, Watson–Williams)](methods/circular.md) | 3 | 8 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | ✅ | awaiting review |
| [Distance sampling (line and point transects)](methods/distance-sampling.md) | 4 | 11 | ✅ | — | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | awaiting review |
| [Time budgets of behaviour](methods/behaviour-time-budget.md) | 3 | 5 | ✅ | — | ✅ | ✅ | ✅ | ✅ | — | — | ✅ | awaiting review |
| [Sequences of behaviour (transition matrix)](methods/behaviour-sequences.md) | 3 | 5 | ✅ | ✅ | — | ✅ | ✅ | ✅ | ✅ | — | ✅ | awaiting review |
| [Repeated counts (N-mixture model)](methods/n-mixture.md) | 4 | 10 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | awaiting review |
| [Functional diversity (FRic, FEve, FDiv, FDis, Rao’s Q)](methods/functional-diversity.md) | 3 | 6 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | awaiting review |
| [Matrix population models](methods/matrix-population.md) | 3 | 7 | ✅ | — | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | awaiting review |
| [Functional response (feeding trials)](methods/functional-response.md) | 3 | 12 | ✅ | — | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | awaiting review |
| [Interaction networks (H2′, d′, NODF)](methods/interaction-network.md) | 3 | 6 | ✅ | — | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | awaiting review |
| [Single-season occupancy (MacKenzie)](methods/occupancy.md) | 4 | 6 | ✅ | — | — | ✅ | ✅ | ✅ | — | — | — | awaiting review |
| [Cormack–Jolly–Seber survival and its goodness of fit (U-CARE tests)](methods/cjs.md) | 4 | 10 | ✅ | — | — | ✅ | ✅ | ✅ | — | — | ✅ | awaiting review |
| [Jolly–Seber (POPAN) population size](methods/popan.md) | 4 | 7 | ✅ | — | — | ✅ | ✅ | ✅ | — | — | — | awaiting review |
| [Water quality from invertebrates (CPCB saprobic score, BMWP and ASPT, family biotic index, EPT)](methods/biotic-index.md) | 3 | 11 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | — | ✅ | awaiting review |
| [Enzyme kinetics and growth curves (nonlinear least squares)](methods/nonlinear-curves.md) | 3 | 22 | ✅ | — | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | awaiting review |
