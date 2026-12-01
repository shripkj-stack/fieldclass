# Mixed model: simulated-residual checks
# R script exported from FieldClass v1.34 on 2026-12-01.
# It repeats the analysis with R and the package glmmTMB and then compares R's results with the app's.
#
# Files: keep this script in the same folder as data.csv, app_scaled_residuals.csv.
# In RStudio: Session > Set Working Directory > To Source File Location, then click Source.
#
# Packages (install once): install.packages(c("glmmTMB"))
# Variable names were made R-safe: Eggs_od, Substrate, Temp_C, Female, Minutes.
# Simulated data differ between programs, so the dispersion and zero ratios agree only approximately (within about 0.1); the KS test on the app's residuals must agree exactly.

suppressPackageStartupMessages(library(glmmTMB))

d <- read.csv("data.csv", fileEncoding = "UTF-8-BOM")
# 240 complete rows (rows with missing values were left out, as in the app)
d$Substrate <- factor(d$Substrate, levels = c("Emergent stem", "Floating leaf", "Submerged plant"))  # first level = reference
d$Temp_C <- as.numeric(scale(d$Temp_C))  # centred and scaled, as in the app
d$Female <- factor(d$Female)
m <- glmmTMB(Eggs_od ~ Substrate + Temp_C + offset(log(Minutes)) + (1 | Female), data = d, family = poisson)

# 1. Exact check of the app's uniformity test: the app's scaled residuals against the uniform distribution
app_res <- read.csv("app_scaled_residuals.csv")$residual
ks <- suppressWarnings(ks.test(app_res, "punif"))
print(ks)

# 2. The simulation check, recomputed in R (250 simulations with new random effects, as DHARMa does)
nsim <- 250
set.seed(1)
sims <- simulate(m, nsim = nsim)
sims <- sapply(sims, function(s) if (is.matrix(s)) s[, 1] else s)  # successes for binomial (successes, failures)
obs <- d$Eggs_od
ev <- rowMeans(sims)  # expected value of each observation under the model (new random effects)
spread <- function(x) var(x - ev)  # variance around the expected values
sim_sp <- apply(sims, 2, spread)
disp_ratio <- spread(obs) / mean(sim_sp)
cat(sprintf("Dispersion ratio (observed / simulated residual variance): %.3f\n", disp_ratio))
zero_ratio <- sum(obs == 0) / mean(colSums(sims == 0))
cat(sprintf("Zero-inflation ratio (observed / expected zeros): %.3f\n", zero_ratio))

# 3. The standard DHARMa workflow, for its plots (if installed: install.packages("DHARMa")). DHARMa measures dispersion around the
#    conditional fitted values, so with new random effects its dispersion ratio can be lower; the app uses the expected values (step 2).
if (requireNamespace("DHARMa", quietly = TRUE)) {
  sr <- DHARMa::simulateResiduals(m, n = nsim, seed = 1)
  plot(sr)
  print(DHARMa::testUniformity(sr, plot = FALSE))
  print(DHARMa::testDispersion(sr, plot = FALSE))
  print(DHARMa::testZeroInflation(sr, plot = FALSE))
}

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("KS statistic D (app residuals)", ks$statistic, 0.20258579036220908, 1e-9)
brtd_check("KS p-value (app residuals)", ks$p.value, 5.566307113612322e-9, 0.000001)
brtd_check("Dispersion ratio (simulation-based, approximate)", disp_ratio, 1.34921229504129, 0.1)
brtd_check("Zero-inflation ratio (simulation-based, approximate)", zero_ratio, 2.077562326869806, 0.1)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- c("glmmTMB")
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Model fit was checked with simulation-based randomized quantile residuals (Dunn & Smyth 1996),
# following the approach of the DHARMa package (Hartig, DHARMa): 250 data sets were simulated from
# the fitted model with new random effects, and each observation’s residual was its position within
# the simulated values. The residuals were tested for uniformity with a Kolmogorov–Smirnov test,
# for over- or underdispersion (variance of the observed versus the simulated data around the
# model’s expected values), and for zero-inflation (observed versus simulated numbers of zeros),
# all as two-sided simulation tests. Analyses were carried out in FieldClass v1.34 (Jana 2026). All
# reported values can be reproduced with the R script exported from the app, which uses R (R Core
# Team 2024) and the package glmmTMB (Brooks et al. 2017).
#
# References
# Brooks, M.E., Kristensen, K., van Benthem, K.J., Magnusson, A., Berg, C.W., Nielsen, A. et al.
# (2017) glmmTMB balances speed and flexibility among packages for zero-inflated generalized linear
# mixed modeling. The R Journal 9(2): 378–400.
# Dunn, P.K. & Smyth, G.K. (1996) Randomized quantile residuals. Journal of Computational and
# Graphical Statistics 5: 236–244.
# Hartig, F. DHARMa: Residual Diagnostics for Hierarchical (Multi-Level / Mixed) Regression Models.
# R package. https://CRAN.R-project.org/package=DHARMa
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.34 [software]. Zenodo. https://doi.org/10.5281/zenodo.24728987
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
#
# Citation entries from R: citation(); citation("glmmTMB")
