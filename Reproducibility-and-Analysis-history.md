# Reproducibility and Analysis history

## R script
After an analysis, **R script** saves a script with your data and settings. Open it in RStudio and click **Source**: it repeats the analysis with standard R packages and ends by comparing each key value with FieldClass, printing `MATCH` or `DIFFERS`, followed by a software sentence for your methods section.

If R reports that a package is missing, install it once, for example `install.packages("vegan")`.

## Methods text
Writes a methods paragraph that describes the analysis, its settings and the references to cite. Edit it to fit your paper, and check the R and package versions printed by the script.

## Analysis history
**Statistics Lab → Analysis history** keeps every analysis you run, from any module:

- when it ran and which **validated methods** it ran (the names used on the Statistical Validation page);
- the **data** it used and its **key results**;
- its **R script** and **methods text**, which you can download again later.

Running the same analysis again on the same data only updates its record. The history can be searched, filtered and downloaded as CSV or JSON, and it is part of your backups.

A **tamper-evident log** beside the history records each analysis that was added, changed or deleted. FieldClass can check that no record was altered later.

### Dataset versions
When the data came from a Data Laboratory dataset (through a page's dataset setting or **Load from a Data Laboratory dataset**), the record names the dataset and its **version**. A dataset gets a new version when an analysis uses it after its values have changed. The last 3 versions of each dataset keep a copy of the data.

### Is a result still current?
Each record shows where its data stand now:

| Mark | Meaning |
|---|---|
| ✅ Unchanged | the data are as the analysis used them |
| ⚠️ Changed since | the values have changed; running the analysis again would give different numbers |
| ✏️ Edited in the page | the data were loaded from a dataset, then edited before the run |
| 🗑️ Deleted | the dataset no longer exists |
| ⌨️ Typed or pasted | the data were typed into the page, not taken from a dataset |

For changed data, **Data as used** opens the data exactly as the analysis used them as a new dataset. Meta-analyses are checked in the same way against the effects in the Meta-Analysis Studio.

## Analysis plans
Write the planned test, its variables and its hypothesis before the analysis, and **lock** the plan. Later versions are kept beside the first one, so a reader can see what was planned and what was added.

## One report for a project
The **Project workflow** can export a Quarto report that repeats every analysis of a project in R.

## Systematic reviews
**Research Hub → Review reproducibility** documents a review so that others can check and repeat it, and exports one package with the original reference files, the library with provenance, the search strategies, all screening decisions and the analysis scripts.
