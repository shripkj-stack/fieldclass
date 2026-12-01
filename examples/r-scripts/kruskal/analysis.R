# Kruskal–Wallis rank-sum test
# R script exported from FieldClass v1.31 on 2026-12-01.
# It repeats the analysis with base R only and then compares R's results with the app's.
#
# The data are written into the script, so it runs on its own (in RStudio: open it and click Source).

y <- c(12, 13, 15, 14, 18, 17, 19, 20, 21, 10, 11, 12, 9, 12)
group <- factor(rep(c("A", "B", "C"),
                   times = c(4, 5, 5)), levels = c("A", "B", "C"))
d <- data.frame(group, y)
kw <- kruskal.test(y ~ group, data = d)
print(kw)
eps2 <- unname(kw$statistic) / (nrow(d) - 1)
cat(sprintf("epsilon^2 = %.4f\n", eps2))

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("H (chi-squared)", kw$statistic, 11.181152993348123)
brtd_check("df", kw$parameter, 2)
brtd_check("p", kw$p.value, 0.003732875254092594, 0.000001)
brtd_check("epsilon squared", eps2, 0.8600886917960094)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- character(0)
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Differences among the 3 groups (n = 4, 5, 5) were tested with the Kruskal–Wallis rank-sum test
# with tie correction (Kruskal & Wallis 1952); the effect size is ε² = H/(n − 1). Analyses were
# carried out in FieldClass v1.31 (Jana 2026). All reported values can be reproduced with the R
# script exported from the app, which uses R (R Core Team 2024).
#
# References
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.31 [software]. https://github.com/shripkj-stack/fieldclass
# Kruskal, W.H. & Wallis, W.A. (1952) Use of ranks in one-criterion variance analysis. Journal of
# the American Statistical Association 47: 583–621.
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
#
# Citation entries from R: citation()
