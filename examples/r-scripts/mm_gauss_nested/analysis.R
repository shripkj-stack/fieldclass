# Mixed model: Eggs_inserted ~ Substrate + Temp_C + (1 | Pond/Female)
# R script exported from FieldClass v1.34 on 2026-12-01.
# It repeats the analysis with R and the packages lmerTest, performance and then compares R's results with the app's.
#
# Files: keep this script in the same folder as data.csv.
# In RStudio: Session > Set Working Directory > To Source File Location, then click Source.
#
# Packages (install once): install.packages(c("lmerTest", "performance"))
# Variable names were made R-safe: Eggs_inserted, Substrate, Temp_C, Pond, Female.
# Optimisers differ slightly between programs, so estimates are compared to 4 significant digits.

suppressPackageStartupMessages(library(lmerTest))
suppressPackageStartupMessages(library(performance))

d <- read.csv("data.csv", fileEncoding = "UTF-8-BOM")
# 240 complete rows (rows with missing values were left out, as in the app)
d$Substrate <- factor(d$Substrate, levels = c("Emergent stem", "Floating leaf", "Submerged plant"))  # first level = reference
d$Pond <- factor(d$Pond)
d$Female <- factor(d$Female)
m <- lmer(Eggs_inserted ~ Substrate + Temp_C + (1 | Pond/Female), data = d, REML = TRUE)
print(summary(m))
print(anova(m))  # Satterthwaite F-tests
r2 <- r2_nakagawa(m)
print(r2)
b  <- if (inherits(m, "glmmTMB")) fixef(m)$cond else fixef(m)
se <- sqrt(diag(as.matrix(if (inherits(m, "glmmTMB")) vcov(m)$cond else vcov(m))))
re_sd <- function(g) { if (inherits(m, "glmmTMB")) return(attr(VarCorr(m)$cond[[g]], "stddev")[[1]]); v <- as.data.frame(VarCorr(m)); v$sdcor[v$grp == g][1] }

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("(Intercept): estimate", b[["(Intercept)"]], -3.7221776413100116, 0.0001)
brtd_check("(Intercept): SE", se[["(Intercept)"]], 2.1373084663092654, 0.0001)
brtd_check("SubstrateFloating leaf: estimate", b[["SubstrateFloating leaf"]], -2.0097188319156123, 0.0001)
brtd_check("SubstrateFloating leaf: SE", se[["SubstrateFloating leaf"]], 0.3967523786618913, 0.0001)
brtd_check("SubstrateSubmerged plant: estimate", b[["SubstrateSubmerged plant"]], -2.623271081038263, 0.0001)
brtd_check("SubstrateSubmerged plant: SE", se[["SubstrateSubmerged plant"]], 0.39766728812154367, 0.0001)
brtd_check("Temp_C: estimate", b[["Temp_C"]], 0.2619628814465202, 0.0001)
brtd_check("Temp_C: SE", se[["Temp_C"]], 0.07022072527611951, 0.0001)
brtd_check("SD of random intercept (Pond)", re_sd("Pond"), 1.6975875891005745, 0.001)
brtd_check("SD of random intercept (Female (within Pond))", re_sd("Female:Pond"), 0.7134508558466213, 0.001)
brtd_check("Residual SD", sigma(m), 2.5091486288851566, 0.0001)
brtd_check("Log-likelihood", logLik(m), -578.809030333913, 0.0001)
brtd_check("Marginal R2 (Nakagawa)", r2$R2_marginal, 0.16228107429000044, 0.001)
brtd_check("Conditional R2 (Nakagawa)", r2$R2_conditional, 0.45552514709099884, 0.001)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- c("lmerTest", "performance")
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Eggs_inserted was analysed with a linear mixed model including Substrate and Temp_C as fixed
# effects and random intercepts for Pond and Female (within Pond). Parameters were estimated by
# restricted maximum likelihood (REML), and fixed effects were tested with t-tests using
# Satterthwaite degrees of freedom. Marginal and conditional R² were calculated following Nakagawa
# et al. (2017). Analyses were carried out in FieldClass v1.34 (Jana 2026). All reported values can
# be reproduced with the R script exported from the app, which uses R (R Core Team 2024) and the
# packages lmerTest (Kuznetsova et al. 2017) and performance (Lüdecke et al. 2021).
#
# References
# Bolker, B.M. et al. (2009) Generalized linear mixed models: a practical guide for ecology and
# evolution. Trends in Ecology & Evolution 24: 127–135.
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.34 [software]. Zenodo. https://doi.org/10.5281/zenodo.24728987
# Kuznetsova, A., Brockhoff, P.B. & Christensen, R.H.B. (2017) lmerTest package: tests in linear
# mixed effects models. Journal of Statistical Software 82(13): 1–26.
# Lüdecke, D., Ben-Shachar, M.S., Patil, I., Waggoner, P. & Makowski, D. (2021) performance: an R
# package for assessment, comparison and testing of statistical models. Journal of Open Source
# Software 6(60): 3139.
# Nakagawa, S., Johnson, P.C.D. & Schielzeth, H. (2017) The coefficient of determination R² and
# intra-class correlation coefficient from generalized linear mixed-effects models revisited and
# expanded. Journal of the Royal Society Interface 14: 20170213.
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
#
# Citation entries from R: citation(); citation("lmerTest"); citation("performance")
