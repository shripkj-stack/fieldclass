# Mixed model: Eggs_inserted ~ Substrate + Temp_C + offset(log(Minutes)) + (1 | Pond/Female)
# R script exported from FieldClass v1.34 on 2026-12-01.
# It repeats the analysis with R and the packages glmmTMB, performance and then compares R's results with the app's.
#
# Files: keep this script in the same folder as data.csv.
# In RStudio: Session > Set Working Directory > To Source File Location, then click Source.
#
# Packages (install once): install.packages(c("glmmTMB", "performance"))
# Variable names were made R-safe: Eggs_inserted, Substrate, Temp_C, Pond, Female, Minutes.
# Optimisers differ slightly between programs, so estimates are compared to 4 significant digits.

suppressPackageStartupMessages(library(glmmTMB))
suppressPackageStartupMessages(library(performance))

d <- read.csv("data.csv", fileEncoding = "UTF-8-BOM")
# 240 complete rows (rows with missing values were left out, as in the app)
d$Substrate <- factor(d$Substrate, levels = c("Emergent stem", "Floating leaf", "Submerged plant"))  # first level = reference
d$Pond <- factor(d$Pond)
d$Female <- factor(d$Female)
m <- glmmTMB(Eggs_inserted ~ Substrate + Temp_C + offset(log(Minutes)) + (1 | Pond/Female), data = d, family = poisson)
print(summary(m))
print(drop1(m, test = "Chisq"))  # likelihood-ratio tests
r2 <- r2_nakagawa(m)
print(r2)
b  <- if (inherits(m, "glmmTMB")) fixef(m)$cond else fixef(m)
se <- sqrt(diag(as.matrix(if (inherits(m, "glmmTMB")) vcov(m)$cond else vcov(m))))
re_sd <- function(g) { if (inherits(m, "glmmTMB")) return(attr(VarCorr(m)$cond[[g]], "stddev")[[1]]); v <- as.data.frame(VarCorr(m)); v$sdcor[v$grp == g][1] }
# Nakagawa R2 for counts, as calculated in the app: the distribution-specific variance uses lambda = mean expected count
# per observation, including the offset. performance::r2_nakagawa() (printed above) may use a different lambda, so it can differ for count models.
X <- model.matrix(lme4::nobars(formula(m)), data = d)[, names(b), drop = FALSE]
eta <- drop(X %*% b); vf <- var(eta)
vr <- sum(sapply(c("Pond", "Female:Pond"), re_sd)^2)
lam <- mean(exp(eta + log(d$Minutes) + vr / 2))
vd <- log(1 + 1 / lam)
r2m <- vf / (vf + vr + vd); r2c <- (vf + vr) / (vf + vr + vd)
cat(sprintf("Nakagawa R2 (app method): marginal %.4f, conditional %.4f\n", r2m, r2c))

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("(Intercept): estimate", b[["(Intercept)"]], -4.81521203874682, 0.0001)
brtd_check("(Intercept): SE", se[["(Intercept)"]], 0.5439221622088042, 0.0001)
brtd_check("SubstrateFloating leaf: estimate", b[["SubstrateFloating leaf"]], -0.7609312795803084, 0.0001)
brtd_check("SubstrateFloating leaf: SE", se[["SubstrateFloating leaf"]], 0.10790505323975626, 0.0001)
brtd_check("SubstrateSubmerged plant: estimate", b[["SubstrateSubmerged plant"]], -1.2010608168242745, 0.0001)
brtd_check("SubstrateSubmerged plant: SE", se[["SubstrateSubmerged plant"]], 0.1319573849521564, 0.0001)
brtd_check("Temp_C: estimate", b[["Temp_C"]], 0.10686178591247752, 0.0001)
brtd_check("Temp_C: SE", se[["Temp_C"]], 0.01765405345388646, 0.0001)
brtd_check("SD of random intercept (Pond)", re_sd("Pond"), 0.4345152699998788, 0.001)
brtd_check("SD of random intercept (Female (within Pond))", re_sd("Female:Pond"), 0.26282392289215084, 0.001)
brtd_check("Log-likelihood", logLik(m), -422.5277913042606, 0.0001)
brtd_check("Marginal R2 (Nakagawa, app method)", r2m, 0.3757426027692515, 0.001)
brtd_check("Conditional R2 (Nakagawa, app method)", r2c, 0.65398723360014, 0.001)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- c("glmmTMB", "performance")
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Eggs_inserted was analysed with a Poisson generalised linear mixed model (log link) including
# Substrate and Temp_C as fixed effects and random intercepts for Pond and Female (within Pond).
# The log of Minutes was included as an offset to account for unequal observation effort.
# Parameters were estimated by maximum likelihood using the Laplace approximation; fixed effects
# were assessed with Wald z-tests and likelihood-ratio tests. Overdispersion was checked with the
# ratio of the Pearson χ² to the residual degrees of freedom (0.87). Marginal and conditional R²
# were calculated following Nakagawa et al. (2017), using the lognormal approximation with λ = the
# mean expected count per observation (offset included). Analyses were carried out in FieldClass
# v1.34 (Jana 2026). All reported values can be reproduced with the R script exported from the app,
# which uses R (R Core Team 2024) and the packages glmmTMB (Brooks et al. 2017) and performance
# (Lüdecke et al. 2021).
#
# References
# Bolker, B.M. et al. (2009) Generalized linear mixed models: a practical guide for ecology and
# evolution. Trends in Ecology & Evolution 24: 127–135.
# Brooks, M.E., Kristensen, K., van Benthem, K.J., Magnusson, A., Berg, C.W., Nielsen, A. et al.
# (2017) glmmTMB balances speed and flexibility among packages for zero-inflated generalized linear
# mixed modeling. The R Journal 9(2): 378–400.
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.34 [software]. Zenodo. https://doi.org/10.5281/zenodo.24728987
# Lüdecke, D., Ben-Shachar, M.S., Patil, I., Waggoner, P. & Makowski, D. (2021) performance: an R
# package for assessment, comparison and testing of statistical models. Journal of Open Source
# Software 6(60): 3139.
# Nakagawa, S., Johnson, P.C.D. & Schielzeth, H. (2017) The coefficient of determination R² and
# intra-class correlation coefficient from generalized linear mixed-effects models revisited and
# expanded. Journal of the Royal Society Interface 14: 20170213.
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
#
# Citation entries from R: citation(); citation("glmmTMB"); citation("performance")
