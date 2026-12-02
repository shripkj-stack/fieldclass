# Test choice: assumption checks
# R script exported from FieldClass v1.36 on 2026-12-02.
# It repeats the analysis with base R only and then compares R's results with the app's.
#
# The data are written into the script, so it runs on its own (in RStudio: open it and click Source).
# Recommended by the guide: One-way ANOVA + Tukey HSD.

d <- data.frame(
  g = factor(rep(c("Pond", "Paddy", "River"), c(8, 8, 8)), levels = c("Pond", "Paddy", "River")),
  y = c(31.2, 30.8, 32.5, 29.9, 31, 30.4, 31.8, 30.1, 29.4, 28.8, 30.1, 29, 28.2, 30.6, 28.9, 29.7, 
  30.2, 31.5, 29.8, 30.9, 33.9, 30.6, 31.2, 32.4))
y <- d$y; g <- d$g

# Normality in each group (Shapiro-Wilk), skewness and Q-Q plots
sw <- tapply(y, g, function(v) if (length(v) >= 3 && diff(range(v)) > 0) shapiro.test(v) else NULL); print(sw)
op <- par(mfrow = c(1, nlevels(g))); for (lv in levels(g)) { qqnorm(y[g == lv], main = lv); qqline(y[g == lv]) }; par(op)

# Equal variances: Brown-Forsythe (Levene with medians); car::leveneTest(y ~ g) gives the same
bf <- anova(lm(abs(y - ave(y, g, FUN = median)) ~ g)); print(bf)
cat(sprintf("Largest / smallest SD = %.3f\n", max(tapply(y, g, sd)) / min(tapply(y, g, sd))))

# Recommended test: One-way ANOVA + Tukey HSD
fit <- aov(y ~ g); print(summary(fit)); print(TukeyHSD(fit))

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("Shapiro-Wilk W (Pond)", sw[[1]]$statistic, 0.9586157024061804)
brtd_check("Shapiro-Wilk p (Pond)", sw[[1]]$p.value, 0.7968144493049008, 0.000001)
brtd_check("Shapiro-Wilk W (Paddy)", sw[[2]]$statistic, 0.9776152607176263)
brtd_check("Shapiro-Wilk p (Paddy)", sw[[2]]$p.value, 0.9501558982325067, 0.000001)
brtd_check("Shapiro-Wilk W (River)", sw[[3]]$statistic, 0.9259215971158707)
brtd_check("Shapiro-Wilk p (River)", sw[[3]]$p.value, 0.4797234853409319, 0.000001)
brtd_check("Brown-Forsythe F", bf$`F value`[1], 0.580945659844739)
brtd_check("Brown-Forsythe p", bf$`Pr(>F)`[1], 0.5681080933409955, 0.000001)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- character(0)
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Normality within each group was assessed with the Shapiro–Wilk test (Shapiro & Wilk 1965; Royston
# 1995), skewness, Tukey’s fences for outliers and normal Q–Q plots, and homogeneity of variances
# with the Brown–Forsythe test (Brown & Forsythe 1974). Groups were compared with a one-way ANOVA +
# Tukey HSD (Tukey 1949). Analyses were carried out in FieldClass v1.36 (Jana 2026). All reported
# values can be reproduced with the R script exported from the app, which uses R (R Core Team
# 2024).
#
# References
# Brown, M.B. & Forsythe, A.B. (1974) Robust tests for the equality of variances. Journal of the
# American Statistical Association 69: 364–367.
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.36 [software]. Zenodo. https://doi.org/10.5281/zenodo.24728987
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
# Royston, P. (1995) Remark AS R94: a remark on algorithm AS 181: the W-test for normality. Applied
# Statistics 44: 547–551.
# Shapiro, S.S. & Wilk, M.B. (1965) An analysis of variance test for normality (complete samples).
# Biometrika 52: 591–611.
# Tukey, J.W. (1949) Comparing individual means in the analysis of variance. Biometrics 5: 99–114.
#
# Citation entries from R: citation()
