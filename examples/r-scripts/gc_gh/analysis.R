# Group comparison: Welch ANOVA with Games–Howell comparisons
# R script exported from FieldClass v1.31 on 2026-12-01.
# It repeats the analysis with R and the packages rstatix, multcompView and then compares R's results with the app's.
#
# The data are written into the script, so it runs on its own (in RStudio: open it and click Source).
#
# Packages (install once): install.packages(c("rstatix", "multcompView"))

suppressPackageStartupMessages(library(rstatix))
suppressPackageStartupMessages(library(multcompView))

y <- c(12, 13, 15, 14, 16, 30, 18, 17, 19, 20, 21, 10, 11, 12, 9, 13, 2, 25, 14, 15, 13, 16, 15)
group <- factor(rep(c("A", "B", "C", "D"),
  times = c(6, 5, 7, 5)), levels = c("A", "B", "C", "D"))
d <- data.frame(group, y)
w <- oneway.test(y ~ group, data = d, var.equal = FALSE)  # Welch ANOVA
print(w)
gh <- as.data.frame(games_howell_test(d, y ~ group, conf.level = 0.95))
print(gh)
p_pairs <- gh$p.adj
games_p <- gh$p.adj  # rstatix rounds p.adj to 4 digits; exact values below
games_p <- with(gh, { m <- tapply(d$y, d$group, mean); v <- tapply(d$y, d$group, var); n <- tapply(d$y, d$group, length)
  sapply(seq_len(nrow(gh)), function(i) { a <- v[group1[i]] / n[group1[i]]; b <- v[group2[i]] / n[group2[i]]
    df <- (a + b)^2 / (a^2 / (n[group1[i]] - 1) + b^2 / (n[group2[i]] - 1))
    q <- abs(m[group2[i]] - m[group1[i]]) / sqrt((a + b) / 2)
    ptukey(q, 4, df, lower.tail = FALSE) }) })
names(p_pairs) <- c("B-A", "C-A", "D-A", "C-B", "D-B", "D-C")
lt <- multcompLetters(p_pairs, threshold = 0.05)$Letters
print(lt)
# Letters shown in the app (a = highest mean): A = ab, B = a, C = ab, D = b
# Letter names can differ; groups that share a letter should be the same in both.

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("Mean of A", mean(d$y[d$group == "A"]), 16.666666666666668)
brtd_check("Mean of B", mean(d$y[d$group == "B"]), 19)
brtd_check("Mean of C", mean(d$y[d$group == "C"]), 11.714285714285714)
brtd_check("Mean of D", mean(d$y[d$group == "D"]), 14.6)
brtd_check("Welch F", w$statistic, 8.332755331299449)
brtd_check("Welch denominator df", w$parameter[2], 10.036819036659027)
brtd_check("Welch p", w$p.value, 0.004458978600844516, 0.000001)
brtd_check("B - A: difference", gh$estimate[1], 2.333333333333332)
brtd_check("B - A: adjusted p", games_p[1], 0.8397613856472643, 0.00001)
brtd_check("C - A: difference", gh$estimate[2], -4.952380952380954)
brtd_check("C - A: adjusted p", games_p[2], 0.5734643375198476, 0.00001)
brtd_check("D - A: difference", gh$estimate[3], -2.066666666666668)
brtd_check("D - A: adjusted p", games_p[3], 0.8756027179946844, 0.00001)
brtd_check("C - B: difference", gh$estimate[4], -7.2857142857142865)
brtd_check("C - B: adjusted p", games_p[4], 0.11159520096887865, 0.00001)
brtd_check("D - B: difference", gh$estimate[5], -4.4)
brtd_check("D - B: adjusted p", games_p[5], 0.005639398586240296, 0.00001)
brtd_check("D - C: difference", gh$estimate[6], 2.885714285714286)
brtd_check("D - C: adjusted p", games_p[6], 0.7070697449807897, 0.00001)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- c("rstatix", "multcompView")
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Because variances were not assumed equal, group means (n = 6, 5, 7, 5) were compared with Welch’s
# one-way ANOVA (Welch 1951) followed by Games–Howell pairwise comparisons (Games & Howell 1976).
# Groups sharing a letter in the figure do not differ significantly (α = 0.05); letters were
# assigned with the insert-and-absorb algorithm (Piepho 2004). Analyses were carried out in
# FieldClass v1.31 (Jana 2026). All reported values can be reproduced with the R script exported
# from the app, which uses R (R Core Team 2024) and the packages rstatix (Kassambara) and
# multcompView (Graves et al.).
#
# References
# Games, P.A. & Howell, J.F. (1976) Pairwise multiple comparison procedures with unequal n’s and/or
# variances: a Monte Carlo study. Journal of Educational Statistics 1: 113–125.
# Graves, S., Piepho, H.-P., Selzer, L. & Dorai-Raj, S. multcompView: Visualizations of Paired
# Comparisons. R package. https://CRAN.R-project.org/package=multcompView
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.31 [software]. https://github.com/shripkj-stack/fieldclass
# Kassambara, A. rstatix: Pipe-Friendly Framework for Basic Statistical Tests. R package.
# https://CRAN.R-project.org/package=rstatix
# Piepho, H.-P. (2004) An algorithm for a letter-based representation of all-pairwise comparisons.
# Journal of Computational and Graphical Statistics 13: 456–466.
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
# Welch, B.L. (1951) On the comparison of several mean values: an alternative approach. Biometrika
# 38: 330–336.
#
# Citation entries from R: citation(); citation("rstatix"); citation("multcompView")
