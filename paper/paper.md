---
title: 'FieldClass: an offline, R-validated workspace for biology research and teaching'
tags:
  - JavaScript
  - biology
  - ecology
  - statistics
  - teaching
  - reproducibility
  - offline
authors:
  - name: Pathik Kr Jana
    orcid: 0000-0002-8721-3249
    corresponding: true
    affiliation: 1
affiliations:
  - index: 1
    name: Department of Zoology, Debra Thana Sahid Kshudiram Smriti Mahavidyalaya, Debra, Paschim Medinipur, West Bengal, India
date: 3 December 2026
bibliography: paper.bib
---

# Summary

FieldClass is a free, open-source workspace for the everyday data work of
biologists who collect data in the field or the laboratory and teach
undergraduate and postgraduate students. It is a single HTML file that runs in
any modern web browser, on a computer or a phone, with no installation, no
account and no internet connection. All data stay in the user's browser.

The workspace covers the path from planning a study to reporting it. A
data-sheet designer turns a description of a study (for example a bioassay,
transect survey or factorial experiment) into a validated Excel workbook, and
a Data Laboratory checks and cleans the returned data. Analyses range from
t-tests, ANOVA and non-parametric tests (with a guided choice of test) through
linear and generalised linear models, mixed models and meta-analysis to
methods specific to ecology and entomology: diversity indices, rarefaction and
extrapolation with Hill numbers, ordination, mark–recapture, dose–response
(LC50) analysis, survival curves, circular statistics for activity times, and
the Mantel test. Power analysis supports the planning of replication. For
teaching, FieldClass includes a question bank, an exam-paper builder and
offline quiz files for students.

Every calculation is checked against R [@RCore]: the software ships with 1065
reference values from 208 test cases computed with R and established packages,
and any user can re-run this comparison offline. Each analysis can also be
exported as an R script that repeats it and reports whether R obtains the same
numbers.

# Statement of need

Statistical practice in ecology has moved towards R and towards more complex
models [@Touchon2016; @Lai2019], but training has not kept pace: many
early-career ecologists report insufficient quantitative preparation
[@Barraquand2014], and doctoral curricula often lag behind the methods used in
published work [@Touchon2016]. The gap is wider in colleges with limited
computing support, where students and staff may share laboratory computers on
which software cannot be installed, rely on phones, or work at field stations
with poor connectivity. In these settings analyses are often done in
spreadsheets, with errors in data organisation and in the choice of test that
are hard to detect later [@Broman2018; @Wilson2017].

FieldClass is designed for these users: field and laboratory biologists,
teachers and students who need correct, citable analyses but are not (yet) R
programmers. It aims to (1) make good practice the easy path — well-structured
data sheets, an explained choice of test with assumption checks, and model
diagnostics; (2) make every result verifiable, through the built-in validation
against R and the exported R scripts, which also serve as a bridge for
learning R; and (3) keep teaching and research material in one private,
portable workspace.

# State of the field

R [@RCore] and its packages provide the reference implementations of nearly
all methods in FieldClass — for example iNEXT for Hill-number rarefaction
[@Hsieh2016; @Chao2014], vegan for community ecology [@vegan], metafor for
meta-analysis [@Viechtbauer2010], lme4 and glmmTMB for mixed models
[@Bates2015; @Brooks2017], car and emmeans for model tests and marginal means
[@Fox2019; @emmeans] — but require programming. Graphical front-ends to R such
as jamovi [@jamovi] and JASP [@JASP] are open source, run locally and are
excellent for general statistics teaching; they require installation, and
methods common in field biology (LC50 by probit analysis with fiducial limits
[@Finney1971], Hill-number extrapolation, circular statistics, mark–recapture)
are absent or available only through add-on modules. PAST [@Hammer2001] covers
much of ecology but is closed-source Windows/macOS freeware.

We chose to build a separate tool rather than contribute modules to an
existing one because the defining requirements — a single file that runs
without installation on locked-down or mobile devices, works fully offline,
and combines analysis with data-sheet design and teaching tools — cannot be met
by a plug-in to a desktop application. To avoid creating a parallel, unchecked
implementation, FieldClass treats R as the reference: its numerical results
are validated against R, and its R exports let users move to R when they need
more.

# Software design

FieldClass is written in plain JavaScript, HTML and CSS without a framework or
build-time dependencies, and is distributed as one self-contained HTML file
(about 4 MB). Bundled third-party components (pdf.js, pdf-lib, SheetJS and a
Bengali font) are listed with their licences in the repository. The workspace
is stored in the browser's IndexedDB with a local-storage mirror, and can be
saved and restored as a JSON backup; the program makes no network requests.

The statistical engines are independent JavaScript implementations of the
published algorithms (e.g. iterative weighted least squares for generalised
linear models, Laplace approximation for generalised linear mixed models,
Hill-number estimators, Fieller limits for lethal concentrations). Accuracy is
enforced by a validation layer (\autoref{fig:dose}): an R script, distributed
with the software, computes reference values for 208 cases using base R and
packages including metafor, vegan, lme4, glmmTMB, survival, MASS, car, emmeans
and circular; the JSON output is embedded in the application, and the
Statistical Validation page recomputes every value with the same functions the
user interface calls and compares them within stated tolerances. The full validation suite also runs in continuous integration, in a
headless browser, on every change to the repository.
Exported R scripts embed the user's data, the analysis code and the values
FieldClass obtained, and print a check of each value when run.

The main trade-off of the single-file design is that the source is one large
file rather than a package of modules; in exchange, distribution, archiving
and use on restricted devices are trivial, and the version a reader cites is
exactly the file they can open.

![Dose–response analysis in FieldClass: probit regression with Abbott's correction for control mortality, lethal concentrations with fiducial limits, and the fitted curve. The same values are reproduced by the exported R script.\label{fig:dose}](figure1.png){width="100%"}

# Research impact statement

FieldClass was released publicly in late 2026 under the MIT licence and is
archived on Zenodo (doi:10.5281/zenodo.24728987). Its validation suite makes
its numerical claims checkable by any reader. [TO COMPLETE BY THE AUTHOR BEFORE
SUBMISSION: concrete evidence of use — e.g. the courses and number of students
who have used it at Debra Thana Sahid Kshudiram Smriti Mahavidyalaya, research
projects or theses whose analyses used it, publications citing it, download or
Zenodo view counts, and feedback from other institutions.] Its near-term
significance lies in making validated analyses of field data — including
methods such as LC50 estimation and Hill-number rarefaction that are routine in
entomology and ecology but rarely available outside R — accessible to students
and researchers working without programming experience or reliable internet
access.

# AI usage disclosure

Generative AI was used extensively. The source code of FieldClass, its user
guide and documentation, the R validation scripts and a first draft of this
paper were produced with Anthropic's Claude [TO CONFIRM BY THE AUTHOR: list all
models and versions used during development, e.g. Claude Opus 5.5], through
the Claude application, working from the author's specifications. The author
defined the scope and requirements of every module, made the design decisions
(including the offline single-file architecture and the validation-against-R
approach), reviewed and tested the outputs, and checked results independently
in R (for example, reproducing the Hill-number rarefaction results with the
iNEXT package in RStudio). Correctness does not rest on the AI: all numerical
methods are verified against R reference implementations, and the comparison
is reproducible by anyone from the files in the repository. The author takes
full responsibility for the software and this paper.

# Acknowledgements

[TO COMPLETE BY THE AUTHOR: colleagues and students who tested FieldClass.]
This work received no specific funding.

# References
