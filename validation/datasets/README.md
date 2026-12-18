# Test datasets

These are the data behind FieldClass's validation. They can be opened in any spreadsheet program or in R, so anyone can repeat
a check without the app. All of them are also written into the validation files (`../fieldclass_reference.json`,
`../fieldclass_reference_edge.json`, `../scenarios.json`); the copies here are for reading and reuse.

| Folder or file | What it holds | Made by |
|---|---|---|
| `r/` | Published datasets used by the R reference cases (table below) | `Rscript make_r_datasets.R` (run in this folder) |
| `scenarios/` | The data of each design scenario of the methodological validation, one file per scenario (`<id>.csv`, ids as in `../scenarios.json`) | `python3 tools/datasets.py` |
| `edge_cases.csv` | The inputs of every hard case (missing values, ties, zeros, tiny or unbalanced samples, singular fits…), one value per row: `case`, `input`, `index`, `value` | `python3 tools/datasets.py` |

CI checks that the generated files are up to date (`python3 tools/datasets.py --check`) and that `make_r_datasets.R` still
writes the same files.

## Published datasets (`r/`)

Each is copied unchanged from the R package named. Cite the original source when you reuse a dataset; the licences are those of the packages.

| File | Source | Original reference | Licence |
|---|---|---|---|
| `dat.bcg` | metadat | Colditz GA et al. (1994) Efficacy of BCG vaccine in the prevention of tuberculosis. JAMA 271: 698–702 | GPL (≥ 2) |
| `dat.normand1999` | metadat | Normand S-LT (1999) Meta-analysis: formulating, evaluating, combining, and reporting. Stat Med 18: 321–359 | GPL (≥ 2) |
| `dat.hackshaw1998` | metadat | Hackshaw AK, Law MR, Wald NJ (1997) The accumulated evidence on lung cancer and environmental tobacco smoke. BMJ 315: 980–988 | GPL (≥ 2) |
| `dat.konstantopoulos2011` | metadat | Konstantopoulos S (2011) Fixed effects and variance components estimation in three-level meta-analysis. Res Synth Methods 2: 61–76 | GPL (≥ 2) |
| `dat.assink2016` | metadat | Assink M, Wibbelink CJM (2016) Fitting three-level meta-analytic models in R. Quant Methods Psychol 12: 154–174 | GPL (≥ 2) |
| `sleepstudy` | lme4 | Belenky G et al. (2003) Patterns of performance degradation and restoration during sleep restriction. J Sleep Res 12: 1–12 | GPL (≥ 2) |
| `cbpp` | lme4 | Lesnoff M et al. (2004) Within-herd spread of contagious bovine pleuropneumonia in Ethiopian highlands. Prev Vet Med 64: 27–40 | GPL (≥ 2) |
| `grouseticks` | lme4 | Elston DA et al. (2001) Analysis of aggregation, a worked example: numbers of ticks on red grouse chicks. Parasitology 122: 563–569 | GPL (≥ 2) |
| `PlantGrowth` | R datasets | Dobson AJ (1983) An Introduction to Statistical Modelling. Chapman & Hall | Part of R (GPL 2) |
| `InsectSprays` | R datasets | Beall G (1942) The transformation of data from entomological field experiments. Biometrika 32: 243–262 | Part of R (GPL 2) |
| `chickwts` | R datasets | Anonymous (1948) Biometrika 35: 214 | Part of R (GPL 2) |
| `ChickWeight` | R datasets | Crowder MJ, Hand DJ (1990) Analysis of Repeated Measures. Chapman & Hall | Part of R (GPL 2) |
| `airquality` | R datasets | New York State Department of Conservation and National Weather Service, 1973 (Chambers JM et al. 1983 Graphical Methods for Data Analysis) | Part of R (GPL 2) |
| `cars` | R datasets | Ezekiel M (1930) Methods of Correlation Analysis. Wiley | Part of R (GPL 2) |
| `iris` | R datasets | Anderson E (1935) Bull Am Iris Soc 59: 2–5; Fisher RA (1936) Ann Eugen 7: 179–188 | Part of R (GPL 2) |
| `mtcars` | R datasets | Henderson HV, Velleman PF (1981) Building multiple regression models interactively. Biometrics 37: 391–411 | Part of R (GPL 2) |
| `HairEyeColor` | R datasets | Snee RD (1974) Graphical display of two-way contingency tables. Am Stat 28: 9–12 | Part of R (GPL 2) |

The vegan datasets used by the ecology cases (`BCI`, `dune`, `dune.env`, `mite`, `mite.xy`, `varespec`, `varechem`) are not copied;
load them in R with `data(<name>, package = "vegan")` (vegan, GPL-2).

## Generated data

The scenario and edge-case data were made for FieldClass (normal scores from `qnorm(ppoints(n))`, rounded, so they are
exactly reproducible; small hand-made samples for the edge cases) and are under the project's MIT licence.
