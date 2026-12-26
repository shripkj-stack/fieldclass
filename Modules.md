# Modules

A short map of FieldClass. Each module has its own chapter in the [user guide](https://github.com/shripkj-stack/fieldclass/blob/main/docs/USER_GUIDE.md), and every tool has example data.

## Statistics Lab
![A t-test in the Statistics Lab: data on the left, the finding, a chart and the numbers on the right](https://raw.githubusercontent.com/shripkj-stack/fieldclass/main/docs/images/statistics-lab.png)

Each test has its own page: the data on the left; the finding in one sentence, a chart of every value and the numbers on the right. Descriptive statistics, t-tests, Mann–Whitney, paired tests, Wilcoxon signed-rank, Pearson and Spearman correlation, simple linear regression, one-way ANOVA with Tukey HSD, Kruskal–Wallis, Friedman, chi-square, Fisher's exact test, McNemar's test, goodness of fit, the exact binomial test, confidence intervals of proportions (Wilson and others), and Shapiro–Wilk and Brown–Forsythe checks.

- **Which test should I use?** asks about the study design, checks normality, equal variances, outliers and expected counts, recommends a test with reasons and opens it with your data.
- **Linear models & GLMs**: two-way ANOVA, ANCOVA, Poisson, negative binomial and binomial GLMs with marginal means, and zero-inflated and hurdle count models.
- **Mixed models**: linear and generalised linear mixed models with crossed or nested random intercepts, correlated random slopes, offsets, Nakagawa R², likelihood-ratio tests, simulated-residual checks (DHARMa approach) and AICc model selection.
- **Power & sample size** for t-tests, ANOVA, proportions and correlation.
- **Group charts**: journal-ready comparison charts with significance letters (Tukey, Games–Howell, Dunn), as SVG, PNG or TIFF at 300–600 dpi.
- **Data visualisation**: histograms, violin and density plots, scatter plots with fitted lines, line graphs, bar charts, Q–Q plots, correlation matrices and clustered heatmaps, each with an R (ggplot2) script.
- **Analysis history**: every analysis you run, with its data and dataset version. See [[Reproducibility and Analysis history]].
- **Analysis plans**: write down the planned analysis and lock it before you look at the result.

## Meta-Analysis Studio
Effect sizes (standardised mean differences, ratio of means, odds and risk ratios and more), fixed, DerSimonian–Laird and REML models with (modified) Knapp–Hartung, heterogeneity and prediction intervals, subgroups, meta-regression, leave-one-out, Egger's test, trim-and-fill, forest, funnel and orchard plots, and multilevel models for several effect sizes per study.

## Biology Toolkit
![The Biology Toolkit with its groups of tools](https://raw.githubusercontent.com/shripkj-stack/fieldclass/main/docs/images/biology-toolkit.png)

**Species and communities**
- Diversity indices, Chao1 and ACE, Hutcheson's t, similarity of two communities.
- Rarefaction and extrapolation with Hill numbers, by sample size and by coverage (iNEXT method).
- Many sites: cluster analysis, NMDS, PCoA, PCA, PERMANOVA, ANOSIM, PERMDISP, environmental fitting, indicator species (IndVal), SIMPER, CCA and RDA, beta-diversity partitioning.
- Functional diversity from traits, and interaction networks (specialisation and nestedness).
- **Water quality from invertebrates**: CPCB saprobic score (India), BMWP and ASPT, family biotic index, EPT families.
- Richness and species accumulation from repeated surveys; distance decay (Mantel test).

**Populations and animals**
- Mark–recapture (Lincoln–Petersen, Schnabel, removal), Cormack–Jolly–Seber survival with goodness-of-fit tests, Jolly–Seber (POPAN) population size.
- Distance sampling from lines and points; repeated counts (N-mixture models); occupancy with imperfect detection.
- Population growth, life tables, length–weight relationship, degree-days; matrix population models with good and bad years.
- **Growth curves** of length, weight or numbers: von Bertalanffy, Gompertz and logistic, with tests between groups.
- Behaviour: a recorder for the field that works offline on a phone, time budgets and sequences; activity times and directions.
- Functional response (feeding trials), resource selection, niche breadth and overlap.
- Survival and development times (Kaplan–Meier, log-rank).

**Field, vegetation and laboratory**
- Dispersion pattern, importance value index, point-centred quarter.
- LC50/LD50 by probit or logit with Abbott's correction and fiducial limits.
- **Enzyme kinetics**: Vmax and Km with 95% intervals, Hill curve, and competitive, non-competitive, uncompetitive and mixed inhibition.
- Hardy–Weinberg, solutions, buffers, dilutions, centrifuge, units and coordinates.

![Enzyme kinetics: rates with and without phosphate, and the fitted curves](https://raw.githubusercontent.com/shripkj-stack/fieldclass/main/docs/images/enzyme-kinetics.png)

*Invented example data.*

## Research Hub
**Project workflow** shows each study on one page: question, data or evidence, analysis, result and report, with the next step. Results in a manuscript stay linked to their analysis and are flagged when a new run gives other numbers.

**From search to manuscript** (version 1.85): import several files at once (RIS, BibTeX, CSV, PubMed .nbib, Web of Science, EndNote .enw, CSL-JSON) and see duplicates and missing details before anything is saved; keep several reviews apart; list the studies that still need an evidence record, with fields of your own; send a study's numbers to the effect-size calculator; cite in a manuscript with a reference list in APA, Harvard or Vancouver style, also in Word. An example review with invented data opens from the empty *References* section.

Title/abstract and full-text screening by one or two reviewers with agreement statistics, data extraction, manuscripts, and the PRISMA 2020 flow diagram and checklist. **Review reproducibility** adds search documentation (PRISMA-S), provenance of every reference, likely-duplicate detection, conflict resolution, versioned extraction, risk of bias (RoB 2, ROBINS-I, SYRCLE, CEE), GRADE certainty and a Review Reproducibility Package.

## Data Laboratory and Data Quality
Datasets with variable types and validation rules, CSV and Excel import and export, data-quality reports, and a **data sheet designer** for 16 study types that produces Excel workbooks with drop-downs, range checks and a data dictionary. Files for other programs: Frictionless Data Package, Darwin Core Archive for GBIF and RO-Crate metadata.

## Teaching Studio
![The overview of the Teaching Studio](https://raw.githubusercontent.com/shripkj-stack/fieldclass/main/docs/images/teaching-studio.png)

Syllabus manager with course and programme outcomes, lecture planner, study material generator, presentation builder (import from PowerPoint, PDF, Word or text; 13 themes, your own colours and college logo; questions from the bank with a hidden answer; charts and diagrams on slides; handouts; move and rewrite things on the slide; presenter view with notes, timer and a window for the projector; pen, eraser, pointer with trail, spotlight and zoom while presenting; export to PowerPoint and PDF), diagram and infographic studio (22 templates such as food web, pedigree, Punnett square, phylogenetic tree and pathway; 8 drawings to label; 172 icons; scale bars; step by step on slides; SVG files), a resource library, a question bank with Bloom's levels, an exam paper builder (English, Bengali or bilingual) and offline student quizzes with item analysis. Questions can be exported for Moodle (XML) and as QTI 2.1.

**Blackboard** (from version 1.82): a full-screen board for touch screens, pen tablets and online classes. Pen, highlighter, eraser, shapes that snap to graph paper, text and curtain; a pointer with a trail that goes away by itself, a dot or a spotlight; a zoom bar (enlarge a part, page as wide as the screen, move the page); lines and circles that become neat when you hold the pen still; pages with an overview; undo and reset. Pictures and PDF files can be opened to write on; from version 1.85 each PDF has its own tab, to scroll or page by page. Boards are saved as PDF, in Chrome and Edge also in a folder of your computer. A second window shows only the board, to share in Meet, Zoom or Teams. Watch the [3-minute video](https://youtu.be/AQta8DUGECc).

## Document Studio
Merge, split, compress and edit PDFs, and offline OCR.


## System
**Update & install**: look for a new version, read what is new, download it and save it over your file; the desktop shortcut, offline use and component updates. **Give your opinion**: a form of about five minutes, sent online or as an Excel file; it asks for no name. **Clock and timer** are in the top bar of every page. **Settings & Backup** holds backups, safety copies, appearance and your profile.
