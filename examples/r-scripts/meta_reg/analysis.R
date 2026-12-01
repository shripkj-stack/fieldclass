# Meta-regression on Year, Moderator
# R script exported from FieldClass v1.31 on 2026-12-01.
# It repeats the analysis with R and the package metafor and then compares R's results with the app's.
#
# Files: keep this script in the same folder as effects.csv.
# In RStudio: Session > Set Working Directory > To Source File Location, then click Source.
#
# Packages (install once): install.packages(c("metafor"))
# "adhoc" in metafor is the modified Knapp-Hartung method (variance multiplier at least 1), the variant the app uses.
# For REML, the convergence threshold is tightened (metafor stops by default once tau^2 changes by less than 1e-5), so R reaches the same optimum as the app.

suppressPackageStartupMessages(library(metafor))

dat <- read.csv("effects.csv", fileEncoding = "UTF-8-BOM")
dat$Moderator <- relevel(factor(dat$Moderator), ref = "Lab")
dat <- dat[!is.na(dat$Year) & dat$Year != "" & !is.na(dat$Moderator) & dat$Moderator != "", ]
res <- rma(yi, vi, mods = ~ Year + Moderator, data = dat, method = "REML", test = "adhoc", level = 95, control = list(threshold = 1e-10, maxiter = 1000))
print(res)

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("Intercept: estimate", res$b["intrcpt", 1], 6.540557755189031, 0.000001)
brtd_check("Intercept: SE", res$se[1], 30.35280863059445, 0.000001)
brtd_check("Intercept: p", res$pval[1], 0.8379038825779224, 0.00001)
brtd_check("Year: estimate", res$b["Year", 1], -0.003011551601418, 0.000001)
brtd_check("Year: SE", res$se[2], 0.01506895119103922, 0.000001)
brtd_check("Year: p", res$pval[2], 0.8494706401685483, 0.00001)
brtd_check("Moderator: Field: estimate", res$b["ModeratorField", 1], -0.3263988085015477, 0.000001)
brtd_check("Moderator: Field: SE", res$se[3], 0.18650005789280624, 0.000001)
brtd_check("Moderator: Field: p", res$pval[3], 0.14049934298959538, 0.00001)
brtd_check("Test of moderators (QM)", res$QM, 1.7942916244118794, 0.000001)
brtd_check("QM p-value", res$QMp, 0.258595633179213, 0.000001)
brtd_check("Residual heterogeneity QE", res$QE, 4.954985377556653)
brtd_check("tau^2", res$tau2, 0.006407654867248322, 0.00001)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- c("metafor")
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Moderators of the effect sizes were examined with a mixed-effects meta-regression including Year
# (continuous) and Moderator (categorical; reference level “Lab”), with τ² estimated by REML
# (Viechtbauer 2005) and the modified Knapp–Hartung adjustment (Knapp & Hartung 2003; Röver et al.
# 2015). The omnibus test of moderators (QM) and the test for residual heterogeneity (QE) are
# reported. Analyses were carried out in FieldClass v1.31 (Jana 2026). All reported values can be
# reproduced with the R script exported from the app, which uses R (R Core Team 2024) and the
# package metafor (Viechtbauer 2010).
#
# References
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
