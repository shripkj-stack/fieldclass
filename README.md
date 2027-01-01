<img src="docs/logo.svg" alt="FieldClass logo" width="96" align="right">

# FieldClass: Biology Research & Teaching

**A private, offline workspace for biology research and teaching — in a single HTML file.**

*FieldClass* (formerly *Biology Research & Teaching Desktop*) is named for the two places it serves: research in the field and teaching in class. It is not connected with FieldClass AI or Fieldglass.

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24728987.svg)](https://doi.org/10.5281/zenodo.24728987) ![version](https://img.shields.io/badge/version-2.4-blue) ![licence](https://img.shields.io/badge/licence-MIT-green) [![validation](https://github.com/shripkj-stack/fieldclass/actions/workflows/validate.yml/badge.svg)](https://github.com/shripkj-stack/fieldclass/actions/workflows/validate.yml) [![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/shripkj-stack/fieldclass/badge)](https://scorecard.dev/viewer/?uri=github.com/shripkj-stack/fieldclass) ![validated](https://img.shields.io/badge/validated%20against%20R-3116%2F3116%20checks-brightgreen) [![video tutorials](https://img.shields.io/badge/YouTube-video%20tutorials-red?logo=youtube)](https://www.youtube.com/playlist?list=PLO2b0mnKBkYE) [![OpenSSF Baseline](https://www.bestpractices.dev/projects/18966/baseline)](https://www.bestpractices.dev/projects/18966)

A single-file, offline web application for biology research and teaching: statistics (t-tests, ANOVA and GLMs, including zero-inflated and hurdle count models, to generalised linear mixed models with random slopes, power analysis) with a guided test choice, meta-analysis (including multilevel models for several effect sizes per study), community ecology (diversity, rarefaction and extrapolation with Hill numbers, cluster analysis, NMDS, PERMANOVA, indicator species, CCA and RDA, beta-diversity partitioning), field-ecology methods including distance sampling, behaviour recording and analysis, occupancy with imperfect detection, Cormack–Jolly–Seber survival with goodness-of-fit tests and Jolly–Seber population size, dose–response (LC50), survival curves, circular statistics, data visualisation (histograms, scatter plots, line graphs, correlation matrices, heatmaps and more), systematic-review tools (two-reviewer screening, PRISMA 2020, risk of bias with RoB 2, ROBINS-I, SYRCLE and the CEE tool, GRADE certainty, and a reproducibility package with provenance, audit trail and analysis scripts), a question bank with exam papers and student quizzes, and PDF tools. All data stay on the user's computer. Calculations are validated against R (3116 checks in 650 reference cases, including hard cases such as missing values, ties, tiny samples and singular fits), the guided test choice is checked on standard study designs, implausible results are flagged, and every analysis can be exported as an R script that re-runs it and confirms that R gives the same numbers.

Author: **Pathik Kr Jana** ([ORCID 0000-0002-8721-3249](https://orcid.org/0000-0002-8721-3249)), Department of Zoology, Debra Thana Sahid Kshudiram Smriti Mahavidyalaya, West Bengal, India.

![FieldClass home dashboard](docs/screenshot.png)

## User guide

The guide is built into the app (**📖 Help** in the top bar) and is also available here: [**User guide (PDF)**](docs/FieldClass_user_guide.pdf) · [online version](docs/USER_GUIDE.md).

## Video tutorials

Short narrated tutorials on the [**FieldClass YouTube channel**](https://www.youtube.com/@FieldClass), all in one playlist: [**FieldClass tutorials**](https://www.youtube.com/playlist?list=PLO2b0mnKBkYE). From version 1.46, FieldClass links to them itself: a **▶ Video** button appears in the top bar on pages that have a tutorial, and the guide has a *Video tutorials* chapter.

**News of new versions and short tips:** follow the [**FieldClass channel on WhatsApp**](https://whatsapp.com/channel/0029Vb9TvfGGehEPOzVdm31r).

| # | Video | Length |
|---|---|---|
| 1 | [FieldClass in 3 minutes: an overview of the whole app](https://youtu.be/Lvbu7LDZWoA) | 2:40 |
| 2 | [Getting started: download, back up and open from your desktop](https://youtu.be/VmqKOH0DvGo) | 2:41 |
| 4 | [Species diversity indices and comparing communities (Shannon, Simpson, Hutcheson's t, similarity)](https://youtu.be/RmQq1QQqL3A) | 3:10 |
| 5 | [Mark–recapture: population size and survival (Lincoln–Petersen, Schnabel, Cormack–Jolly–Seber, POPAN)](https://youtu.be/XBDlxNWAxBw) | 3:22 |
| 6 | [LC50 from a dose–response bioassay (probit analysis, Abbott's correction, fiducial limits)](https://youtu.be/MmTU1iuHHrU) | 2:26 |
| 7 | [GLMs and zero-inflated counts (Poisson, negative binomial, zero-inflated and hurdle models)](https://youtu.be/0Ca5d099gpc) | 3:02 |
| 8 | [From result to paper: R script, Methods text and validation against R](https://youtu.be/EellQ23JNqk) | 2:13 |
| 9 | [Exam papers and offline student quizzes (English, Bengali or bilingual)](https://youtu.be/HABzwpMZ6tY) | 3:38 |
| 10 | [Systematic reviews: fast screening, two reviewers (Cohen's kappa) and multilevel meta-analysis](https://youtu.be/IlUYxs-_WKI) | 3:30 |
| 11 | [Paste data from Excel into FieldClass: t-test, ANOVA and chi-square without typing](https://youtu.be/l0cS7jkQxyY) | 2:28 |
| 12 | [Digital blackboard and presentations for teachers: import PDF, zoom, present, save](https://youtu.be/AQta8DUGECc) | 3:22 |
| 13 | [Literature review step by step: import, screening, PRISMA, meta-analysis and citations](https://youtu.be/ALt5p8HqV_A) | 3:04 |
| 14 | [Repeat your statistics on new data: Excel import, Analysis history and recipes](https://youtu.be/qrxpQk45o3c) | 4:40 |
| 15 | [Cox regression step by step: hazard ratios from an Excel file](https://youtu.be/eTP5w-HtfT4) | 3:59 |
| 16 | [Home range from GPS positions: kernel, MCP and overlap](https://youtu.be/fInlnHVYZyQ) | 3:55 |
| 17 | [Point pattern analysis: Ripley’s K and Clark–Evans, step by step](https://youtu.be/YgoNv9p208k) | 3:41 |
| 18 | [Spatial autocorrelation and Moran’s I, step by step](https://youtu.be/4jOmSedlOGY) | 3:41 |
| 19 | [Black out names in a PDF or screenshot, and lock it with a password, step by step](https://youtu.be/V2xbA92kYYo) | 3:18 |
| 20 | [Never lose your work: settings and backup in FieldClass, step by step](https://youtu.be/w-a8KRmV8RA) | 3:29 |
| 21 | [How to review a statistical method in FieldClass, step by step (for statisticians and ecologists)](https://youtu.be/LDOJWQqeKME) | 3:28 |
| 22 | [Which statistical test should I use? t-test, ANOVA, paired test and chi-square, step by step](https://youtu.be/1DhdgjKRP5o) | 4:14 |

The videos are screen recordings of FieldClass with its built-in example data (video 9 uses a demo course, question bank and simulated class results; video 10 uses invented references and effect sizes); the narration uses an AI-generated voice.

## How to get FieldClass

**Use it in the browser, or install it as an app:** open **[shripkj-stack.github.io/fieldclass](https://shripkj-stack.github.io/fieldclass/)** on a computer, a phone or a tablet. After the first visit it also works without internet. To install it, use the install icon of Chrome or Edge, *Install app* in the menu of Chrome on Android, or *Share → Add to Home Screen* in Safari on iPhone and iPad.

**Or keep it as a file,** for example for a USB drive, for confidential work, or for a computer that is never online: follow the steps below. The web app and the file have separate workspaces; move your work with a backup.

1. **Download:** click **[Download FieldClass (latest version)](https://github.com/shripkj-stack/fieldclass/releases/latest/download/fieldclass.html)**. The file (about 7 MB) is saved to your Downloads folder.
   *Or* open the [Releases page](https://github.com/shripkj-stack/fieldclass/releases), choose a version and click `fieldclass.html` under **Assets**.
2. **Move it** somewhere permanent, e.g. Documents. Always open it from the same place: your work is stored in the browser for that file location.
3. **Open it** by double-clicking. It opens in your browser (Chrome or Edge recommended; Firefox also works). No installation, no account and no internet needed.
4. **Back up your work:** use *Settings & Backup → Download backup* regularly, or set up automatic backups (optionally to a second folder on another drive).
5. **On a phone:** download the file, then open it from the Files app in Chrome. The menu is behind the ☰ button. The web app above is easier on a phone. (Hosting it yourself? Use an address with nothing else on it: see *Using FieldClass from a web address* in the [user guide](docs/USER_GUIDE.md).)
6. **To update:** open *Update & install* in the side menu (from version 1.82), or download the new version and replace the old file in the same place. Your workspace stays.

**Prefer to watch?** The [Getting started video](https://youtu.be/VmqKOH0DvGo) (3 minutes) shows these steps.

**Archived, citable copy:** open [doi.org/10.5281/zenodo.24728987](https://doi.org/10.5281/zenodo.24728987), download the zip under **Files**, unzip it and open `fieldclass.html`.

> Tip: clicking `fieldclass.html` in the file list above shows its code instead of downloading it. Use the download link instead.

## Privacy

Everything runs in your browser. Workspaces are stored in the browser on your computer (IndexedDB, with a local backup option) and are **never uploaded**. Backup files can optionally be encrypted with a password (AES-256-GCM, key derived with PBKDF2-SHA-256, 600,000 iterations, in the browser's Web Crypto). The app makes no network requests, except optional ones you start yourself or switch on: looking for a new version of FieldClass in its GitHub releases, and installing the OCR engine or component updates from the public npm registry with integrity checks. The opinion form opens a Google Form in a new tab only when you click *Send online*, and your answers are sent only when you submit it there. The AI question tool only builds instructions for you to copy into an assistant of your choice; the app itself sends nothing.

The browser enforces this: `fieldclass.html` carries a **Content Security Policy** that allows network connections only to the npm registry and to the releases of this repository on GitHub, and blocks forms, remote images and embedded pages. Attached web pages and SVG files are downloaded rather than opened inside the app. **Erase everything** (Settings & Backup) removes every trace of FieldClass from the browser, including safety copies, attached files and your profile; a warning appears if the app is ever served over plain `http://`.

## What it does

- **Statistics Lab** — a page for each test, with the finding in one sentence, a chart of every value and a table of the numbers: descriptive statistics, t-tests, Mann–Whitney, paired tests, Wilcoxon signed-rank, Pearson/Spearman correlation, simple linear regression, one-way ANOVA with Tukey HSD, Kruskal–Wallis, Friedman, chi-square, Fisher’s exact test, goodness of fit and exact binomial test, Shapiro–Wilk and Brown–Forsythe checks; journal-ready group comparison charts with significance letters (Tukey, Games–Howell, Dunn) exported as SVG, PNG or TIFF at 300–600 dpi.
- **Data visualisation** — histograms (R’s Sturges, Scott or Freedman–Diaconis bins), violin and density plots, scatter plots with fitted lines and confidence bands, line graphs with error bars, bar charts of counts, normal Q–Q plots, correlation matrices with adjusted significance stars, and heatmaps with hierarchical clustering; journal widths, SVG, PNG or TIFF at 300–600 dpi, a figure legend, the numbers behind each chart, and an R (ggplot2) script that redraws it.
- **Linear models & GLMs, power analysis** — two-way ANOVA, ANCOVA, Poisson/negative binomial/binomial GLMs with marginal means; sample size and power for t-tests, ANOVA, proportions and correlation.
- **Mixed models** — linear and generalised linear mixed models (Gaussian, Poisson, negative binomial, binomial) with crossed or nested random intercepts, offsets, interactions, Nakagawa R², likelihood-ratio tests, simulated-residual checks (DHARMa approach) and AICc model selection with Akaike weights.
- **Meta-Analysis Studio** — effect-size calculation, fixed/DL/REML models with (modified) Knapp–Hartung, heterogeneity, subgroups, meta-regression, leave-one-out, Egger tests, trim-and-fill, forest and funnel plots.
- **Data sheets** — a designer for 16 study types that produces Excel workbooks with drop-downs, range checks, help messages, data dictionary, metadata and randomised experimental layouts (optionally refined by an AI); filled workbooks import back with their rules.
- **Choosing a test** — a guide that asks about the study design, checks normality (Shapiro–Wilk), equal variances (Brown–Forsythe), outliers and expected counts, recommends the test with reasons and opens it with the data.
- **Community ecology** — diversity indices, Chao1/ACE, rarefaction, rarefaction and extrapolation with Hill numbers (q = 0, 1, 2) by sample size and by sample coverage with bootstrap confidence intervals (iNEXT method), Hutcheson's t, similarity indices, incidence-based richness estimators and species accumulation, cluster analysis, NMDS, PCoA, PCA, PERMANOVA, ANOSIM, PERMDISP and environmental fitting.
- **Field methods** — resource selection and niche breadth/overlap, dispersion indices, mark–recapture, life tables, growth rates, length–weight relationships, IVI and point-centred quarter, degree-days, laboratory and unit calculators.
- **Bioassays, survival and behaviour** — LC50/LD50 by probit or logit with Abbott's correction and fiducial limits; Kaplan–Meier curves and log-rank tests; Cox regression with several factors; home ranges (polygons, kernels, overlap); point patterns (Ripley’s K, Clark–Evans) and spatial autocorrelation (Moran’s I, correlogram); circular statistics for activity times and directions; Mantel test for distance decay.
- **Research Hub** — projects (each saved to its own folders for data, papers, manuscripts, results and reproducibility), literature with the PDFs of papers, title/abstract screening (one or two reviewers, with agreement statistics), data extraction, PRISMA 2020 flow diagrams and checklist.
- **Project workflow** — one page for each study: question, data or evidence, analysis, result and report, with what is in place and what needs a look; results inserted into a manuscript stay linked to their analysis and are flagged when a re-run gives different numbers; a Quarto report repeats every analysis of the project in R.
- **Files for other programs, made offline** — Frictionless Data Package (in and out), Darwin Core Archive for GBIF, CSL-JSON (in and out), Moodle XML, QTI 2.1, RO-Crate metadata, and a [JSON Schema](docs/schema/fieldclass-workspace.schema.json) of the backup file.
- **Data Laboratory and Data Quality** — datasets, validation rules, CSV and Excel import/export.
- **Teaching Studio** — a syllabus manager (programme → semester → course → unit → topic → subtopic, course and programme outcomes with CO–PO mapping, syllabus versions, import from PDF, Word or Excel), a lecture planner (automatic planning around holidays, objectives, methods and aids, lesson plans, progress reports with pace and outcome coverage), a study material generator with an academic-depth selector (school, undergraduate, postgraduate, research scholar; Word and PDF), a presentation builder (import of PowerPoint, PDF, Word and text; diagrams and flowcharts, pictures, discussion questions; free placing of text and pictures; a presenter view with notes, timer and a window for the projector, pen and pointer; editable PowerPoint and PDF export), a diagram and infographic studio (biological processes, cycles, scientific flowcharts, labelled illustrations, experimental procedures, comparative charts, concept maps, A3 posters and practical-class infographics; PNG at 300 dpi, SVG, PDF or straight onto a slide), a full-screen blackboard for touch screens and online classes (pen, shapes, graph paper, pages, writing on pictures and PDF files, saving as PDF), a resource library in which every item is linked to its course and topics, question coverage, schedule, a question bank with Bloom's levels, usage history and AI-assisted question creation, exam paper builder with Bengali/bilingual printing and Word export, and offline student quizzes with item analysis.
- **Document Studio** — merge, split, compress and edit PDFs; handouts with several slides on a sheet, and booklets; black out names in PDFs and screenshots so that they are really gone; passwords (AES-256); offline OCR.
- **Distance sampling** — density of animals from line or point transects, with three detection functions, a chart of the fit and a 95% interval.
- **Matrix population models** — growth rate, generation time, which stage matters most, good and bad years, risk of decline.
- **Functional response** — how much an animal eats as more food is offered (types I, II and III), with comparison of groups.
- **Enzyme kinetics** — Vmax and Km by nonlinear regression, Hill curve, and competitive, non-competitive, uncompetitive and mixed inhibition.
- **Growth curves** — von Bertalanffy, Gompertz and logistic, with profile intervals and tests between groups.
- **Water quality from invertebrates** — CPCB saprobic score (India), BMWP and ASPT (Britain), family biotic index (North America), and EPT families.
- **Interaction networks** — specialisation and nestedness of the links between two groups of species, compared with chance.
- **Repeated counts** — number of animals from counts repeated at the same sites, allowing for those missed, with a warning when the estimate cannot be trusted.
- **Functional diversity** — how different the species of a site are in their traits, compared with chance.
- **Behaviour** — a recorder for focal observations that works offline on a phone, time budgets with the animal as the unit, and tests of behavioural sequences.
- **Occupancy, survival of marked animals, indicator species, CCA/RDA and random slopes** — single-season occupancy with imperfect detection, Cormack–Jolly–Seber survival, IndVal and SIMPER, constrained ordination with permutation tests, and correlated random slopes in mixed models.
- **Population size, goodness of fit, beta diversity and counts with many zeros** — Jolly–Seber (POPAN) superpopulation size, numbers present and arrivals; U-CARE goodness-of-fit tests and ĉ for survival models (QAICc, inflated SEs); turnover and nestedness components of beta diversity; zero-inflated and hurdle Poisson and negative binomial models compared by AIC.
- **Example data** — every tool has a *Use example data* button, and **⤓ Example data (Excel)** downloads all the examples as one workbook with the expected results ([`examples/FieldClass_example_data.xlsx`](examples/FieldClass_example_data.xlsx)) — ready-made practice exercises for students. Two small files to practise recipes: [`Tree seedlings 2025.xlsx`](examples/Tree%20seedlings%202025.xlsx) and [`Tree seedlings 2026.xlsx`](examples/Tree%20seedlings%202026.xlsx) (invented data).
- **Reproducibility** — every analysis has **R script** (re-runs it in R and checks the numbers) and **Methods text** (a methods paragraph with references).
- **Workspace search** (Ctrl+K) across everything.
- **Your profile** — your name, title and photo: the Home Dashboard greets you by name, and new title slides, exam papers and quizzes can carry your name and institution.
- **Safe by design** — Recently deleted bin with Undo, backup restore with preview and merge, automatic safety copies, automatic backups to one or two folders (for example a second drive, USB stick or cloud-synced folder); optional password-protected backups (AES-256-GCM); a backup status indicator; one-click recovery of an empty workspace from the newest backup; dark mode.

## Validation

The calculations are checked against R (R version 4.3.3 (2024-02-29); metafor, vegan, lme4, lmerTest, glmmTMB, performance, survival, MASS, car, emmeans, circular, pscl, clubSandwich, psych and others): **3116 of 3116 reference values agree** (650 cases, 303 of them hard cases: missing values, ties, zeros, tiny and unbalanced samples, singular fits, refusals), and the check can be re-run inside the app (*Statistical Validation*). Every analysis can also be exported as an R script that re-runs it and confirms the result; GitHub Actions runs all of them in R on every change. Beyond the numbers, each of the 88 methods has a card (specification, assumptions, cases, review) in a method registry, the guided test choice is checked on 49 study designs, 57 plausibility checks flag results that are biologically implausible, and simulation studies of 12 methods (Type I error, power, bias, interval coverage) run in CI. Review packets for the ten most-used methods are ready for independent reviewers. See [`validation/`](validation) and [`examples/r-scripts/`](examples/r-scripts).

## How to cite

Please cite FieldClass with its all-versions DOI (see [`CITATION.cff`](CITATION.cff); GitHub's *Cite this repository* button gives APA and BibTeX) and state the version you used. Each version also has its own DOI, listed on the [Zenodo record](https://doi.org/10.5281/zenodo.24728987).

> Jana, P.K. (2026) *FieldClass: an offline workspace for biology research and teaching* (version 2.4) [Software]. Zenodo. https://doi.org/10.5281/zenodo.24728987

Source code: https://github.com/shripkj-stack/fieldclass

Also cite the original methods and, if you report R results, R and the R packages — the app's **Methods text** button lists them for each analysis.

## Development and contributing

Developed by P.K. Jana with AI assistance (Anthropic's Claude) for code writing and testing. Every statistical method is checked against established R packages as described above.

- **Source code:** `fieldclass.html` is built from readable source files in [`src/`](src) — ten topic folders (research, meta-analysis, statistics, biology, data, teaching, documents…), each with its calculations kept apart in an `engine/` folder — with `python tools/build.py`, which simply joins them, so the built file is exactly the sum of its sources. Every function is defined once, the workspace's records are described in one place, messages and dialogs share one set of helpers, and colours come from shared design tokens. [docs/DEVELOPING.md](docs/DEVELOPING.md) explains the layout and how to change it.
- **Automated checks:** on every change, GitHub Actions checks that `fieldclass.html` matches `src/` and that the source keeps its rules (one definition per function, calculations separate from the page, colour tokens, recorded third-party code); runs the full validation suite against the R reference values twice — from the calculation files alone in Node, and inside the app in a headless browser; and runs 271 browser tests of the features in Chromium, most of them also in Firefox and Safari's WebKit — backups and their encryption, recovery, safeguards, messages, charts, Teaching Studio, every page on a desktop, a phone and in dark mode, HTML injection and WCAG accessibility ([`tests/`](tests), see [docs/DEVELOPING.md](docs/DEVELOPING.md)).
- **Found a problem or a result that differs from R?** Please [open an issue](https://github.com/shripkj-stack/fieldclass/issues/new/choose) — there is a template for each case.
- **Want to contribute?** See [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).

## Licence

MIT — see [`LICENSE`](LICENSE). Bundled third-party components keep their own licences — see [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
