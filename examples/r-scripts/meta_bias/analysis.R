# Publication bias: Egger tests and trim-and-fill
# R script exported from FieldClass v1.31 on 2026-12-01.
# It repeats the analysis with R and the package metafor and then compares R's results with the app's.
#
# Files: keep this script in the same folder as effects.csv.
# In RStudio: Session > Set Working Directory > To Source File Location, then click Source.
#
# Packages (install once): install.packages(c("metafor"))
# For REML, the convergence threshold is tightened (metafor stops by default once tau^2 changes by less than 1e-5), so R reaches the same optimum as the app.

suppressPackageStartupMessages(library(metafor))

dat <- read.csv("effects.csv", fileEncoding = "UTF-8-BOM")
res <- rma(yi, vi, data = dat, method = "REML", level = 95, control = list(threshold = 1e-10, maxiter = 1000))
eg <- regtest(res, model = "rma", predictor = "sei")  # Egger test as meta-regression on SE
print(eg)
eg_lm <- regtest(res, model = "lm", predictor = "sei")  # classical Egger regression
print(eg_lm)
res0 <- rma(yi, vi, data = dat, method = "REML", level = 95, control = list(threshold = 1e-10, maxiter = 1000))  # trim-and-fill uses the model without Knapp-Hartung
tf <- trimfill(res0, estimator = "L0")
print(tf)
funnel(tf)

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("Egger (rma) test statistic", eg$zval, 0.9783702661788743)
brtd_check("Egger (rma) p", eg$pval, 0.327891228612602, 0.000001)
brtd_check("Egger (rma) limit estimate", eg$est, 0.03108495853694304)
brtd_check("Egger (lm) t", eg_lm$zval, 0.9096096937296763)
brtd_check("Egger (lm) p", eg_lm$pval, 0.3980939612813724, 0.000001)
brtd_check("Trim-and-fill: missing studies k0", tf$k0, 1)
brtd_check("Trim-and-fill: adjusted estimate", tf$b[1], 0.3029246493364906, 0.00001)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- c("metafor")
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Small-study effects were examined with Egger’s regression test (Egger et al. 1997), fitted both
# as a meta-regression with the standard error as moderator and in its classical
# weighted-regression form. The trim-and-fill method (Duval & Tweedie 2000; estimator L0, missing
# studies imputed on the left side) was used to estimate the effect after adjusting for funnel-plot
# asymmetry. Analyses were carried out in FieldClass v1.31 (Jana 2026). All reported values can be
# reproduced with the R script exported from the app, which uses R (R Core Team 2024) and the
# package metafor (Viechtbauer 2010).
#
# References
# Duval, S. & Tweedie, R. (2000) Trim and fill: a simple funnel-plot-based method of testing and
# adjusting for publication bias in meta-analysis. Biometrics 56: 455–463.
# Egger, M., Davey Smith, G., Schneider, M. & Minder, C. (1997) Bias in meta-analysis detected by a
# simple, graphical test. BMJ 315: 629–634.
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.31 [software]. https://github.com/shripkj-stack/fieldclass
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
# Viechtbauer, W. (2010) Conducting meta-analyses in R with the metafor package. Journal of
# Statistical Software 36(3): 1–48.
#
# Citation entries from R: citation(); citation("metafor")
