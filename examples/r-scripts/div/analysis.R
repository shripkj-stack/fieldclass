# Diversity indices
# R script exported from FieldClass v1.31 on 2026-12-01.
# It repeats the analysis with R and the package vegan and then compares R's results with the app's.
#
# The data are written into the script, so it runs on its own (in RStudio: open it and click Source).
#
# Packages (install once): install.packages(c("vegan"))

suppressPackageStartupMessages(library(vegan))

x <- c("Ceriagrion coromandelianum" = 42,
       "Ischnura aurora" = 17,
       "Agriocnemis pygmaea" = 9,
       "Pseudagrion microcephalum" = 5,
       "Onychargia atrocyana" = 2,
       "Copera marginipes" = 1)
S <- length(x); N <- sum(x); p <- x / N
H <- diversity(x, "shannon")  # natural log
simpson <- diversity(x, "simpson")  # 1 - sum(p^2)
inv_simpson <- diversity(x, "invsimpson")
J <- H / log(S)
out <- c(S = S, N = N, Shannon_H = H, Simpson_1_minus_sum_p2 = simpson, InvSimpson = inv_simpson, Pielou_J = J, Hill_N1 = exp(H),
         Margalef = (S - 1) / log(N), Menhinick = S / sqrt(N))
if (N > 1) out["Simpson_unbiased_D"] <- sum(x * (x - 1)) / (N * (N - 1))
est <- estimateR(x)
out["Chao1"] <- est["S.chao1"]; out["ACE"] <- est["S.ACE"]
out["Fisher_alpha"] <- if (S < N) fisher.alpha(x) else Inf
out["Brillouin"] <- (lfactorial(N) - sum(lfactorial(x))) / N
out["Rarefied_richness_n20"] <- rarefy(x, 20)
rarecurve(t(x), step = max(1, floor(N / 50)), label = FALSE)
print(round(out, 4))

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("Shannon H (ln)", H, 1.2471115516524691)
brtd_check("Sum of p^2 (lambda)", 1 - simpson, 0.37465373961218845)
brtd_check("Pielou's J", J, 0.6960262094720577)
brtd_check("Hill N1", exp(H), 3.4802758283046167)
brtd_check("Margalef", (S - 1) / log(N), 1.1545388753188437)
brtd_check("Menhinick", S / sqrt(N), 0.6882472016116852)
brtd_check("Chao1 (bias-corrected)", est["S.chao1"], 6)
brtd_check("ACE", est["S.ACE"], 6.748046875, 0.00001)
brtd_check("Fisher's alpha", fisher.alpha(x), 1.5280114610922502, 0.00001)
brtd_check("Brillouin", (lfactorial(N) - sum(lfactorial(x))) / N, 1.1402857144303165)
brtd_check("Simpson D (unbiased)", sum(x * (x - 1)) / (N * (N - 1)), 0.3663157894736842)
brtd_check("Rarefied richness (n = 20)", rarefy(x, 20), 4.460308372020549)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- c("vegan")
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Diversity of the sample (6 species, 76 individuals) was described with Shannon’s H′ (natural
# logarithm) (Shannon 1948), Simpson’s index (Simpson 1949), Pielou’s evenness J′ (Pielou 1966),
# and the richness indices of Margalef and Menhinick (Margalef 1958; Menhinick 1964). Total
# richness was estimated with the bias-corrected Chao1 (Chao 1984) and ACE (Chao & Lee 1992)
# estimators, and Fisher’s α was calculated (Fisher et al. 1943). Richness was rarefied to 20
# individuals (Hurlbert 1971). Analyses were carried out in FieldClass v1.31 (Jana 2026). All
# reported values can be reproduced with the R script exported from the app, which uses R (R Core
# Team 2024) and the package vegan (Oksanen et al.).
#
# References
# Chao, A. (1984) Nonparametric estimation of the number of classes in a population. Scandinavian
# Journal of Statistics 11: 265–270.
# Chao, A. & Lee, S.-M. (1992) Estimating the number of classes via sample coverage. Journal of the
# American Statistical Association 87: 210–217.
# Fisher, R.A., Corbet, A.S. & Williams, C.B. (1943) The relation between the number of species and
# the number of individuals in a random sample of an animal population. Journal of Animal Ecology
# 12: 42–58.
# Hurlbert, S.H. (1971) The nonconcept of species diversity: a critique and alternative parameters.
# Ecology 52: 577–586.
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.31 [software]. https://github.com/shripkj-stack/fieldclass
# Margalef, R. (1958) Information theory in ecology. General Systems 3: 36–71.
# Menhinick, E.F. (1964) A comparison of some species-individuals diversity indices applied to
# samples of field insects. Ecology 45: 859–861.
# Oksanen, J., Simpson, G.L., Blanchet, F.G., Kindt, R., Legendre, P., Minchin, P.R. et al. vegan:
# Community Ecology Package. R package. https://CRAN.R-project.org/package=vegan
# Pielou, E.C. (1966) The measurement of diversity in different types of biological collections.
# Journal of Theoretical Biology 13: 131–144.
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
# Shannon, C.E. (1948) A mathematical theory of communication. Bell System Technical Journal 27:
# 379–423.
# Simpson, E.H. (1949) Measurement of diversity. Nature 163: 688.
#
# Citation entries from R: citation(); citation("vegan")
