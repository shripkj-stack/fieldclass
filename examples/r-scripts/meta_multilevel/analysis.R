# Multilevel (three-level) meta-analysis
# R script exported from FieldClass v1.48 on 2026-12-13.
# It repeats the analysis with R and the packages metafor, clubSandwich and then compares R's results with the app's.
#
# Files: keep this script in the same folder as effects.csv.
# In RStudio: Session > Set Working Directory > To Source File Location, then click Source.
#
# Packages (install once): install.packages(c("metafor", "clubSandwich"))
# Variance components are estimated by REML with a tight convergence tolerance, so R reaches the same optimum as the app.

suppressPackageStartupMessages(library(metafor))
suppressPackageStartupMessages(library(clubSandwich))

dat <- read.csv("effects.csv", fileEncoding = "UTF-8-BOM")
dat <- dat[!is.na(dat$study) & trimws(dat$study) != "" & !is.na(dat$Delinquency.type) & trimws(dat$Delinquency.type) != "", ]
dat$Delinquency.type <- relevel(factor(dat$Delinquency.type), ref = "covert")
dat$effect <- seq_len(nrow(dat))
res <- rma.mv(yi, vi, mods = ~ Delinquency.type, random = ~ 1 | study/effect, data = dat,
              test = "z", level = 95, control = list(rel.tol = 1e-10, iter.max = 10000, eval.max = 10000))
print(res)
# is each level needed?
res3 <- update(res, sigma2 = c(0, NA)); res2 <- update(res, sigma2 = c(NA, 0))
print(anova(res, res3)); print(anova(res, res2))
# I^2 per level (typical sampling variance)
W <- diag(1 / res$vi); X <- model.matrix(res)
P <- W - W %*% X %*% solve(t(X) %*% W %*% X) %*% t(X) %*% W
I2 <- 100 * res$sigma2 / (sum(res$sigma2) + (res$k - res$p) / sum(diag(P))); print(I2)
# cluster-robust inference: CR2 with Satterthwaite df (clubSandwich), and CR1
rb2 <- robust(res, cluster = dat$study, clubSandwich = TRUE); print(rb2)
rb <- robust(res, cluster = dat$study, adjust = TRUE); print(rb)

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("Intercept: estimate", res$b["intrcpt", 1], -0.25940696762099397, 0.0001)
brtd_check("Intercept: SE", res$se[1], 0.21685206494497644, 0.0001)
brtd_check("Intercept: robust SE (CR2)", rb2$se[1], 0.1147829634415867, 0.0001)
brtd_check("Intercept: Satterthwaite df", rb2$dfs[1], 6.775436746771498, 0.0001)
brtd_check("Intercept: robust SE (CR1)", rb$se[1], 0.10790403036637722, 0.0001)
brtd_check("Delinquency type: general: estimate", res$b["Delinquency.typegeneral", 1], 0.7296558662339001, 0.0001)
brtd_check("Delinquency type: general: SE", res$se[2], 0.19231388286435136, 0.0001)
brtd_check("Delinquency type: general: robust SE (CR2)", rb2$se[2], 0.05385682516650558, 0.0001)
brtd_check("Delinquency type: general: Satterthwaite df", rb2$dfs[2], 2.276481324166559, 0.0001)
brtd_check("Delinquency type: general: robust SE (CR1)", rb$se[2], 0.02457637513999471, 0.0001)
brtd_check("Delinquency type: overt: estimate", res$b["Delinquency.typeovert", 1], 0.5077643264958853, 0.0001)
brtd_check("Delinquency type: overt: SE", res$se[3], 0.21060303177647907, 0.0001)
brtd_check("Delinquency type: overt: robust SE (CR2)", rb2$se[3], 0.08267427102665935, 0.0001)
brtd_check("Delinquency type: overt: Satterthwaite df", rb2$dfs[3], 1.9870487486964152, 0.0001)
brtd_check("Delinquency type: overt: robust SE (CR1)", rb$se[3], 0.032810620300245806, 0.0001)
brtd_check("sigma^2 between studies", res$sigma2[1], 0.18989056501393078, 0.001)
brtd_check("sigma^2 within studies", res$sigma2[2], 0.08468781953685309, 0.001)
brtd_check("QE", res$QE, 761.8270165508794, 0.000001)
brtd_check("LRT without between-study variance", anova(res, res3)$LRT, 64.00490774480869, 0.001)
brtd_check("LRT without within-study variance", anova(res, res2)$LRT, 53.99604810070525, 0.001)
brtd_check("Test of moderators", res$QM, 14.975971485829936, 0.0001)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- c("metafor", "clubSandwich")
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Because some studies contributed more than one effect size, the 100 effect sizes from 17 studies
# were analysed with a three-level random-effects model in which effect sizes are nested within
# studies (Van den Noortgate et al. 2013; Cheung 2014), with the between-study and within-study
# variance components estimated by restricted maximum likelihood. The model included Delinquency
# type (categorical; reference level “covert”) as moderator. Each variance component was tested
# with a likelihood-ratio test against the model without it, and the share of the total variance at
# each level is reported as level-specific I² (Cheung 2014; Nakagawa & Santos 2012). Tests and 95%
# confidence intervals were based on the normal distribution; in addition, cluster-robust standard
# errors (CR2) with Satterthwaite degrees of freedom were computed with studies as clusters
# (Pustejovsky & Tipton 2018; Tipton 2015). Analyses were carried out in FieldClass v1.48 (Jana
# 2026). All reported values can be reproduced with the R script exported from the app, which uses
# R (R Core Team 2024) and the packages metafor (Viechtbauer 2010) and clubSandwich (Pustejovsky
# 2023).
#
# References
# Cheung, M.W.-L. (2014) Modeling dependent effect sizes with three-level meta-analyses: a
# structural equation modeling approach. Psychological Methods 19: 211–229.
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.48 [software]. Zenodo. https://doi.org/10.5281/zenodo.24728987
# Nakagawa, S. & Santos, E.S.A. (2012) Methodological issues and advances in biological
# meta-analysis. Evolutionary Ecology 26: 1253–1274.
# Pustejovsky, J.E. (2023) clubSandwich: Cluster-Robust (Sandwich) Variance Estimators with
# Small-Sample Corrections. R package version 0.5.10.
# https://CRAN.R-project.org/package=clubSandwich
# Pustejovsky, J.E. & Tipton, E. (2018) Small-sample methods for cluster-robust variance estimation
# and hypothesis testing in fixed effects models. Journal of Business & Economic Statistics 36:
# 672–683.
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
# Tipton, E. (2015) Small sample adjustments for robust variance estimation with meta-regression.
# Psychological Methods 20: 375–393.
# Van den Noortgate, W., López-López, J.A., Marín-Martínez, F. & Sánchez-Meca, J. (2013)
# Three-level meta-analysis of dependent effect sizes. Behavior Research Methods 45: 576–594.
# Viechtbauer, W. (2010) Conducting meta-analyses in R with the metafor package. Journal of
# Statistical Software 36(3): 1–48.
#
# Citation entries from R: citation(); citation("metafor"); citation("clubSandwich")
