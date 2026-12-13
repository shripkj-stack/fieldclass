# Agreement between two screening reviewers
# R script exported from FieldClass v1.48 on 2026-12-13.
# It repeats the analysis with R and the package psych and then compares R's results with the app's.
#
# Files: keep this script in the same folder as screening_pairs.csv.
# In RStudio: Session > Set Working Directory > To Source File Location, then click Source.
#
# Packages (install once): install.packages(c("psych"))
# reviewer_a is P. K. Jana, reviewer_b is S. Roy.
# PABAK and AC1 are computed with base R from their published formulas.

suppressPackageStartupMessages(library(psych))

pairs <- read.csv("screening_pairs.csv", fileEncoding = "UTF-8-BOM")
agree <- function(a, b) {
  lv <- sort(unique(c(a, b))); q <- length(lv)
  ck <- cohen.kappa(cbind(a, b))   # psych: kappa, var.kappa and CI (Fleiss, Cohen & Everitt 1969)
  p <- table(factor(a, lv), factor(b, lv)) / length(a)
  po <- sum(diag(p)); pk <- (rowSums(p) + colSums(p)) / 2; pe <- sum(pk * (1 - pk)) / (q - 1)
  list(n = length(a), agreement = po, kappa = ck$kappa, se = sqrt(ck$var.kappa), ci = ck$confid[1, c(1, 3)],
       PABAK = (q * po - 1) / (q - 1), AC1 = (po - pe) / (1 - pe), table = table(reviewer_a = a, reviewer_b = b))
}
r1 <- with(pairs[pairs$stage == "Title/Abstract", ], agree(reviewer_a, reviewer_b))   # Title/Abstract
print(r1)

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("Title/Abstract: observed agreement", r1$agreement, 0.825, 1e-9)
brtd_check("Title/Abstract: Cohen's kappa", r1$kappa, 0.6963123644251626, 1e-9)
brtd_check("Title/Abstract: SE of kappa", r1$se, 0.10274529668626667, 1e-9)
brtd_check("Title/Abstract: kappa lower 95% limit", r1$ci[1], 0.49493528333919745, 1e-9)
brtd_check("Title/Abstract: kappa upper 95% limit", r1$ci[2], 0.8976894455111278, 1e-9)
brtd_check("Title/Abstract: PABAK", r1$PABAK, 0.7374999999999998, 1e-9)
brtd_check("Title/Abstract: Gwet's AC1", r1$AC1, 0.7550306211723534, 1e-9)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- c("psych")
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Records were screened independently by two reviewers (P. K. Jana and S. Roy) at the
# title/abstract stage (Page et al. 2021); disagreements were resolved by discussion to reach a
# consensus decision. Agreement between the reviewers was summarised as the percentage of records
# with the same decision and as Cohen’s kappa (Cohen 1960), with a 95% confidence interval from its
# large-sample standard error (Fleiss, Cohen & Everitt 1969). Because kappa is low when one
# decision is much more common than the others, the prevalence-adjusted bias-adjusted kappa (PABAK)
# (Byrt, Bishop & Carlin 1993) and Gwet’s AC1 (Gwet 2008) are also reported. Results —
# title/abstract (40 records): agreement 82.50%, κ = 0.70 (95% CI 0.49 to 0.90), PABAK = 0.74, AC1
# = 0.76. Analyses were carried out in FieldClass v1.48 (Jana 2026). All reported values can be
# reproduced with the R script exported from the app, which uses R (R Core Team 2024) and the
# package psych (Revelle 2024).
#
# References
# Byrt, T., Bishop, J. & Carlin, J.B. (1993) Bias, prevalence and kappa. Journal of Clinical
# Epidemiology 46: 423–429.
# Cohen, J. (1960) A coefficient of agreement for nominal scales. Educational and Psychological
# Measurement 20: 37–46.
# Fleiss, J.L., Cohen, J. & Everitt, B.S. (1969) Large sample standard errors of kappa and weighted
# kappa. Psychological Bulletin 72: 323–327.
# Gwet, K.L. (2008) Computing inter-rater reliability and its variance in the presence of high
# agreement. British Journal of Mathematical and Statistical Psychology 61: 29–48.
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.48 [software]. Zenodo. https://doi.org/10.5281/zenodo.24728987
# Page, M.J., McKenzie, J.E., Bossuyt, P.M. et al. (2021) The PRISMA 2020 statement: an updated
# guideline for reporting systematic reviews. BMJ 372: n71.
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
# Revelle, W. (2024) psych: Procedures for Psychological, Psychometric, and Personality Research.
# Northwestern University, Evanston, Illinois. R package. https://CRAN.R-project.org/package=psych
#
# Citation entries from R: citation(); citation("psych")
