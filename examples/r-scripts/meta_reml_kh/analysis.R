# Meta-analysis: random effects (REML) with Knapp-Hartung
# R script exported from FieldClass v1.31 on 2026-12-01.
# It repeats the analysis with R and the package metafor and then compares R's results with the app's.
#
# Files: keep this script in the same folder as effects.csv.
# In RStudio: Session > Set Working Directory > To Source File Location, then click Source.
#
# Packages (install once): install.packages(c("metafor"))
# "adhoc" in metafor is the modified Knapp-Hartung method (variance multiplier at least 1), the variant the app uses.

suppressPackageStartupMessages(library(metafor))

dat <- read.csv("effects.csv", fileEncoding = "UTF-8-BOM")
res <- rma(yi, vi, data = dat, slab = study, method = "REML", test = "adhoc", level = 95, control = list(threshold = 1e-10, maxiter = 1000))
print(res)
forest(res)

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("Pooled estimate", res$b[1], 0.32902608295572977)
brtd_check("SE", res$se, 0.0869233185452822)
brtd_check("CI lower", res$ci.lb, 0.12348509589463094)
brtd_check("CI upper", res$ci.ub, 0.5345670700168286)
brtd_check("Q", res$QE, 8.811563317634747)
brtd_check("Q p-value", res$QEp, 0.2664697168790364, 0.000001)
brtd_check("tau^2", res$tau2, 0.0067816922233559195, 0.00001)
brtd_check("I^2 (%)", res$I2, 12.481051428786046, 0.0001)
brtd_check("H^2", res$H2, 1.1426097048987083, 0.0001)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- c("metafor")
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Effect sizes (SMD; k = 8) were combined with a random-effects model; the between-study variance
# τ² was estimated by restricted maximum likelihood (Viechtbauer 2005). Confidence intervals and
# tests used the Knapp–Hartung adjustment (Knapp & Hartung 2003) in its modified form, in which the
# variance multiplier is not allowed below 1 (Röver et al. 2015). Heterogeneity was assessed with
# Cochran’s Q, τ² and I² (Higgins & Thompson 2002); 95% confidence intervals are reported. Analyses
# were carried out in FieldClass v1.31 (Jana 2026). All reported values can be reproduced with the
# R script exported from the app, which uses R (R Core Team 2024) and the package metafor
# (Viechtbauer 2010).
#
# References
# Higgins, J.P.T. & Thompson, S.G. (2002) Quantifying heterogeneity in a meta-analysis. Statistics
# in Medicine 21: 1539–1558.
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.31 [software]. https://github.com/shripkj-stack/fieldclass
# Knapp, G. & Hartung, J. (2003) Improved tests for a random effects meta-regression with a single
# covariate. Statistics in Medicine 22: 2693–2710.
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
# Röver, C., Knapp, G. & Friede, T. (2015) Hartung-Knapp-Sidik-Jonkman approach and its
# modification for random-effects meta-analysis with few studies. BMC Medical Research Methodology
# 15: 99.
# Viechtbauer, W. (2005) Bias and efficiency of meta-analytic variance estimators in the
# random-effects model. Journal of Educational and Behavioral Statistics 30: 261–293.
# Viechtbauer, W. (2010) Conducting meta-analyses in R with the metafor package. Journal of
# Statistical Software 36(3): 1–48.
#
# Citation entries from R: citation(); citation("metafor")
