# Mixed model: AICc model selection
# R script exported from FieldClass v1.34 on 2026-12-01.
# It repeats the analysis with R and the package glmmTMB and then compares R's results with the app's.
#
# Files: keep this script in the same folder as data.csv.
# In RStudio: Session > Set Working Directory > To Source File Location, then click Source.
#
# Packages (install once): install.packages(c("glmmTMB"))
# Variable names were made R-safe: Eggs_od, Substrate, Temp_C, Female, Minutes.
# AIC values are compared to 4 significant digits (optimisers differ slightly); Akaike weights to 0.001.

suppressPackageStartupMessages(library(glmmTMB))

d <- read.csv("data.csv", fileEncoding = "UTF-8-BOM")
# 240 complete rows (rows with missing values were left out, as in the app)
d$Substrate <- factor(d$Substrate, levels = c("Emergent stem", "Floating leaf", "Submerged plant"))  # first level = reference
d$Temp_C <- as.numeric(scale(d$Temp_C))  # centred and scaled, as in the app
d$Female <- factor(d$Female)

# 8 candidate models with the same random effects
models <- list(
  "(intercept only) | poisson" = glmmTMB(Eggs_od ~ offset(log(Minutes)) + (1 | Female), data = d, family = poisson),
  "(intercept only) | nbinom" = glmmTMB(Eggs_od ~ offset(log(Minutes)) + (1 | Female), data = d, family = nbinom2),
  "Substrate | poisson" = glmmTMB(Eggs_od ~ Substrate + offset(log(Minutes)) + (1 | Female), data = d, family = poisson),
  "Substrate | nbinom" = glmmTMB(Eggs_od ~ Substrate + offset(log(Minutes)) + (1 | Female), data = d, family = nbinom2),
  "Temp_C | poisson" = glmmTMB(Eggs_od ~ Temp_C + offset(log(Minutes)) + (1 | Female), data = d, family = poisson),
  "Temp_C | nbinom" = glmmTMB(Eggs_od ~ Temp_C + offset(log(Minutes)) + (1 | Female), data = d, family = nbinom2),
  "Substrate + Temp_C | poisson" = glmmTMB(Eggs_od ~ Substrate + Temp_C + offset(log(Minutes)) + (1 | Female), data = d, family = poisson),
  "Substrate + Temp_C | nbinom" = glmmTMB(Eggs_od ~ Substrate + Temp_C + offset(log(Minutes)) + (1 | Female), data = d, family = nbinom2)
)
ll <- lapply(models, logLik)
ic <- data.frame(model = names(models), k = sapply(ll, function(x) attr(x, "df")), logLik = sapply(ll, as.numeric), AIC = sapply(models, AIC))
n <- nrow(d)
ic$AICc <- ic$AIC + 2 * ic$k * (ic$k + 1) / (n - ic$k - 1)
ic$delta <- ic$AICc - min(ic$AICc)
ic$weight <- exp(-ic$delta / 2) / sum(exp(-ic$delta / 2))
print(ic[order(ic$AICc), ], digits = 5, row.names = FALSE)
# MuMIn::model.sel(models) gives the same table if the MuMIn package is installed.

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("AIC: (intercept only) (poisson)", ic$AIC[1], 2173.77125027942, 0.0001)
brtd_check("Akaike weight: (intercept only) (poisson)", ic$weight[1], 1.1319085537120719e-206, 0.001)
brtd_check("AIC: (intercept only) (nbinom)", ic$AIC[2], 1233.8152893782533, 0.0001)
brtd_check("Akaike weight: (intercept only) (nbinom)", ic$weight[2], 0.014176430539830247, 0.001)
brtd_check("AIC: Substrate (poisson)", ic$AIC[3], 2153.0785354507557, 0.0001)
brtd_check("Akaike weight: Substrate (poisson)", ic$weight[3], 3.3205562319912376e-202, 0.001)
brtd_check("AIC: Substrate (nbinom)", ic$AIC[4], 1233.9233316098291, 0.0001)
brtd_check("Akaike weight: Substrate (nbinom)", ic$weight[4], 0.012431107221116344, 0.001)
brtd_check("AIC: Temp_C (poisson)", ic$AIC[5], 2090.48527651464, 0.0001)
brtd_check("Akaike weight: Temp_C (poisson)", ic$weight[5], 1.3428972410676137e-188, 0.001)
brtd_check("AIC: Temp_C (nbinom)", ic$AIC[6], 1226.1355959762748, 0.0001)
brtd_check("Akaike weight: Temp_C (nbinom)", ic$weight[6], 0.6372541401123769, 0.001)
brtd_check("AIC: Substrate + Temp_C (poisson)", ic$AIC[7], 2072.9241314155493, 0.0001)
brtd_check("Akaike weight: Substrate + Temp_C (poisson)", ic$weight[7], 8.087252043498251e-185, 0.001)
brtd_check("AIC: Substrate + Temp_C (nbinom)", ic$AIC[8], 1227.2245853044365, 0.0001)
brtd_check("Akaike weight: Substrate + Temp_C (nbinom)", ic$weight[8], 0.33613832212667644, 0.001)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- c("glmmTMB")
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Candidate models containing all combinations of the fixed effects Substrate and Temp_C, each with
# a Poisson and a negative binomial distribution were fitted with the same random-effect structure
# (8 models). They were ranked by the small-sample corrected Akaike information criterion, AICc
# (Akaike 1974; Hurvich & Tsai 1989); models within 2 AICc units of the best were considered
# equally supported, and Akaike weights and the relative importance of each term (sum of weights of
# the models containing it) are reported (Burnham & Anderson 2002). Analyses were carried out in
# FieldClass v1.34 (Jana 2026). All reported values can be reproduced with the R script exported
# from the app, which uses R (R Core Team 2024) and the package glmmTMB (Brooks et al. 2017).
#
# References
# Akaike, H. (1974) A new look at the statistical model identification. IEEE Transactions on
# Automatic Control 19: 716–723.
# Brooks, M.E., Kristensen, K., van Benthem, K.J., Magnusson, A., Berg, C.W., Nielsen, A. et al.
# (2017) glmmTMB balances speed and flexibility among packages for zero-inflated generalized linear
# mixed modeling. The R Journal 9(2): 378–400.
# Burnham, K.P. & Anderson, D.R. (2002) Model Selection and Multimodel Inference: A Practical
# Information-Theoretic Approach, 2nd edn. Springer, New York.
# Hurvich, C.M. & Tsai, C.-L. (1989) Regression and time series model selection in small samples.
# Biometrika 76: 297–307.
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.34 [software]. Zenodo. https://doi.org/10.5281/zenodo.24728987
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
#
# Citation entries from R: citation(); citation("glmmTMB")
