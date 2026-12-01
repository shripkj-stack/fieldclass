# Multi-site analysis: cluster analysis, ordination and group tests
# R script exported from FieldClass v1.32 on 2026-12-01.
# It repeats the analysis with R and the package vegan and then compares R's results with the app's.
#
# Files: keep this script in the same folder as community.csv, sites.csv.
# In RStudio: Session > Set Working Directory > To Source File Location, then click Source.
#
# Packages (install once): install.packages(c("vegan"))
# NMDS and permutation tests use random numbers, so stress and permutation p-values can differ slightly from the app; all other values should match exactly.

suppressPackageStartupMessages(library(vegan))

comm <- read.csv("community.csv", row.names = 1, check.names = FALSE, fileEncoding = "UTF-8-BOM")
X <- as.matrix(comm)
info <- read.csv("sites.csv", row.names = 1, check.names = FALSE, fileEncoding = "UTF-8-BOM")
info <- info[rownames(comm), , drop = FALSE]
Y <- X
if (max(X) > 50) Y <- sqrt(Y)  # as metaMDS(autotransform = TRUE)
if (max(X) > 9) Y <- wisconsin(Y)
D <- vegdist(Y, "bray")
hc <- hclust(D, method = "average")
plot(hc, main = "Cluster dendrogram")
coph <- cor(cophenetic(hc), D)
cat("Cophenetic correlation:", round(coph, 4), "\n")
pco <- cmdscale(D, k = 14, eig = TRUE)
pco_pct <- 100 * pco$eig[pco$eig > 0] / sum(pco$eig[pco$eig > 0])
cat("PCoA % variation (first axes):", round(head(pco_pct, 3), 2), "\n")
pca <- prcomp(Y)
print(summary(pca)$importance[, 1:min(3, ncol(pca$x))])
set.seed(1)
nm <- metaMDS(D, k = 2, try = 20, trymax = 100, trace = FALSE)
print(nm)
plot(nm, type = "t")
stressplot(nm)
grp <- factor(info[["Habitat"]])
set.seed(1)
pm <- adonis2(D ~ grp, permutations = 999)
print(pm)
# vegan finds each spatial median numerically with optim(); the app solves it exactly (Weiszfeld), so dispersion values agree to about 5 digits.
an <- anosim(D, grp, permutations = 999)
print(an)
bd <- betadisper(D, grp, type = "median")  # distances to group spatial medians (vegan default), as in the app
bd_aov <- anova(bd)
print(bd_aov)
lv <- levels(grp); pw <- NULL
for (a in 1:(length(lv) - 1)) for (b in (a + 1):length(lv)) {
  keep <- grp %in% lv[c(a, b)]; Ds <- as.dist(as.matrix(D)[keep, keep])
  r <- adonis2(Ds ~ droplevels(grp[keep]), permutations = 999)
  pw <- rbind(pw, data.frame(pair = paste(lv[a], "vs", lv[b]), F = r$F[1], R2 = r$R2[1], p = r[1, "Pr(>F)"]))
}
pw$p_holm <- p.adjust(pw$p, "holm")
print(pw)
env <- info[, c("Depth_cm", "Veg_cover_pct", "Shade_pct"), drop = FALSE]
set.seed(1)
ef_pcoa <- envfit(pco$points[, 1:2], env, permutations = 999)
print(ef_pcoa)
ef_nmds <- envfit(nm, env, permutations = 999)
print(ef_nmds)

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("Dissimilarity: sum of all pairs", sum(D), 42.58057907359132)
brtd_check("Dissimilarity: largest", max(D), 0.7284414892968389)
brtd_check("Cluster: largest merge height", max(hc$height), 0.4711598635877563)
brtd_check("Cluster: sum of merge heights", sum(hc$height), 4.219632110445856)
brtd_check("Cophenetic correlation", coph, 0.6610805159044214)
brtd_check("PCoA axis 1 eigenvalue", pco$eig[1], 0.6695078047931354)
brtd_check("PCoA axis 1 (%)", pco_pct[1], 51.46191771426352)
brtd_check("PCA axis 1 SD", pca$sdev[1], 0.13443941489758268)
brtd_check("NMDS stress (random starts; differences below 0.01 are normal)", nm$stress, 0.09455447280810594, 0.01)
brtd_check("PERMANOVA pseudo-F", pm$F[1], 5.6141423489726625)
brtd_check("PERMANOVA R2", pm$R2[1], 0.4833884569590509)
brtd_check("PERMANOVA p (permutations; expect small differences)", pm[1, "Pr(>F)"], 0.001, 0.06)
brtd_check("ANOSIM R", an$statistic, 0.6035555555555556)
brtd_check("ANOSIM p (permutations)", an$signif, 0.001, 0.06)
brtd_check("Dispersion (betadisper) F", bd_aov$"F value"[1], 0.7997063454944384, 0.00001)
brtd_check("Dispersion p", bd_aov$"Pr(>F)"[1], 0.4720266914975554, 0.00001)
brtd_check("Pairwise Pond vs Paddy field: F", pw$F[which(pw$pair == "Paddy field vs Pond")], 2.8772359294908365)
brtd_check("Pairwise Pond vs Paddy field: R2", pw$R2[which(pw$pair == "Paddy field vs Pond")], 0.2645190329732528)
brtd_check("Pairwise Pond vs Stream: F", pw$F[which(pw$pair == "Pond vs Stream")], 4.852556972256839)
brtd_check("Pairwise Pond vs Stream: R2", pw$R2[which(pw$pair == "Pond vs Stream")], 0.37755576440792515)
brtd_check("Pairwise Paddy field vs Stream: F", pw$F[which(pw$pair == "Paddy field vs Stream")], 9.428533034015226)
brtd_check("Pairwise Paddy field vs Stream: R2", pw$R2[which(pw$pair == "Paddy field vs Stream")], 0.5409825953574854)
brtd_check("envfit on PCoA: Depth_cm r2", ef_pcoa$vectors$r["Depth_cm"], 0.47036371937866467)
brtd_check("envfit on PCoA: Veg_cover_pct r2", ef_pcoa$vectors$r["Veg_cover_pct"], 0.8291559077083481)
brtd_check("envfit on PCoA: Shade_pct r2", ef_pcoa$vectors$r["Shade_pct"], 0.8341532941770731)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- c("vegan")
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Community composition of the 15 sites (14 species) was compared using Bray–Curtis dissimilarities
# calculated on automatically transformed (as in vegan::metaMDS) abundances. Sites were classified
# by hierarchical agglomerative clustering with UPGMA (group-average) linkage; the cophenetic
# correlation was 0.66. Non-metric multidimensional scaling (NMDS; Kruskal 1964) was run in 2
# dimensions from a principal-coordinates start and up to 100 random starts (seed 1); the
# lowest-stress solution (stress = 0.095) was reached 18 times, and the final configuration was
# centred and rotated to principal components. Differences in composition among habitat groups were
# tested with one-way permutational multivariate analysis of variance (PERMANOVA; Anderson 2001;
# 999 permutations), followed by pairwise PERMANOVA with Holm-adjusted p-values, and with analysis
# of similarities (ANOSIM; Clarke 1993). Homogeneity of multivariate dispersion was checked with
# PERMDISP (Anderson 2006), using distances to group spatial medians. Environmental variables
# (Depth_cm, Veg_cover_pct, Shade_pct) were fitted to the NMDS ordination as vectors, with
# significance assessed by 999 permutations. Analyses were carried out in FieldClass v1.32 (Jana
# 2026). All reported values can be reproduced with the R script exported from the app, which uses
# R (R Core Team 2024) and the package vegan (Oksanen et al.).
#
# References
# Anderson, M.J. (2001) A new method for non-parametric multivariate analysis of variance. Austral
# Ecology 26: 32–46.
# Anderson, M.J. (2006) Distance-based tests for homogeneity of multivariate dispersions.
# Biometrics 62: 245–253.
# Clarke, K.R. (1993) Non-parametric multivariate analyses of changes in community structure.
# Australian Journal of Ecology 18: 117–143.
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.32 [software]. Zenodo. https://doi.org/10.5281/zenodo.24728988
# Kruskal, J.B. (1964) Nonmetric multidimensional scaling: a numerical method. Psychometrika 29:
# 115–129.
# Legendre, P. & Legendre, L. (2012) Numerical Ecology, 3rd English edn. Elsevier, Amsterdam.
# Oksanen, J., Simpson, G.L., Blanchet, F.G., Kindt, R., Legendre, P., Minchin, P.R. et al. vegan:
# Community Ecology Package. R package. https://CRAN.R-project.org/package=vegan
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
#
# Citation entries from R: citation(); citation("vegan")
# Oksanen J. et al. vegan: Community Ecology Package. https://CRAN.R-project.org/package=vegan
