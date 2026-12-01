# Welch two-sample t-test
# R script exported from FieldClass v1.33 on 2026-12-01.
# It repeats the analysis with base R only and then compares R's results with the app's.
#
# The data are written into the script, so it runs on its own (in RStudio: open it and click Source).

g1 <- c(12, 14, 16, 18, 13.5)
g2 <- c(10, 11, 13, 15, 9, 8)
tt <- t.test(g1, g2, var.equal = FALSE)
print(tt)
# Effect sizes (pooled SD as standardiser; Hedges' g with the exact small-sample correction)
n1 <- length(g1); n2 <- length(g2); df0 <- n1 + n2 - 2
sp <- sqrt(((n1 - 1) * var(g1) + (n2 - 1) * var(g2)) / df0)
d <- (mean(g1) - mean(g2)) / sp
J <- exp(lgamma(df0 / 2) - log(sqrt(df0 / 2)) - lgamma((df0 - 1) / 2)); g <- J * d
cat(sprintf("Cohen's d = %.4f; Hedges' g = %.4f\n", d, g))

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("t", tt$statistic, 2.4814151787549217)
brtd_check("df", tt$parameter, 8.924150865808464)
brtd_check("p (two-sided)", tt$p.value, 0.035120220878925766, 0.000001)
brtd_check("95% CI lower", tt$conf.int[1], 0.32255705646271826)
brtd_check("95% CI upper", tt$conf.int[2], 7.07744294353728)
brtd_check("Cohen's d", d, 1.4859557584696228)
brtd_check("Hedges' g", g, 1.357977657979947)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- character(0)
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# The two groups (n = 5 and 6) were compared with Welch’s two-sample t-test, which does not assume
# equal variances (Welch 1947). The effect size is Hedges’ g with the exact small-sample correction
# (Hedges 1981). Tests were two-sided with α = 0.05, and the 95% confidence interval of the
# difference in means is reported. Analyses were carried out in FieldClass v1.33 (Jana 2026). All
# reported values can be reproduced with the R script exported from the app, which uses R (R Core
# Team 2024).
#
# References
# Hedges, L.V. (1981) Distribution theory for Glass’s estimator of effect size and related
# estimators. Journal of Educational Statistics 6: 107–128.
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.33 [software]. Zenodo. https://doi.org/10.5281/zenodo.24728987
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
# Welch, B.L. (1947) The generalization of “Student’s” problem when several different population
# variances are involved. Biometrika 34: 28–35.
#
# Citation entries from R: citation()
