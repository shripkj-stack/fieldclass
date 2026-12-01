# FieldClass

**A private, offline workspace for biology research and teaching — in a single HTML file.**

*FieldClass* (formerly *Biology Research & Teaching Desktop*) is named for the two places it serves: research in the field and teaching in class.

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24728987.svg)](https://doi.org/10.5281/zenodo.24728987) ![version](https://img.shields.io/badge/version-1.34-blue) ![licence](https://img.shields.io/badge/licence-MIT-green) ![validated](https://img.shields.io/badge/validated%20against%20R-713%2F713%20checks-brightgreen)

A single-file, offline web application for biology research and teaching: statistics (t-tests to generalised linear mixed models), meta-analysis, community ecology (diversity, cluster analysis, NMDS, PERMANOVA), field-ecology methods, systematic-review tools, a question bank with exam papers and student quizzes, and PDF tools. All data stay on the user's computer. Calculations are validated against R (713 checks in 128 reference cases), and every analysis can be exported as an R script that re-runs it and confirms that R gives the same numbers.

Author: **Pathik Kr Jana** ([ORCID 0000-0002-8721-3249](https://orcid.org/0000-0002-8721-3249)), Department of Zoology, Debra Thana Sahid Kshudiram Smriti Mahavidyalaya, West Bengal, India.

## Get started

1. Download [`fieldclass.html`](fieldclass.html) (≈3.5 MB) — or the zip from the latest release.
2. Open it in Chrome, Edge or Firefox (desktop or phone). No installation, no account, no internet needed.
3. Use *Settings & Backup* to set up automatic backups of your workspace.

## Privacy

Everything runs in your browser. Workspaces are stored in the browser on your computer (IndexedDB, with a local backup option) and are **never uploaded**. The app makes no network requests, except two optional ones you start yourself: installing the OCR engine and checking for component updates, both from the public npm registry with integrity checks. The AI question tool only builds instructions for you to copy into an assistant of your choice; the app itself sends nothing.

## What it does

- **Statistics Lab** — descriptive statistics, t-tests, Mann–Whitney, paired tests, Wilcoxon signed-rank, Pearson/Spearman correlation, one-way ANOVA with Tukey HSD, Kruskal–Wallis, chi-square; journal-ready group comparison charts with significance letters (Tukey, Games–Howell, Dunn) exported as SVG, PNG or TIFF at 300–600 dpi.
- **Mixed models** — linear and generalised linear mixed models (Gaussian, Poisson, negative binomial, binomial) with crossed or nested random intercepts, offsets, interactions, Nakagawa R², likelihood-ratio tests, simulated-residual checks (DHARMa approach) and AICc model selection with Akaike weights.
- **Meta-Analysis Studio** — effect-size calculation, fixed/DL/REML models with (modified) Knapp–Hartung, heterogeneity, subgroups, meta-regression, leave-one-out, Egger tests, trim-and-fill, forest and funnel plots.
- **Community ecology** — diversity indices, Chao1/ACE, rarefaction, Hutcheson's t, similarity indices, incidence-based richness estimators and species accumulation, cluster analysis, NMDS, PCoA, PCA, PERMANOVA, ANOSIM, PERMDISP and environmental fitting.
- **Field methods** — resource selection and niche breadth/overlap, dispersion indices, mark–recapture, life tables, growth rates, length–weight relationships, IVI and point-centred quarter, degree-days, laboratory and unit calculators.
- **Research Hub** — projects, literature, title/abstract screening, data extraction, manuscripts and PRISMA 2020 flow diagrams.
- **Data Laboratory and Data Quality** — datasets, validation rules, CSV and Excel import/export.
- **Teaching Studio** — courses and syllabus (topics with content), syllabus coverage, study materials, schedule, a question bank with Bloom's levels, usage history and AI-assisted question creation, exam paper builder with Bengali/bilingual printing and Word export, and offline student quizzes with item analysis.
- **Document Studio** — merge, split, compress and edit PDFs; offline OCR.
- **Reproducibility** — every analysis has **⤓ R script** (re-runs it in R and checks the numbers) and **📝 Methods text** (a methods paragraph with references).
- **Workspace search** (Ctrl+K) across everything.

## Validation

The calculations are checked against R (R version 4.3.3 (2024-02-29); metafor, vegan, lme4, lmerTest, glmmTMB, performance and others): **713 of 713 reference values agree**, and the check can be re-run inside the app (*Statistical Validation*). Every analysis can also be exported as an R script that re-runs it and confirms the result. See [`validation/`](validation) and [`examples/r-scripts/`](examples/r-scripts).

## How to cite

Please cite FieldClass with its all-versions DOI (see [`CITATION.cff`](CITATION.cff); GitHub's *Cite this repository* button gives APA and BibTeX) and state the version you used. Each version also has its own DOI, listed on the [Zenodo record](https://doi.org/10.5281/zenodo.24728987).

> Jana, P.K. (2026) *FieldClass: an offline workspace for biology research and teaching* (version 1.34) [Software]. Zenodo. https://doi.org/10.5281/zenodo.24728987

Source code: https://github.com/shripkj-stack/fieldclass

Also cite the original methods and, if you report R results, R and the R packages — the app's **📝 Methods text** button lists them for each analysis.

## Development

Developed by P.K. Jana with AI assistance (Anthropic's Claude) for code writing and testing. Every statistical method is checked against established R packages as described above; the automated test suite used during development covers each module.

## Licence

MIT — see [`LICENSE`](LICENSE). Bundled third-party components keep their own licences — see [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
