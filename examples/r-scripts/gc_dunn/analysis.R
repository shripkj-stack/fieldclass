# Group comparison: Kruskal–Wallis test with Dunn comparisons
# R script exported from FieldClass v1.31 on 2026-12-01.
# It repeats the analysis with R and the packages rstatix, multcompView and then compares R's results with the app's.
#
# The data are written into the script, so it runs on its own (in RStudio: open it and click Source).
#
# Packages (install once): install.packages(c("rstatix", "multcompView"))

suppressPackageStartupMessages(library(rstatix))
suppressPackageStartupMessages(library(multcompView))

y <- c(12, 13, 15, 14, 16, 13, 18, 17, 19, 20, 21, 10, 11, 12, 9, 13, 14, 15, 13, 16, 15)
group <- factor(rep(c("A", "B", "C", "D"),
  times = c(6, 5, 5, 5)), levels = c("A", "B", "C", "D"))
d <- data.frame(group, y)
kw <- kruskal.test(y ~ group, data = d)
print(kw)
dn <- as.data.frame(dunn_test(d, y ~ group, p.adjust.method = "holm"))
print(dn)
p_pairs <- dn$p.adj
names(p_pairs) <- c("B-A", "C-A", "D-A", "C-B", "D-B", "D-C")
lt <- multcompLetters(p_pairs, threshold = 0.05)$Letters
print(lt)
# Letters shown in the app (a = highest median): A = ab, B = a, C = b, D = ab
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
brtd_check("Mean of A", mean(d$y[d$group == "A"]), 13.833333333333334)
brtd_check("Mean of B", mean(d$y[d$group == "B"]), 19)
brtd_check("Mean of C", mean(d$y[d$group == "C"]), 11)
brtd_check("Mean of D", mean(d$y[d$group == "D"]), 14.6)
brtd_check("Kruskal-Wallis H", kw$statistic, 15.948128693368357)
brtd_check("Kruskal-Wallis p", kw$p.value, 0.0011620923949192691, 0.000001)
brtd_check("B - A: z", dn$statistic[1], 2.4756318504885946)
brtd_check("B - A: adjusted p", dn$p.adj[1], 0.06650032128707961, 0.00001)
brtd_check("C - A: z", dn$statistic[2], -1.645960635730255)
brtd_check("C - A: adjusted p", dn$p.adj[2], 0.20658920663701918, 0.00001)
brtd_check("D - A: z", dn$statistic[3], 0.575417132816268)
brtd_check("D - A: adjusted p", dn$p.adj[3], 0.5650092197723826, 0.00001)
brtd_check("C - B: z", dn$statistic[4], -3.946124373430768)
brtd_check("C - B: adjusted p", dn$p.adj[4], 0.0004765582050541006, 0.00001)
brtd_check("D - B: z", dn$statistic[5], -1.8193170812570423)
brtd_check("D - B: adjusted p", dn$p.adj[5], 0.20658920663701918, 0.00001)
brtd_check("D - C: z", dn$statistic[6], 2.1268072921737255)
brtd_check("D - C: adjusted p", dn$p.adj[6], 0.1337443926769657, 0.00001)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- c("rstatix", "multcompView")
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Groups (n = 6, 5, 5, 5) were compared with the Kruskal–Wallis test (Kruskal & Wallis 1952)
# followed by Dunn’s pairwise tests (Dunn 1964) with Holm adjustment of p-values (Holm 1979).
# Groups sharing a letter in the figure do not differ significantly (α = 0.05); letters were
# assigned with the insert-and-absorb algorithm (Piepho 2004). Analyses were carried out in
# FieldClass v1.31 (Jana 2026). All reported values can be reproduced with the R script exported
# from the app, which uses R (R Core Team 2024) and the packages rstatix (Kassambara) and
# multcompView (Graves et al.).
#
# References
# Dunn, O.J. (1964) Multiple comparisons using rank sums. Technometrics 6: 241–252.
# Graves, S., Piepho, H.-P., Selzer, L. & Dorai-Raj, S. multcompView: Visualizations of Paired
# Comparisons. R package. https://CRAN.R-project.org/package=multcompView
# Holm, S. (1979) A simple sequentially rejective multiple test procedure. Scandinavian Journal of
# Statistics 6: 65–70.
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.31 [software]. https://github.com/shripkj-stack/fieldclass
# Kassambara, A. rstatix: Pipe-Friendly Framework for Basic Statistical Tests. R package.
# https://CRAN.R-project.org/package=rstatix
# Kruskal, W.H. & Wallis, W.A. (1952) Use of ranks in one-criterion variance analysis. Journal of
# the American Statistical Association 47: 583–621.
# Piepho, H.-P. (2004) An algorithm for a letter-based representation of all-pairwise comparisons.
# Journal of Computational and Graphical Statistics 13: 456–466.
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
#
# Citation entries from R: citation(); citation("rstatix"); citation("multcompView")
