# One-way ANOVA with Tukey HSD
# R script exported from FieldClass v1.31 on 2026-12-01.
# It repeats the analysis with base R only and then compares R's results with the app's.
#
# The data are written into the script, so it runs on its own (in RStudio: open it and click Source).

y <- c(12, 13, 15, 14, 18, 17, 19, 20, 21, 10, 11, 12, 9)
group <- factor(rep(c("Pond A", "Pond B", "Pond B (2)"),
                   times = c(4, 5, 4)), levels = c("Pond A", "Pond B", "Pond B (2)"))
d <- data.frame(group, y)
fit <- aov(y ~ group, data = d)
print(summary(fit))
tab <- summary(fit)[[1]]
ssb <- tab[1, "Sum Sq"]; ssw <- tab[2, "Sum Sq"]; msw <- tab[2, "Mean Sq"]
eta2 <- ssb / (ssb + ssw); omega2 <- max(0, (ssb - tab[1, "Df"] * msw) / (ssb + ssw + msw))
cat(sprintf("eta^2 = %.4f; omega^2 = %.4f\n", eta2, omega2))
tk <- TukeyHSD(fit)$group  # Tukey-Kramer for unequal group sizes
print(tk)

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("F", tab[1, "F value"], 42.19230769230769)
brtd_check("p", tab[1, "Pr(>F)"], 0.000013350389850274508, 0.000001)
brtd_check("SS between", tab[1, "Sum Sq"], 168.76923076923077)
brtd_check("SS within", tab[2, "Sum Sq"], 20)
brtd_check("eta squared", eta2, 0.8940505297473512)
brtd_check("omega squared", omega2, 0.8637096774193549)
brtd_check("Tukey Pond B - Pond A: difference", tk[1, "diff"], 5.5)
brtd_check("Tukey Pond B - Pond A: lower", tk[1, "lwr"], 2.8993790965651347)
brtd_check("Tukey Pond B - Pond A: upper", tk[1, "upr"], 8.100620903434866)
brtd_check("Tukey Pond B - Pond A: adjusted p", tk[1, "p adj"], 0.00046163282968880726, 0.00001)
brtd_check("Tukey Pond B (2) - Pond A: difference", tk[2, "diff"], -3)
brtd_check("Tukey Pond B (2) - Pond A: lower", tk[2, "lwr"], -5.741295128499661)
brtd_check("Tukey Pond B (2) - Pond A: upper", tk[2, "upr"], -0.2587048715003393)
brtd_check("Tukey Pond B (2) - Pond A: adjusted p", tk[2, "p adj"], 0.032706007468252696, 0.00001)
brtd_check("Tukey Pond B (2) - Pond B: difference", tk[3, "diff"], -8.5)
brtd_check("Tukey Pond B (2) - Pond B: lower", tk[3, "lwr"], -11.100620903434866)
brtd_check("Tukey Pond B (2) - Pond B: upper", tk[3, "upr"], -5.899379096565134)
brtd_check("Tukey Pond B (2) - Pond B: adjusted p", tk[3, "p adj"], 0.000011690401806485617, 0.00001)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- character(0)
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Differences among the 3 groups (n = 4, 5, 4) were tested with one-way ANOVA; effect sizes are η²
# and ω². Pairwise differences were tested with Tukey’s honestly significant difference test (Tukey
# 1949), in the Tukey–Kramer form for unequal group sizes (Kramer 1956), with family-wise 95%
# confidence intervals. The significance level was α = 0.05. Analyses were carried out in
# FieldClass v1.31 (Jana 2026). All reported values can be reproduced with the R script exported
# from the app, which uses R (R Core Team 2024).
#
# References
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.31 [software]. https://github.com/shripkj-stack/fieldclass
# Kramer, C.Y. (1956) Extension of multiple range tests to group means with unequal numbers of
# replications. Biometrics 12: 307–310.
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
# Tukey, J.W. (1949) Comparing individual means in the analysis of variance. Biometrics 5: 99–114.
#
# Citation entries from R: citation()
