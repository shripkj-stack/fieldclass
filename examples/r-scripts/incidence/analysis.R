# Incidence-based richness estimators and species accumulation
# R script exported from FieldClass v1.31 on 2026-12-01.
# It repeats the analysis with R and the package vegan and then compares R's results with the app's.
#
# Files: keep this script in the same folder as incidence.csv.
# In RStudio: Session > Set Working Directory > To Source File Location, then click Source.
#
# Packages (install once): install.packages(c("vegan"))

suppressPackageStartupMessages(library(vegan))

X <- read.csv("incidence.csv", row.names = 1, check.names = FALSE, fileEncoding = "UTF-8-BOM")
sp <- specpool(X)
print(sp)
acc <- specaccum(X, method = "exact")
print(acc)
plot(acc, ci.type = "polygon", ci.col = "grey90", xlab = "Sampling units", ylab = "Species")

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("Observed richness", sp$Species, 6)
brtd_check("Chao2", sp$chao, 6.833333333333333)
brtd_check("Chao2 SE", sp$chao.se, 1.8846297430245238)
brtd_check("Jackknife 1", sp$jack1, 7.666666666666667)
brtd_check("Jackknife 1 SE", sp$jack1.se, 1.1785113019775793)
brtd_check("Jackknife 2", sp$jack2, 9)
brtd_check("Bootstrap", sp$boot, 6.688185871056241)
brtd_check("Bootstrap SE", sp$boot.se, 0.6335615257246625)
brtd_check("Accumulation: richness with 3 units", acc$richness[3], 4.950000000000001)
brtd_check("Accumulation: SD with 3 units", acc$sd[3], 0.5025575719296456)
brtd_check("Accumulation: richness with 6 units", acc$richness[6], 6)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- c("vegan")
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Species richness across 6 sampling units was estimated with the incidence-based Chao2 (Chao
# 1987), first- and second-order jackknife (Burnham & Overton 1979) and bootstrap (Smith & van
# Belle 1984) estimators, and the expected species-accumulation curve was calculated analytically
# (Ugland et al. 2003). Analyses were carried out in FieldClass v1.31 (Jana 2026). All reported
# values can be reproduced with the R script exported from the app, which uses R (R Core Team 2024)
# and the package vegan (Oksanen et al.).
#
# References
# Burnham, K.P. & Overton, W.S. (1979) Robust estimation of population size when capture
# probabilities vary among animals. Ecology 60: 927–936.
# Chao, A. (1987) Estimating the population size for capture–recapture data with unequal
# catchability. Biometrics 43: 783–791.
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.31 [software]. https://github.com/shripkj-stack/fieldclass
# Oksanen, J., Simpson, G.L., Blanchet, F.G., Kindt, R., Legendre, P., Minchin, P.R. et al. vegan:
# Community Ecology Package. R package. https://CRAN.R-project.org/package=vegan
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
# Smith, E.P. & van Belle, G. (1984) Nonparametric estimation of species richness. Biometrics 40:
# 119–129.
# Ugland, K.I., Gray, J.S. & Ellingsen, K.E. (2003) The species–accumulation curve and estimation
# of species richness. Journal of Animal Ecology 72: 888–897.
#
# Citation entries from R: citation(); citation("vegan")
