# Test choice: assumption checks
# R script exported from FieldClass v1.36 on 2026-12-02.
# It repeats the analysis with base R only and then compares R's results with the app's.
#
# The data are written into the script, so it runs on its own (in RStudio: open it and click Source).
# Recommended by the guide: Chi-square test of independence.

tab <- matrix(c(18, 7, 6, 14), nrow = 2, byrow = TRUE)
ex <- suppressWarnings(chisq.test(tab, correct = FALSE))$expected; print(round(ex, 3))
# Recommended test: Chi-square test of independence
print(chisq.test(tab, correct = FALSE))

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("Minimum expected count", min(ex), 9.333333333333334)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- character(0)
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Expected counts were checked before testing; association was tested with Pearson’s chi-square
# test (Pearson 1900). Analyses were carried out in FieldClass v1.36 (Jana 2026). All reported
# values can be reproduced with the R script exported from the app, which uses R (R Core Team
# 2024).
#
# References
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.36 [software]. Zenodo. https://doi.org/10.5281/zenodo.24728987
# Pearson, K. (1900) On the criterion that a given system of deviations from the probable in the
# case of a correlated system of variables is such that it can be reasonably supposed to have
# arisen from random sampling. Philosophical Magazine 50: 157–175.
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
#
# Citation entries from R: citation()
