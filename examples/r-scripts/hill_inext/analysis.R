# Hill numbers: rarefaction and extrapolation (iNEXT)
# R script exported from FieldClass v1.35 on 2026-12-01.
# It repeats the analysis with base R only and then compares R's results with the app's.
#
# The data are written into the script, so it runs on its own (in RStudio: open it and click Source).
# Optional package for curves, confidence intervals and plots: install.packages("iNEXT")
# Bootstrap confidence intervals depend on random numbers, so they differ slightly between R and the app; point estimates agree.
# iNEXT finds the size for a given coverage numerically, so its coverage-based values may differ in the 4th significant digit.

# ---- Data: one vector per assemblage (counts of individuals per species) ----
x <- list(
  "Girdled" = c(46, 22, 17, 15, 15, 9, 8, 6, 6, 4, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1),
  "Logged" = c(88, 22, 16, 15, 13, 10, 8, 8, 7, 7, 7, 5, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 
  1, 1, 1, 1, 1, 1, 1)
)
datatype <- "abundance"; inc <- FALSE
level_size <- 336      # common sample size for the comparison
level_cov <- 0.9635700847057491  # common sample coverage for the comparison
endpoint <- NULL  # NULL = extrapolate to double each reference sample

# ---- Base-R transcription of the iNEXT 3.0.2 point estimators (an independent check that needs no packages) ----
## Base-R transcription of the point estimators in iNEXT 3.0.2 (Chao et al. 2014; Hsieh, Ma & Chao 2016).
## x: abundance counts, or c(T, incidence frequencies) when inc = TRUE.
inx_split <- function(x, inc) {
  if (inc) list(N = x[1], y = x[-1][x[-1] > 0], U = sum(x[-1])) else list(N = sum(x), y = x[x > 0], U = sum(x))
}
inx_f0 <- function(y, N) { f1 <- sum(y == 1); f2 <- sum(y == 2); if (f2 == 0) (N - 1) / N * f1 * (f1 - 1) / 2 else (N - 1) / N * f1^2 / 2 / f2 }
## rarefied Hill numbers at integer size m < N (iNEXT's RTD / RTD_inc)
inx_rtd <- function(y, N, U, m, inc) {
  fh <- sapply(1:m, function(k) { ok <- y >= k & y <= N - m + k; sum(exp(lchoose(y[ok], k) + lchoose(N - y[ok], m - k) - lchoose(N, m))) })
  k <- 1:m; Ut <- if (inc) m * U / N else m
  c(sum(fh), exp(-sum(k / Ut * log(k / Ut) * fh)), 1 / sum((k / Ut)^2 * fh))
}
inx_obs <- function(y, U) { p <- y / U; c(length(y), exp(-sum(p * log(p))), 1 / sum(p^2)) }
inx_asy <- function(y, N, U, inc) {
  f1 <- sum(y == 1); f2 <- sum(y == 2); S <- length(y)
  A <- if (f2 > 0 && f1 > 0) 2 * f2 / ((N - 1) * f1 + 2 * f2) else if (f2 == 0 && f1 > 1) 2 / ((N - 1) * (f1 - 1) + 2) else 1
  tail <- if (A == 1) 0 else (f1 / N) * (1 - A)^(1 - N) * round(-log(A) - sum((1 - A)^(1:(N - 1)) / (1:(N - 1))), 12)
  yy <- y[y <= N - 1]; h <- sum(sapply(yy, function(v) v / N * sum(1 / (v:(N - 1)))))
  if (!inc) c(S + inx_f0(y, N), exp(h + tail), 1 / sum(y * (y - 1) / N / (N - 1)))
  else c(S + inx_f0(y, N), exp((N / U) * (h + tail) + log(U / N)), (U / N)^2 / sum(y * (y - 1) / N / (N - 1)))
}
inx_chat_int <- function(y, N, U, m, inc) {
  f1 <- sum(y == 1); f0 <- inx_f0(y, N); A <- if (f1 > 0) N * f0 / (N * f0 + f1) else 1; D <- if (inc) U else N
  if (m < N) { yy <- y[(N - y) >= m]; 1 - sum(yy / D * exp(lgamma(N - yy + 1) - lgamma(N - yy - m + 1) - lgamma(N) + lgamma(N - m))) }
  else if (m == N) 1 - f1 / D * A else 1 - f1 / D * A^(m - N + 1)
}
inx_chat <- function(x, m, inc = FALSE) {
  s <- inx_split(x, inc)
  sapply(m, function(mm) if (mm < s$N && mm != round(mm)) (ceiling(mm) - mm) * inx_chat_int(s$y, s$N, s$U, floor(mm), inc) + (mm - floor(mm)) * inx_chat_int(s$y, s$N, s$U, ceiling(mm), inc)
                         else inx_chat_int(s$y, s$N, s$U, mm, inc))
}
## Hill numbers q = 0, 1, 2 at size m (rarefaction, observed or extrapolation); returns a 3 x length(m) matrix
inx_qd <- function(x, m, inc = FALSE) {
  s <- inx_split(x, inc); y <- s$y; N <- s$N; U <- s$U
  obs <- inx_obs(y, U); asy <- inx_asy(y, N, U, inc); r1 <- inx_rtd(y, N, U, N - 1, inc)
  beta <- ifelse(asy != r1, (obs - r1) / (asy - r1), 0)
  one <- function(mm) {
    if (mm < N) { if (mm == round(mm)) inx_rtd(y, N, U, mm, inc) else (ceiling(mm) - mm) * inx_rtd(y, N, U, floor(mm), inc) + (mm - floor(mm)) * inx_rtd(y, N, U, ceiling(mm), inc) }
    else if (mm == N) obs
    else { e <- obs + (asy - obs) * (1 - (1 - beta)^(mm - N))
      e[3] <- if (inc) 1 / ((1 / mm) * (N / U) + (1 - 1 / mm) * sum(y * (y - 1) / U^2 / (1 - 1 / N))) else 1 / ((1 / mm) + (1 - 1 / mm) * sum(y * (y - 1) / N / (N - 1)))
      e }
  }
  sapply(m, one)
}
## sample size that reaches coverage C (iNEXT's invChat, solved exactly)
inx_m_for_C <- function(x, C, inc = FALSE) {
  s <- inx_split(x, inc); y <- s$y; N <- s$N; U <- s$U; refC <- inx_chat(x, N, inc)
  if (abs(refC - C) < 1e-14) return(N)
  if (C < refC) { mm <- uniroot(function(m) inx_chat(x, m, inc) - C, c(0, N), tol = 1e-12)$root }
  else { f1 <- sum(y == 1); f2 <- sum(y == 2); D <- if (inc) U else N
    A <- if (f1 > 0 && f2 > 0) (N - 1) * f1 / ((N - 1) * f1 + 2 * f2) else if (f1 > 1 && f2 == 0) (N - 1) * (f1 - 1) / ((N - 1) * (f1 - 1) + 2) else 0
    mm <- N + if (A == 0) 0 else (log(D / f1) + log(1 - C)) / log(A) - 1 }
  max(mm, 1)
}
## iNEXT's default knots: 40 sizes from 1 to the endpoint, the reference sample in the middle
inx_knots <- function(N, endpoint = 2 * N, knots = 40) {
  m <- if (endpoint <= N) floor(seq(1, endpoint, length.out = floor(knots))) else
    c(floor(seq(1, N - 1, length.out = floor(knots / 2) - 1)), N, floor(seq(N + 1, endpoint, length.out = floor(knots / 2))))
  unique(c(1, m[-1]))
}

info <- t(sapply(x, function(v) { s <- inx_split(v, inc); c(size = s$N, S_obs = length(s$y), coverage = inx_chat(v, s$N, inc)) }))
asy <- t(sapply(x, function(v) { s <- inx_split(v, inc); inx_asy(s$y, s$N, s$U, inc) })); colnames(asy) <- c("q0", "q1", "q2")
std_size <- t(sapply(x, function(v) inx_qd(v, level_size, inc))); colnames(std_size) <- c("q0", "q1", "q2")
m_cov <- sapply(x, function(v) inx_m_for_C(v, level_cov, inc))
std_cov <- t(sapply(names(x), function(k) inx_qd(x[[k]], m_cov[[k]], inc))); colnames(std_cov) <- c("q0", "q1", "q2")
cat("\nSample summary\n"); print(round(info, 4))
cat("\nAsymptotic diversity (Chao1/Chao2 richness, Shannon and Simpson diversity)\n"); print(round(asy, 4))
cat(sprintf("\nDiversity at a common size of %g\n", level_size)); print(round(std_size, 4))
cat(sprintf("\nDiversity at a common coverage of %.2f%% (sizes needed: %s)\n", 100 * level_cov, paste(round(m_cov, 2), collapse = ", "))); print(round(std_cov, 4))

# ---- The iNEXT package: the same estimates, curves with bootstrap confidence intervals, and plots ----
asy_inext <- asy; size_inext <- std_size; cov_inext <- std_cov
if (requireNamespace("iNEXT", quietly = TRUE)) {
  library(iNEXT)
  out <- iNEXT(x, q = c(0, 1, 2), datatype = datatype, endpoint = endpoint, knots = 40, se = TRUE, nboot = 100)
  print(out$DataInfo); print(out$AsyEst)
  ae <- out$AsyEst; asy_inext <- t(sapply(names(x), function(k) ae$Estimator[ae$Assemblage == k]))
  es <- estimateD(x, q = c(0, 1, 2), datatype = datatype, base = "size", level = level_size); print(es)
  size_inext <- t(sapply(names(x), function(k) es$qD[es$Assemblage == k]))
  ec <- estimateD(x, q = c(0, 1, 2), datatype = datatype, base = "coverage", level = level_cov); print(ec)
  cov_inext <- t(sapply(names(x), function(k) ec$qD[ec$Assemblage == k]))
  print(ggiNEXT(out, type = 1, facet.var = "Order.q"))  # size-based rarefaction/extrapolation curves
  print(ggiNEXT(out, type = 2))                         # sample completeness curves
  print(ggiNEXT(out, type = 3, facet.var = "Order.q"))  # coverage-based curves
  cat(sprintf("\niNEXT %s was used for the rows marked iNEXT below.\n", packageVersion("iNEXT")))
} else cat("\nThe iNEXT package is not installed, so the rows marked iNEXT below use the base-R transcription.\nInstall it for curves with confidence intervals and plots: install.packages(\"iNEXT\")\n")

# ---- Comparison with the app (values shown in the app when this script was exported) ----
brtd_n <- 0; brtd_bad <- 0
brtd_check <- function(what, r, app, tol = 1e-6) {
  r <- suppressWarnings(as.numeric(r)[1])
  ok <- is.finite(r) && abs(r - app) <= tol * max(1, abs(app))
  brtd_n <<- brtd_n + 1; if (!ok) brtd_bad <<- brtd_bad + 1
  cat(sprintf("  %-44s R: %-14s app: %-14s %s\n", what, format(signif(r, 7)), format(signif(app, 7)), if (ok) "MATCH" else "DIFFERS"))
}
cat("\nComparison with FieldClass:\n")
brtd_check("Girdled: sample coverage", info[1, "coverage"], 0.9288554387957967)
brtd_check("Girdled: asymptote q = 0", asy[1, 1], 43.89285714285714)
brtd_check("Girdled: asymptote q = 1", asy[1, 2], 13.8262534484139)
brtd_check("Girdled: asymptote q = 2", asy[1, 3], 8.174825174825175)
brtd_check("Girdled: at size 336, q = 0", std_size[1, 1], 34.730733446353035)
brtd_check("Girdled: at size 336, q = 1", std_size[1, 2], 13.016965787720068)
brtd_check("Girdled: at size 336, q = 2", std_size[1, 3], 8.003912458735787)
brtd_check("Girdled: size for coverage", m_cov[[1]], 336.0000000000003)
brtd_check("Girdled: at coverage, q = 0", std_cov[1, 1], 34.73073344635304)
brtd_check("Girdled: at coverage, q = 1", std_cov[1, 2], 13.01696578772007)
brtd_check("Girdled: at coverage, q = 2", std_cov[1, 3], 8.003912458735787)
brtd_check("Girdled: iNEXT asymptote q = 0", asy_inext[1, 1], 43.89285714285714, 1e-5)
brtd_check("Girdled: iNEXT asymptote q = 1", asy_inext[1, 2], 13.8262534484139, 1e-5)
brtd_check("Girdled: iNEXT asymptote q = 2", asy_inext[1, 3], 8.174825174825175, 1e-5)
brtd_check("Girdled: iNEXT at size, q = 0", size_inext[1, 1], 34.730733446353035, 1e-5)
brtd_check("Girdled: iNEXT at size, q = 1", size_inext[1, 2], 13.016965787720068, 1e-5)
brtd_check("Girdled: iNEXT at size, q = 2", size_inext[1, 3], 8.003912458735787, 1e-5)
brtd_check("Girdled: iNEXT at coverage, q = 0", cov_inext[1, 1], 34.73073344635304, 1e-3)
brtd_check("Girdled: iNEXT at coverage, q = 1", cov_inext[1, 2], 13.01696578772007, 1e-3)
brtd_check("Girdled: iNEXT at coverage, q = 2", cov_inext[1, 3], 8.003912458735787, 1e-3)
brtd_check("Logged: sample coverage", info[2, "coverage"], 0.9445706353713168)
brtd_check("Logged: asymptote q = 0", asy[2, 1], 61.40277777777778)
brtd_check("Logged: asymptote q = 1", asy[2, 2], 16.337068791884434)
brtd_check("Logged: asymptote q = 2", asy[2, 3], 6.92035010940919)
brtd_check("Logged: at size 336, q = 0", std_size[2, 1], 41.24320476200169)
brtd_check("Logged: at size 336, q = 1", std_size[2, 2], 14.860117731105973)
brtd_check("Logged: at size 336, q = 2", std_size[2, 3], 6.8005242624998745)
brtd_check("Logged: size for coverage", m_cov[[2]], 436.5714452252328)
brtd_check("Logged: at coverage, q = 0", std_cov[2, 1], 45.36450756948482)
brtd_check("Logged: at coverage, q = 1", std_cov[2, 2], 15.25558477393643)
brtd_check("Logged: at coverage, q = 2", std_cov[2, 3], 6.827758798204412)
brtd_check("Logged: iNEXT asymptote q = 0", asy_inext[2, 1], 61.40277777777778, 1e-5)
brtd_check("Logged: iNEXT asymptote q = 1", asy_inext[2, 2], 16.337068791884434, 1e-5)
brtd_check("Logged: iNEXT asymptote q = 2", asy_inext[2, 3], 6.92035010940919, 1e-5)
brtd_check("Logged: iNEXT at size, q = 0", size_inext[2, 1], 41.24320476200169, 1e-5)
brtd_check("Logged: iNEXT at size, q = 1", size_inext[2, 2], 14.860117731105973, 1e-5)
brtd_check("Logged: iNEXT at size, q = 2", size_inext[2, 3], 6.8005242624998745, 1e-5)
brtd_check("Logged: iNEXT at coverage, q = 0", cov_inext[2, 1], 45.36450756948482, 1e-3)
brtd_check("Logged: iNEXT at coverage, q = 1", cov_inext[2, 2], 15.25558477393643, 1e-3)
brtd_check("Logged: iNEXT at coverage, q = 2", cov_inext[2, 3], 6.827758798204412, 1e-3)
cat(if (brtd_bad == 0) sprintf("All %d values match the app.\n", brtd_n) else sprintf("%d of %d values differ from the app - see above.\n", brtd_bad, brtd_n))

# ---- Software versions for your methods section ----
brtd_pk <- character(0)
brtd_pk <- c(brtd_pk, Filter(function(p) requireNamespace(p, quietly = TRUE), c("iNEXT")))  # optional packages, if installed
cat(sprintf("\nSoftware sentence (versions on this computer): Results were reproduced in R %s (R Core Team %s)%s.\n", getRversion(), R.version$year,
  if (length(brtd_pk)) paste0(" with ", paste(sprintf("%s %s", brtd_pk, sapply(brtd_pk, function(p) as.character(packageVersion(p)))), collapse = ", ")) else ""))

# ---- Suggested methods text (also shown by the app's Methods text button) ----
# Species diversity of 2 assemblages (Girdled: 168 individuals, 26 species; Logged: 252
# individuals, 37 species) was quantified with Hill numbers of order q = 0 (species richness), q =
# 1 (the exponential of Shannon entropy) and q = 2 (the inverse of Simpson concentration) (Hill
# 1973). Following Chao et al. (2014), sample-size-based rarefaction and extrapolation curves were
# computed up to double the reference sample size (40 points per curve), together with
# sample-completeness (coverage) curves and coverage-based curves (Chao & Jost 2012). Asymptotic
# diversity was estimated with the Chao1 richness estimator (Chao 1984), the Shannon diversity
# estimator of Chao, Wang & Jost (2013) and the Simpson diversity estimator of Chao et al. (2014).
# Assemblages were compared at a common sample size of 336 individuals and at a common sample
# coverage of 96.4%. 95% confidence intervals were obtained from 100 bootstrap replicates (Chao et
# al. 2014), and non-overlapping intervals were taken to indicate significant differences. Point
# estimates agree with those of the iNEXT R package (Hsieh, Ma & Chao 2016). Analyses were carried
# out in FieldClass v1.35 (Jana 2026). All reported values can be reproduced with the R script
# exported from the app, which uses R (R Core Team 2024).
#
# References
# Chao, A. (1984) Nonparametric estimation of the number of classes in a population. Scandinavian
# Journal of Statistics 11: 265–270.
# Chao, A. & Jost, L. (2012) Coverage-based rarefaction and extrapolation: standardizing samples by
# completeness rather than size. Ecology 93: 2533–2547.
# Chao, A., Gotelli, N.J., Hsieh, T.C., Sander, E.L., Ma, K.H., Colwell, R.K. & Ellison, A.M.
# (2014) Rarefaction and extrapolation with Hill numbers: a framework for sampling and estimation
# in species diversity studies. Ecological Monographs 84: 45–67.
# Chao, A., Wang, Y.T. & Jost, L. (2013) Entropy and the species accumulation curve: a novel
# entropy estimator via discovery rates of new species. Methods in Ecology and Evolution 4:
# 1091–1100.
# Hill, M.O. (1973) Diversity and evenness: a unifying notation and its consequences. Ecology 54:
# 427–432.
# Hsieh, T.C., Ma, K.H. & Chao, A. (2016) iNEXT: an R package for rarefaction and extrapolation of
# species diversity (Hill numbers). Methods in Ecology and Evolution 7: 1451–1456.
# Jana, P.K. (2026) FieldClass: an offline workspace for biology research and teaching, version
# 1.35 [software]. Zenodo. https://doi.org/10.5281/zenodo.24728987
# R Core Team (2024) R: A Language and Environment for Statistical Computing. R Foundation for
# Statistical Computing, Vienna, Austria. https://www.R-project.org/
#
# Citation entries from R: citation()
