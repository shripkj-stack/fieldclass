# Writes the published datasets used by the R reference cases to validation/datasets/r/ as CSV files,
# so the test data can be opened without R. Run from validation/datasets:  Rscript make_r_datasets.R
# The vegan datasets (BCI, dune, dune.env, mite, mite.xy, varespec, varechem) are not copied: load them in R with
# data(<name>, package = "vegan").
suppressPackageStartupMessages({ library(metadat); library(lme4) })
out <- function(d, name) write.csv(d, file.path("r", paste0(name, ".csv")), row.names = FALSE, na = "")
data(dat.bcg, dat.normand1999, dat.hackshaw1998, dat.konstantopoulos2011, dat.assink2016, package = "metadat")
out(dat.bcg, "dat.bcg"); out(dat.normand1999, "dat.normand1999"); out(dat.hackshaw1998, "dat.hackshaw1998")
out(dat.konstantopoulos2011, "dat.konstantopoulos2011"); out(dat.assink2016, "dat.assink2016")
out(lme4::sleepstudy, "sleepstudy"); out(lme4::cbpp, "cbpp"); out(lme4::grouseticks, "grouseticks")
for (n in c("PlantGrowth", "InsectSprays", "chickwts", "airquality", "cars", "iris", "mtcars")) out(get(n, "package:datasets"), n)
out(as.data.frame(ChickWeight), "ChickWeight"); out(as.data.frame(HairEyeColor), "HairEyeColor")
cat("written:", length(list.files("r")), "files\n")
