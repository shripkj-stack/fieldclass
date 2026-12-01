# Resource selection (use vs availability)
# R script exported from Biology Research & Teaching Desktop v1.30 on 2026-12-01.
# It repeats the analysis with base R only and then compares R's results with the app's.
#
# The data are written into the script, so it runs on its own (in RStudio: open it and click Source).

used  <- c("Floating leaves" = 46, "Emergent stems" = 31, "Submerged plants" = 9, "Algal mats" = 3, "Woody debris" = 11)
avail <- c(0.15, 0.25, 0.2, 0.15, 0.25)
p <- avail / sum(avail); n <- sum(used); k <- length(used)
chi <- chisq.test(used, p = p)  # goodness of fit: use vs availability
print(chi)
G <- 2 * sum(ifelse(used > 0, used * log(used / (n * p)), 0)); pG <- pchisq(G, k - 1, lower.tail = FALSE)
# Neu et al. (1974) Bonferroni intervals and Manly selection ratios
r <- used / n; z <- qnorm(1 - 0.05 / (2 * k)); se <- sqrt(r * (1 - r) / n)
w <- r / p; se_w <- sqrt(r * (1 - r) / (n * p^2)); B <- w / sum(w)
tab <- data.frame(used = used, r = r, available = p, lower = pmax(0, r - z * se), upper = pmin(1, r + z * se),
  ivlev = (r - p) / (r + p), manly_w = w, w_lower = pmax(0, w - z * se_w), w_upper = w + z * se_w, manly_alpha = B)
tab$selection <- ifelse(p < tab$lower, "preferred", ifelse(p > tab$upper, "avoided", "in proportion"))
print(tab, digits = 4)
cat(sprintf("G = %.4f, p = %.4g\n", G, pG))

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with Biology Research & Teaching Desktop:\n")
brtd_check("Chi-squared", chi$statistic, 88.99666666666666)
brtd_check("Chi-squared p", chi$p.value, 2.1508734937808152e-18, 0.000001)
brtd_check("G", G, 74.33995735978328)
brtd_check("G p", pG, 2.7479275880192844e-15, 0.000001)
brtd_check("Floating leaves: Manly w", w[1], 3.066666666666667)
brtd_check("Floating leaves: upper Bonferroni limit", tab$upper[1], 0.5883786709579778)
brtd_check("Emergent stems: Manly w", w[2], 1.24)
brtd_check("Emergent stems: upper Bonferroni limit", tab$upper[2], 0.42913036485121836)
brtd_check("Submerged plants: Manly w", w[3], 0.44999999999999996)
brtd_check("Submerged plants: upper Bonferroni limit", tab$upper[3], 0.16371553646441422)
brtd_check("Algal mats: Manly w", w[4], 0.2)
brtd_check("Algal mats: upper Bonferroni limit", tab$upper[4], 0.07394035629005728)
brtd_check("Woody debris: Manly w", w[5], 0.44)
brtd_check("Woody debris: upper Bonferroni limit", tab$upper[5], 0.19059506047146924)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- character(0)
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Use of resources was compared with their availability with a chi-square goodness-of-fit test and
# a G-test. Resources were classed as used more or less than expected when the availability fell
# outside the Bonferroni-adjusted 95% confidence interval of the proportion used (Neu et al. 1974);
# Manly’s selection ratios (Manly et al. 2002) and Ivlev’s electivity index (Ivlev 1961) are also
# reported. Analyses were carried out in Biology Research & Teaching Desktop v1.30 (Jana 2026). All
# reported values can be reproduced with the R script exported from the app, which uses R (R Core
# Team 2024).
#
# References
# Ivlev, V.S. (1961) Experimental Ecology of the Feeding of Fishes. Yale University Press, New
# Haven.
# Jana, P.K. (2026) Biology Research & Teaching Desktop, version 1.30 [software].
# Manly, B.F.J., McDonald, L.L., Thomas, D.L., McDonald, T.L. & Erickson, W.P. (2002) Resource
# Selection by Animals, 2nd edn. Kluwer, Dordrecht.
# Neu, C.W., Byers, C.R. & Peek, J.M. (1974) A technique for analysis of utilization–availability
# data. Journal of Wildlife Management 38: 541–545.
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
#
# Citation entries from R: citation()
