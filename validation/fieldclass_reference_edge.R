# FieldClass - edge-case reference values (v1.61)
# The hard cases every method should meet: missing values, ties, zeros and constant data, the smallest possible samples,
# very unbalanced groups, singular fits and convergence failures, and confidence intervals with their degrees of freedom.
# Requires: R >= 4.0, jsonlite, metafor, lme4, lmerTest, car (all on CRAN); survival comes with R.
# Run:  Rscript fieldclass_reference_edge.R   (writes fieldclass_reference_edge.json; run fieldclass_reference.R too)
# Each case states which edge it tests ("edge") and, where FieldClass must refuse or warn rather than give numbers,
# what it must do ("expect": "error" = no result, or a flag such as singular = TRUE in "ref").

suppressPackageStartupMessages({ library(jsonlite); library(metafor); library(lme4); library(lmerTest); library(car); library(survival) })

# Wilcoxon tests with the classical defaults of R up to 4.5, which FieldClass follows: zero differences are dropped
# (Wilcoxon 1949), and the p-value is exact only with fewer than 50 values and no ties or zeros, otherwise the normal
# approximation with continuity correction. R 4.6 computes exact conditional p-values with ties, and R 4.7 keeps zeros
# (Pratt 1959), so the choice is made explicit here: the reference values do not depend on the R version.
wilcox_classic <- function(x, y, paired = FALSE) {
  if (paired) {
    ok <- is.finite(x) & is.finite(y); d <- x[ok] - y[ok]; zeros <- any(d == 0); d <- d[d != 0]
    ties <- anyDuplicated(rank(abs(d))) > 0
    wilcox.test(d, exact = length(d) < 50 && !ties && !zeros, correct = TRUE)
  } else {
    x <- x[is.finite(x)]; y <- y[is.finite(y)]; ties <- anyDuplicated(rank(c(x, y))) > 0
    wilcox.test(x, y, exact = length(x) < 50 && length(y) < 50 && !ties, correct = TRUE)
  }
}
cases <- list()
add <- function(id, module, label, inputs, ref, source, edge, expect = NULL) {
  cs <- list(id = id, module = module, label = label, inputs = inputs, ref = ref, source = source, edge = I(edge))
  if (!is.null(expect)) cs$expect <- expect
  cases[[length(cases) + 1]] <<- cs
}
num <- function(x) unname(as.numeric(x))
txt <- function(x) paste(ifelse(is.na(x), "NA", format(x, digits = 15, trim = TRUE)), collapse = " ")
set.seed(20261218)

## ---------------- Two-sample and paired t-tests ----------------
M <- "Statistics Lab"
tt <- function(id, label, a, b, method, edge, ta = NULL, tb = NULL) {
  r <- t.test(a, b, var.equal = method == "student")
  inp <- list(method = method); if (is.null(ta)) { inp$a <- a; inp$b <- b } else { inp$a_text <- ta; inp$b_text <- tb }
  add(id, M, label, inp, list(t = num(r$statistic), df = num(r$parameter), p = r$p.value, lo = r$conf.int[1], hi = r$conf.int[2]),
      sprintf('t.test(var.equal = %s)', method == "student"), edge)
}
tt("st_t_small_welch", "Welch t-test, n = 3 per group (smallest usual sample)", c(4.1, 5.3, 4.8), c(6.2, 5.9, 7.4), "welch", c("small", "ci_df"))
tt("st_t_small_student", "Student t-test, n = 2 vs 3 (df = 3)", c(4.1, 5.3), c(6.2, 5.9, 7.4), "student", c("small", "ci_df"))
ua <- round(rnorm(3, 10, 4), 2); ub <- round(rnorm(40, 12, 1), 2)
tt("st_t_unbal_welch", "Welch t-test, 3 vs 40 with unequal variances (Welch-Satterthwaite df)", ua, ub, "welch", c("unbalanced", "ci_df"))
tt("st_t_unbal_student", "Student t-test, 3 vs 40 (pooled variance)", ua, ub, "student", c("unbalanced", "ci_df"))
tt("st_t_ties", "Welch t-test with many tied values", c(2, 2, 2, 3, 3, 3, 3, 4), c(3, 3, 4, 4, 4, 4, 5, 5), "welch", c("ties"))
ma <- c(5.1, NA, 4.7, 5.6, NA, 5.0, 4.4); mb <- c(6.0, 5.8, NA, 6.4, 5.5)
tt("st_t_missing", "Welch t-test, values typed with NA and blanks (left out)", na.omit(ma), na.omit(mb), "welch", c("missing"),
   ta = "5.1, NA, 4.7 5.6  , NA 5.0 4.4", tb = "6.0 5.8 NA 6.4 5.5")
pa <- c(12.1, 13.4, NA, 11.8, 12.9, 14.0); pb <- c(13.0, 14.1, 12.2, NA, 13.5, 14.8)
ok <- complete.cases(pa, pb); r <- t.test(pa[ok], pb[ok], paired = TRUE)
add("np_paired_missing", "Statistics Lab: rank & post-hoc tests", "Paired t-test, pairs with a missing value are left out",
    list(a_text = txt(pa), b_text = txt(pb), paired = TRUE),
    list(t = num(r$statistic), df = num(r$parameter), p = r$p.value, lo = r$conf.int[1], hi = r$conf.int[2]), "t.test(paired = TRUE) on complete pairs", c("missing", "ci_df"))
r <- t.test(c(3.1, 2.8, 3.9), c(3.6, 3.1, 4.6), paired = TRUE)
add("np_paired_small", "Statistics Lab: rank & post-hoc tests", "Paired t-test, 3 pairs (df = 2)", list(a = c(3.1, 2.8, 3.9), b = c(3.6, 3.1, 4.6)),
    list(t = num(r$statistic), df = num(r$parameter), p = r$p.value, lo = r$conf.int[1], hi = r$conf.int[2]), "t.test(paired = TRUE)", c("small", "ci_df"))
add("st_t_constant", "Statistics Lab", "Welch t-test when both groups are constant: no test is possible",
    list(a = c(5, 5, 5), b = c(7, 7, 7), method = "welch"), setNames(list(), character(0)), "R stops: 'data are essentially constant'", c("zeros_constant"), expect = "error")

## ---------------- One-way ANOVA ----------------
an <- function(id, label, g, edge, text = FALSE) {
  d <- data.frame(y = unlist(g), f = factor(rep(names(g), lengths(g))))
  a <- summary(aov(y ~ f, d))[[1]]; ss <- a$`Sum Sq`
  inp <- if (text) list(groups_text = lapply(g, txt)) else list(groups = g)
  add(id, M, label, inp, list(F = a$`F value`[1], df1 = a$Df[1], df2 = a$Df[2], p = a$`Pr(>F)`[1], eta2 = ss[1] / sum(ss)), "aov()", edge)
}
an("st_anova_unbal", "One-way ANOVA, groups of 3, 12 and 40", list(a = round(rnorm(3, 20, 3), 1), b = round(rnorm(12, 22, 3), 1), c = round(rnorm(40, 21, 3), 1)), c("unbalanced"))
an("st_anova_small", "One-way ANOVA, 2 values in each of 3 groups (df = 2, 3)", list(a = c(4.2, 5.0), b = c(6.1, 6.8), c = c(5.2, 5.5)), c("small"))
g <- list(ctrl = c(4.17, 5.58, NA, 6.11), trt = c(4.81, NA, 4.41, 3.59, 5.87), hi = c(6.31, 5.12, 5.54))
d <- data.frame(y = unlist(g), f = factor(rep(names(g), lengths(g)))); d <- d[!is.na(d$y), ]
a <- summary(aov(y ~ f, d))[[1]]; ss <- a$`Sum Sq`
add("st_anova_missing", M, "One-way ANOVA, values typed with NA (left out)", list(groups_text = lapply(g, txt)),
    list(F = a$`F value`[1], df1 = a$Df[1], df2 = a$Df[2], p = a$`Pr(>F)`[1], eta2 = ss[1] / sum(ss)), "aov() on complete values", c("missing"))

## ---------------- Chi-square and Fisher ----------------
ch <- function(id, label, t, edge) { r <- suppressWarnings(chisq.test(t, correct = FALSE))
  add(id, M, label, list(table = t), list(chi = num(r$statistic), df = num(r$parameter), p = r$p.value, minE = min(r$expected)), "chisq.test(correct = FALSE)", edge) }
ch("st_chi_lowE", "Chi-square 2 x 3 with expected counts below 5", matrix(c(3, 1, 4, 2, 0, 5), 2), c("small", "zeros_constant"))
ch("st_chi_zero_cell", "Chi-square 3 x 3 with a zero cell", matrix(c(12, 0, 7, 5, 9, 3, 4, 6, 10), 3), c("zeros_constant"))
add("st_chi_zero_row", M, "Chi-square with a row of zeros: no test is possible", list(table = matrix(c(0, 5, 0, 7), 2)), setNames(list(), character(0)),
    "R: expected counts of 0 give NaN", c("zeros_constant"), expect = "error")
# fisher.test() finds its interval with uniroot's default tolerance (about 1e-4); the same equations solved tightly, as in
# fieldclass_reference.R, give the exact limits that FieldClass is compared with
tg_fisher_tight <- function(t, conf = 0.95) { m <- sum(t[, 1]); n <- sum(t[, 2]); k <- sum(t[1, ]); x <- t[1, 1]; lo <- max(0, k - n); hi <- min(k, m); s <- lo:hi; ld <- dhyper(s, m, n, k, log = TRUE)
  pn <- function(psi, upper) { l <- ld + s * log(psi); w <- exp(l - max(l)); sum(w[if (upper) s >= x else s <= x]) / sum(w) }
  mn <- function(psi) { l <- ld + s * log(psi); w <- exp(l - max(l)); sum(s * w) / sum(w) }
  a <- (1 - conf) / 2; f <- function(g, tg) uniroot(function(u) g(exp(u)) - tg, c(-60, 60), tol = 1e-13)$root
  c(or = if (x == lo) 0 else if (x == hi) Inf else exp(f(mn, x)), lo = if (x == lo) 0 else exp(f(function(p) pn(p, TRUE), a)), hi = if (x == hi) Inf else exp(f(function(p) pn(p, FALSE), a))) }
fi <- function(id, label, t, edge) { r <- fisher.test(t); rl <- fisher.test(t, alternative = "less"); rg <- fisher.test(t, alternative = "greater"); tt <- tg_fisher_tight(t)
  ref <- list(fe_p = r$p.value, fe_pl = rl$p.value, fe_pg = rg$p.value, fe_or = unname(tt["or"]), fe_lo = unname(tt["lo"])); if (is.finite(tt["hi"])) ref$fe_hi <- unname(tt["hi"])
  add(id, "Statistics Lab: assumption checks & added tests", label, list(kind = "fisher", t = t), ref,
      "R fisher.test (p-values); odds ratio and CI: fisher.test's equations solved with uniroot(tol = 1e-13)", edge) }
fi("tg_fisher_zero_or", "Fisher's exact test with a zero cell (odds ratio 0)", matrix(c(0, 6, 5, 4), 2, byrow = TRUE), c("zeros_constant", "ci_df"))
fi("tg_fisher_tiny", "Fisher's exact test, 2 x 2 with n = 5", matrix(c(2, 0, 1, 2), 2, byrow = TRUE), c("small", "ci_df"))

## ---------------- Correlation ----------------
co <- function(id, label, x, y, edge, text = NULL) { r <- cor.test(x, y)
  inp <- if (is.null(text)) list(x = x, y = y) else list(x_text = text[1], y_text = text[2], paired = TRUE)
  add(id, M, label, inp, list(r = num(r$estimate), t = num(r$statistic), df = num(r$parameter), p = r$p.value, lo = r$conf.int[1], hi = r$conf.int[2]), "cor.test()", edge) }
co("st_cor_n4", "Pearson correlation, n = 4 (df = 2; Fisher-z interval)", c(1.2, 2.3, 2.9, 4.4), c(2.0, 2.1, 3.9, 4.0), c("small", "ci_df"))
cx <- c(3.1, 4.2, NA, 5.0, 6.3, 7.1, 7.9); cy <- c(10.2, 11.9, 12.4, NA, 14.8, 15.1, 17.3); okc <- complete.cases(cx, cy)
co("st_cor_missing", "Pearson correlation, pairs with a missing value are left out", cx[okc], cy[okc], c("missing", "ci_df"), text = c(txt(cx), txt(cy)))

## ---------------- Rank tests ----------------
R2 <- "Statistics Lab: rank & post-hoc tests"
mw <- function(id, label, x, y, edge) { r <- suppressWarnings(wilcox_classic(x, y)); add(id, R2, label, list(x = x, y = y), list(W = num(r$statistic), p = r$p.value), "wilcox.test()", edge) }
mw("np_mw_unbal", "Mann-Whitney U, 3 vs 30 (exact)", c(14.2, 9.8, 16.1), round(rnorm(30, 11, 2), 2), c("unbalanced"))
mw("np_mw_small", "Mann-Whitney U, 2 vs 3 (exact, smallest p = 0.2)", c(1.1, 2.4), c(3.3, 4.0, 5.2), c("small"))
mw("np_mw_heavyties", "Mann-Whitney U with heavy ties (normal approximation with tie correction)", c(1, 1, 2, 2, 2, 3, 3), c(2, 3, 3, 3, 4, 4, 4, 4), c("ties"))
sr <- function(id, label, a, b, edge) { r <- suppressWarnings(wilcox_classic(a, b, paired = TRUE)); add(id, R2, label, list(a = a, b = b), list(V = num(r$statistic), p = r$p.value), "wilcox.test(paired = TRUE)", edge) }
sr("np_sr_zeros", "Wilcoxon signed-rank with several zero differences (dropped, as R does)", c(5, 6, 7, 8, 9, 10, 11, 12), c(5, 6, 7.5, 7, 9.8, 10, 12.4, 13.1), c("zeros_constant", "ties"))
sr("np_sr_small", "Wilcoxon signed-rank, 5 pairs (exact, smallest p = 0.0625)", c(1.2, 2.3, 3.1, 4.8, 5.0), c(2.0, 3.1, 3.4, 5.9, 6.4), c("small"))
kw <- function(id, label, g, edge) { d <- data.frame(y = unlist(g), f = factor(rep(names(g), lengths(g)))); r <- kruskal.test(y ~ f, d)
  add(id, R2, label, list(groups = g), list(H = num(r$statistic), df = num(r$parameter), p = r$p.value), "kruskal.test()", edge) }
kw("np_kw_unbal", "Kruskal-Wallis, groups of 2, 6 and 25", list(a = c(3.2, 4.1), b = round(rnorm(6, 5, 1), 2), c = round(rnorm(25, 4.5, 1), 2)), c("unbalanced"))
kw("np_kw_ties", "Kruskal-Wallis with many ties", list(a = c(1, 1, 2, 2), b = c(2, 2, 3, 3), c = c(3, 3, 3, 4)), c("ties"))
sp <- function(id, label, x, y, edge) { r <- suppressWarnings(cor.test(x, y, method = "spearman")); add(id, R2, label, list(x = x, y = y), list(rho = num(r$estimate), S = num(r$statistic), p = r$p.value), "cor.test(method = 'spearman')", edge) }
sp("np_sp_small_ties", "Spearman, n = 6 with ties (t approximation)", c(1, 2, 2, 3, 4, 4), c(2, 1, 3, 3, 5, 6), c("small", "ties"))
tk <- function(id, label, g, edge) { d <- data.frame(y = unlist(g), f = factor(rep(names(g), lengths(g)), levels = names(g))); r <- TukeyHSD(aov(y ~ f, d))$f
  add(id, R2, label, list(groups = g), list(diff = num(r[, 1]), lo = num(r[, 2]), hi = num(r[, 3]), p = num(r[, 4])), "TukeyHSD(aov())", edge) }
tk("np_tukey_unbal", "Tukey-Kramer HSD, groups of 3, 10 and 30", list(a = round(rnorm(3, 10, 2), 2), b = round(rnorm(10, 12, 2), 2), c = round(rnorm(30, 11, 2), 2)), c("unbalanced", "ci_df"))

## ---------------- Assumption checks and simple regression ----------------
A <- "Statistics Lab: assumption checks & added tests"
add("tg_sw_constant", A, "Shapiro-Wilk on identical values: no test is possible", list(kind = "sw", x = c(4, 4, 4, 4, 4)), setNames(list(), character(0)),
    "R stops: 'all x values are identical'", c("zeros_constant"), expect = "error")
r <- lm(y ~ x, data.frame(x = c(1, 2, 4), y = c(2.1, 3.9, 8.2))); s <- summary(r); ci <- confint(r)
add("tg_linreg_n3", A, "Simple linear regression, n = 3 (residual df = 1)", list(kind = "linreg", x = c(1, 2, 4), y = c(2.1, 3.9, 8.2)),
    list(lr_a = coef(r)[[1]], lr_b = coef(r)[[2]], lr_seA = s$coefficients[1, 2], lr_seB = s$coefficients[2, 2], lr_pB = s$coefficients[2, 4],
         lr_r2 = s$r.squared, lr_adj = s$adj.r.squared, lr_loB = ci[2, 1], lr_hiB = ci[2, 2]), "lm(y ~ x), confint()", c("small", "ci_df"))

## ---------------- Meta-analysis: small k, no heterogeneity, double zeros ----------------
MM <- "Meta-analysis: models"; CT <- list(threshold = 1e-12, maxiter = 5000)
ma <- function(id, label, yi, vi, method, kh, edge) {
  f <- rma(yi, vi, method = toupper(method), test = if (kh) "adhoc" else "z", control = CT)
  add(id, MM, label, list(yi = yi, vi = vi, model = c(DL = "random", REML = "reml", EE = "fixed")[[toupper(method)]], kh = kh, level = 95),
      list(mu = num(f$b), se = f$se, lo = f$ci.lb, hi = f$ci.ub, tau2 = f$tau2, Q = f$QE, Qp = f$QEp, I2 = f$I2, H2 = f$H2, k = f$k),
      sprintf('metafor::rma(method = "%s"%s)', toupper(method), if (kh) ', test = "adhoc"' else ""), edge)
}
ma("ma_k2_reml", "Random effects with only 2 studies (REML)", c(-0.42, 0.10), c(0.040, 0.055), "reml", FALSE, c("small", "ci_df"))
ma("ma_k3_dl_kh", "Random effects, 3 studies, DL + modified Knapp-Hartung (t with 2 df)", c(0.31, 0.12, 0.55), c(0.02, 0.03, 0.05), "dl", TRUE, c("small", "ci_df"))
ma("ma_tau0_reml", "Homogeneous studies: tau^2 estimated as 0 (REML at the boundary)", c(0.20, 0.22, 0.19, 0.21, 0.20), c(0.04, 0.05, 0.03, 0.06, 0.05), "reml", FALSE, c("singular"))
ma("ma_tau0_kh", "Homogeneous studies with modified Knapp-Hartung (variance never below the fixed-effect one)", c(0.20, 0.22, 0.19, 0.21, 0.20), c(0.04, 0.05, 0.03, 0.06, 0.05), "reml", TRUE, c("singular", "ci_df"))
st <- data.frame(study = c("D1", "D2", "D3"), e1 = c(0, 2, 5), n1 = c(15, 20, 30), e0 = c(0, 6, 9), n0 = c(16, 21, 28))
es <- escalc("OR", ai = st$e1, n1i = st$n1, ci = st$e0, n2i = st$n0, drop00 = FALSE)
add("es_double_zero_or", "Meta-analysis: effect sizes", "Log odds ratio when a study has no events in either group (0.5 added)",
    list(measure = "logOR", studies = st), list(yi = num(es$yi), vi = num(es$vi)), 'metafor::escalc(measure = "OR", drop00 = FALSE)', c("zeros_constant"))

## ---------------- Mixed models: singular fits, unbalanced and few groups ----------------
MX <- "Statistics Lab: mixed models"
grp <- rep(paste0("g", 1:6), each = 5); x <- rep(0:4, 6)
y0 <- round(10 + 0.8 * x + rnorm(30, 0, 1), 3); y0 <- y0 - ave(y0, grp) + mean(y0)  # no between-group variation at all
f <- lmer(y ~ x + (1 | grp), data.frame(y = y0, x = x, grp = grp), REML = TRUE)
add("mm_x_singular", MX, "LMM whose random-intercept variance is estimated as 0 (singular fit)",
    list(y = y0, preds = list(list(name = "x", values = x, type = "num")), groups = list(list(name = "grp", values = grp)), family = "gaussian"),
    list(est = num(fixef(f)), se = num(sqrt(diag(as.matrix(vcov(f))))), singular = isSingular(f)), "lme4::lmer(); isSingular()", c("singular"))
ng <- c(2, 3, 5, 8, 12, 20); g2 <- rep(paste0("s", seq_along(ng)), ng); x2 <- round(runif(sum(ng), 0, 10), 2)
u <- rnorm(length(ng), 0, 2); y2 <- round(5 + 0.6 * x2 + u[as.integer(factor(g2, levels = unique(g2)))] + rnorm(sum(ng)), 3)
f <- lmerTest::lmer(y ~ x + (1 | g), data.frame(y = y2, x = x2, g = g2), REML = TRUE); cf <- summary(f)$coefficients; vc <- as.data.frame(VarCorr(f))
add("mm_x_unbal", MX, "LMM with very unbalanced groups (2 to 20 per group): Satterthwaite df",
    list(y = y2, preds = list(list(name = "x", values = x2, type = "num")), groups = list(list(name = "g", values = g2)), family = "gaussian"),
    list(est = num(cf[, 1]), se = num(cf[, 2]), df = num(cf[, 3]), p = num(cf[, 5]), sd = vc$sdcor, singular = isSingular(f)), "lmerTest::lmer() (Satterthwaite)", c("unbalanced", "ci_df"))
g3 <- rep(c("A", "B", "C"), each = 6); x3 <- rep(1:6, 3); y3 <- round(3 + 0.5 * x3 + c(-1, 0.4, 0.8)[as.integer(factor(g3))] + rnorm(18, 0, 0.6), 3)
f <- lmerTest::lmer(y ~ x + (1 | g), data.frame(y = y3, x = x3, g = g3), REML = TRUE); cf <- summary(f)$coefficients; vc <- as.data.frame(VarCorr(f))
add("mm_x_threegroups", MX, "LMM with only 3 groups (the group variance rests on 2 df)",
    list(y = y3, preds = list(list(name = "x", values = x3, type = "num")), groups = list(list(name = "g", values = g3)), family = "gaussian"),
    list(est = num(cf[, 1]), se = num(cf[, 2]), df = num(cf[, 3]), p = num(cf[, 5]), sd = vc$sdcor, singular = isSingular(f)), "lmerTest::lmer() (Satterthwaite)", c("small", "ci_df"))

## ---------------- Mark-recapture and diversity ----------------
E <- "Biology Toolkit: ecology"
ch1 <- function(M, C, R) { N <- (M + 1) * (C + 1) / (R + 1) - 1; v <- (M + 1) * (C + 1) * (M - R) * (C - R) / ((R + 1)^2 * (R + 2)); c(N = N, se = sqrt(v)) }
r <- ch1(40, 35, 0)
add("eco_mr_norecap", E, "Chapman estimate when no marked animal is recaptured (R = 0)", list(M = 40, C = 35, R = 0), list(N = num(r["N"]), se = num(r["se"])),
    "Chapman (1951); Seber (1982) variance", c("zeros_constant", "small"))
dv <- function(id, label, x, edge) { p <- x / sum(x); H <- -sum(p * log(p)); s2 <- sum(p^2)
  add(id, E, label, list(counts = I(x)), list(H = H, simpson = 1 - s2, invsimp = 1 / s2, hill1 = exp(H), hill2 = 1 / s2), "Shannon, Simpson and Hill numbers in base R (as vegan::diversity)", edge) }
dv("eco_div_one_species", "Diversity of a sample with a single species (H = 0)", c(27), c("zeros_constant", "small"))
dv("eco_div_even", "Diversity of a perfectly even sample (every species 5 individuals)", rep(5, 8), c("ties"))
dv("eco_div_with_zeros", "Diversity with absent species (zeros) in the list", c(12, 0, 7, 0, 3, 1), c("zeros_constant"))

## ---------------- Population estimates that cannot be made ----------------
add("bt_removal_Zippin_rising", "Biology Toolkit: population & field methods", "Removal estimate when catches rise (no depletion): no estimate is possible",
    list(catch = c(12, 19, 25), method = "Zippin"), setNames(list(), character(0)), "FSA::removal fails: the population is not being depleted", c("convergence"), expect = "error")

## ---------------- GLMs: zero-heavy counts and complete separation ----------------
GL <- "Statistics Lab: linear models & GLMs"; CTG <- glm.control(epsilon = 1e-14, maxit = 200)
zx <- round(runif(50, 0, 10), 2); zy <- rpois(50, exp(-1.5 + 0.15 * zx)) * rbinom(50, 1, 0.6)
m <- glm(y ~ x, family = poisson, data = data.frame(y = zy, x = zx), control = CTG); a <- Anova(m, type = 2)
add("c40_glm_zeroheavy", GL, sprintf("Poisson GLM on zero-heavy counts (%d of 50 zeros)", sum(zy == 0)),
    list(kind = "glm", y = zy, fam = "poisson", link = "log", type = 2, terms = list("x"), emm = "", factors = setNames(list(), character(0)), nums = list(x = zx)),
    list(gl_coef = num(coef(m)), gl_se = num(sqrt(diag(vcov(m)))), gl_aic = AIC(m), gl_stat = num(a$`LR Chisq`), gl_p = num(a$`Pr(>Chisq)`)), "R glm(family = poisson) + car::Anova", c("zeros_constant"))
sx <- 1:10; sy <- c(0, 0, 0, 0, 0, 1, 1, 1, 1, 1)
add("c40_glm_sep", GL, "Binomial GLM with complete separation: no finite estimate exists",
    list(kind = "glm", y = sy, fam = "binomial", link = "logit", type = 2, terms = list("x"), emm = "", factors = setNames(list(), character(0)), nums = list(x = sx)),
    setNames(list(), character(0)), "R glm warns 'fitted probabilities numerically 0 or 1 occurred' and gives meaningless estimates", c("convergence"), expect = "error")

## ---------------- More hard cases for the everyday tests ----------------
dx <- c(12.5, NA, 14.1, 13.3, NA, 15.8, 12.9, 14.4); dc <- na.omit(dx)
add("st_desc_missing", M, "Descriptive statistics with NA and blanks typed in (left out)", list(x_text = "12.5 NA 14.1 13.3  , NA 15.8 12.9 14.4"),
    list(mean = mean(dc), sd = sd(dc), median = median(dc), q1 = num(quantile(dc, .25)), q3 = num(quantile(dc, .75)), lo = t.test(dc)$conf.int[1], hi = t.test(dc)$conf.int[2]), "mean(), sd(), quantile(type = 7), t.test()$conf.int on complete values", c("missing", "ci_df"))
d2 <- c(4.2, 5.9)
add("st_desc_n2", M, "Descriptive statistics with 2 values (CI with 1 df)", list(x = d2),
    list(mean = mean(d2), sd = sd(d2), median = median(d2), lo = t.test(d2)$conf.int[1], hi = t.test(d2)$conf.int[2]), "mean(), sd(), t.test()$conf.int", c("small", "ci_df"))
d3 <- c(3, 3, 3, 4, 4, 5, 5, 5, 5, 6)
add("st_desc_ties", M, "Descriptive statistics with many tied values (quantiles by interpolation)", list(x = d3),
    list(mean = mean(d3), sd = sd(d3), median = median(d3), q1 = num(quantile(d3, .25)), q3 = num(quantile(d3, .75))), "quantile(type = 7)", c("ties"))
add("st_cor_constant", M, "Pearson correlation when one variable is constant: no correlation exists", list(x = c(1, 2, 3, 4, 5), y = c(7, 7, 7, 7, 7)),
    setNames(list(), character(0)), "R: cor.test gives NA ('the standard deviation is zero')", c("zeros_constant"), expect = "error")
add("st_anova_constant", M, "One-way ANOVA when every value is the same: no test is possible", list(groups = list(a = c(5, 5, 5), b = c(5, 5), c = c(5, 5, 5))),
    setNames(list(), character(0)), "R: aov gives F = NaN (all sums of squares 0)", c("zeros_constant"), expect = "error")
r <- suppressWarnings(wilcox_classic(c(3.4, 5.1, 2.2, 4.8, 3.9), c(6.2, 5.5, 7.1, 6.6)))
add("np_mw_missing", R2, "Mann-Whitney U with NA typed in (left out)", list(x_text = "3.4 NA 5.1 2.2 4.8 3.9", y_text = "6.2 5.5 NA 7.1 6.6"),
    list(W = num(r$statistic), p = r$p.value), "wilcox.test() on complete values", c("missing"))
kw("np_kw_small", "Kruskal-Wallis with 2 values per group", list(a = c(1.1, 2.3), b = c(3.4, 4.0), c = c(2.0, 5.1)), c("small"))
sx2 <- c(2.1, NA, 3.5, 4.4, 5.0, 6.8, 7.7); sy2 <- c(1.0, 2.2, 2.9, NA, 4.6, 4.1, 6.3); oks <- complete.cases(sx2, sy2)
r <- suppressWarnings(cor.test(sx2[oks], sy2[oks], method = "spearman"))
add("np_sp_missing", R2, "Spearman, pairs with a missing value are left out", list(x_text = txt(sx2), y_text = txt(sy2), paired = TRUE),
    list(rho = num(r$estimate), S = num(r$statistic), p = r$p.value), "cor.test(method = 'spearman') on complete pairs", c("missing"))
tk("np_tukey_small_ties", "Tukey HSD with 2 tied values per group", list(a = c(4, 4), b = c(6, 7), c = c(5, 5)), c("small", "ties", "ci_df"))
rx <- c(1, 1, 2, 2, 3, 3, 4, 4); ry <- c(2.0, 2.4, 3.9, 4.1, 6.2, 5.8, 8.1, 7.7); r <- lm(ry ~ rx); s <- summary(r); ci <- confint(r)
add("tg_linreg_ties", A, "Simple linear regression with repeated x values", list(kind = "linreg", x = rx, y = ry),
    list(lr_a = coef(r)[[1]], lr_b = coef(r)[[2]], lr_seA = s$coefficients[1, 2], lr_seB = s$coefficients[2, 2], lr_pB = s$coefficients[2, 4],
         lr_r2 = s$r.squared, lr_adj = s$adj.r.squared, lr_loB = ci[2, 1], lr_hiB = ci[2, 2]), "lm(y ~ x), confint()", c("ties", "ci_df"))
add("tg_linreg_constant_x", A, "Simple linear regression when x never changes: no slope exists", list(kind = "linreg", x = c(3, 3, 3, 3), y = c(1, 2, 4, 3)),
    setNames(list(), character(0)), "R: lm gives NA for the slope (singular fit)", c("zeros_constant"), expect = "error")
add("tg_lev_small", A, "Brown-Forsythe and Levene tests with 2 values per group: no test is possible", list(kind = "lev", g = list(c(4.1, 5.2), c(6.3, 6.9), c(5.0, 7.7))),
    setNames(list(), character(0)), "R gives F of about 1e30 from rounding: with 2 values the deviations are identical within each group", c("small"), expect = "error")
fm <- matrix(c(3.1, 4.2, 5.0, 2.8, 4.9, 4.4), 2, byrow = TRUE); r <- friedman.test(fm)
add("tg_friedman_small", A, "Friedman test with 2 blocks x 3 conditions", list(kind = "friedman", m = lapply(1:2, function(i) fm[i, ])),
    list(fr_chi = num(r$statistic), fr_p = r$p.value), "friedman.test()", c("small"))
## ---------------- Meta-analysis: small k and boundary in meta-regression and Egger ----------------
yk <- c(0.12, 0.35, 0.28, 0.51); vk <- c(0.020, 0.030, 0.025, 0.040); mk <- c(1.0, 2.0, 3.0, 4.0)
f <- rma(yk, vk, mods = ~ mk, method = "REML", control = CT)
add("mr_k4_reml", "Meta-analysis: regression", "Meta-regression with only 4 studies (REML; tau^2 at 0)",
    list(yi = yk, vi = vk, mods = list(mk = mk), types = list(mk = "continuous"), model = "reml", kh = FALSE, level = 95),
    list(b = num(f$b), se = num(f$se), lo = num(f$ci.lb), hi = num(f$ci.ub), tau2 = f$tau2, QE = f$QE, QEp = f$QEp, QM = f$QM, QMp = f$QMp),
    'metafor::rma(mods = ~mk, method = "REML")', c("small", "singular", "ci_df"))
ye <- c(0.10, 0.31, 0.25, 0.48, 0.40); ve <- c(0.010, 0.040, 0.020, 0.090, 0.060)
f <- rma(ye, ve, method = "EE"); e <- regtest(f, model = "rma")
add("eg_k5_fe", "Meta-analysis: publication bias", "Egger's test with 5 studies (fixed effect)", list(yi = ye, vi = ve, model = "fixed", eggerModel = "rma"),
    list(stat = num(e$zval), p = e$pval), 'metafor::regtest(rma(method = "EE"), model = "rma")', c("small"))
## ---------------- Survival and dose-response ----------------
SV <- "Biology Toolkit: survival (Kaplan-Meier, log-rank)"
kt <- c(2, 3, 3, 5, 8); ks <- c(1, 1, 0, 1, 0); sf <- summary(survfit(Surv(kt, ks) ~ 1, conf.type = "log"), times = c(2.5, 4))
add("c40_km_n5", SV, "Kaplan-Meier with 5 animals, a tie between an event and a censoring", list(kind = "km", time = kt, status = ks, at = c(2.5, 4)),
    list(km_surv = sf$surv, km_lo = sf$lower, km_hi = sf$upper), "survival::survfit(conf.type = 'log')", c("small", "ties", "ci_df"))
add("c40_dr_nodeaths", "Biology Toolkit: dose-response (LC50)", "Dose-response with no deaths at any dose: no LC50 can be estimated",
    list(kind = "dr", dose = c(1, 2, 4, 8), n = c(20, 20, 20, 20), dead = c(0, 0, 0, 0), link = "probit", log = "log10", abbott = "none", het = "auto", ps = c(0.5)),
    setNames(list(), character(0)), "R glm: no information on the slope", c("zeros_constant", "convergence"), expect = "error")

## =====================================================================================================================
## v1.66: closing the open hard cases. Each method x edge kind that was "open" gets a case here, or a reason in
## validation/methods.json why it cannot arise. A case marked expect = "error" is one where R gives no result and
## FieldClass must refuse rather than show numbers.
set.seed(2066)
## ---------------- Everyday tests ----------------
M <- "Statistics Lab"; R2 <- "Statistics Lab: rank & post-hoc tests"; A <- "Statistics Lab: assumption checks & added tests"
add("st_desc_constant", M, "Descriptive statistics of identical values (SD 0, the interval collapses to the mean)", list(x = c(5, 5, 5, 5, 5)),
    list(mean = 5, sd = 0, median = 5, q1 = 5, q3 = 5, lo = 5, hi = 5), "mean(), sd(), quantile(type = 7); mean +/- qt * 0", c("zeros_constant"))
pa <- c(10.2, 12.1, 11.4, 14.0, 13.3, 12.6, 15.1, 11.8); pb <- pa + c(1, 1, 2, 1, 2, 2, 1, 1); pr <- t.test(pa, pb, paired = TRUE)
add("np_paired_ties", R2, "Paired t-test whose differences are tied (only two distinct differences)", list(a = pa, b = pb),
    list(t = num(pr$statistic), df = num(pr$parameter), p = pr$p.value, lo = pr$conf.int[1], hi = pr$conf.int[2], meanDiff = num(pr$estimate)), "t.test(paired = TRUE)", c("ties"))
add("np_paired_constant", R2, "Paired t-test when every difference is the same: no test is possible", list(a = c(4.2, 5.1, 6.3, 7.0), b = c(5.2, 6.1, 7.3, 8.0)),
    setNames(list(), character(0)), "t.test(paired = TRUE): data are essentially constant", c("zeros_constant"), expect = "error")
sa <- c(12.1, 13.4, NA, 11.8, 12.9, 14.0, 10.6, 13.3); sb <- c(13.0, 14.1, 12.2, NA, 13.5, 14.8, 12.0, 13.1); ok <- is.finite(sa) & is.finite(sb)
sw <- wilcox_classic(sa[ok], sb[ok], paired = TRUE)
add("np_sr_missing", R2, "Wilcoxon signed-rank, pairs with a missing value are left out", list(a_text = txt(sa), b_text = txt(sb), paired = TRUE),
    list(V = num(sw$statistic), p = sw$p.value), "wilcox.test(paired = TRUE) on complete pairs", c("missing"))
mw <- suppressWarnings(wilcox_classic(c(3, 3, 3), c(5, 5, 5, 5)))
add("np_mw_constant", R2, "Mann-Whitney U when each group is constant (all ranks tied within groups)", list(x = c(3, 3, 3), y = c(5, 5, 5, 5)),
    list(W = num(mw$statistic), p = mw$p.value), "wilcox.test() (normal approximation with tie correction)", c("zeros_constant"))
gk <- list(ctrl = c(4.17, 5.58, NA, 6.11, 4.50), trt = c(4.81, NA, 4.41, 3.59, 5.87, 3.83), hi = c(6.31, 5.12, 5.54, 5.50))
kw <- kruskal.test(lapply(gk, function(v) v[is.finite(v)]))
add("np_kw_missing", R2, "Kruskal-Wallis, values typed with NA (left out)", list(groups_text = lapply(gk, txt)),
    list(H = num(kw$statistic), df = num(kw$parameter), p = kw$p.value), "kruskal.test() on the values given", c("missing"))
add("np_kw_constant", R2, "Kruskal-Wallis when every value is the same: no test is possible", list(groups = list(a = c(2, 2, 2), b = c(2, 2), c = c(2, 2, 2))),
    setNames(list(), character(0)), "kruskal.test(): statistic NaN", c("zeros_constant"), expect = "error")
add("np_sp_constant", R2, "Spearman when one variable is constant: no correlation exists", list(x = c(1, 2, 3, 4, 5, 6), y = c(4, 4, 4, 4, 4, 4)),
    setNames(list(), character(0)), "cor.test(method = 'spearman'): the standard deviation is zero", c("zeros_constant"), expect = "error")
gt <- list(a = c(7.99, 7.95, NA, 6.68, 8.4), b = c(12.8, 11.48, 9.91, NA, 14.34), c = c(13.65, 11.4, 11.61, 10.24))
tkm <- TukeyHSD(aov(y ~ g, data.frame(y = unlist(lapply(gt, function(v) v[is.finite(v)])), g = factor(rep(names(gt), sapply(gt, function(v) sum(is.finite(v))))))))$g
add("np_tukey_missing", R2, "Tukey-Kramer HSD, values typed with NA (left out)", list(groups_text = lapply(gt, txt)),
    list(diff = num(tkm[, "diff"]), lo = num(tkm[, "lwr"]), hi = num(tkm[, "upr"]), p = num(tkm[, "p adj"])), "TukeyHSD(aov()) on the values given", c("missing"))
add("np_tukey_constant", R2, "Tukey HSD when every group is constant (no residual variance): no test is possible", list(groups = list(a = c(4, 4, 4), b = c(6, 6, 6), c = c(5, 5))),
    setNames(list(), character(0)), "TukeyHSD(aov()): residual variance 0", c("zeros_constant"), expect = "error")

## ---------------- Assumption checks, Friedman, regression, McNemar, KS ----------------
x <- c(4.1, NA, 5.0, 9.7, 6.2, NA, 5.5, 7.8); r <- shapiro.test(x[is.finite(x)])
add("tg_sw_missing", A, "Shapiro-Wilk with NA typed in (left out)", list(kind = "sw", x_text = txt(x)), list(sw_W = num(r$statistic), sw_p = r$p.value), "shapiro.test() on the values given", c("missing"))
g <- list(c(12.1, 13.4, NA, 14.2, 12.9), c(15.2, 18.9, 11.3, NA, 16.1, 13.8), c(12.5, 12.8, 13.1, 12.2)); g2 <- lapply(g, function(v) v[is.finite(v)])
y <- unlist(g2); f <- factor(rep(seq_along(g2), lengths(g2))); a1 <- anova(lm(abs(y - ave(y, f, FUN = median)) ~ f)); a2 <- anova(lm(abs(y - ave(y, f, FUN = mean)) ~ f))
add("tg_lev_missing", A, "Brown-Forsythe and Levene tests with NA typed in (left out)", list(kind = "lev", g_texts = lapply(g, txt)),
    list(bf_F = a1$`F value`[1], bf_p = a1$`Pr(>F)`[1], lev_F = a2$`F value`[1], lev_p = a2$`Pr(>F)`[1]), "anova(lm(|y - median| ~ g)) on the values given", c("missing"))
add("tg_lev_constant", A, "Brown-Forsythe and Levene tests when every group is constant: no test is possible", list(kind = "lev", g = list(c(4, 4, 4), c(6, 6, 6, 6), c(5, 5, 5))),
    setNames(list(), character(0)), "anova(lm()): no residual variation", c("zeros_constant"), expect = "error")
fm <- rbind(c(12, 14, 15), c(10, NA, 13), c(11, 12, 16), c(14, 15, 17), c(NA, 12, 12), c(13, 13, 16), c(12, 15, 14)); fr <- friedman.test(fm)
add("tg_friedman_missing", A, "Friedman test with missing values: incomplete subjects are left out, as friedman.test does", list(kind = "friedman", m = lapply(seq_len(nrow(fm)), function(i) fm[i, ])),
    list(fr_chi = num(fr$statistic), fr_p = fr$p.value), "friedman.test() (drops incomplete blocks)", c("missing"))
add("tg_friedman_constant", A, "Friedman test when every subject gives the same value in every condition: no test is possible", list(kind = "friedman", m = list(c(5, 5, 5), c(7, 7, 7), c(2, 2, 2))),
    setNames(list(), character(0)), "friedman.test(): statistic NaN", c("zeros_constant"), expect = "error")
lx <- c(21.3, 22.8, NA, 24.0, 24.6, 25.2, 25.9, 26.4); ly <- c(17.0, 18.1, 18.0, NA, 19.0, 19.9, 20.6, 20.4); ok <- is.finite(lx) & is.finite(ly)
f <- lm(ly[ok] ~ lx[ok]); s <- summary(f); ci <- confint(f)
add("tg_linreg_missing", A, "Simple linear regression, pairs with a missing value are left out", list(kind = "linreg", x_text = txt(lx), y_text = txt(ly), paired = TRUE),
    list(lr_a = coef(s)[1, 1], lr_b = coef(s)[2, 1], lr_seA = coef(s)[1, 2], lr_seB = coef(s)[2, 2], lr_pB = coef(s)[2, 4], lr_r2 = s$r.squared, lr_adj = s$adj.r.squared, lr_loB = ci[2, 1], lr_hiB = ci[2, 2]),
    "lm() on complete pairs", c("missing"))
add("c40_mc_nodiscordant", A, "McNemar's test with no discordant pairs: no test is possible", list(kind = "mcn", t = list(c(20, 0), c(0, 15))),
    setNames(list(), character(0)), "mcnemar.test(): statistic NaN (0/0)", c("zeros_constant"), expect = "error")
k1 <- ks.test(c(0.12, 0.47, 0.81, 0.33, 0.95), "punif"); k2 <- ks.test(c(0.05, 0.22, 0.61, 0.38, 0.74, 0.99, 0.18, 0.52), "punif")
add("ks_small", "Statistics Lab: model checking & selection", "Kolmogorov-Smirnov test against the uniform distribution, n = 5 and 8 (exact)", list(u1 = c(0.12, 0.47, 0.81, 0.33, 0.95), u2 = c(0.05, 0.22, 0.61, 0.38, 0.74, 0.99, 0.18, 0.52)),
    list(D = c(num(k1$statistic), num(k2$statistic)), p = c(k1$p.value, k2$p.value)), "ks.test(x, \"punif\") (exact)", c("small"))
## ---------------- Welch ANOVA, Games-Howell, Dunn ----------------
# Dunn's test written out (z for each pair from mean ranks, with the tie correction), as rstatix::dunn_test reports it;
# checked here against the committed rstatix values of ph_plant before use.
dunn_z <- function(grp) { y <- unlist(grp); n <- lengths(grp); N <- length(y); r <- rank(y); g <- rep(seq_along(grp), n); R <- tapply(r, g, mean)
  tt <- table(y); s2 <- N * (N + 1) / 12 - sum(tt^3 - tt) / (12 * (N - 1)); pr <- t(combn(length(grp), 2))
  z <- (R[pr[, 2]] - R[pr[, 1]]) / sqrt(s2 * (1 / n[pr[, 1]] + 1 / n[pr[, 2]])); p <- 2 * pnorm(-abs(z)); list(z = unname(z), holm = p.adjust(p, "holm"), bh = p.adjust(p, "BH")) }
gh_ <- function(grp) { k <- length(grp); pr <- t(combn(k, 2)); m <- sapply(grp, mean); v <- sapply(grp, var); n <- sapply(grp, length)
  a <- v[pr[, 1]] / n[pr[, 1]]; b <- v[pr[, 2]] / n[pr[, 2]]; dfw <- (a + b)^2 / (a^2 / (n[pr[, 1]] - 1) + b^2 / (n[pr[, 2]] - 1))
  q <- abs(m[pr[, 2]] - m[pr[, 1]]) / sqrt((a + b) / 2); list(diff = unname(m[pr[, 2]] - m[pr[, 1]]), p = unname(ptukey(q, k, dfw, lower.tail = FALSE))) }
pg <- lapply(split(PlantGrowth$weight, PlantGrowth$group), as.numeric); dz <- dunn_z(pg)
PH <- "Statistics Lab: post-hoc tests & letters"
ph_add <- function(id, label, grp, edge, txt_in = NULL) { lev <- names(grp); d <- data.frame(y = unlist(grp), g = factor(rep(lev, lengths(grp)), levels = lev))
  ow <- oneway.test(y ~ g, d, var.equal = FALSE); G <- gh_(grp); D <- dunn_z(grp)
  inp <- if (is.null(txt_in)) list(groups = unname(grp), labels = lev) else list(groups_texts = unname(txt_in), labels = lev)
  add(id, PH, label, inp, list(welchF = num(ow$statistic), welchDf2 = num(ow$parameter[2]), welchP = ow$p.value, ghDiff = G$diff, ghP = G$p,
      dunnZ = D$z, dunnPholm = D$holm, dunnPbh = D$bh, quartiles = unlist(lapply(grp, function(v) unname(quantile(v, c(.25, .5, .75), type = 7))), use.names = FALSE)),
      "oneway.test(var.equal = FALSE); Games-Howell via ptukey(); Dunn's z with tie correction, p.adjust(); quantile(type = 7)", edge) }
gm <- list(a = c(4.17, 5.58, NA, 6.11, 4.50, 4.61), b = c(4.81, NA, 4.41, 3.59, 5.87, 3.83), c = c(6.31, 5.12, 5.54, 5.50, NA, 5.29))
ph_add("ph_missing", "Welch ANOVA, Games-Howell and Dunn with NA typed in (left out)", lapply(gm, function(v) v[is.finite(v)]), c("missing"), txt_in = lapply(gm, txt))
ph_add("ph_small", "Welch ANOVA, Games-Howell and Dunn with 3 values per group (Welch df near 4)", list(a = c(4.2, 5.0, 4.6), b = c(6.1, 6.8, 5.9), c = c(5.2, 5.5, 6.4)), c("small", "ci_df"))
ph_add("ph_ties", "Welch ANOVA, Games-Howell and Dunn with many tied values (Dunn's tie correction)", list(a = c(1, 1, 2, 2, 2, 3), b = c(2, 3, 3, 3, 4, 4), c = c(3, 4, 4, 5, 5, 5)), c("ties"))
add("ph_constant", PH, "Welch ANOVA when a group is constant (variance 0): Welch's weights are infinite, no test is possible", list(groups = list(c(4, 4, 4, 4), c(6.1, 6.8, 5.9, 6.4), c(5.2, 5.5, 6.4, 5.8)), labels = c("a", "b", "c")),
    setNames(list(), character(0)), "oneway.test(var.equal = FALSE): weights 1/0", c("zeros_constant"), expect = "error")
## ---------------- Data visualisation and data quality ----------------
DVM <- "Statistics Lab: data visualisation"
xt <- c(2, 2, 2, 3, 3, 3, 3, 4, 4, 5, 5, 5, 5, 5, 6, 7, 7, 8, 8, 8); h <- hist(xt, breaks = "Sturges", plot = FALSE)
add("dv_hist_ties", DVM, "Histogram, Sturges rule - many tied values on the bin edges", list(x = xt, rule = "sturges", n = NULL),
    list(breaks = h$breaks, counts = h$counts, density = h$density), "graphics::hist(plot = FALSE)", c("ties"))
h <- hist(c(5, 5, 5, 5, 5), breaks = "Sturges", plot = FALSE)
add("dv_hist_constant", DVM, "Histogram of identical values (one bin around the value)", list(x = c(5, 5, 5, 5, 5), rule = "sturges", n = NULL),
    list(breaks = h$breaks, counts = h$counts, density = h$density), "graphics::hist(plot = FALSE)", c("zeros_constant"))
dq <- function(id, label, x, edge) { qz <- quantile(x, c(.25, .75), na.rm = TRUE, type = 7); iq <- diff(qz)
  add(id, "Data Quality", label, list(x = x), list(q1 = num(qz[1]), q3 = num(qz[2]), lo = num(qz[1] - 1.5 * iq), hi = num(qz[2] + 1.5 * iq),
      nflag = sum(x < qz[1] - 1.5 * iq | x > qz[2] + 1.5 * iq, na.rm = TRUE)), "quantile(type = 7, na.rm = TRUE); 1.5 x IQR rule", edge) }
dq("dq_iqr_ties", "IQR outlier fences with many tied values", c(3, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 9, 12), c("ties"))
dq("dq_iqr_constant", "IQR outlier fences when most values are identical (IQR 0: every other value is flagged)", c(7, 7, 7, 7, 7, 7, 6, 9), c("zeros_constant"))
dq("dq_iqr_small", "IQR outlier fences with 3 values", c(2.1, 3.4, 8.8), c("small"))

## ---------------- Ecology and population formulas (published formulas in base R; vegan, FSA not needed) ----------------
EC <- "Biology Toolkit: ecology"; MP2 <- "Biology Toolkit: populations"
divf <- function(x) { x <- x[x > 0]; N <- sum(x); S <- length(x); p <- x / N; H <- -sum(p * log(p)); D <- sum(p^2)
  list(H = H, simpson = 1 - D, invsimp = 1 / D, hill1 = exp(H), hill2 = 1 / D, margalef = (S - 1) / log(N), menhinick = S / sqrt(N), pielou = H / log(S), bp = max(x) / N) }
xm <- c(42, 17, NA, 9, 5, 2, 1, 1, 1)
add("eco_div_missing", EC, "Diversity indices with a blank count (left out)", list(counts_text = txt(xm)), divf(xm[is.finite(xm)]),
    "Shannon, Simpson, Hill, Margalef, Menhinick, Pielou, Berger-Parker formulas in base R (as vegan::diversity)", c("missing"))
simf <- function(a, b) { A <- sum(a); B <- sum(b); la <- sum(a^2) / A^2; lb <- sum(b^2) / B^2; pa <- a > 0; pb <- b > 0; j <- sum(pa & pb)
  list(bray = sum(abs(a - b)) / (A + B), horn = 2 * sum(a * b) / ((la + lb) * A * B), jaccard = j / sum(pa | pb), sorensen = 2 * j / (sum(pa) + sum(pb))) }
add("eco_beta_small", EC, "Similarity between two samples of 3 species", list(a = c(3, 0, 1), b = c(1, 2, 0)), simf(c(3, 0, 1), c(1, 2, 0)),
    "Bray-Curtis, Morisita-Horn, Jaccard, Sorensen formulas in base R (as vegan::vegdist)", c("small"))
add("eco_beta_identical", EC, "Similarity of two identical samples (Bray-Curtis 0, the rest 1)", list(a = c(5, 3, 0, 2), b = c(5, 3, 0, 2)), simf(c(5, 3, 0, 2), c(5, 3, 0, 2)),
    "as above", c("zeros_constant"))
add("eco_beta_empty", EC, "Similarity when one sample is empty: undefined", list(a = c(0, 0, 0, 0), b = c(5, 3, 1, 2)), setNames(list(), character(0)),
    "vegdist(): 0/0", c("zeros_constant"), expect = "error")
hutf <- function(a, b) { v <- function(x) { x <- x[x > 0]; N <- sum(x); p <- x / N; H <- -sum(p * log(p)); list(H = H, var = (sum(p * log(p)^2) - H^2) / N + (length(x) - 1) / (2 * N^2), N = N) }
  A <- v(a); B <- v(b); t <- (A$H - B$H) / sqrt(A$var + B$var); df <- (A$var + B$var)^2 / (A$var^2 / A$N + B$var^2 / B$N); list(t = t, df = df, p = 2 * pt(-abs(t), df)) }
add("eco_hutcheson_small", EC, "Hutcheson t-test with 3 and 2 species (zero counts in the lists)", list(a = c(6, 3, 0, 1), b = c(0, 7, 2, 0)), hutf(c(6, 3, 0, 1), c(0, 7, 2, 0)),
    "Hutcheson (1970) in base R; pt()", c("small", "zeros_constant"))
add("eco_hutcheson_single", EC, "Hutcheson t-test when both samples hold one species (H = 0, variance 0): no test", list(a = c(12, 0), b = c(0, 9)), setNames(list(), character(0)),
    "Hutcheson (1970): 0/0", c("zeros_constant"), expect = "error")
dispf <- function(q) { n <- length(q); Tt <- sum(q); vmr <- var(q) / mean(q); Id <- n * sum(q * (q - 1)) / (Tt * (Tt - 1))
  Mu <- (qchisq(.025, n - 1) - n + Tt) / (Tt - 1); Mc <- (qchisq(.975, n - 1) - n + Tt) / (Tt - 1)
  Ip <- if (Id >= Mc && Mc > 1) 0.5 + 0.5 * (Id - Mc) / (n - Mc) else if (Mc > Id && Id >= 1) 0.5 * (Id - 1) / (Mc - 1) else if (1 > Id && Id > Mu) -0.5 * (Id - 1) / (Mu - 1) else -0.5 + 0.5 * (Id - Mu) / Mu
  list(vmr = vmr, chi = vmr * (n - 1), pUpper = pchisq(vmr * (n - 1), n - 1, lower.tail = FALSE), pLower = pchisq(vmr * (n - 1), n - 1), Id = Id, Ip = Ip,
       green = (vmr - 1) / (Tt - 1), mstar = mean(q) + (vmr - 1), patch = (mean(q) + (vmr - 1)) / mean(q)) }
qm <- c(0, 3, 1, NA, 7, 2, 0, 0, 5, 1, NA, 9)
add("eco_disp_missing", EC, "Dispersion indices with blank quadrats (left out)", list(counts_text = txt(qm)), dispf(qm[is.finite(qm)]),
    "Index of dispersion; Morisita (1962); Smith-Gill (1975); Green (1966); Lloyd (1967), qchisq() and pchisq()", c("missing"))
add("eco_disp_small", EC, "Dispersion indices from 3 quadrats (chi-square on 2 df)", list(counts = c(2, 5, 0)), dispf(c(2, 5, 0)), "as above", c("small", "ci_df"))
add("eco_disp_ties", EC, "Dispersion indices with many tied counts", list(counts = c(2, 2, 2, 2, 3, 3, 3, 1, 1, 2, 2, 3)), dispf(c(2, 2, 2, 2, 3, 3, 3, 1, 1, 2, 2, 3)), "as above", c("ties"))
add("eco_disp_empty", EC, "Dispersion indices when every quadrat is empty: undefined", list(counts = c(0, 0, 0, 0, 0)), setNames(list(), character(0)),
    "variance/mean = 0/0", c("zeros_constant"), expect = "error")
## importance value
ivf <- function(Q, n, q, ba) { Fq <- q / Q * 100; RD <- n / sum(n) * 100; RF <- Fq / sum(Fq) * 100; RDo <- ba / sum(ba) * 100; list(RD = RD, RF = RF, RDo = RDo, IVI = RD + RF + RDo, AF = (n / q) / Fq) }
ivsp <- function(nm, n, q, ba) lapply(seq_along(n), function(i) list(name = nm[i], n = n[i], q = q[i], ba = ba[i]))
add("eco_ivi_small", EC, "Importance Value Index - 2 species, 2 quadrats", list(Q = 2, species = ivsp(c("A", "B"), c(3, 1), c(2, 1), c(0.5, 0.2))), ivf(2, c(3, 1), c(2, 1), c(0.5, 0.2)),
    "Curtis & McIntosh (1951) formulas in base R", c("small"))
add("eco_ivi_ties", EC, "Importance Value Index - two species with identical records", list(Q = 8, species = ivsp(c("A", "B", "C"), c(10, 10, 4), c(5, 5, 2), c(1.2, 1.2, 0.3))), ivf(8, c(10, 10, 4), c(5, 5, 2), c(1.2, 1.2, 0.3)),
    "as above", c("ties"))
add("eco_ivi_zero_ba", EC, "Importance Value Index - a species with no basal area (seedlings only)", list(Q = 10, species = ivsp(c("A", "B", "C"), c(20, 6, 15), c(7, 3, 5), c(2.4, 0.8, 0))), ivf(10, c(20, 6, 15), c(7, 3, 5), c(2.4, 0.8, 0)),
    "as above", c("zeros_constant"))
pqm <- c(2.4, 3.1, NA, 2.2, 1.8, 3.6, 2.9, 5.2); pqo <- pqm[is.finite(pqm)]; Nq <- length(pqo)
add("bt_pcq_missing", EC, "Point-centred quarter with a blank distance (left out)", list(dist_text = txt(pqm), points = rep(1:2, each = 4)[is.finite(pqm)]),
    list(dens = 1e4 / mean(pqo)^2, pollard = 1e4 * 4 * (Nq - 1) / (pi * sum(pqo^2)), lo = 1e4 * 2 * qchisq(0.025, 2 * Nq) / (pi * sum(pqo^2)), hi = 1e4 * 2 * qchisq(0.975, 2 * Nq) / (pi * sum(pqo^2))),
    "Cottam & Curtis (1956); Pollard (1971)", c("missing"))
## Schnabel
schf <- function(sn, sm) { sR <- sn; sR[length(sR)] <- 0; sM <- cumsum(sR - sm) - (sR - sm); s.m <- sum(sm); s.nM <- sum(sn * sM); s.nM2 <- sum(sn * sM^2); s.mM <- sum(sm * sM); s.m2n <- sum(sm^2 / sn)
  pl <- c(qchisq(0.025, 2 * s.m) / 2, qchisq(0.975, 2 * s.m + 2) / 2); Nse <- s.nM2 / s.mM; dfse <- length(sn) - 2; seI <- sqrt(((s.m2n - s.mM^2 / s.nM2) / dfse) / s.nM2)
  ciSE <- 1 / (1 / Nse + c(1, -1) * qt(0.975, dfse) * seI); list(N = s.nM / (s.m + 1), lo = s.nM / (pl[2] + 1), hi = s.nM / (pl[1] + 1), M = sM, Nse = Nse, seLo = ciSE[1], seHi = ciSE[2]) }
add("bt_schnabel_small", MP2, "Schnabel and Schumacher-Eschmeyer - 3 occasions (t on 1 df)", list(n = c(20, 18, 22), m = c(0, 4, 7)), schf(c(20, 18, 22), c(0, 4, 7)),
    "FSA::mrClosed formulas in base R", c("small"))
sn0 <- c(20, 18, 22, 15); sM0 <- cumsum(c(sn0[-4], 0)) - c(sn0[-4], 0); nM0 <- sum(sn0 * sM0)
add("bt_schnabel_norecap", MP2, "Schnabel with no recaptures: the Chapman-modified estimate and its lower Poisson limit only (the upper limit is infinite)", list(n = sn0, m = c(0, 0, 0, 0)),
    list(N = nM0 / 1, lo = nM0 / (qchisq(0.975, 2) / 2 + 1), M = sM0), "FSA::mrClosed formulas in base R (sum m = 0)", c("zeros_constant"))
## removal
zN <- function(N, p, k) { q <- 1 - p; N * (1 - q^k) * q^k / ((1 - q^k)^2 - (p * k)^2 * q^(k - 1)) }
zP <- function(N, p, k) { q <- 1 - p; ((q * p)^2) * (1 - q^k) / (N * (q * ((1 - q^k)^2) - ((p * k)^2) * (q^k))) }
remf <- function(catch) { k <- length(catch); T <- sum(catch); X <- sum((k - seq_len(k)) * catch); i <- seq_len(k); N <- T
  while (((N + 1) / (N - T + 1)) * prod((k * N - X - T + 1 + k - i) / (k * N - X + 2 + k - i)) >= 1) N <- N + 1; p <- T / (k * N - X)
  vN <- zN(N, p, k); vp <- zP(N, p, k); z <- qnorm(0.975); list(N = N, seN = sqrt(vN), lo = N - z * sqrt(vN), hi = N + z * sqrt(vN), p = p, sep = sqrt(vp)) }
add("bt_removal_CarleStrub_zero", MP2, "Removal (Carle-Strub) when the last pass catches nothing", list(catch = c(38, 12, 0), method = "CarleStrub"), remf(c(38, 12, 0)),
    "FSA::removal formulas in base R", c("zeros_constant"))
## population growth and life table
gt <- 0:6; gN <- c(52, 77, NA, 166, 238, 352, 501); ok <- is.finite(gN); gf <- lm(log(gN[ok]) ~ gt[ok]); gs <- summary(gf)$coefficients
add("bt_growth_series_missing", MP2, "Exponential growth rate with a missing census (left out)", list(t_text = txt(gt), N_text = txt(gN), paired = TRUE),
    list(r = gs[2, 1], se = gs[2, 2], lo = confint(gf)[2, 1], hi = confint(gf)[2, 2], N0 = exp(gs[1, 1])), "lm(log(N) ~ t) on the censuses given", c("missing"))
gf <- lm(log(c(40, 61, 88)) ~ c(0, 1, 2)); gs <- summary(gf)$coefficients
add("bt_growth_series_small", MP2, "Exponential growth rate from 3 censuses (t on 1 df)", list(t = c(0, 1, 2), N = c(40, 61, 88)),
    list(r = gs[2, 1], se = gs[2, 2], lo = confint(gf)[2, 1], hi = confint(gf)[2, 2], N0 = exp(gs[1, 1])), "lm(log(N) ~ t)", c("small"))
add("bt_growth_series_zero", MP2, "Exponential growth rate when a census is 0: log(0) undefined", list(t = c(0, 1, 2, 3), N = c(12, 5, 0, 3)), setNames(list(), character(0)),
    "log(0) = -Inf", c("zeros_constant"), expect = "error")
## degree-days with flat days and a day touching the threshold
ddS <- function(tn, tx, th) { if (tn >= th) return((tx + tn) / 2 - th); if (tx <= th) return(0); a <- (tx - tn) / 2; M <- (tx + tn) / 2; th0 <- asin((th - M) / a); ((M - th) * (pi / 2 - th0) + a * cos(th0)) / pi }
tmin <- c(15, 5, 10, 8, 30); tmax <- c(15, 5, 22, 10, 30)
add("bt_degreedays_flat", MP2, "Degree-days on days with no daily range (tmin = tmax) and days touching the thresholds", list(tmin = tmin, tmax = tmax, tl = 10, tu = 30),
    list(sine = mapply(ddS, tmin, tmax, 10), sineCut = mapply(function(a, b) ddS(a, b, 10) - ddS(a, b, 30), tmin, tmax), avg = pmax(0, (tmin + tmax) / 2 - 10)), "Baskerville & Emin (1969) closed form", c("zeros_constant"))
## length-weight
LL <- c(28.1, 30.4, NA, 33.0, 34.7, 36.2, 29.5); WW <- c(0.031, 0.038, 0.045, NA, 0.057, 0.066, 0.036); ok <- is.finite(LL) & is.finite(WW)
lwr <- function(L, W) { lw <- lm(log10(W) ~ log10(L)); c_ <- summary(lw)$coefficients; t3 <- (c_[2, 1] - 3) / c_[2, 2]; list(a = 10^c_[1, 1], b = c_[2, 1], seb = c_[2, 2], r2 = summary(lw)$r.squared, p3 = 2 * pt(-abs(t3), lw$df.residual)) }
add("bt_lengthweight_missing", MP2, "Length-weight relationship with incomplete pairs (left out)", list(L_text = txt(LL), W_text = txt(WW), paired = TRUE), lwr(LL[ok], WW[ok]), "lm(log10(W) ~ log10(L)) on complete pairs", c("missing"))
add("bt_lengthweight_small", MP2, "Length-weight relationship from 3 fish (t on 1 df)", list(L = c(20.5, 25.1, 31.0), W = c(0.012, 0.022, 0.041)), lwr(c(20.5, 25.1, 31.0), c(0.012, 0.022, 0.041)), "lm(log10(W) ~ log10(L))", c("small", "ci_df"))
## resource selection and niche
self <- function(ru, ra) { rn <- sum(ru); rr <- ru / rn; rp <- ra / sum(ra); rw <- rr / rp; zb <- qnorm(1 - 0.05 / (2 * length(ru))); cs <- suppressWarnings(chisq.test(ru, p = rp)); u <- ru > 0
  list(E = (rr - rp) / (rr + rp), D = (rr - rp) / (rr + rp - 2 * rr * rp), w = rw, B = rw / sum(rw), lo = pmax(0, rr - zb * sqrt(rr * (1 - rr) / rn)), hi = pmin(1, rr + zb * sqrt(rr * (1 - rr) / rn)),
       wlo = pmax(0, rw - zb * sqrt(rr * (1 - rr) / (rn * rp^2))), chi = unname(cs$statistic), pchi = cs$p.value, G = 2 * sum(ru[u] * log(ru[u] / (rn * rp[u])))) }
add("bt_selection_small", MP2, "Resource selection with 2 habitat types", list(names = c("Open", "Shaded"), used = c(30, 10), avail = c(0.5, 0.5)), self(c(30, 10), c(0.5, 0.5)),
    "chisq.test(p = availability); Manly et al. (2002) formulas", c("small"))
add("bt_selection_unused", MP2, "Resource selection with a habitat never used (0 log 0 taken as 0 in G)", list(names = c("A", "B", "C", "D"), used = c(25, 14, 0, 6), avail = c(0.3, 0.3, 0.2, 0.2)),
    self(c(25, 14, 0, 6), c(0.3, 0.3, 0.2, 0.2)), "as above; G sums over used categories", c("zeros_constant"))
nichf <- function(nA, nB, ra) { pA <- nA / sum(nA); pB <- nB / sum(nB); rp <- ra / sum(ra); la <- sum(nA * (nA - 1)) / (sum(nA) * (sum(nA) - 1)); lb <- sum(nB * (nB - 1)) / (sum(nB) * (sum(nB) - 1))
  list(B_A = 1 / sum(pA^2), BA_A = (1 / sum(pA^2) - 1) / (length(nA) - 1), hurlbert_A = 1 / sum(pA^2 / rp), smith_A = sum(sqrt(pA * rp)), pianka = sum(pA * pB) / sqrt(sum(pA^2) * sum(pB^2)),
       schoener = 1 - 0.5 * sum(abs(pA - pB)), morisita = 2 * sum(nA * nB) / ((la + lb) * sum(nA) * sum(nB)), horn = 2 * sum(pA * pB) / (sum(pA^2) + sum(pB^2))) }
add("bt_niche_small", MP2, "Niche breadth and overlap with 2 resources", list(A = c(18, 6), B = c(5, 15), avail = c(0.6, 0.4)), nichf(c(18, 6), c(5, 15), c(0.6, 0.4)),
    "Krebs (1999) chapter 14 formulas", c("small"))
add("bt_niche_zero", MP2, "Niche breadth and overlap when each species leaves some resources unused", list(A = c(20, 0, 9, 3, 0), B = c(0, 14, 9, 0, 5), avail = c(0.2, 0.2, 0.2, 0.2, 0.2)),
    nichf(c(20, 0, 9, 3, 0), c(0, 14, 9, 0, 5), rep(0.2, 5)), "as above", c("zeros_constant"))
## species association
assf <- function(x, y) { tab <- table(factor(x > 0, c(TRUE, FALSE)), factor(y > 0, c(TRUE, FALSE))); a <- suppressWarnings(chisq.test(tab, correct = FALSE)); b <- suppressWarnings(chisq.test(tab))
  list(chi = unname(a$statistic), p = a$p.value, chiY = unname(b$statistic), pY = b$p.value, ochiai = tab[1, 1] / sqrt(sum(tab[1, ]) * sum(tab[, 1]))) }
add("bt_assoc_small", MP2, "Species association from 6 sites", list(x = c(3, 0, 1, 2, 0, 0), y = c(1, 0, 2, 0, 0, 1)), assf(c(3, 0, 1, 2, 0, 0), c(1, 0, 2, 0, 0, 1)),
    "chisq.test() on the 2 x 2 presence table", c("small"))
add("bt_assoc_absent", MP2, "Species association when one species is never present: no test", list(x = c(0, 0, 0, 0, 0, 0), y = c(1, 0, 2, 0, 3, 1)), setNames(list(), character(0)),
    "chisq.test(): an empty row gives NaN", c("zeros_constant"), expect = "error")
## Hardy-Weinberg, smallest samples
hwe_exact <- function(AA, Aa, aa) { n <- AA + Aa + aa; nA <- 2 * AA + Aa; na <- 2 * aa + Aa; rare <- min(nA, na)
  h <- seq(rare %% 2, rare, by = 2); hr <- (rare - h) / 2; hc <- n - h - hr
  lp <- lfactorial(n) + lfactorial(nA) + lfactorial(na) + h * log(2) - lfactorial(hr) - lfactorial(h) - lfactorial(hc) - lfactorial(2 * n)
  pr <- exp(lp); pr <- pr / sum(pr); sum(pr[pr <= pr[h == Aa] * (1 + 1e-7)]) }
for (g in list(c(1, 1, 1), c(2, 0, 1))) { n <- sum(g); p <- (2 * g[1] + g[2]) / (2 * n); e <- n * c(p^2, 2 * p * (1 - p), (1 - p)^2); chi <- sum((g - e)^2 / e)
  add(sprintf("bt_hwe_%d_%d_%d", g[1], g[2], g[3]), MP2, sprintf("Hardy-Weinberg with 3 individuals - AA/Aa/aa = %d/%d/%d", g[1], g[2], g[3]), list(g = g),
      list(p = p, chi = chi, pchi = pchisq(chi, 1, lower.tail = FALSE), pExact = hwe_exact(g[1], g[2], g[3]), Fis = 1 - (g[2] / n) / (2 * p * (1 - p))),
      "Wigginton et al. (2005) exact test; chi-square", c("small")) }

## ---------------- Screening agreement, effect sizes ----------------
suppressPackageStartupMessages(library(psych))
KA <- "Research Hub: screening agreement"
ka_ref <- function(a, b) { ck <- cohen.kappa(cbind(a, b)); q <- length(unique(c(a, b))); p <- table(factor(a, sort(unique(c(a, b)))), factor(b, sort(unique(c(a, b))))) / length(a)
  po <- sum(diag(p)); pk <- (rowSums(p) + colSums(p)) / 2; pe <- sum(pk * (1 - pk)) / (q - 1)
  list(n = length(a), po = po, kappa = ck$kappa, se = sqrt(ck$var.kappa), lo = ck$confid[1, 1], hi = ck$confid[1, 3], pabak = (q * po - 1) / (q - 1), ac1 = (po - pe) / (1 - pe)) }
ka_a <- c(rep("Exclude", 30), rep("Include", 12), "", "Include", "Exclude"); ka_b <- c(rep("Exclude", 27), rep("Include", 3), rep("Include", 9), rep("Exclude", 3), "Include", "", "Exclude")
okk <- ka_a != "" & ka_b != ""
add("ka_missing", KA, "Agreement when some records lack one reviewer's decision (complete pairs only)", list(a = ka_a, b = ka_b), ka_ref(ka_a[okk], ka_b[okk]),
    "psych::cohen.kappa on records screened by both; PABAK and AC1 in base R", c("missing"))
ka_s <- c("Include", "Exclude", "Exclude", "Include", "Exclude", "Exclude", "Include", "Exclude"); kb_s <- c("Include", "Exclude", "Include", "Include", "Exclude", "Exclude", "Exclude", "Exclude")
add("ka_small", KA, "Agreement from 8 records", list(a = ka_s, b = kb_s), ka_ref(ka_s, kb_s), "psych::cohen.kappa; PABAK and AC1 in base R", c("small"))
st2 <- list(list(study = "S1", m1 = 12.1, sd1 = 2.0, n1 = 2, m0 = 10.4, sd0 = 1.5, n0 = 2), list(study = "S2", m1 = 8.3, sd1 = 1.2, n1 = 3, m0 = 9.0, sd0 = 0.9, n0 = 2))
es2 <- escalc("SMD", m1i = sapply(st2, `[[`, "m1"), sd1i = sapply(st2, `[[`, "sd1"), n1i = sapply(st2, `[[`, "n1"), m2i = sapply(st2, `[[`, "m0"), sd2i = sapply(st2, `[[`, "sd0"), n2i = sapply(st2, `[[`, "n0"))
add("es_small_smd", "Meta-analysis: effect sizes", "Hedges' g from studies with 2 and 3 animals per group (exact small-sample correction)", list(measure = "SMD", studies = st2),
    list(yi = num(es2$yi), vi = num(es2$vi)), 'metafor::escalc(measure = "SMD")', c("small"))
## ---------------- Linear models and GLMs ----------------
suppressPackageStartupMessages({ library(emmeans); library(car) }); emm_options(msg.interaction = FALSE)
GLM2 <- "Statistics Lab: linear models & GLMs"; CTG <- glm.control(epsilon = 1e-14, maxit = 200)
glm_case <- function(id, label, d, fo, fam, terms, edge, emm = NULL, facs = character(0), nums = character(0), type = 2, y = "y") {
  m <- if (fam == "gaussian") lm(fo, data = d) else glm(fo, family = get(fam)(), data = d, control = CTG)
  a <- Anova(m, type = 2); st <- if (fam == "gaussian") a$`F value` else a$`LR Chisq`; pv <- a[[grep("^Pr", names(a))[1]]]; ok <- !is.na(st)
  ref <- list(gl_coef = unname(coef(m)), gl_se = unname(sqrt(diag(vcov(m)))), gl_aic = AIC(m), gl_stat = st[ok], gl_p = pv[ok])
  if (!is.null(emm)) { em <- emmeans(m, emm); e <- summary(em); pr <- summary(pairs(em, adjust = "tukey")); ref$gl_emm <- e$emmean; ref$gl_emmse <- e$SE; ref$gl_pairp <- pr$p.value }
  add(id, GLM2, label, list(kind = "glm", y = d[[y]], fam = fam, link = "log", type = type, terms = terms, emm = if (is.null(emm)) "" else emm,
      factors = setNames(lapply(facs, function(f) as.character(d[[f]])), facs), nums = setNames(lapply(nums, function(v) d[[v]]), nums)), ref,
      paste("R", if (fam == "gaussian") "lm" else "glm", "+ car::Anova", if (!is.null(emm)) "+ emmeans (Tukey)" else "", "(rows with NA left out by na.omit)"), edge) }
set.seed(2166)
d1 <- data.frame(A = rep(c("a1", "a2", "a3"), each = 8), x = round(runif(24, 1, 10), 1)); d1$y <- round(4 + (d1$A == "a2") * 1.5 + (d1$A == "a3") * 2.6 + 0.3 * d1$x + rnorm(24, 0, 1), 2)
d1$y[c(4, 15)] <- NA; d1$x[20] <- NA
glm_case("c40_glm_lm_missing", "ANCOVA with missing values in the response and the covariate (complete rows only)", d1, y ~ A + x, "gaussian", list("A", "x"), c("missing"), emm = "A", facs = "A", nums = "x")
d2 <- data.frame(A = rep(c("a1", "a2", "a3"), each = 8), x = rep(c(1, 1, 2, 2, 2, 3, 3, 3), 3)); d2$y <- round(3 + (d2$A == "a3") * 1.8 + 0.7 * d2$x + rnorm(24, 0, 0.8), 1)
glm_case("c40_glm_lm_ties", "ANCOVA whose covariate takes only 3 values and whose response has ties", d2, y ~ A + x, "gaussian", list("A", "x"), c("ties"), emm = "A", facs = "A", nums = "x")
d3 <- data.frame(A = rep(c("a1", "a2", "a3"), each = 2), y = c(5.1, 5.9, 7.4, 6.8, 9.0, 8.1))
glm_case("c40_glm_lm_small", "One-way linear model with 2 observations per group (3 residual df; Tukey on 3 df)", d3, y ~ A, "gaussian", list("A"), c("small", "ci_df"), emm = "A", facs = "A")
add("c40_glm_lm_constant", GLM2, "Linear model when every response value is the same: no residual variation, no test", list(kind = "glm", y = rep(4.2, 9), fam = "gaussian", link = "log", type = 2,
    terms = list("A"), emm = "", factors = list(A = rep(c("a1", "a2", "a3"), each = 3)), nums = setNames(list(), character(0))), setNames(list(), character(0)),
    "car::Anova(lm()): F = 0/0 (residual sum of squares 0)", c("zeros_constant"), expect = "error")
d5 <- data.frame(A = rep(c("a1", "a2"), each = 15), x = round(runif(30, 0, 5), 1)); d5$y <- rpois(30, exp(0.4 + 0.5 * (d5$A == "a2") + 0.2 * d5$x)); d5$y[c(3, 22)] <- NA
glm_case("c40_glm_pois_missing", "Poisson GLM with missing counts (complete rows only)", d5, y ~ A + x, "poisson", list("A", "x"), c("missing"), emm = "A", facs = "A", nums = "x")
d6 <- data.frame(A = rep(c("a1", "a2", "a3"), c(2, 3, 25)), x = round(runif(30, 0, 5), 1)); d6$y <- rpois(30, exp(0.8 + 0.3 * (d6$A == "a3") + 0.1 * d6$x))
glm_case("c40_glm_pois_unbal", "Poisson GLM with very unbalanced groups (2, 3 and 25)", d6, y ~ A + x, "poisson", list("A", "x"), c("unbalanced"), emm = "A", facs = "A", nums = "x")
d7 <- data.frame(x = c(1, 1, 2, 2, 3, 3, 3, 4)); d7$y <- c(0, 1, 1, 2, 3, 2, 4, 6)
glm_case("c40_glm_pois_small", "Poisson GLM from 8 counts with a tied covariate", d7, y ~ x, "poisson", list("x"), c("small", "ties"), nums = "x")
add("c40_glm_aliased", GLM2, "GLM whose two covariates carry the same information (x2 = 2 x1): the coefficients are not identifiable",
    list(kind = "glm", y = c(2, 3, 1, 5, 4, 6, 7, 5, 9, 8), fam = "poisson", link = "log", type = 2, terms = list("x1", "x2"), emm = "", factors = setNames(list(), character(0)),
         nums = list(x1 = 1:10, x2 = 2 * (1:10))), setNames(list(), character(0)), "R glm() reports an NA coefficient (aliased)", c("singular"), expect = "error")

## ---------------- Dose-response, survival, circular ----------------
suppressPackageStartupMessages(library(survival))
MDR <- "Biology Toolkit: dose-response (LC50)"
fc_fieller <- function(a, b, V, eta, crit) { A <- b^2 - crit^2 * V[2, 2]; B <- 2 * (b * (a - eta) - crit^2 * V[1, 2]); C <- (a - eta)^2 - crit^2 * V[1, 1]
  if (A <= 0 || B^2 - 4 * A * C < 0) return(c(NA, NA)); sort((-B + c(-1, 1) * sqrt(B^2 - 4 * A * C)) / (2 * A)) }
fc_dr <- function(dose, n, dead, link, logt = "log10", abbott = "auto", het = "auto", ps = c(0.1, 0.5, 0.9), conf = 0.95) {
  ctl <- dose == 0; pc <- if (is.numeric(abbott)) abbott else if (abbott == "auto" && any(ctl)) sum(dead[ctl]) / sum(n[ctl]) else 0
  p <- dead[!ctl] / n[!ctl]; pa <- pmax(0, (p - pc) / (1 - pc)); x <- switch(logt, log10 = log10(dose[!ctl]), ln = log(dose[!ctl]), none = dose[!ctl]); w <- n[!ctl]
  m <- suppressWarnings(glm(pa ~ x, family = binomial(link = link), weights = w, control = glm.control(epsilon = 1e-15, maxit = 200)))
  X2 <- sum(residuals(m, "pearson")^2); df <- length(x) - 2; ph <- pchisq(X2, df, lower.tail = FALSE); useh <- het == "always" || (het == "auto" && ph < 0.05); h <- if (useh) X2 / df else 1
  V <- vcov(m) * h; crit <- if (useh) qt(1 - (1 - conf) / 2, df) else qnorm(1 - (1 - conf) / 2); a <- coef(m)[[1]]; b <- coef(m)[[2]]
  eta <- if (link == "probit") qnorm(ps) else qlogis(ps); un <- switch(logt, log10 = function(v) 10^v, ln = exp, none = identity)
  fl <- sapply(eta, function(e) fc_fieller(a, b, V, e, crit))
  r <- list(dr_a = a, dr_b = b, dr_seb = sqrt(V[2, 2]), dr_X2 = X2, dr_lc = un((eta - a) / b)); if (!anyNA(fl)) { r$dr_lo <- un(fl[1, ]); r$dr_hi <- un(fl[2, ]) }; r }
dd <- c(0, 1, 2, 4, 8, 16, 32); dn <- c(25, 25, 25, NA, 25, 25, 25); dk <- c(1, 3, 6, 11, 17, NA, 25); ok <- is.finite(dn) & is.finite(dk)
add("c40_dr_missing", MDR, "Dose-response (probit, Abbott) with two incomplete dose rows left out", list(kind = "dr", dose_text = txt(dd), n_text = txt(dn), dead_text = txt(dk), paired = TRUE,
    link = "probit", log = "log10", abbott = "auto", het = "auto", ps = c(0.1, 0.5, 0.9)), fc_dr(dd[ok], dn[ok], dk[ok], "probit"), "R glm(binomial, weights = n) on the complete rows; Fieller limits", c("missing"))
add("c40_dr_small", MDR, "Dose-response (logit) from 3 doses, no control (Pearson X2 on 1 df)", list(kind = "dr", dose = c(2, 6, 18), n = c(20, 20, 20), dead = c(3, 9, 16),
    link = "logit", log = "log10", abbott = "auto", het = "auto", ps = c(0.1, 0.5, 0.9)), fc_dr(c(2, 6, 18), c(20, 20, 20), c(3, 9, 16), "logit"), "R glm(binomial, weights = n); Fieller limits", c("small"))
MSV <- "Biology Toolkit: survival (Kaplan-Meier, log-rank)"
tm <- c(2.1, 3.4, NA, 4.0, 5.2, 6.8, 7.1, 9.3, 10.0, 12.4); stt <- c(1, 0, 1, 1, NA, 1, 0, 1, 1, 0); ok <- is.finite(tm) & is.finite(stt)
s <- summary(survfit(Surv(tm[ok], stt[ok]) ~ 1), times = c(3, 8), extend = TRUE); tb <- summary(survfit(Surv(tm[ok], stt[ok]) ~ 1))$table
add("c40_km_missing", MSV, "Kaplan-Meier with a missing time and a missing status (rows left out)", list(kind = "km", time_text = txt(tm), status_text = txt(stt), paired = TRUE, at = c(3, 8)),
    list(km_surv = s$surv, km_lo = s$lower, km_hi = s$upper, km_med = unname(tb["median"])), "R survival::survfit on complete rows", c("missing"))
add("c40_km_noevents", MSV, "Kaplan-Meier when every animal is censored (survival stays at 1)", list(kind = "km", time = c(3, 5, 5, 8, 12), status = c(0, 0, 0, 0, 0), at = c(4, 10)),
    list(km_surv = summary(survfit(Surv(c(3, 5, 5, 8, 12), rep(0, 5)) ~ 1), times = c(4, 10), extend = TRUE)$surv), "R survival::survfit", c("zeros_constant"))
lt <- c(2, 4, 5, 7, 9, 3, 6, 8, 10, 11, 12, 13); ls <- c(1, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0); lg <- rep(c("A", "B"), c(5, 7)); sd0 <- survdiff(Surv(lt, ls) ~ lg)
add("c40_lr_noevents", MSV, "Log-rank test when one group has no deaths", list(kind = "lr", time = lt, status = ls, group = lg, rho = 0),
    list(lr_chisq = sd0$chisq, lr_p = pchisq(sd0$chisq, 1, lower.tail = FALSE), lr_O = sd0$obs, lr_E = sd0$exp), "R survival::survdiff", c("zeros_constant"))
MCI <- "Statistics Lab: circular statistics"
circ_ref <- function(deg) { r <- deg * pi / 180; C <- mean(cos(r)); S <- mean(sin(r)); rb <- sqrt(C^2 + S^2); n <- length(r); R <- n * rb
  z <- n * rb^2; pz <- exp(-z) * (1 + (2 * z - z^2) / (4 * n) - (24 * z - 132 * z^2 + 76 * z^3 - 9 * z^4) / (288 * n^2))
  list(ci_mu = (atan2(S, C) * 180 / pi) %% 360, ci_rbar = rb, ci_sd = sqrt(-2 * log(rb)), ci_p = max(0, min(1, pz))) }
cd <- c(82.5, 93, NA, 106.5, 87, 96, 103.5, NA, 78, 99)
add("c40_ci_missing", MCI, "Circular mean and Rayleigh test with blank directions (left out)", list(kind = "circ", deg_text = txt(cd)), circ_ref(cd[is.finite(cd)]),
    "mean direction, mean resultant length, circular SD sqrt(-2 ln R) in radians, Rayleigh p by the series used in circular::rayleigh.test (clipped to [0, 1]), in base R", c("missing"))
ct <- c(90, 90, 90, 120, 120, 60, 60, 90, 90, 120)
add("c40_ci_ties", MCI, "Circular mean and Rayleigh test with many identical directions", list(kind = "circ", deg = ct), circ_ref(ct), "as above", c("ties"))
add("c40_ci_constant", MCI, "Circular summary when every direction is the same (R = 1)", list(kind = "circ", deg = c(45, 45, 45, 45, 45)),
    list(ci_mu = 45, ci_rbar = 1, ci_sd = 0), "mean direction, R and circular SD in base R", c("zeros_constant"))
A1inv <- function(x) ifelse(0 <= x & x < 0.53, 2 * x + x^3 + (5 * x^5) / 6, ifelse(x < 0.85, -0.4 + 1.39 * x + 0.43 / (1 - x), 1 / (x^3 - 4 * x^2 + 3 * x)))
ww_ref <- function(G) { r <- lapply(G, function(g) g * pi / 180); n <- sapply(r, length); N <- sum(n); k <- length(r)
  Ri <- sapply(r, function(x) sqrt(sum(cos(x))^2 + sum(sin(x))^2)); a <- unlist(r); R <- sqrt(sum(cos(a))^2 + sum(sin(a))^2); kap <- A1inv(R / N)
  F <- (1 + 3 / (8 * kap)) * ((N - k) * (sum(Ri) - R)) / ((k - 1) * (N - sum(Ri))); list(ww_F = F, ww_p = pf(F, k - 1, N - k, lower.tail = FALSE)) }
# self-check of this transcription against circular::watson.williams.test (committed case c40_ci_ww)
mainref <- jsonlite::fromJSON("fieldclass_reference.json", simplifyVector = FALSE); wwc <- Filter(function(c) c$id == "c40_ci_ww", mainref$cases)[[1]]
chk <- ww_ref(lapply(wwc$inputs$g, unlist)); stopifnot(abs(chk$ww_F - wwc$ref$ww_F) < 1e-9 * abs(wwc$ref$ww_F), abs(chk$ww_p - wwc$ref$ww_p) < 1e-9)
gw <- list(c(80, 95, 110, 70), c(150, 140, 165, 130, 155, 170, 145, 160, 150, 135, 158, 149))
add("c40_ci_ww_unbal", MCI, "Watson-Williams test with groups of 4 and 12 directions", list(kind = "ww", g = gw), ww_ref(gw),
    "Watson-Williams F with the (1 + 3/(8 kappa)) correction, as circular::watson.williams.test, in base R (checked against circular on case c40_ci_ww)", c("unbalanced"))
## ---------------- Mantel, beta partitioning, indicator species ----------------
bray_d <- function(X) { n <- nrow(X); v <- c(); for (j in 1:(n - 1)) for (i in (j + 1):n) v <- c(v, sum(abs(X[i, ] - X[j, ])) / sum(X[i, ] + X[j, ])); v }
euc_d <- function(X) as.vector(dist(X))
MA <- rbind(c(5, 2, 0, 1), c(3, 4, 1, 0), c(0, 6, 2, 3), c(1, 1, 7, 2)); MB <- rbind(c(0, 0), c(1, 0.5), c(2.5, 1), c(3, 3))
add("c40_mt_small", "Statistics Lab: Mantel test", "Mantel r from 4 sites (6 pairs): Bray-Curtis vs Euclidean", list(kind = "mantel", A = lapply(1:4, function(i) MA[i, ]), B = lapply(1:4, function(i) MB[i, ]), dA = "bray", method = "pearson"),
    list(mt_r = cor(bray_d(MA), euc_d(MB))), "Bray-Curtis and Euclidean distances and Pearson r in base R (as vegan::mantel statistic)", c("small"))
MZ <- rbind(c(5, 2, 0), c(0, 0, 0), c(0, 6, 2), c(1, 1, 7), c(3, 0, 2))
add("c40_mt_emptysite", "Statistics Lab: Mantel test", "Mantel test when a site has no individuals: Bray-Curtis is undefined", list(kind = "mantel", A = lapply(1:5, function(i) MZ[i, ]), B = lapply(1:5, function(i) c(i, i %% 2)), dA = "bray", method = "pearson"),
    setNames(list(), character(0)), "vegdist(bray): 0/0 for the empty site", c("zeros_constant"), expect = "error")
bp_multi <- function(X) { P <- (X > 0) * 1; sh <- P %*% t(P); ns <- abs(sweep(sh, 2, diag(sh))); lt <- lower.tri(sh)
  mn <- sum(pmin(ns, t(ns))[lt]); mx <- sum(pmax(ns, t(ns))[lt]); a <- sum(diag(sh)) - sum(colSums(P) > 0)
  n <- nrow(X); A <- B <- matrix(0, n, n); for (i in 1:n) for (j in 1:n) { A[i, j] <- sum(pmin(X[i, ], X[j, ])); B[i, j] <- sum(X[i, ]) - A[i, j] }
  amn <- sum(pmin(B, t(B))[lt]); amx <- sum(pmax(B, t(B))[lt]); Ash <- sum(X) - sum(apply(X, 2, max))
  c(sor = (mn + mx) / (mn + mx + 2 * a), sim = mn / (mn + a), sne = (a / (mn + a)) * ((mx - mn) / (2 * a + mx + mn)), jac = (mn + mx) / (mn + mx + a), jtu = 2 * mn / (2 * mn + a), jne = (a / (2 * mn + a)) * ((mx - mn) / (a + mx + mn)),
    bray = (amn + amx) / (amn + amx + 2 * Ash), bal = amn / (amn + Ash), gra = (Ash / (amn + Ash)) * ((amx - amn) / (2 * Ash + amx + amn))) }
MBP <- "Biology Toolkit: beta-diversity partitioning"
X2 <- rbind(c(4, 2, 0, 1), c(1, 3, 5, 0))
add("c43_beta_small", MBP, "Beta diversity partitioning for 2 sites", list(kind = "beta", X = lapply(1:2, function(i) X2[i, ])), list(bp = num(bp_multi(X2))), "Formulas of betapart::beta.multi and beta.multi.abund (Baselga 2010, 2013) in base R", c("small"))
X3 <- rbind(c(4, 2, 0, 0, 1), c(1, 3, 5, 0, 0), c(0, 2, 2, 0, 6))
add("c43_beta_zerospecies", MBP, "Beta diversity partitioning with a species absent from every site (a zero column)", list(kind = "beta", X = lapply(1:3, function(i) X3[i, ])), list(bp = num(bp_multi(X3))), "as above", c("zeros_constant"))
MIV <- "Biology Toolkit: indicator species & SIMPER"
iv_stat <- function(X, g) { g <- factor(g, levels = unique(g)); m <- sapply(levels(g), function(l) colMeans(X[g == l, , drop = FALSE])); A <- m / rowSums(m); A[is.na(A)] <- 0
  B <- sapply(levels(g), function(l) colMeans(X[g == l, , drop = FALSE] > 0)); iv <- sqrt(A * B); k <- apply(iv, 1, which.max)
  list(iv_stat = num(iv[cbind(seq_len(nrow(iv)), k)]), iv_A = num(A[cbind(seq_len(nrow(iv)), k)]), iv_B = num(B[cbind(seq_len(nrow(iv)), k)])) }
iv_case <- function(id, label, X, g, edge) add(id, MIV, label, list(kind = "indval", X = lapply(seq_len(nrow(X)), function(i) X[i, ]), groups = g), iv_stat(X, g), "IndVal.g formula as indicspecies::multipatt(duleg = TRUE), in base R", edge)
iv_case("c42_iv_small", "IndVal.g with 2 groups of 2 plots", rbind(c(5, 0, 2), c(3, 1, 0), c(0, 4, 2), c(1, 6, 0)), c("wet", "wet", "dry", "dry"), c("small"))
iv_case("c42_iv_unbal", "IndVal.g with groups of 2 and 8 plots", rbind(c(6, 0, 1), c(4, 0, 0), c(0, 3, 2), c(1, 5, 0), c(0, 2, 2), c(0, 4, 1), c(1, 3, 3), c(0, 6, 0), c(0, 1, 2), c(0, 2, 1)),
        c("pond", "pond", rep("stream", 8)), c("unbalanced"))
iv_case("c42_iv_ties", "IndVal.g with two species of identical counts", rbind(c(5, 5, 0), c(3, 3, 1), c(0, 0, 4), c(1, 1, 6), c(0, 0, 3), c(2, 2, 0)), c("a", "a", "b", "b", "b", "a"), c("ties"))

## ---------------- Meta-analysis: publication bias, regression and multilevel hard cases ----------------
suppressPackageStartupMessages(library(metafor)); CTRL2 <- list(stepadj = 0.5, maxiter = 1000, threshold = 1e-10)
MPB <- "Meta-analysis: publication bias"; MLAB <- c(EE = "fixed", DL = "random", REML = "reml")
add("eg_equal_se", MPB, "Egger's test when every study has the same standard error: the regression on SE is not identifiable",
    list(yi = c(0.21, 0.35, 0.10, 0.44, 0.28, 0.19), vi = rep(0.04, 6), model = "fixed", eggerModel = "rma"), setNames(list(), character(0)),
    "metafor::regtest(): the SE predictor is constant (model matrix not of full rank)", c("zeros_constant", "singular"), expect = "error")
tf2 <- function(id, label, yi, vi, method, edge) { f <- rma(yi, vi, control = CTRL2, method = method); t <- trimfill(f)
  ref <- list(k0 = t$k0, side = t$side, mu = num(t$beta), se = num(t$se), lo = num(t$ci.lb), hi = num(t$ci.ub), tau2 = num(t$tau2)); if (t$k0 > 0) ref$filled <- num(t$yi[t$fill])
  add(id, MPB, label, list(yi = num(yi), vi = num(vi), model = MLAB[[method]], estimator = "L0", side = NA), ref, sprintf("metafor::trimfill(rma(method = \"%s\"))", method), edge) }
tf2("tf_ties", "Trim-and-fill with tied effect sizes", c(0.30, 0.30, 0.30, 0.45, 0.12, 0.62, 0.30, 0.51), c(0.02, 0.03, 0.05, 0.04, 0.06, 0.03, 0.02, 0.05), "EE", c("ties"))
tf2("tf_identical", "Trim-and-fill when every study reports the same effect (nothing to fill)", rep(0.25, 6), c(0.02, 0.03, 0.05, 0.04, 0.06, 0.03), "EE", c("zeros_constant"))
tf2("tf_small", "Trim-and-fill with 3 studies", c(0.42, 0.18, 0.65), c(0.03, 0.01, 0.08), "EE", c("small"))
add("mr_constant_mod", "Meta-analysis: regression", "Meta-regression on a moderator that takes one value in every study: not identifiable",
    list(yi = c(0.2, 0.5, 0.1, 0.4, 0.3), vi = c(0.02, 0.03, 0.04, 0.02, 0.05), mods = list(lat = rep(30, 5)), types = list(lat = "continuous"), model = "reml", kh = FALSE, level = 95),
    setNames(list(), character(0)), "metafor::rma(mods = ~ lat): the moderator is constant (redundant with the intercept)", c("zeros_constant"), expect = "error")
MML <- "Meta-analysis: multilevel models"; MLCTRL <- list(rel.tol = 1e-10, iter.max = 10000, eval.max = 10000)
ml2 <- function(id, label, dat, edge) { dat$eff <- seq_len(nrow(dat)); res <- rma.mv(yi, vi, random = ~ 1 | cl/eff, data = dat, control = MLCTRL)
  add(id, MML, label, list(yi = num(dat$yi), vi = num(dat$vi), cluster = dat$cl, mods = setNames(list(), character(0)), test = "z"),
      list(b = num(res$b), se = num(res$se), pval = num(res$pval), lo = num(res$ci.lb), hi = num(res$ci.ub), sigma2 = num(res$sigma2), ll = num(logLik(res)), QE = res$QE, QEp = res$QEp),
      "metafor::rma.mv(random = ~ 1 | cluster/effect), REML", edge) }
data(dat.konstantopoulos2011, package = "metadat"); dk <- dat.konstantopoulos2011
cls <- rep(c("A", "B", "C", "D", "E", "F"), c(1, 1, 2, 3, 8, 15)); dku <- dk[1:30, ]; dku$cl <- cls
ml2("ml_unbal", "Three-level model with clusters of 1 to 15 effects", dku, c("unbalanced"))
dks <- dk[dk$district %in% c(11, 12, 18), ]; dks$cl <- as.character(dks$district)
ml2("ml_small", "Three-level model with 3 clusters", dks, c("small"))

## ---------------- Zero-inflated and hurdle models, GLMMs ----------------
suppressPackageStartupMessages({ library(pscl); library(glmmTMB) })
MZI <- "Statistics Lab: zero-inflated and hurdle count models"; LEV <- c("Live coral", "Rubble", "Sand")
zi_case <- function(id, label, d, k, edge) { d$Substrate <- factor(d$Substrate, levels = LEV); fo <- Juveniles ~ Substrate + Depth_m | Substrate
  m <- if (k %in% c("zip", "zinb")) zeroinfl(fo, data = d, dist = if (k == "zinb") "negbin" else "poisson", control = zeroinfl.control(reltol = 1e-14, maxit = 20000))
       else hurdle(fo, data = d, dist = if (k == "hnb") "negbin" else "poisson", zero.dist = "binomial", control = hurdle.control(reltol = 1e-14, maxit = 20000))
  ref <- list(zi_count = num(coef(m, model = "count")), zi_zero = num(coef(m, model = "zero")), zi_se = num(sqrt(diag(vcov(m)))), zi_ll = as.numeric(logLik(m)))
  add(id, MZI, label, list(kind = "zi", model = k, y = d$Juveniles, substrate = as.character(d$Substrate), depth = d$Depth_m, zeroDepth = FALSE), ref,
      paste0("pscl::", if (k %in% c("zip", "zinb")) "zeroinfl" else "hurdle", " (reltol = 1e-14; rows with NA left out)"), edge) }
set.seed(2266); zsim <- function(ns) { S <- rep(LEV, ns); D <- round(runif(length(S), 1, 12), 1); mu <- exp(0.6 + 0.7 * (S == "Rubble") - 0.5 * (S == "Sand") + 0.05 * D)
  y <- rpois(length(S), mu) * rbinom(length(S), 1, ifelse(S == "Sand", 0.45, 0.75)); data.frame(Juveniles = y, Substrate = S, Depth_m = D) }
zd1 <- zsim(c(25, 25, 25)); zd1m <- zd1; zd1m$Juveniles[c(5, 40)] <- NA; zd1m$Depth_m[60] <- NA
zi_case("c43_zi_hp_missing", "Hurdle Poisson with missing counts and depths (complete rows only)", zd1m[complete.cases(zd1m), ], "hp", c("missing"))
cases[[length(cases)]]$inputs$y <- zd1m$Juveniles; cases[[length(cases)]]$inputs$depth <- zd1m$Depth_m; cases[[length(cases)]]$inputs$substrate <- zd1m$Substrate  # the full data, NA included
zi_case("c43_zi_hp_unbal", "Hurdle Poisson with substrate groups of 8, 20 and 60 quadrats", zsim(c(8, 20, 60)), "hp", c("unbalanced"))
zi_case("c43_zi_hp_small", "Hurdle Poisson from 30 quadrats (10 per substrate)", zsim(c(10, 10, 10)), "hp", c("small"))
zt <- zsim(c(20, 20, 20)); zt$Depth_m <- round(zt$Depth_m / 3) * 3
zi_case("c43_zi_zip_ties", "Zero-inflated Poisson with depths recorded to the nearest 3 m (many ties)", zt, "zip", c("ties"))
MXG <- "Statistics Lab: mixed models"
glmm_case <- function(id, label, d, fam, edge) { m <- if (fam == "binomial") glmmTMB(cbind(y, n - y) ~ x + (1 | g), d, family = binomial) else glmmTMB(y ~ x + (1 | g), d, family = poisson)
  cf <- summary(m)$coefficients$cond; inp <- list(y = d$y, preds = list(list(name = "x", values = d$x, type = "num")), groups = list(list(name = "g", values = d$g)), family = fam)
  if (fam == "binomial") inp$trials <- d$n
  add(id, MXG, label, inp, list(est = num(cf[, 1]), se = num(cf[, 2]), sd = num(attr(VarCorr(m)$cond$g, "stddev"))), paste0("glmmTMB::glmmTMB(family = ", fam, ") (Laplace)"), edge) }
ng <- c(2, 3, 4, 6, 10, 25); gg <- rep(paste0("s", seq_along(ng)), ng); xx <- round(runif(sum(ng), 0, 5), 2); uu <- rnorm(length(ng), 0, 0.6)
glmm_case("mm_x_glmm_unbal", "Poisson GLMM with sites of 2 to 25 counts", data.frame(y = rpois(sum(ng), exp(0.4 + 0.3 * xx + uu[match(gg, unique(gg))])), x = xx, g = gg), "poisson", c("unbalanced"))
gs <- rep(c("a", "b", "c", "d"), each = 4); xs <- rep(c(0, 1, 2, 3), 4); us <- c(-0.5, 0.2, 0.6, -0.1); ns_ <- rep(12, 16)
glmm_case("mm_x_glmm_small", "Binomial GLMM from 4 groups of 4 (16 binomial counts)", data.frame(y = rbinom(16, 12, plogis(-1 + 0.6 * xs + us[match(gs, unique(gs))])), n = ns_, x = xs, g = gs), "binomial", c("small"))
add("mm_x_constant", MXG, "LMM when every response value is the same: nothing to model", list(y = rep(5, 12), preds = list(list(name = "x", values = rep(1:4, 3), type = "num")),
    groups = list(list(name = "g", values = rep(c("a", "b", "c"), each = 4))), family = "gaussian"), setNames(list(), character(0)),
    "lme4::lmer(): residual variance 0, the fit fails", c("zeros_constant"), expect = "error")
iv_case("c42_iv_absent", "IndVal.g with a species absent from every plot (indicator value 0)", rbind(c(5, 0, 2), c(3, 0, 0), c(0, 0, 2), c(1, 0, 6), c(0, 0, 3)), c("x", "x", "y", "y", "y"), c("zeros_constant"))

## ---------------- Multivariate: ordination and group tests (vegan formulas in base R, checked against vegan on the dune case) ----------------
M16 <- "Biology Toolkit: multivariate community analysis"
bray_m <- function(X) { n <- nrow(X); D <- matrix(0, n, n); for (i in 1:n) for (j in 1:n) D[i, j] <- sum(abs(X[i, ] - X[j, ])) / sum(X[i, ] + X[j, ]); D }
perm_f <- function(D, g) { N <- nrow(D); g <- factor(g); a <- nlevels(g); SST <- sum(D[lower.tri(D)]^2) / N
  SSW <- sum(sapply(levels(g), function(l) { i <- which(g == l); d <- D[i, i, drop = FALSE]; sum(d[lower.tri(d)]^2) / length(i) })); list(F = ((SST - SSW) / (a - 1)) / (SSW / (N - a)), R2 = (SST - SSW) / SST) }
anosim_r <- function(D, g) { N <- nrow(D); lt <- lower.tri(D); r <- rank(D[lt]); same <- outer(g, g, "==")[lt]; (mean(r[!same]) - mean(r[same])) / (N * (N - 1) / 4) }
bdisp <- function(D, g) { n <- nrow(D); A <- -0.5 * D^2; J <- diag(n) - 1/n; G <- J %*% A %*% J; e <- eigen(G, symmetric = TRUE)
  v <- e$values; keep <- abs(v) > sqrt(.Machine$double.eps) * max(abs(v)); V <- e$vectors[, keep, drop = FALSE] %*% diag(sqrt(abs(v[keep])), sum(keep)); pos <- v[keep] > 0
  g <- factor(g); C <- apply(V, 2, function(col) tapply(col, g, mean))[as.integer(g), , drop = FALSE]
  z <- sqrt(abs(rowSums((V[, pos, drop = FALSE] - C[, pos, drop = FALSE])^2) - rowSums((V[, !pos, drop = FALSE] - C[, !pos, drop = FALSE])^2))); a <- anova(lm(z ~ g))
  list(dispDist = z, dispF = a$`F value`[1], p = a$`Pr(>F)`[1]) }
grp_ref <- function(X, g) { D <- bray_m(X); c(perm_f(D, g), list(anosimR = anosim_r(D, g)), bdisp(D, g)) }
chkc <- Filter(function(c) c$id == "ms_groups_dune", mainref$cases)[[1]]; chkr <- grp_ref(do.call(rbind, lapply(chkc$inputs$comm, unlist)), unlist(chkc$inputs$group))
stopifnot(abs(chkr$F - chkc$ref$F) < 1e-9, abs(chkr$anosimR - chkc$ref$anosimR) < 1e-9, abs(chkr$dispF - chkc$ref$dispF) < 1e-9)
grp_case <- function(id, label, X, g, edge) add(id, M16, label, list(comm = lapply(seq_len(nrow(X)), function(i) X[i, ]), group = g), grp_ref(X[rowSums(X) > 0, , drop = FALSE], g[rowSums(X) > 0]),
  "PERMANOVA F and R2, ANOSIM R and PERMDISP (centroid) written out in base R; checked against vegan::adonis2, anosim and betadisper on case ms_groups_dune", edge)
G1 <- rbind(c(5, 2, 0, 1), c(4, 3, 1, 0), c(0, 1, 6, 4), c(1, 0, 5, 6))
grp_case("ms_groups_small", "PERMANOVA, ANOSIM and PERMDISP with 2 groups of 2 sites", G1, c("a", "a", "b", "b"), c("small"))
cases[[length(cases)]]$ref$dispF <- NULL; cases[[length(cases)]]$ref$p <- NULL  # both groups' distances to centroid are equal: anova() reports F near 1e30 on an exact fit, a number with no meaning
G2 <- rbind(c(6, 2, 0, 1), c(5, 3, 1, 0), c(0, 1, 6, 4), c(1, 0, 5, 6), c(2, 1, 4, 5), c(0, 2, 7, 3), c(1, 1, 6, 6), c(0, 0, 5, 4), c(2, 0, 4, 7), c(1, 2, 5, 5), c(0, 1, 8, 2))
grp_case("ms_groups_unbal", "PERMANOVA, ANOSIM and PERMDISP with groups of 2 and 9 sites", G2, c("a", "a", rep("b", 9)), c("unbalanced"))
G3 <- rbind(c(5, 2, 0, 1), c(5, 2, 0, 1), c(5, 2, 0, 1), c(0, 1, 6, 4), c(1, 0, 5, 6), c(0, 0, 0, 0), c(2, 1, 4, 3))
grp_case("ms_groups_identical", "PERMANOVA, ANOSIM and PERMDISP when one group's sites are identical (dispersion 0) and one site is empty (left out)", G3, c("a", "a", "a", "b", "b", "b", "b"), c("zeros_constant"))
pcoa_case <- function(id, label, X, edge) { Xk <- X[rowSums(X) > 0, , drop = FALSE]; D <- as.dist(bray_m(Xk)); pc <- suppressWarnings(cmdscale(D, k = nrow(Xk) - 1, eig = TRUE))
  add(id, M16, label, list(comm = lapply(seq_len(nrow(X)), function(i) X[i, ])), list(eig = pc$eig, abs_axis1 = abs(pc$points[, 1])), "Bray-Curtis in base R; stats::cmdscale(eig = TRUE) (empty sites left out)", edge) }
pcoa_case("ms_pcoa_small", "PCoA of Bray-Curtis among 3 sites", rbind(c(5, 2, 0, 1), c(1, 3, 4, 0), c(0, 1, 2, 6)), c("small"))
pcoa_case("ms_pcoa_emptysite", "PCoA with an empty site (left out, as the page does; vegdist would give NaN)", rbind(c(5, 2, 0, 1), c(1, 3, 4, 0), c(0, 0, 0, 0), c(0, 1, 2, 6), c(2, 2, 2, 2)), c("zeros_constant"))
Xd <- rbind(c(5, 2, 0, 1), c(5, 2, 0, 1), c(1, 3, 4, 0), c(0, 1, 2, 6), c(0, 1, 2, 6), c(3, 3, 1, 1)); Dd <- as.dist(bray_m(Xd))
add("ms_hclust_dupsites", M16, "Hierarchical clustering with duplicate sites (zero distances, tied merges)", list(comm = lapply(1:6, function(i) Xd[i, ])),
    list(h_average = sort(hclust(Dd, "average")$height), h_complete = sort(hclust(Dd, "complete")$height), h_single = sort(hclust(Dd, "single")$height), h_ward = sort(hclust(Dd, "ward.D2")$height)),
    "Bray-Curtis in base R; stats::hclust()", c("singular"))

## ---------------- Constrained ordination (RDA on Hellinger data, written out in base R as vegan::rda) ----------------
MCO <- "Biology Toolkit: constrained ordination (CCA, RDA)"
rda_b <- function(X, env) { Y <- sqrt(X / rowSums(X)); Yc <- scale(Y, scale = FALSE); n <- nrow(Y); E <- as.matrix(as.data.frame(env)); fit <- lm(Yc ~ E); Fh <- fitted(fit)
  q <- fit$rank - 1; tot <- sum(Yc^2) / (n - 1); con <- sum(Fh^2) / (n - 1); list(co_tot = tot, co_con = con, co_eig = (svd(Fh)$d^2 / (n - 1))[1:q], co_F = (con / q) / ((tot - con) / (n - q - 1))) }
chk <- Filter(function(c) c$id == "c42_rda_plants", mainref$cases)[[1]]; chkr <- rda_b(do.call(rbind, lapply(chk$inputs$X, unlist)), lapply(chk$inputs$env, unlist))
stopifnot(abs(chkr$co_con - chk$ref$co_con) < 1e-9 * chk$ref$co_con, abs(chkr$co_F - chk$ref$co_F) < 1e-8 * chk$ref$co_F)
rda_case <- function(id, label, X, env, edge, expect = NULL) add(id, MCO, label, list(kind = "constr", method = "rda", trans = "hel", X = lapply(seq_len(nrow(X)), function(i) X[i, ]), env = env, envNames = names(env)),
  if (is.null(expect)) rda_b(X, env) else setNames(list(), character(0)), "RDA of Hellinger-transformed counts written out in base R (lm fitted values, SVD), checked against vegan::rda on case c42_rda_plants", edge, expect)
XR <- rbind(c(5, 2, 0, 1), c(1, 3, 4, 0), c(0, 1, 2, 6), c(2, 2, 2, 2), c(4, 0, 1, 3), c(1, 5, 0, 2), c(3, 1, 3, 1))
rda_case("c42_rda_small", "RDA with 5 sites and 2 environmental variables (2 residual df)", XR[1:5, ], list(depth = c(1, 2, 3, 4, 5), ph = c(6.1, 6.8, 6.3, 7.2, 6.5)), c("small"))
rda_case("c42_rda_aliased", "RDA with a variable that is the sum of two others (left out as aliased, as vegan does)", XR, list(e1 = 1:7, e2 = c(2, 1, 4, 3, 6, 5, 8), e3 = (1:7) + c(2, 1, 4, 3, 6, 5, 8)), c("singular"))
rda_case("c42_rda_empty", "RDA with an empty site: its Hellinger profile is 0/0", rbind(XR[1:6, ], c(0, 0, 0, 0)), list(e1 = 1:7, e2 = c(2, 1, 4, 3, 6, 5, 8)), c("zeros_constant"), expect = "error")

## ---------------- Occupancy, CJS and POPAN hard cases (the likelihoods of the main script, in base R) ----------------
MOC <- "Biology Toolkit: occupancy (single season)"; MCJ <- "Biology Toolkit: Cormack-Jolly-Seber survival"; MPO <- "Biology Toolkit: Jolly-Seber (POPAN) population size"
occ_fit <- function(y, xpsi, xp) { nb <- if (is.null(xpsi)) 1 else 2; na <- if (is.null(xp)) 1 else 2
  nll <- function(par) { psi <- rep_len(plogis(par[1] + if (nb == 2) par[2] * xpsi else 0), nrow(y)); ll <- 0
    for (i in seq_len(nrow(y))) { ok <- !is.na(y[i, ]); if (!is.null(xp)) ok <- ok & !is.na(xp[i, ]); if (!any(ok)) next
      p <- rep_len(plogis(par[nb + 1] + if (na == 2) par[nb + 2] * xp[i, ok] else 0), sum(ok)); yi <- y[i, ok]
      ll <- ll + if (any(yi == 1)) log(psi[i]) + sum(dbinom(yi, 1, p, log = TRUE)) else log(psi[i] * prod(1 - p) + 1 - psi[i]) }
    -ll }
  f <- optim(rep(0, nb + na), nll, method = "BFGS", hessian = TRUE, control = list(reltol = 1e-14, maxit = 5000)); f <- optim(f$par, nll, method = "BFGS", hessian = TRUE, control = list(reltol = 1e-14, maxit = 5000))
  list(oc_est = num(f$par), oc_se = num(sqrt(diag(solve(f$hessian)))), oc_ll = -f$value) }
cjs_fit <- function(ch, grp, phi, p) { H <- do.call(rbind, lapply(strsplit(ch, ""), as.integer)); Tn <- ncol(H); gl <- unique(grp); gi <- match(grp, gl); G <- length(gl)
  pidx <- matrix(0, G, Tn - 1); qidx <- matrix(NA, G, Tn); k <- 0
  if (phi == ".") { k <- 1; pidx[] <- 1 } else if (phi == "t") { for (t in 1:(Tn - 1)) { k <- k + 1; pidx[, t] <- k } } else { for (g in 1:G) { k <- k + 1; pidx[g, ] <- k } }
  if (p == ".") { k <- k + 1; qidx[] <- k } else if (p == "t") { for (t in 2:Tn) { k <- k + 1; qidx[, t] <- k } } else { for (g in 1:G) { k <- k + 1; qidx[g, ] <- k } }
  keep <- apply(H, 1, function(h) { f <- which(h == 1)[1]; !is.na(f) && f < Tn }); H <- H[keep, , drop = FALSE]; gi <- gi[keep]
  nll <- function(par) { pr <- plogis(par); ll <- 0
    for (g in 1:G) { ph <- pr[pidx[g, ]]; pp <- pr[qidx[g, ]]; chi <- rep(1, Tn); for (t in (Tn - 1):1) chi[t] <- (1 - ph[t]) + ph[t] * (1 - pp[t + 1]) * chi[t + 1]
      for (i in which(gi == g)) { h <- H[i, ]; f <- which(h == 1)[1]; l <- max(which(h == 1)); if (l > f) for (t in f:(l - 1)) ll <- ll + log(ph[t]) + dbinom(h[t + 1], 1, pp[t + 1], log = TRUE); ll <- ll + log(chi[l]) } }
    -ll }
  f <- optim(rep(0.5, k), nll, method = "BFGS", hessian = TRUE, control = list(reltol = 1e-14, maxit = 5000)); f <- optim(f$par, nll, method = "BFGS", hessian = TRUE, control = list(reltol = 1e-14, maxit = 5000))
  list(cj_est = num(f$par), cj_se = num(sqrt(diag(solve(f$hessian)))), cj_ll = -f$value) }
popan_fit <- function(H, phim, pm) {
  Tn <- ncol(H); u <- nrow(H); tab <- table(apply(H, 1, paste, collapse = "")); hs <- lapply(strsplit(names(tab), ""), as.integer); nn <- as.numeric(tab)
  ff <- sapply(hs, function(h) which(h == 1)[1]); ll_ <- sapply(hs, function(h) max(which(h == 1)))
  split <- function(par) { k <- 0; take <- function(n) { v <- par[k + seq_len(n)]; k <<- k + n; v }
    phi <- plogis(if (phim == "t") take(Tn - 1) else rep(take(1), Tn - 1))
    if (pm == "t") { v <- plogis(take(Tn - 2)); p <- c(v[1], v, v[Tn - 2]) } else p <- rep(plogis(take(1)), Tn)
    b <- take(Tn - 1); list(phi = phi, p = p, pent = c(1, exp(b)) / (1 + sum(exp(b))), f0 = exp(take(1))) }
  nll <- function(par) { s <- split(par); phi <- s$phi; p <- s$p; N <- u + s$f0
    psi <- numeric(Tn); psi[1] <- s$pent[1]; for (t in 1:(Tn - 1)) psi[t + 1] <- psi[t] * (1 - p[t]) * phi[t] + s$pent[t + 1]
    chi <- rep(1, Tn); for (t in (Tn - 1):1) chi[t] <- (1 - phi[t]) + phi[t] * (1 - p[t + 1]) * chi[t + 1]
    P0 <- sum(psi[-Tn] * (1 - p[-Tn]) * (1 - phi)) + psi[Tn] * (1 - p[Tn])
    ll <- lgamma(N + 1) - lgamma(N - u + 1) + (N - u) * log(P0) - sum(lgamma(nn + 1))
    for (k in seq_along(hs)) { h <- hs[[k]]; f <- ff[k]; l <- ll_[k]; lp <- log(psi[f]) + log(p[f])
      if (l > f) for (t in f:(l - 1)) lp <- lp + log(phi[t]) + dbinom(h[t + 1], 1, p[t + 1], log = TRUE)
      ll <- ll + nn[k] * (lp + log(chi[l])) }
    if (is.finite(ll)) -ll else 1e300 }
  K <- (if (phim == "t") Tn - 1 else 1) + (if (pm == "t") Tn - 2 else 1) + Tn
  fit <- optim(c(rep(0, K - 1), log(max(1, u / 2))), nll, method = "BFGS", control = list(reltol = 1e-14, maxit = 10000))
  for (r in 1:3) fit <- optim(fit$par, nll, method = if (r == 2) "Nelder-Mead" else "BFGS", control = list(reltol = 1e-14, maxit = 20000))
  s <- split(fit$par); N <- u + s$f0; Nt <- N * s$pent[1]; for (t in 1:(Tn - 1)) Nt <- c(Nt, Nt[t] * s$phi[t] + N * s$pent[t + 1])
  list(ll = -fit$value, N = N, Nt = Nt, phi = s$phi, p = s$p)
}
set.seed(2366)
yo <- matrix(NA, 30, 6); nv <- rep(c(2, 3, 4, 6), length.out = 30); occd <- rbinom(30, 1, 0.6)
for (i in 1:30) yo[i, 1:nv[i]] <- occd[i] * rbinom(nv[i], 1, 0.45)
add("c42_occ_unbal", MOC, "Occupancy psi(.) p(.) with 2 to 6 visits per site", list(kind = "occ", y = lapply(1:30, function(i) yo[i, ]), site = round(runif(30), 3), obs = lapply(1:30, function(i) rep(NA, 6)), psiCov = FALSE, pCov = FALSE),
    occ_fit(yo, NULL, NULL), "Occupancy likelihood (MacKenzie et al. 2002) in base R, optim BFGS", c("unbalanced"))
add("c42_occ_nodetect", MOC, "Occupancy when the species is never detected: psi and p cannot be separated", list(kind = "occ", y = lapply(1:12, function(i) rep(0, 4)), site = 1:12, obs = lapply(1:12, function(i) rep(NA, 4)), psiCov = FALSE, pCov = FALSE),
    setNames(list(), character(0)), "the likelihood is maximised on the boundary (psi * p -> 0): no estimate", c("zeros_constant"), expect = "error")
simch <- function(n, Tn, phi, p) sapply(1:n, function(i) { f <- sample(1:(Tn - 1), 1); h <- rep(0, Tn); h[f] <- 1; alive <- TRUE
  for (t in (f + 1):Tn) { alive <- alive && runif(1) < phi; if (alive && runif(1) < p) h[t] <- 1 }; paste(h, collapse = "") })
chA <- simch(8, 6, 0.75, 0.6); chB <- simch(45, 6, 0.55, 0.6); chU <- c(chA, chB); grU <- rep(c("F", "M"), c(8, 45))
add("c42_cjs_unbal", MCJ, "CJS phi(sex) p(.) with 8 and 45 animals", list(kind = "cjs", ch = chU, group = grU, phi = "g", p = "."), cjs_fit(chU, grU, "g", "."),
    "CJS likelihood (Lebreton et al. 1992) in base R, optim BFGS", c("unbalanced"))
ch0 <- c("100000", "010000", "001000", "000100", "100000", "010000", "000010")
add("c42_cjs_norecap", MCJ, "CJS when no animal is ever recaptured: survival and capture cannot be separated", list(kind = "cjs", ch = ch0, group = rep("", 7), phi = ".", p = "."),
    setNames(list(), character(0)), "the likelihood is maximised on the boundary (phi * p -> 0): no estimate", c("zeros_constant"), expect = "error")
pop_case <- function(id, label, h, g, edge) { gl <- unique(g); fits <- lapply(gl, function(l) popan_fit(do.call(rbind, lapply(strsplit(h[g == l], ""), as.integer)), ".", "."))
  add(id, MPO, label, list(kind = "popan", ch = h, group = g, phi = ".", p = "."),
      list(po_ll = sum(sapply(fits, function(x) x$ll)), po_N = num(sapply(fits, function(x) x$N)), po_phi = num(unlist(lapply(fits, function(x) x$phi))), po_p = num(sapply(fits, function(x) x$p[2]))),
      "POPAN likelihood (Schwarz & Arnason 1996) written out in base R, maximised with optim (BFGS and Nelder-Mead)", edge) }
simjs <- function(N, Tn, phi, p) { ent <- sample(1:Tn, N, replace = TRUE, prob = c(0.5, rep(0.5 / (Tn - 1), Tn - 1))); h <- sapply(1:N, function(i) { v <- rep(0, Tn); alive <- TRUE
  for (t in ent[i]:Tn) { if (t > ent[i]) alive <- alive && runif(1) < phi; if (alive && runif(1) < p) v[t] <- 1 }; paste(v, collapse = "") }); h[grepl("1", h)] }
hs <- simjs(120, 4, 0.7, 0.45)
pop_case("c43_popan_small", "POPAN phi(.) p(.) pent(t) with 4 occasions", hs, rep("", length(hs)), c("small"))
hA <- simjs(30, 5, 0.7, 0.5); hB <- simjs(150, 5, 0.6, 0.5)
pop_case("c43_popan_unbal", "POPAN phi(.) p(.) pent(t) for groups of about 20 and 110 animals caught", c(hA, hB), rep(c("F", "M"), c(length(hA), length(hB))), c("unbalanced"))

## ---------------- Last hard cases: trim-and-fill with equal SEs, identical effects in a three-level model, incidence richness ----------------
add("tf_equal_se", MPB, "Trim-and-fill with every study's SE equal: the side to fill cannot be chosen", list(yi = c(0.2, 0.4, 0.1, 0.5, 0.3, 0.25), vi = rep(0.04, 6), model = "fixed", estimator = "L0", side = NA),
    setNames(list(), character(0)), "metafor::trimfill(): the Egger slope used to choose the side is not identifiable (error)", c("singular"), expect = "error")
dki <- dk[1:12, ]; dki$yi <- 0.1; dki$cl <- rep(c("a", "b", "c", "d"), each = 3)
ml2("ml_identical", "Three-level model when every effect size is the same (both variances 0)", dki, c("zeros_constant"))
sp_pool <- function(X) { P <- X > 0; P <- P[, colSums(P) > 0, drop = FALSE]; N <- nrow(P); fr <- colSums(P); S <- ncol(P); a1 <- sum(fr == 1); a2 <- sum(fr == 2)
  chao <- if (a2 > 0) S + a1^2 / (2 * a2) * (N - 1) / N else S + a1 * (a1 - 1) / 2 * (N - 1) / N
  acc <- sapply(1:N, function(n) sum(1 - exp(lchoose(N - fr, n) - lchoose(N, n))))
  list(S = S, chao = chao, jack1 = S + a1 * (N - 1) / N, jack2 = S + a1 * (2 * N - 3) / N - a2 * (N - 2)^2 / (N * (N - 1)), boot = S + sum((1 - fr / N)^N), acc = acc) }
chk <- Filter(function(c) c$id == "bt_specpool_dune", mainref$cases)[[1]]; chkr <- sp_pool(do.call(rbind, lapply(chk$inputs$X, unlist)))
for (k in c("S", "chao", "jack1", "jack2", "boot")) stopifnot(abs(chkr[[k]] - chk$ref[[k]]) < 1e-9 * abs(chk$ref[[k]])); stopifnot(max(abs(chkr$acc - unlist(chk$ref$acc))) < 1e-9)
sp_case <- function(id, label, X, edge) add(id, "Biology Toolkit: populations", label, list(X = lapply(seq_len(nrow(X)), function(i) X[i, ])), sp_pool(X),
  "specpool() point estimates and exact accumulation (Kindt) written out in base R; checked against vegan::specpool and specaccum on case bt_specpool_dune", edge)
sp_case("bt_specpool_small", "Incidence richness estimators from 3 sites", rbind(c(1, 0, 2, 0, 1), c(0, 3, 1, 0, 0), c(2, 0, 0, 1, 0)), c("small"))
sp_case("bt_specpool_zerocol", "Incidence richness with a species never recorded (zero column) and no species seen exactly twice", rbind(c(1, 0, 2, 0, 1, 0), c(0, 3, 1, 0, 0, 0), c(2, 0, 4, 1, 0, 0), c(1, 0, 3, 0, 0, 0)), c("zeros_constant"))

gq <- rep(paste0("q", 1:8), each = 6); xq <- rep(0:5, 8); yq <- c(1, 2, 2, 3, 4, 6, 1, 1, 3, 3, 5, 5, 0, 2, 2, 4, 4, 7, 1, 1, 2, 3, 5, 6, 0, 1, 3, 3, 4, 6, 1, 2, 2, 4, 4, 5, 1, 1, 2, 4, 5, 6, 0, 2, 3, 3, 5, 6)
mq <- lme4::glmer(y ~ x + (1 | g), data.frame(y = yq, x = xq, g = gq), family = poisson); cq <- summary(mq)$coefficients
add("mm_x_glmm_singular", MXG, "Poisson GLMM whose group variance is estimated as 0 (singular fit)", list(y = yq, preds = list(list(name = "x", values = xq, type = "num")), groups = list(list(name = "g", values = gq)), family = "poisson"),
    list(est = num(cq[, 1]), se = num(cq[, 2]), singular = lme4::isSingular(mq)), "lme4::glmer(family = poisson) (Laplace); isSingular()", c("singular"))
add("c43_popan_norecap", MPO, "POPAN when no animal is ever recaptured: no estimate", list(kind = "popan", ch = c("1000", "0100", "0010", "0001", "1000", "0100"), group = rep("", 6), phi = ".", p = "."),
    setNames(list(), character(0)), "the likelihood has no interior maximum (capture and survival not separable)", c("zeros_constant"), expect = "error")

## ---------------- v1.67: confidence intervals for a proportion (Wilson, Wilson with continuity correction, Clopper-Pearson) ----------------
MPR <- "Statistics Lab: goodness of fit and proportions"
pc_case <- function(x, n, p0, method, conf, edge) { r <- if (method == "cp") binom.test(x, n, p0, conf.level = conf)$conf.int else suppressWarnings(prop.test(x, n, p0, conf.level = conf, correct = method == "wilsoncc"))$conf.int
  add(sprintf("tg_propci_%s_%d_%d%s", method, x, n, if (conf != 0.95) sprintf("_c%d", round(100 * conf)) else ""), MPR,
      sprintf("%s interval for %d of %d (p0 = %g, %g%%)", c(wilson = "Wilson score", wilsoncc = "Wilson score with continuity correction", cp = "Clopper-Pearson")[[method]], x, n, p0, 100 * conf),
      list(kind = "propci", x = x, n = n, method = method, conf = conf, p0 = p0), list(ci_lo = r[1], ci_hi = r[2]),
      if (method == "cp") "binom.test()$conf.int" else sprintf("prop.test(correct = %s)$conf.int", method == "wilsoncc"), edge) }
for (m in c("wilson", "wilsoncc", "cp")) {
  pc_case(17, 40, 0.5, m, 0.95, character(0)); pc_case(0, 12, 0.5, m, 0.95, c("zeros_constant")); pc_case(12, 12, 0.5, m, 0.95, c("zeros_constant"))
  pc_case(1, 1, 0.5, m, 0.95, c("small")); pc_case(0, 1, 0.5, m, 0.95, c("small")); pc_case(2, 200, 0.01, m, 0.95, character(0)); pc_case(5, 20, 0.25, m, 0.99, character(0)) }

## ---------------- Distance sampling and behaviour (v1.71) ----------------
MDS <- "Biology Toolkit: distance sampling"; MBH <- "Biology Toolkit: behaviour analysis"
SRCD <- "Likelihood in base R (integrate, optim); half-normal fits, SEs and densities equal those of the R package Distance"
## Conventional distance sampling (Buckland et al. 2001) in base R. The conventions are those of the packages mrds and Distance:
## SE of p from the outer product of the scores, encounter-rate variance R2 (lines) and P2 (points) of Fewster et al. (2009),
## log-normal interval with Satterthwaite degrees of freedom.
ds_ref <- function(x, w, key, point, L, n, s, k) {
  g <- function(d, th) switch(key, hn = exp(-d^2 / (2 * exp(2 * th[1]))),
    hr = ifelse(d == 0, 1, -expm1(-(pmax(d, 1e-300) / exp(th[2]))^(-exp(th[1])))),
    unif = (1 + plogis(th[1]) * cos(pi * d / w)) / (1 + plogis(th[1])))
  h <- function(d, th) g(d, th) * (if (point) 2 * d / w^2 else 1 / w)
  int <- function(th, a, b) { m <- (a + b) / 2; integrate(h, a, m, th = th, rel.tol = 1e-12, subdivisions = 5000)$value + integrate(h, m, b, th = th, rel.tol = 1e-12, subdivisions = 5000)$value }
  P <- function(th) int(th, 0, w); nll <- function(th) { if (any(abs(th) > 30)) return(1e10); -sum(log(h(x, th) / P(th))) }
  st <- switch(key, hn = log(sqrt(mean(x^2))), hr = c(log(2), log(median(x))), unif = 1)
  th <- st; for (i in 1:4) th <- optim(th, nll, method = if (length(th) == 1) "BFGS" else "Nelder-Mead", control = list(reltol = 1e-15, maxit = 5000))$par
  for (i in 1:6) th <- th - solve(numDeriv::hessian(nll, th), numDeriv::grad(nll, th))
  S <- numDeriv::jacobian(function(t) log(h(x, t) / P(t)), th); dP <- numDeriv::grad(P, th); p <- P(th); q <- length(th); K <- length(L); Lt <- sum(L)
  sep <- sqrt(drop(dP %*% solve(crossprod(S)) %*% dP))
  area <- if (point) pi * (w / 1000)^2 * Lt else 2 * w / 1000 * Lt
  dens <- function(z) { er <- sum(z) / Lt; v <- if (point) sum((z / L - mean(z / L))^2) / (K * (K - 1)) else K / (Lt^2 * (K - 1)) * sum(L^2 * (z / L - er)^2)
    ce <- sqrt(v) / er; cp <- sep / p; cv <- sqrt(ce^2 + cp^2); df <- cv^4 / (ce^4 / (K - 1) + cp^4 / (length(x) - q)); D <- sum(z) / (area * p); C <- exp(qt(0.975, df) * sqrt(log(1 + cv^2)))
    c(D, D * cv, D / C, D * C, df) }
  ct <- seq(0, w, length.out = k + 1); ob <- as.vector(table(cut(x, ct, include.lowest = TRUE))); ex <- length(x) * sapply(seq_len(k), function(i) int(th, ct[i], ct[i + 1])) / p
  list(ds_par = th, ds_ll = -nll(th), ds_p = p, ds_se = sep, ds_groups = dens(n), ds_animals = dens(s), ds_exp = ex, ds_chi = sum((ob - ex)^2 / ex))
}
ds_in <- function(d, w, point, size) { d$t <- factor(d[[1]], unique(d[[1]])); ok <- !is.na(d$Distance_m) & d$Distance_m <= w; z <- if (size) d$Group_size else rep(1, nrow(d))
  list(x = d$Distance_m[ok], L = as.numeric(tapply(d[[2]], d$t, max)), n = as.numeric(tapply(ok, d$t, sum)), s = as.numeric(tapply(ifelse(ok, z, 0), d$t, sum))) }
## Behaviour: time budget over subjects, exact rank-sum tests, and transitions under quasi-independence (Goodman 1968)
bh_rank <- function(x, y) { r <- rank(c(x, y)); W <- sum(r[seq_along(x)]); a <- combn(length(r), length(x), function(i) sum(r[i])); min(1, 2 * min(mean(a <= W + 1e-9), mean(a >= W - 1e-9))) }
bh_budget <- function(d, perh) { S <- d[!is.na(d$e), ]; sub <- unique(S$sub); lv <- sort(unique(S$b)); f <- function(z) { z[is.na(z)] <- 0; z }
  D <- f(tapply(S$e - S$s, list(factor(S$sub, sub), factor(S$b, lv)), sum)); N <- f(tapply(S$e, list(factor(S$sub, sub), factor(S$b, lv)), length)); T <- rowSums(D); pc <- 100 * D / T
  m <- colMeans(pc); se <- apply(pc, 2, sd) / sqrt(nrow(pc)); q <- qt(0.975, nrow(pc) - 1); len <- D / N; len[N == 0] <- NA
  o <- list(bh_pct = unname(m), bh_se = unname(se), bh_lo = unname(m - q * se), bh_hi = unname(m + q * se), bh_rate = unname(colMeans(N / T * perh)), bh_len = unname(colMeans(len, na.rm = TRUE)))
  g <- S$g[match(sub, S$sub)]; u <- unique(g)
  if (length(u) == 2) o$bh_p <- unname(apply(pc, 2, function(v) bh_rank(v[g == u[1]], v[g == u[2]])))
  if (length(u) > 2) o$bh_p <- unname(apply(pc, 2, function(v) kruskal.test(v, factor(g))$p.value))
  if (length(u) > 1) o$bh_holm <- p.adjust(o$bh_p, "holm")
  o }
bh_trans <- function(d) { lv <- sort(unique(d$b)); N <- matrix(0, length(lv), length(lv)); for (z in split(d, d$obs)) { z <- z[order(z$s), ]; i <- match(z$b, lv); for (j in seq_along(i)[-1]) if (i[j] != i[j - 1]) N[i[j - 1], i[j]] <- N[i[j - 1], i[j]] + 1 }; N }
bh_quasi <- function(N) { k <- nrow(N); r <- rowSums(N); cc <- colSums(N); st <- outer(r > 0, cc > 0) * (1 - diag(k)); f <- expand.grid(i = 1:k, j = 1:k); f$n <- as.vector(N); f <- f[as.vector(st) == 1, ]
  E <- loglin(N, list(1, 2), start = st, fit = TRUE, print = FALSE, eps = 1e-12, iter = 20000)$fit; m <- glm(n ~ factor(i) + factor(j), poisson, f, control = list(epsilon = 1e-14, maxit = 200))
  z <- unname(rstandard(m, type = "pearson")); e <- E[as.vector(st) == 1]
  list(sq_e = e, sq_chi = sum((f$n - e)^2 / e), sq_g2 = deviance(m), sq_df = m$df.residual, sq_p = pchisq(sum((f$n - e)^2 / e), m$df.residual, lower.tail = FALSE), sq_z = z, sq_holm = p.adjust(2 * pnorm(-abs(z)), "holm")) }
rowsl <- function(N) lapply(seq_len(nrow(N)), function(i) unname(N[i, ]))
bh_inp <- function(d) list(obs = d$obs, sub = d$sub, g = d$g, b = d$b, s = d$s, e = d$e)
set.seed(20261222)
ds_case <- function(id, label, x, w, key, point, L, n, s, k, edge) add(id, MDS, label, list(w = w, key = key, point = point, k = k, x = x, L = L, n = n, s = s), ds_ref(x, w, key, point, L, n, s, k), SRCD, edge)
xs <- round(abs(rnorm(14, 0, 40)), 1); xs <- xs[xs <= 100]; ns <- as.numeric(table(factor(rep_len(c(1, 1, 2), length(xs)), 1:2)))
ds_case("c71_ds_small", "Line transects, half-normal: few sightings on only 2 transects (df from 1 transect contrast)", xs, 100, "hn", FALSE, c(2, 3), ns, ns, 4, c("small", "ci_df"))
xh <- c(rep(0, 9), rep(5, 7), rep(10, 12), rep(20, 9), rep(30, 5), rep(50, 6), rep(75, 3), 100); nh <- c(20, 0, 25, 7)
ds_case("c71_ds_ties", "Distances rounded to 0, 5, 10, 20 m, hazard-rate; one transect without a sighting", xh, 100, "hr", FALSE, c(3, 1.5, 4, 2), nh, nh, 5, c("ties", "zeros_constant"))
xu <- round(abs(rnorm(60, 0, 35)), 2); xu <- xu[xu <= 90 & xu > 0]; nu <- c(length(xu) - 12, 1, 2, 9)
ds_case("c71_ds_unbal", "Points with 1 to 12 visits, half-normal, almost all sightings at one point", xu, 90, "hn", TRUE, c(12, 1, 2, 4), nu, nu, 6, c("unbalanced"))
add("c71_ds_limit", MDS, "Uniform + cosine when all sightings are close: the cosine term reaches its limit and p is 0.5", list(w = 100, key = "unif", point = FALSE, k = 5, x = c(1, 2, 3, 5, 8, 9, 12, 14, 15, 20, 22, 30), L = c(2, 2), n = c(5, 7), s = c(5, 7), limit = TRUE),
    list(ds_p = 0.5, ds_ll = sum(log((1 + cos(pi * c(1, 2, 3, 5, 8, 9, 12, 14, 15, 20, 22, 30) / 100)) / 2 / 100 / 0.5)), ds_boundary = 1), "closed form at the limit a = 1", c("convergence"))
add("c71_ds_const", MDS, "All distances the same: no detection function can be fitted", list(w = 100, key = "hn", point = FALSE, k = 5, x = rep(20, 15), L = c(2, 2), n = c(7, 8), s = c(7, 8)), setNames(list(), character(0)), "no curve is identified by one distance", c("zeros_constant", "singular"), expect = "error")
add("c71_ds_few", MDS, "Three sightings: refused", list(w = 100, key = "hr", point = FALSE, k = 5, x = c(3, 20, 60), L = c(2, 2), n = c(1, 2), s = c(1, 2)), setNames(list(), character(0)), "fewer distances than needed for two parameters", c("small"), expect = "error")
bh_make <- function(ns, lv, pr) do.call(rbind, lapply(seq_along(ns), function(i) { b <- sample(lv, ns[i], TRUE, pr); e <- cumsum(sample(5:40, ns[i], TRUE)); data.frame(obs = paste0("o", i), sub = paste0("a", i), g = "", b = b, s = c(0, head(e, -1)), e = e) }))
bh_merge <- function(d) do.call(rbind, lapply(split(d, factor(d$obs, unique(d$obs))), function(z) { r <- cumsum(c(TRUE, tail(z$b, -1) != head(z$b, -1))); do.call(rbind, lapply(split(z, r), function(y) { y$e[1] <- max(y$e); y[1, ] })) }))
bh_case <- function(id, label, d, edge) add(id, MBH, label, bh_inp(d), bh_budget(bh_merge(d), 3600), "base R: tapply, qt, combn (exact rank-sum) or kruskal.test, p.adjust", edge)
d1 <- bh_make(c(6, 8, 7, 9, 5, 8), c("Graze", "Rest", "Walk"), c(5, 3, 2)); d1$g <- c("Bull", "Cow")[1 + (as.integer(sub("a", "", d1$sub)) > 3)]
bh_case("c71_bh_small", "3 against 3 cattle, a behaviour repeated without a gap joined into one bout", d1, c("small", "ci_df"))
d2 <- bh_make(c(4, 30, 6, 12, 5, 9, 15, 3, 7, 20, 4), c("Forage", "Fly", "Preen", "Sing"), c(6, 2, 1, 1)); d2$g <- c("A", "B", "C")[c(1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3)][as.integer(sub("a", "", d2$sub))]
bh_case("c71_bh_unbal", "Three groups of 3, 5 and 3 birds with 3 to 30 bouts each (Kruskal-Wallis)", d2, c("unbalanced"))
d3 <- data.frame(obs = rep(paste0("o", 1:8), each = 2), sub = rep(paste0("a", 1:8), each = 2), g = rep(c("Hand", "Wild"), each = 8), b = rep(c("Rest", "Eat"), 8), s = rep(c(0, 50), 8), e = rep(c(50, 100), 8))
bh_case("c71_bh_ties", "Every subject spends 50% on each behaviour: no difference, exact p = 1", d3, c("ties", "zeros_constant"))
add("c71_bh_overlap", MBH, "Two behaviours at the same time in one animal: refused", list(obs = c("o1", "o1"), sub = c("a", "a"), g = c("", ""), b = c("Eat", "Walk"), s = c(0, 10), e = c(20, 30)), setNames(list(), character(0)), "shares of time are not defined for overlapping states", character(0), expect = "error")
sq_case <- function(id, label, N, edge) add(id, MBH, label, list(N = rowsl(N)), bh_quasi(N), "loglin(start = 1 - diag), glm(poisson), rstandard(type = \"pearson\")", edge)
sq_case("c71_sq_zero", "Transitions: one behaviour is never followed by another, and some transitions never occur", matrix(c(0, 9, 4, 0, 7, 0, 12, 0, 3, 8, 0, 0, 6, 5, 0, 0), 4, byrow = FALSE), c("zeros_constant", "missing"))
sq_case("c71_sq_three", "Transitions between three behaviours (df = 1)", matrix(c(0, 14, 9, 11, 0, 17, 16, 8, 0), 3), c("small", "ci_df"))
sq_case("c71_sq_unbal", "Transitions: one common and four rare behaviours", matrix(c(0, 60, 12, 5, 9, 55, 0, 3, 1, 2, 14, 2, 0, 1, 1, 6, 1, 1, 0, 2, 10, 3, 1, 1, 0), 5), c("unbalanced"))
add("c71_sq_two", MBH, "Only two behaviours: each can only be followed by the other, so nothing can be tested", list(N = list(c(0, 7), c(8, 0))), setNames(list(), character(0)), "df = 0", c("singular"), expect = "error")

## ---------------- Repeated counts and functional diversity (v1.72) ----------------
MNM <- "Biology Toolkit: repeated counts (N-mixture)"; MFD <- "Biology Toolkit: functional diversity"
SNM <- "Likelihood in base R (dpois or dnbinom times dbinom); the same model as unmarked::pcount"
SFD <- "base R (dist, eigen, chull, minimum spanning tree); equal to FD::dbFD(m = 2)"
## N-mixture model for repeated counts (Royle 2004) in base R; K = highest count + 100 and covariates on log(lambda), logit(p) as in unmarked::pcount
nm_ref <- function(y, xl = NULL, xp = NULL, nb = FALSE, start = NULL) {
  K <- max(y, na.rm = TRUE) + 100; a <- 1 + !is.null(xl); b <- 1 + !is.null(xp); if (is.null(xp)) xp <- matrix(0, nrow(y), ncol(y)); if (is.null(xl)) xl <- rep(0, nrow(y))
  y[is.na(xp)] <- NA; keep <- rowSums(!is.na(y)) > 0
  parts <- function(th, i) { l <- exp(th[1] + (if (a > 1) th[2] else 0) * xl[i]); p <- plogis(th[a + 1] + (if (b > 1) th[a + 2] else 0) * xp[i, ]); N <- max(y[i, ], na.rm = TRUE):K
    lw <- if (nb) dnbinom(N, size = exp(th[a + b + 1]), mu = l, log = TRUE) else dpois(N, l, log = TRUE)
    for (j in which(!is.na(y[i, ]))) lw <- lw + dbinom(y[i, j], N, p[j], log = TRUE)
    list(N = N, lw = lw) }
  nll <- function(th) { if (any(abs(th) > 25)) return(1e10); -sum(vapply(which(keep), function(i) { w <- parts(th, i)$lw; max(w) + log(sum(exp(w - max(w)))) }, 0)) }
  th <- if (is.null(start)) c(log(mean(y, na.rm = TRUE) / 0.4), rep(0, a - 1), qlogis(0.4), rep(0, b - 1), if (nb) 0) else start
  for (k in 1:3) th <- optim(th, nll, method = "BFGS", control = list(reltol = 1e-15, maxit = 2000))$par
  for (k in 1:4) th <- th - solve(numDeriv::hessian(nll, th), numDeriv::grad(nll, th))
  V <- solve(numDeriv::hessian(nll, th)); tot <- function(t) sum(exp(t[1] + (if (a > 1) t[2] else 0) * xl[keep])); g <- numDeriv::grad(tot, th); s <- sqrt(drop(g %*% V %*% g)); T <- tot(th)
  eb <- vapply(which(keep), function(i) { q <- parts(th, i); w <- exp(q$lw - max(q$lw)); sum(q$N * w) / sum(w) }, 0)
  list(nm_est = th, nm_se = sqrt(diag(V)), nm_ll = -nll(th), nm_total = c(T, s, T * exp(-qnorm(0.975) * s / T), T * exp(qnorm(0.975) * s / T)), nm_post = eb) }
nm_rows <- function(m) lapply(seq_len(nrow(m)), function(i) unname(m[i, ]))
nm_z <- function(v) (v - mean(v, na.rm = TRUE)) / sd(v, na.rm = TRUE)
## Functional diversity in base R (dist, eigen, chull, a minimum spanning tree); the numbers equal those of FD::dbFD(m = 2)
fd_ref <- function(x, a) { a <- as.matrix(a); n <- nrow(x)
  num <- all(vapply(x, is.numeric, TRUE)) && !anyNA(x)
  D <- if (num) as.matrix(dist(scale(x))) else { s <- w <- matrix(0, n, n); for (v in x) { d <- if (is.numeric(v)) abs(outer(v, v, "-")) / diff(range(v, na.rm = TRUE)) else outer(as.character(v), as.character(v), "!=") * 1; ok <- !is.na(d); s[ok] <- s[ok] + d[ok]; w <- w + ok }; s / w }
  sp <- function(D) { J <- diag(n) - 1 / n; eigen(-J %*% D^2 %*% J / 2, symmetric = TRUE) }
  E <- D; e <- sp(D); if (min(e$values) / max(e$values) <= -1e-7) { E <- sqrt(D); e <- sp(E) }
  pos <- e$values > 1e-9 * e$values[1]; X <- sweep(e$vectors[, pos, drop = FALSE], 2, sqrt(e$values[pos]), "*"); q <- sum(e$values[pos][1:2]) / sum(e$values[pos])
  area <- function(P) { h <- rev(chull(P)); P <- P[h, , drop = FALSE]; k <- c(2:nrow(P), 1); list(A = abs(sum(P[, 1] * P[k, 2] - P[k, 1] * P[, 2])) / 2, g = colMeans(P)) }
  one <- function(ab) { i <- which(ab > 0); p <- ab[i] / sum(ab); S <- length(i); d2 <- D[i, i]^2; Q <- drop(p %*% d2 %*% p) / 2; u <- nrow(unique(round(D[i, , drop = FALSE], 9)))
    fdis <- if (u < 2) 0 else sum(p * sqrt(abs(drop(d2 %*% p) - Q))); feve <- fric <- fdiv <- NA
    if (u >= 3) { inn <- 1; W <- NULL; F <- E[i, i]; while (length(inn) < S) { out <- setdiff(1:S, inn); m <- F[inn, out, drop = FALSE]; k <- arrayInd(which.min(m), dim(m)); f <- inn[k[1]]; t <- out[k[2]]; W <- c(W, F[f, t] / (p[f] + p[t])); inn <- c(inn, t) }
      feve <- (sum(pmin(W / sum(W), 1 / (S - 1))) - 1 / (S - 1)) / (1 - 1 / (S - 1))
      if (ncol(X) > 1) { P <- X[i, 1:2]; h <- area(P); fric <- h$A; r <- sqrt(colSums((t(P) - h$g)^2)); fdiv <- (sum(p * (r - mean(r))) + mean(r)) / (sum(p * abs(r - mean(r))) + mean(r)) } }
    c(fric, feve, fdiv, fdis, Q) }
  R <- apply(a, 1, one); num1 <- which(vapply(x, is.numeric, TRUE))
  list(fd_quality = q, fd_fric = unname(R[1, ]), fd_feve = unname(R[2, ]), fd_fdiv = unname(R[3, ]), fd_fdis = unname(R[4, ]), fd_rao = unname(R[5, ]),
    fd_cwm = unlist(lapply(num1, function(j) unname(apply(a, 1, function(z) weighted.mean(x[[j]], z, na.rm = TRUE)))), use.names = FALSE)) }
fd_inp <- function(x, a) list(traits = lapply(seq_along(x), function(j) list(name = names(x)[j], num = is.numeric(x[[j]]), v = x[[j]])), A = nm_rows(as.matrix(a)))
set.seed(20261223)
nm_edge <- function(id, label, y, edge, xl = NULL, nb = FALSE) add(id, MNM, label, list(y = nm_rows(y), lam = xl, mix = if (nb) "NB" else "P"), nm_ref(y, if (is.null(xl)) NULL else nm_z(xl), NULL, nb), SNM, edge)
nm_err <- function(id, label, y, why, edge) add(id, MNM, label, list(y = nm_rows(y), mix = "P"), setNames(list(), character(0)), why, edge, expect = "error")
nm_edge("c72_nm_small", "8 sites counted twice", matrix(rbinom(16, rep(rpois(8, 7), 2), 0.6), 8), c("small", "ci_df"))
ym <- matrix(rbinom(150, rep(rpois(30, 5), 5), 0.5), 30); ym[cbind(rep(1:20, each = 3), unlist(lapply(1:20, function(i) sample(5, 3))))] <- NA; ym[30, ] <- NA
nm_edge("c72_nm_missing", "Two to five visits for each site, one site never visited", ym, c("missing", "unbalanced"))
nm_edge("c72_nm_ties", "Most counts are 0 or 1", matrix(rbinom(200, rep(rpois(50, 0.7), 4), 0.45), 50), c("ties", "zeros_constant"))
nm_err("c72_nm_zero", "No animal was ever counted: refused", matrix(0, 6, 3), "lambda * p = 0", c("zeros_constant"))
nm_err("c72_nm_once", "Every site counted once: refused", matrix(c(3, 5, 2, 8), 4, 1), "lambda and p cannot be separated", c("singular"))
yi <- matrix(c(3, 5, 4, 6, 2, 5, 6, 4, 3, 5, 5, 2, 6, 4, 4, 5, 3, 7, 2, 6), 10); cv <- mean(yi[, 1] * yi[, 2]) - mean(yi)^2; stopifnot(cv < 0)
add("c72_nm_infinite", MNM, "Repeated counts that do not vary together: abundance has no finite estimate", list(y = nm_rows(yi), mix = "P", stable = TRUE), list(nm_stable = 0), "covariance diagnostic below 0 (Dennis, Morgan & Ridout 2015)", c("convergence"))
yf <- matrix(rbinom(160, rep(qpois(ppoints(40), 6), 4), 0.6), 40); rf <- nm_ref(yf)
add("c72_nm_flat", MNM, "Negative binomial for counts without extra variation: the size becomes infinite and the result is that of the Poisson model", list(y = nm_rows(yf), mix = "NB"), list(nm_ll = rf$nm_ll, nm_total = rf$nm_total), "the Poisson model is the limit of the negative binomial for an infinite size", c("convergence"))
fd_edge <- function(id, label, x, a, edge) add(id, MFD, label, fd_inp(x, a), fd_ref(x, a), SFD, edge)
x5 <- data.frame(size = c(3, 8, 5, 12, 20, 7), leaf = c(1.2, 0.4, 2.2, 1.9, 0.3, 1.1)); a5 <- rbind(c(1, 1, 1, 0, 0, 0), c(5, 0, 0, 0, 0, 0), c(4, 6, 0, 0, 0, 0), c(200, 1, 1, 1, 1, 1))
fd_edge("c72_fd_small", "Sites with one, two and three species, and one species that makes up 98% of a site", x5, a5, c("small", "unbalanced"))
x6 <- data.frame(size = c(3, NA, 5, 12, 20, 7), diet = c("seed", "seed", "fruit", NA, "insect", "fruit"), wet = c(1, 0, 1, 1, 0, 1)); a6 <- rbind(c(3, 2, 5, 1, 0, 2), c(0, 4, 4, 2, 7, 1), c(1, 1, 1, 1, 1, 1))
fd_edge("c72_fd_missing", "Missing trait values: Gower distance over the traits that are known", x6, a6, c("missing"))
x7 <- data.frame(size = c(3, 3, 5, 12, 20, 7), leaf = c(1.2, 1.2, 2.2, 1.9, 0.3, 1.1)); a7 <- rbind(c(3, 2, 5, 0, 0, 0), c(2, 2, 1, 4, 3, 5))
fd_edge("c72_fd_ties", "Two species with the same traits: they count as one kind", x7, a7, c("ties"))
add("c72_fd_const", MFD, "All species have the same traits: refused", list(traits = list(list(name = "size", num = TRUE, v = c(5, 5, 5, 5))), A = list(c(1, 2, 3, 4))), setNames(list(), character(0)), "all distances are 0", c("zeros_constant", "singular"), expect = "error")

## ---------------- Matrix models, functional response, networks (v1.73) ----------------
MMP <- "Biology Toolkit: matrix population models"; MFR <- "Biology Toolkit: functional response"; MNI <- "Biology Toolkit: interaction networks"
SMP <- "base R: eigen, solve; definitions of popbio"
SFR <- "Likelihood in base R (uniroot, optim); the same models as frair (rogersII, flexpnr)"
SNI <- "base R; equal to bipartite::H2fun(H2_integer = FALSE), dfun and vegan::nestednodf"
## Matrix population models in base R (definitions of the package popbio)
mp_ref <- function(A, first = FALSE) {
  k <- nrow(A); F <- A * 0; F[1, ] <- A[1, ]; if (!first) F[1, 1] <- 0; T <- A - F
  dom <- function(M) { e <- eigen(M); i <- which.max(Re(e$values)); w <- Re(e$vectors[, i]); list(l = Re(e$values[i]), w = w / sum(w), all = e$values) }
  R <- dom(A); L <- dom(t(A)); w <- R$w; v <- L$w; S <- outer(v, w) / sum(v * w); N <- solve(diag(k) - T); R0 <- max(Re(eigen(F %*% N)$values)); m <- sort(Mod(R$all), decreasing = TRUE)
  list(mp_lambda = R$l, mp_stable = w, mp_repro = v / v[1], mp_sens = as.vector(S), mp_elas = as.vector(S * A / R$l), mp_damp = R$l / m[2], mp_R0 = R0, mp_gen = log(R0) / log(R$l), mp_life = colSums(N)) }
mp_rows <- function(m) lapply(seq_len(nrow(m)), function(i) unname(m[i, ]))
mp_stoch <- function(L) { n <- length(L); A <- Reduce(`+`, L) / n; e <- mp_ref(A); s <- e$mp_sens; C <- cov(t(sapply(L, as.vector))); t2 <- drop(s %*% C %*% s); list(mp_years = sapply(L, function(m) max(Re(eigen(m)$values))), mp_tau2 = t2, mp_log = log(e$mp_lambda) - t2 / (2 * e$mp_lambda^2)) }
## Functional response: likelihood written out, the implicit equation solved with uniroot (the same models as frair: rogersII, flexpnr)
fr_ref <- function(N, e, type, rep, T) {
  pred <- function(p) { a <- exp(p[1]) * (if (type == "III") N^p[3] else 1); h <- if (type == "I") 0 else exp(p[2])
    if (rep) return(a * N * T / (1 + a * h * N)); if (h == 0) return(N * (1 - exp(-a * T))); a <- rep_len(a, length(N))
    vapply(seq_along(N), function(i) uniroot(function(x) x - N[i] * (1 - exp(-a[i] * (T - h * x))), c(0, N[i]), tol = 1e-14, maxiter = 5000)$root, 0) }
  nll <- function(p) { if (any(abs(p) > 25)) return(1e10); m <- pred(p); -sum(if (rep) dpois(e, m, log = TRUE) else dbinom(e, N, pmin(pmax(m / N, 1e-12), 1 - 1e-12), log = TRUE)) }
  s0 <- log(-log(1 - min(0.9, mean((e / N)[N <= quantile(N, 0.3)]))) / T); best <- NULL
  for (s in switch(type, I = list(s0), II = list(c(s0, log(T / max(e) / 1.3))), III = list(c(s0, log(T / max(e) / 1.3), 0), c(s0 - 1, log(T / max(e) / 1.3), 1)))) { for (i in 1:4) s <- optim(s, nll, method = if (length(s) == 1) "BFGS" else "Nelder-Mead", control = list(reltol = 1e-15, maxit = 5000))$par; if (is.null(best) || nll(s) < nll(best)) best <- s }
  p <- best; for (i in 1:5) p <- p - solve(numDeriv::hessian(nll, p), numDeriv::grad(nll, p)); m <- pred(p); X2 <- sum((e - m)^2 / (if (rep) m else m * (1 - m / N)))
  list(fr_par = p, fr_se = sqrt(diag(solve(numDeriv::hessian(nll, p)))), fr_ll = -nll(p), fr_chat = X2 / (length(N) - length(p)), fr_mu = m[!duplicated(N)]) }
fr_shape <- function(N, e) { a <- summary(glm(cbind(e, N - e) ~ N, binomial, control = list(epsilon = 1e-14, maxit = 100)))$coefficients; b <- summary(glm(cbind(e, N - e) ~ N + I(N^2), binomial, control = list(epsilon = 1e-14, maxit = 100)))$coefficients; list(fr_shape = c(a[2, 1:2], b[2, 1:2], b[3, 1:2])) }
## Interaction networks: H2' and d' (Bluethgen et al. 2006), NODF (Almeida-Neto et al. 2008); equal to bipartite::H2fun(H2_integer = FALSE), dfun and vegan::nestednodf
ni_ref <- function(W) { n <- sum(W); r <- rowSums(W); cc <- colSums(W); pl <- function(x) { x <- x[x > 0] / n; -sum(x * log(x)) }
  mn <- W * 0; a <- r; b <- cc; while (sum(a) > 1e-9) { i <- which.max(a); j <- which.max(b); v <- min(a[i], b[j]); mn[i, j] <- mn[i, j] + v; a[i] <- a[i] - v; b[j] <- b[j] - v }
  H <- pl(W); lo <- min(pl(mn), H); hi <- max(pl(outer(r, cc) / n), H)
  dp <- function(W) { r <- rowSums(W); cc <- colSums(W); q <- cc / n; kl <- function(x) { p <- x / sum(x); sum((p * log(p / q))[p > 0]) }
    vapply(seq_len(nrow(W)), function(i) { x <- floor(q * r[i] + 1e-12); while (sum(x) < r[i]) { k <- which(x < cc); g <- vapply(k, function(j) { y <- x; y[j] <- y[j] + 1; p <- y / (sum(x) + 1); sum((p * log(p / q))[p > 0]) }, 0); j <- k[which(g <= min(g) + 1e-13)[1]]; x[j] <- x[j] + 1 }; d <- kl(W[i, ]); m <- min(d, kl(x)); (d - m) / (log(n / r[i]) - m) }, 0) }
  nd <- function(B) { f <- rowSums(B); s <- 0; k <- 0; for (i in 2:nrow(B)) for (j in 1:(i - 1)) { k <- k + 1; if (f[i] != f[j] && min(f[i], f[j]) > 0) s <- s + sum(B[i, ] & B[j, ]) / min(f[i], f[j]) }; c(s, k) }
  B <- W > 0; x <- nd(B); y <- nd(t(B))
  list(ni_conn = mean(B), ni_H2 = (hi - H) / (hi - lo), ni_ent = c(H, lo, hi), ni_nodf = 100 * c(x[1] / x[2], y[1] / y[2], (x[1] + y[1]) / (x[2] + y[2])), ni_d = unname(dp(W)), ni_d_col = unname(dp(t(W))), ni_strength = unname(rowSums(sweep(W, 2, cc, "/")))) }
mp_edge <- function(id, label, A, edge, first = FALSE) add(id, MMP, label, list(A = mp_rows(A), first = first), mp_ref(A, first), SMP, edge)
mp_err <- function(id, label, A, why, edge) add(id, MMP, label, list(A = mp_rows(A)), setNames(list(), character(0)), why, edge, expect = "error")
mp_edge("c73_mp_small", "Two stages; adults breed in their first cell too", matrix(c(0.6, 0.5, 1.4, 0.8), 2), c("small"), TRUE)
mp_edge("c73_mp_near1", "A growth rate very close to 1", matrix(c(0, 0.3, 0, 0, 0.4, 0.25, 2.0400001, 0, 0.7), 3), c("convergence"))
mp_edge("c73_mp_scale", "Values of very different size: a million seeds, one survivor in 100000", matrix(c(0, 1e-5, 0, 0, 0.1, 0.4, 1e6, 0, 0.2), 3), c("unbalanced"))
ms <- matrix(0, 3, 3); ms[1, 3] <- 60; ms[2, 1] <- 0.1; ms[3, 2] <- 0.3; ls <- (60 * 0.1 * 0.3)^(1 / 3)
add("c73_mp_cycle", MMP, "Semelparous life cycle: the numbers never settle (three eigenvalues of the same size)", list(A = mp_rows(ms)), list(mp_lambda = ls, mp_damp = 1, mp_R0 = 1.8, mp_stable = { w <- c(1, 0.1 / ls, 0.1 * 0.3 / ls^2); w / sum(w) }), "closed form: lambda = R0^(1/3)", c("ties", "singular"))
mp_err("c73_mp_dies", "Nothing survives or reproduces: refused", matrix(c(0, 0, 0.5, 0), 2) * c(1, 0), "lambda = 0", c("zeros_constant"))
set.seed(20261224)
fr_edge <- function(id, label, N, e, type, T, edge) add(id, MFR, label, list(N = N, e = e, type = type, T = T), fr_ref(N, e, type, FALSE, T), SFR, edge)
fr_err <- function(id, label, N, e, type, why, edge) add(id, MFR, label, list(N = N, e = e, type = type, T = 1), setNames(list(), character(0)), why, edge, expect = "error")
fr_edge("c73_fr_small", "Six trials", c(2, 4, 8, 16, 32, 64), c(2, 3, 5, 8, 10, 11), "II", 1, c("small", "ci_df"))
fr_edge("c73_fr_ties", "Few prey: everything or nothing was eaten in many trials, unequal numbers of trials", c(1, 1, 1, 1, 1, 1, 2, 2, 3, 5, 5, 5, 10, 20, 20, 40), c(1, 0, 1, 1, 1, 0, 2, 0, 3, 4, 2, 0, 6, 9, 5, 8), "II", 1, c("ties", "zeros_constant", "unbalanced"))
fr_err("c73_fr_one", "One amount of food only: refused", rep(10, 8), c(3, 4, 5, 4, 3, 6, 5, 4), "II", "attack rate and handling time cannot be separated", c("singular"))
fr_err("c73_fr_none", "Nothing was eaten: refused", c(2, 4, 8, 16, 2, 4, 8, 16), rep(0, 8), "II", "a = 0", c("zeros_constant"))
xl <- c(5, 10, 20, 40, 80, 5, 10, 20, 40, 80); el <- c(2, 5, 10, 20, 41, 3, 5, 10, 21, 40); ll <- fr_ref(xl, el, "I", FALSE, 1)
add("c73_fr_nolimit", MFR, "Food eaten in proportion to food offered: no handling time can be found, so type II falls back on type I", list(N = xl, e = el, type = "II", T = 1, limit = TRUE), list(fr_ll = ll$fr_ll, fr_nolimit = 1), "type II tends to type I as h tends to 0", c("convergence"))
ni_edge <- function(id, label, W, edge) add(id, MNI, label, list(W = mp_rows(W)), ni_ref(W), SNI, edge)
ni_edge("c73_ni_small", "Two plants and three visitors", matrix(c(5, 1, 0, 4, 2, 3), 2), c("small"))
ni_edge("c73_ni_special", "Every visitor has its own plant: H2' and d' are 1", diag(c(4, 7, 3, 9)), c("zeros_constant", "ties"))
ni_edge("c73_ni_unbal", "One pair makes up most of the interactions", rbind(c(300, 2, 1, 0, 4), c(3, 1, 0, 0, 1), c(5, 0, 2, 1, 0), c(1, 0, 0, 1, 0)), c("unbalanced"))
add("c73_ni_one", MNI, "One plant only: refused", list(W = list(c(4, 2, 7))), setNames(list(), character(0)), "no network", c("singular"), expect = "error")

## ---- Added analyses (v1.75): freshwater quality from invertebrates ----
MBI <- "Biology Toolkit: water quality (invertebrates)"
SBI <- "base R; BMWP and ASPT equal to biotic::calcindex()"
bi_tab <- function(t) { x <- do.call(rbind, lapply(strsplit(t, "|", fixed = TRUE)[[1]], function(g) { a <- strsplit(g, ":")[[1]]; data.frame(f = strsplit(a[2], " ")[[1]], s = as.numeric(a[1])) })); setNames(x$s, x$f) }
bi_scores <- list(cpcb = bi_tab("10:Siphlonuridae Heptageniidae Leptophlebiidae Ephemerellidae Potamanthidae Ephemeridae Prosopistomatidae Neoephemeridae Ameletidae Taeniopterygidae Leuctridae Capniidae Perlodidae Perlidae Aphelocheiridae Leptoceridae Goeridae Lepidostomatidae Brachycentridae Sericostomatidae Pseudoneureclipsidae Glossosomatidae Helicopsychidae Leptohyphidae|9:Chloroperlidae|8:Euphaeidae Protoneuridae Platycnemididae Lestidae Gomphidae Cordulegastridae Aeshnidae Corduliidae Libellulidae Macromiidae Psychomyiidae Philopotamidae Chrysomelidae Hydraenidae Sciomyzidae Limoniidae|7:Caenidae Nemouridae Rhyacophilidae Polycentropodidae Limnephilidae Stenopsychidae|6:Ancylidae Hydrobiidae Neritidae Viviparidae Thiaridae Bithyniidae Unionidae Pleuroceridae Amblemidae Septariidae Assimineidae Ampullariidae Solecurtidae Stenothyridae Arcidae Succineidae Hydroptilidae Palaemonidae Atyidae Gammaridae Potamidae Parathelphusidae Anthuridae Niphargidae Talitridae Mysidae Hymenosomatidae Varunidae Sesarmidae Gecarcinucidae Nephtyidae Nereididae Sabellidae Pisionidae Histriobdellidae Megascolecidae Coenagrionidae Calopterygidae|5:Mesoveliidae Hydrometridae Gerridae Nepidae Naucoridae Notonectidae Pleidae Corixidae Veliidae Hebridae Belostomatidae Haliplidae Paelobiidae Dytiscidae Gyrinidae Hydrophilidae Noteridae Dryopidae Elmidae Psephenidae Heteroceridae Scirtidae Eulichadidae Histeridae Curculionidae Hydropsychidae Ecnomidae Tipulidae Culicidae Blephariceridae Simuliidae Nymphomyiidae Sarcophagidae Stratiomyidae Ceratopogonidae Pyralidae Planariidae Dendrocoelidae Carabidae Hydrochidae Staphylinidae|4:Baetidae Sialidae Corydalidae Piscicolidae Hirudinidae|3:Lymnaeidae Planorbidae Sphaeriidae Physidae Corbiculidae Onchidiidae Glossiphoniidae Erpobdellidae Haemadipsidae Salifidae Dugesiidae Asellidae Cirolanidae Aegidae Stenasellidae Cymothoidae Corallanidae|2:Chironomidae Syrphidae Ephydridae Muscidae Psychodidae|1:Tubificidae Naididae Octochaetidae Lumbricidae Lumbriculidae Oligochaeta"),
  bmwp = bi_tab("10:Aphelocheiridae Beraeidae Brachycentridae Capniidae Chloroperlidae Ephemerellidae Ephemeridae Goeridae Heptageniidae Lepidostomatidae Leptoceridae Leptophlebiidae Leuctridae Molannidae Odontoceridae Perlidae Perlodidae Phryganeidae Potamanthidae Sericostomatidae Siphlonuridae Taeniopterygidae|8:Aeshnidae Astacidae Calopterygidae Cordulegastridae Corduliidae Ecnomidae Gomphidae Lestidae Libellulidae Philopotamidae Psychomyiidae|7:Caenidae Glossosomatidae Limnephilidae Nemouridae Polycentropodidae Rhyacophilidae|6:Acroloxidae Ancylidae Coenagrionidae Corophiidae Crangonyctidae Gammaridae Hydroptilidae Neritidae Platycnemididae Unionidae Viviparidae|5:Clambidae Corixidae Dendrocoelidae Dryopidae Dugesiidae Dytiscidae Elmidae Gerridae Gyrinidae Haliplidae Hydraenidae Hydrometridae Hydrophilidae Hydropsychidae Mesoveliidae Naucoridae Nepidae Noteridae Notonectidae Paelobiidae Planariidae Pleidae Scirtidae Simuliidae Tipulidae|4:Baetidae Piscicolidae Sialidae|3:Asellidae Bithyniidae Erpobdellidae Glossiphoniidae Hirudinidae Hydrobiidae Lymnaeidae Physidae Planorbidae Sphaeriidae Valvatidae|2:Chironomidae|1:Oligochaeta"),
  fbi = bi_tab("0:Leuctridae Pteronarcyidae Glossosomatidae Odontoceridae Rhyacophilidae Corydalidae Blephariceridae|1:Capniidae Chloroperlidae Perlidae Ephemerellidae Gomphidae Brachycentridae Lepidostomatidae|2:Nemouridae Perlodidae Taeniopterygidae Leptophlebiidae Metretopodidae Oligoneuriidae Polymitarcyidae Psychomyiidae Athericidae|3:Baetiscidae Aeshnidae Cordulegastridae Macromiidae Helicopsychidae Philopotamidae Sericostomatidae Tipulidae|4:Baetidae Ephemeridae Heptageniidae Potamanthidae Leptohyphidae Hydropsychidae Hydroptilidae Leptoceridae Limnephilidae Phryganeidae Sialidae Elmidae Psephenidae Dolichopodidae Gammaridae|5:Calopterygidae Corduliidae Pyralidae Dryopidae|6:Molannidae Polycentropodidae Ceratopogonidae Chironomidae Empididae Ephydridae Muscidae Simuliidae Tabanidae|7:Caenidae Siphlonuridae|8:Chironomidae_red Asellidae Talitridae|9:Coenagrionidae Lestidae Libellulidae|10:Psychodidae Syrphidae"))
bi_ept <- strsplit("Ameletidae Ametropodidae Arthropleidae Baetidae Baetiscidae Behningiidae Caenidae Ephemerellidae Ephemeridae Heptageniidae Isonychiidae Leptohyphidae Leptophlebiidae Metretopodidae Neoephemeridae Oligoneuriidae Palingeniidae Polymitarcyidae Potamanthidae Prosopistomatidae Siphlonuridae Teloganodidae Vietnamellidae Capniidae Chloroperlidae Leuctridae Nemouridae Peltoperlidae Perlidae Perlodidae Pteronarcyidae Taeniopterygidae Apataniidae Beraeidae Brachycentridae Calamoceratidae Dipseudopsidae Ecnomidae Glossosomatidae Goeridae Helicopsychidae Hydropsychidae Hydroptilidae Lepidostomatidae Leptoceridae Limnephilidae Limnocentropodidae Molannidae Odontoceridae Philopotamidae Phryganeidae Polycentropodidae Pseudoneureclipsidae Psychomyiidae Ptilocolepidae Rhyacophilidae Sericostomatidae Stenopsychidae Uenoidae Xiphocentronidae", " ")[[1]]
bi_ref <- function(fam, V, system, own = NULL) { t <- bi_scores[[system]]; t[names(own)] <- unlist(own); V <- rowsum(V, factor(fam, unique(fam)), reorder = FALSE); fam <- rownames(V)
  pairs <- list(c("Ancylidae", "Acroloxidae"), c("Dytiscidae", "Noteridae"), c("Gammaridae", "Crangonyctidae"), c("Hydrobiidae", "Bithyniidae"), c("Hydrophilidae", "Hydraenidae"), c("Planariidae", "Dugesiidae"), c("Psychomyiidae", "Ecnomidae"), c("Rhyacophilidae", "Glossosomatidae"))
  r <- lapply(seq_len(ncol(V)), function(j) { n <- setNames(V[, j], fam); n <- n[n > 0]; ept <- names(n) %in% bi_ept; e <- sum(ept); sh <- if (length(n)) sum(n[ept]) / sum(n) else NA
    if (system == "bmwp") { w <- names(n) %in% c("Lumbricidae", "Lumbriculidae", "Enchytraeidae", "Haplotaxidae", "Naididae", "Tubificidae", "Oligochaeta"); if (any(w)) n <- c(n[!w], Oligochaeta = sum(n[w])); for (p in pairs) if (all(p %in% names(n))) n <- n[names(n) != p[1]] }
    n <- n[names(n) %in% names(t)]; s <- t[names(n)]; f <- if (system == "fbi") function(i) sum(n[i] * s[i]) / sum(n[i]) else function(i) mean(s[i]); v <- if (length(s)) f(seq_along(s)) else NA; l <- if (length(s) > 1) sapply(seq_along(s), function(i) f(-i)) else NA
    cl <- if (is.na(v)) 0 else switch(system, cpcb = sum(round(v + 1e-9, 1) < c(7, 5, 3, 1.1)) + 1, bmwp = sum(c(round(v + 1e-9, 2) <= 6, round(v + 1e-9, 2) < 5, round(v + 1e-9, 2) < 4)) + 1, fbi = sum(round(v + 1e-9, 2) > c(3.75, 4.25, 5, 5.75, 6.5, 7.25)) + 1)
    c(v, sum(s), length(s), min(l), max(l), cl, e, sh) }); m <- do.call(rbind, r); q <- function(k) I(m[, k]); o <- list(bi_value = q(1), bi_sum = q(2), bi_n = q(3), bi_lo = q(4), bi_hi = q(5), bi_class = q(6), bi_ept = q(7), bi_share = q(8)); if (system == "fbi") o$bi_sum <- NULL; o }
bi_in <- function(names, V, system, own = NULL) { o <- list(names = I(names), V = lapply(seq_len(nrow(V)), function(i) I(unname(V[i, ]))), sites = I(paste("Site", seq_len(ncol(V)))), system = system); if (length(own)) o$own <- own; o }
bi_edge <- function(id, label, typed, fam, V, system, edge, own = NULL) add(id, MBI, label, bi_in(typed, V, system, own), bi_ref(fam, V, system, own), SBI, edge)
bi_edge("c75_bi_names", "Older names, other spellings, and adults and larvae in two rows", c("Helodidae", "hydrobiidae", "Agriidae", "Elminthidae", "Elmidae", "Pilidae", "Hirudinidae"), c("Scirtidae", "Hydrobiidae", "Calopterygidae", "Elmidae", "Elmidae", "Ampullariidae", "Hirudinidae"), cbind(c(3, 9, 1, 4, 2, 6, 1), c(0, 4, 0, 1, 1, 0, 2)), "cpcb", c("ties"))
bi_edge("c75_bi_groups", "BMWP: worm families and paired families count once", c("Tubificidae", "Naididae", "Ancylidae", "Acroloxidae", "Hydrobiidae", "Bithyniidae", "Baetidae"), c("Tubificidae", "Naididae", "Ancylidae", "Acroloxidae", "Hydrobiidae", "Bithyniidae", "Baetidae"), cbind(c(50, 3, 2, 1, 7, 9, 4), c(0, 2, 5, 0, 3, 0, 1)), "bmwp", c("ties", "unbalanced"))
bi_edge("c75_bi_one", "One family at one site, none at the other", c("Chironomidae", "Baetidae"), c("Chironomidae", "Baetidae"), cbind(c(40, 0), c(0, 0)), "cpcb", c("small", "zeros_constant", "singular"))
bi_edge("c75_bi_presence", "Presence and absence only, with a family that has no score", c("Perlidae", "Baetidae", "Hyalellidae", "Tubificidae"), c("Perlidae", "Baetidae", "Hyalellidae", "Tubificidae"), cbind(c(1, 1, 1, 0), c(0, 1, 1, 1)), "cpcb", c("missing"))
bi_edge("c75_bi_red", "Family biotic index: red and other midge larvae, own score for snails", c("Chironomidae (red)", "Chironomidae", "Viviparidae", "Simuliidae"), c("Chironomidae_red", "Chironomidae", "Viviparidae", "Simuliidae"), cbind(c(300, 12, 5, 1), c(2, 2, 2, 2)), "fbi", c("unbalanced"), own = list(Viviparidae = 6))
bi_edge("c75_bi_border", "Scores exactly on the border of two classes", c("Heptageniidae", "Baetidae", "Lymnaeidae", "Tubificidae"), c("Heptageniidae", "Baetidae", "Lymnaeidae", "Tubificidae"), cbind(c(1, 1, 0, 0) * 3, c(0, 0, 1, 0) * 2, c(0, 0, 0, 1) * 4), "cpcb", c("small", "ties"))
add("c75_bi_fbi01", MBI, "Family biotic index from presence and absence: refused", bi_in(c("Baetidae", "Perlidae"), cbind(c(1, 1), c(1, 0)), "fbi"), setNames(list(), character(0)), "needs numbers of animals", c("zeros_constant"), expect = "error")
add("c75_bi_unknown", MBI, "No name is a known family: refused", bi_in(c("Mayfly", "Snail"), cbind(c(3, 1), c(2, 5)), "cpcb"), setNames(list(), character(0)), "no score", c("missing"), expect = "error")

## ---- Added analyses (v1.78): enzyme kinetics and growth curves ----
MCV <- "Biology Toolkit: enzyme kinetics and growth curves"
SCV <- "nls(); ends of the intervals where the profile of the sum of squares crosses the t limit (the definition of confint.nls, solved with uniroot)"
cv_m <- list(mm = "V * x / (K + x)", hill = "V * x^n / (K^n + x^n)", subin = "V * x / (K + x + x^2 / Ks)", comp = "V * x / (K * (1 + i / Ki) + x)", noncomp = "V * x / ((K + x) * (1 + i / Ki))", uncomp = "V * x / (K + x * (1 + i / Ki))", mixed = "V * x / (K * (1 + i / Kc) + x * (1 + i / Ku))",
  vb = "L * (1 - exp(-k * (x - t0)))", vbw = "L * (1 - exp(-k * (x - t0)))^3", gomp = "L * exp(-exp(-k * (x - ti)))", logis = "L / (1 + exp(-k * (x - ti)))")
cv_ctl <- nls.control(maxiter = 1000, tol = 1e-8, minFactor = 1e-12, warnOnly = TRUE)
cv_fm <- function(m, err) as.formula(paste(if (err == "mult") "log(y) ~ log(" else "y ~ (", cv_m[[m]], ")"))
cv_ref <- function(x, y, m, st, i = 0, err = "add", ci = TRUE) { d <- data.frame(x = x, y = y, i = i); fm <- cv_fm(m, err); f <- suppressWarnings(nls(fm, d, start = st, control = cv_ctl)); cf <- coef(f); S0 <- deviance(f); df <- df.residual(f); goal <- S0 + qt(.975, df)^2 * S0 / df
  o <- list(cv_par = num(cf), cv_se = num(summary(f)$coefficients[, 2]), cv_ll = num(logLik(f)), cv_mu = num(if (err == "mult") exp(fitted(f)) else fitted(f))); if (!ci) return(o)
  end <- function(j, sg) { pos <- !(names(cf)[j] %in% c("t0", "ti")); warm <- cf[-j]; g <- function(u) { L <- c(as.list(d), setNames(list(if (pos) exp(u) else u), names(cf)[j])); rs <- function(p) { r <- with(c(L, as.list(p)), eval(fm[[2]]) - eval(fm[[3]])); if (all(is.finite(r))) sum(r^2) else 1e300 }
      z <- tryCatch(suppressWarnings(nls(fm, L, start = as.list(warm), control = cv_ctl)), error = function(e) NULL); p <- if (is.null(z)) warm else coef(z); for (q in 1:2) { w <- optim(p, rs, method = "Nelder-Mead", control = list(parscale = pmax(abs(p), 1e-6), reltol = 1e-15, maxit = 4000)); if (w$value < rs(p)) p <- w$par }; warm <<- p; rs(p) - goal }
    a <- if (pos) log(cf[[j]]) else cf[[j]]; s <- summary(f)$coefficients[j, 2] / (if (pos) cf[[j]] else 1); lim <- if (pos) log(1e4) else 100 * diff(range(x)); h <- s; lo <- a; repeat { b <- a + sg * h; if (g(b) >= 0) break; lo <- b; h <- h * 1.4; if (h > lim) return(sg * Inf) }; r <- uniroot(g, sort(c(lo, b)), tol = 1e-12)$root; if (pos) exp(r) else r }
  lo <- sapply(seq_along(cf), end, sg = -1); hi <- sapply(seq_along(cf), end, sg = 1); nul <- function(v) I(ifelse(is.finite(v), v, NA)); o$cv_lo <- nul(ifelse(lo == -Inf & !(names(cf) %in% c("t0", "ti")), 0, lo)); o$cv_hi <- nul(hi); o$cv_open <- sum(!is.finite(c(lo, hi))); o }
cv_in <- function(x, y, m, i = NULL, err = "add", ci = TRUE) { o <- list(x = x, y = y, model = m, err = err, ci = ci); if (!is.null(i)) o$i <- i; o }
cv_s <- function(...) list(...)
cv_edge <- function(id, label, x, y, m, st, edge, i = NULL, err = "add", ci = TRUE) add(id, MCV, label, cv_in(x, y, m, i, err, ci), cv_ref(x, y, m, st, if (is.null(i)) 0 else i, err, ci), SCV, edge)
cv_err <- function(id, label, x, y, m, why, edge, i = NULL) add(id, MCV, label, cv_in(x, y, m, i), setNames(list(), character(0)), why, edge, expect = "error")
cv_edge("c78_cv_small", "Five measurements for two parameters", c(1, 2, 5, 10, 20), c(9.2, 15.1, 24.3, 32.5, 37.6), "mm", cv_s(V = 45, K = 4), c("small", "ci_df"))
cv_edge("c78_cv_zero", "Rates at a concentration of 0, and equal values", c(0, 0, 1, 1, 3, 3, 9, 9, 27, 27), c(0, 0, 12, 12, 24, 25, 34, 34, 38, 38), "mm", cv_s(V = 42, K = 2.5), c("zeros_constant", "ties"))
cv_edge("c78_cv_unbalanced", "Twenty young fish, one old one", c(rep(1:4, each = 5), 12), c(18, 20, 21, 19, 22, 33, 35, 36, 32, 34, 45, 44, 47, 43, 46, 52, 55, 54, 51, 56, 78), "vb", cv_s(L = 82, k = .25, t0 = -.1), c("unbalanced"))
o <- datasets::Orange; cv_edge("c78_cv_open", "Orange trees by von Bertalanffy: the final size has no upper limit", o$age, o$circumference, "vb", cv_s(L = 440, k = .0004, t0 = 0), c("convergence", "ci_df"))
cv_edge("c78_cv_order", "Times below 0 and not in order: logistic", c(5, -3, 1, 9, -6, 3, 7, -1, 12, -9), c(71, 9, 33, 92, 3, 52, 85, 18, 98, 1), "logis", cv_s(L = 100, k = .45, ti = 2.8), c("convergence"))
cv_err("c78_cv_line", "Rate rises in a straight line: refused", c(1, 2, 3, 4, 5, 6, 7, 8), c(2, 4, 6.1, 8, 10, 12.1, 14, 16), "mm", "V and K tend to infinity", c("singular", "convergence"))
cv_err("c78_cv_same", "All rates equal: refused", c(1, 2, 4, 8, 16, 32), rep(7, 6), "mm", "no curve", c("zeros_constant"))
cv_err("c78_cv_two", "Two concentrations only: refused", rep(c(1, 5), each = 4), c(3, 4, 3, 4, 9, 10, 9, 11), "hill", "not identified", c("singular", "ties"))
cv_err("c78_cv_noinh", "The other substance does nothing: refused", rep(c(1, 2, 4, 8, 16), 2), c(10.1, 16.6, 25.1, 33.2, 40.1, 10.2, 16.8, 25.0, 33.4, 40.0), "comp", "Ki tends to infinity", c("singular"), i = rep(c(0, 5), each = 5))

## ---- Added analyses (v1.92): Cox regression ----
MCX <- "Biology Toolkit: Cox regression"
SCX <- "survival::coxph (Efron ties), drop1, cox.zph, survfit"
suppressPackageStartupMessages(library(survival)); cox_ctl <- coxph.control(eps = 1e-12, iter.max = 100, toler.chol = 1e-14)
## terms: list(name = c(type, reference)); groups are compared with the reference, the other groups in plain alphabetical order
cox_lv <- function(v, ref) { l <- sort(unique(as.character(v)), method = "radix"); c(ref, setdiff(l, ref)) }
cox_in <- function(d, terms, strata = NULL, id = NULL, curve = NULL) { o <- list(time = d$time, status = d$status, terms = lapply(names(terms), function(k) if (terms[[k]][1] == "num") list(name = k, type = "num", v = d[[k]]) else list(name = k, type = "fac", v = as.character(d[[k]]), ref = terms[[k]][2])))
  if (!is.null(strata)) o$strata <- as.character(d[[strata]]); if (!is.null(id)) o$id <- as.character(d[[id]]); if (!is.null(curve)) o$curve <- curve; o }
cox_ref <- function(d, terms, strata = NULL, id = NULL, newdata = NULL, at = NULL) { for (k in names(terms)) if (terms[[k]][1] == "fac") d[[k]] <- factor(as.character(d[[k]]), levels = cox_lv(d[[k]], terms[[k]][2]))
  fm <- as.formula(paste("survival::Surv(time, status) ~", paste(c(names(terms), if (!is.null(strata)) paste0("strata(", strata, ")"), if (!is.null(id)) paste0("cluster(", id, ")")), collapse = " + ")))
  f <- eval(bquote(survival::coxph(.(fm), data = d, control = cox_ctl))); s <- summary(f); z <- survival::cox.zph(f)$table; V <- vcov(f); one <- length(terms) == 1
  tm <- if (is.null(id)) sapply(names(terms), function(k) { rest <- setdiff(names(terms), k); l0 <- if (length(rest)) { g <- as.formula(paste("survival::Surv(time, status) ~", paste(c(rest, if (!is.null(strata)) paste0("strata(", strata, ")")), collapse = " + "))); survival::coxph(g, data = d, control = cox_ctl)$loglik[2] } else f$loglik[1]; 2 * (f$loglik[2] - l0) }) else sapply(f$assign[names(terms)], function(j) sum(coef(f)[j] * solve(V[j, j], coef(f)[j])))
  b <- num(coef(f)); o <- list(cox_b = if (length(b) == 1) I(b) else b, cox_se = if (length(b) == 1) I(num(sqrt(diag(V)))) else num(sqrt(diag(V))), cox_ll = num(f$loglik), cox_lr = num(s$logtest[1]), cox_p = num(s$logtest[3]), cox_wald = num(f$wald.test), cox_score = num(s$sctest[1]), cox_term = if (one) I(num(tm)) else num(tm), cox_zph = num(z[, 1]), cox_zp = num(z[, 3]), cox_C = num(s$concordance[1]))
  if (one && nrow(z) == 2) { o$cox_zph <- num(z[, 1]); o$cox_zp <- num(z[, 3]) }
  if (!is.null(newdata)) { for (k in names(newdata)) if (is.factor(d[[k]])) newdata[[k]] <- factor(newdata[[k]], levels = levels(d[[k]])); o$cox_curve <- num(summary(survival::survfit(f, newdata = newdata), times = at, extend = TRUE)$surv) }
  o }
cox_edge <- function(id, label, d, terms, edge, ...) { a <- list(...); add(id, MCX, label, cox_in(d, terms, a$strata, a$who, a$curve), cox_ref(d, terms, a$strata, a$who, a$newdata, a$curve$at), SCX, edge) }
cox_err <- function(id, label, d, terms, why, edge) add(id, MCX, label, cox_in(d, terms), setNames(list(), character(0)), why, edge, expect = "error")
cg <- data.frame(time = c(3, 3, 3, 5, 5, 5, 5, 8, 8, 10, 10, 10, 3, 5, 8, 8, 10, 10, 10, 10), status = c(1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1), soil = rep(c("Clay", "Sand"), c(12, 8)), mass = c(2.1, 1.8, 2.6, 2, 2.4, 1.9, 3, 2.2, 2.9, 2.8, 3.1, 2.5, 2.3, 2.6, 2.7, 3.2, 3, 2.4, 3.3, 2.9))
cox_edge("c92_cox_ties", "Four times only, many events at each, and individuals censored at the time of an event", cg, list(mass = "num", soil = c("fac", "Clay")), c("ties"))
cox_edge("c92_cox_small", "Six individuals, five events, one factor", data.frame(time = c(4, 9, 2, 7, 12, 5), status = c(1, 1, 1, 1, 0, 1), dose = c(3, 1, 2, 2, 1, 1)), list(dose = "num"), c("small", "ci_df"))
set.seed(9201); cu <- data.frame(type = rep(c("A", "B"), c(94, 6)), x = round(rnorm(100, 5e4, 10), 1)); cu$time <- ceiling(rexp(100, .02 * exp(.9 * (cu$type == "B")))) - 1; cu$status <- as.integer(cu$time < 60); cu$time <- pmin(cu$time, 60)
cox_edge("c92_cox_unbalanced", "94 against 6 individuals, events at time 0, and a number far from 0", cu, list(type = c("fac", "A"), x = "num"), c("unbalanced", "zeros_constant"))
cox_err("c92_cox_noevent", "Nobody died in one group: refused", data.frame(time = c(2, 4, 5, 7, 9, 10, 10, 10), status = c(1, 1, 1, 1, 0, 0, 0, 0), g = rep(c("a", "b"), each = 4)), list(g = c("fac", "a")), "coxph: coefficient may be infinite", c("zeros_constant", "convergence"))
cox_err("c92_cox_separated", "The heavier, the later, without exception: refused", data.frame(time = 1:8, status = rep(1, 8), m = c(1, 2, 3, 4, 5, 6, 7, 8)), list(m = "num"), "coxph: loglik converged before the coefficient", c("convergence"))
cox_err("c92_cox_overlap", "Two factors that say the same: refused", transform(cg, mass2 = 2 * mass + 1), list(mass = "num", mass2 = "num"), "coxph: coefficient NA (singular)", c("singular"))
cox_err("c92_cox_constant", "A factor with one value: refused", transform(cg, k = 4), list(k = "num"), "coxph: coefficient NA", c("zeros_constant"))
cox_err("c92_cox_censored", "No event at all: refused", transform(cg, status = 0), list(mass = "num"), "coxph: no non-missing observations of an event", c("zeros_constant"))

## ---- Added analyses (v1.93): home range ----
MHR <- "Biology Toolkit: home range"
SHR <- "adehabitatHR::mcp, kernelUD (h = href), kernel.area, kerneloverlap"
suppressPackageStartupMessages(library(adehabitatHR))
hr_hull <- function(p) { k <- chull(p); q <- p[k, , drop = FALSE]; r <- q[c(2:nrow(q), 1), , drop = FALSE]; o <- q[1, ]; abs(sum((q[, 1] - o[1]) * (r[, 2] - o[2]) - (r[, 1] - o[1]) * (q[, 2] - o[2]))) / 2 }
hr_ref <- function(P, grid, extent, h = "href", first = NULL) { P <- unname(as.matrix(P)); s <- SpatialPoints(P); u <- kernelUD(s, h = h, grid = grid, extent = extent); n <- nrow(P); v <- var(P[, 1]) + var(P[, 2])
  list(hr_mcp = sapply(c(50, 90, 95, 100), function(p) adehabitatHR::mcp(s, percent = p, unin = "m", unout = "m2")$area), hr_h = sqrt(.5 * v) * n^(-1 / 6), hr_ud = num(kernel.area(u, percent = c(50, 90, 95), unin = "m", unout = "m2")),
    hr_V = sum(rowSums(diff(P)^2)) / (n - 1) / v, hr_grow = if (is.null(first)) list() else sapply(first, function(k) hr_hull(P[1:k, ]))) }
hr_in <- function(P, grid, extent, h = NULL, first = NULL) { o <- list(P = unname(as.matrix(P)), grid = grid, extent = extent); if (!is.null(h)) o$h <- h; if (!is.null(first)) o$first <- first; o }
hr_lap <- function(S, grid, extent, h = "href") { a <- SpatialPointsDataFrame(do.call(rbind, S), data.frame(id = factor(rep(seq_along(S), sapply(S, nrow))))); list(hr_ov = num(t(kerneloverlap(a, method = "HR", percent = 95, h = h, grid = grid, extent = extent))), hr_ba = num(t(kerneloverlap(a, method = "BA", percent = 95, h = h, grid = grid, extent = extent)))) }
set.seed(9302); h5 <- round(cbind(rnorm(5, 1000, 90), rnorm(5, 2000, 60)), 1)
add("c93_home_five", MHR, "Five positions, the smallest number accepted", hr_in(h5, 120, 2, first = c(3, 5)), hr_ref(h5, 120, 2, first = c(3, 5)), SHR, c("small"))
ht <- cbind(round(rnorm(60, 3000, 160), -2), round(rnorm(60, 800, 110), -2))
add("c93_home_ties", MHR, "Positions read from a map to the nearest 100 m: many are equal", hr_in(ht, 140, 1.3), hr_ref(ht, 140, 1.3), SHR, c("ties"))
add("c93_home_far", MHR, "One position 60 km from the others", hr_in(rbind(h5, c(61000, 2000)), 200, 1.5), hr_ref(rbind(h5, c(61000, 2000)), 200, 1.5), SHR, c("small"))
hs <- list(round(cbind(rnorm(200, 0, 300), rnorm(200, 0, 200)), 1), round(cbind(rnorm(6, 500, 150), rnorm(6, 200, 150)), 1)); add("c93_home_unbalanced", MHR, "Overlap of an animal with 200 and one with 6 positions", list(S = hs, grid = 150, extent = 1), hr_lap(hs, 150, 1), SHR, c("unbalanced", "small"))
add("c93_home_apart", MHR, "Two animals that share nothing: overlap 0", list(S = list(h5, h5 + 5000), grid = 200, extent = .6), hr_lap(list(h5, h5 + 5000), 200, .6), SHR, c("zeros_constant"))
add("c93_home_same", MHR, "All positions at one place: refused", list(P = cbind(rep(100, 8), rep(200, 8))), setNames(list(), character(0)), "kernelUD: bandwidth 0", c("zeros_constant"), expect = "error")
add("c93_home_four", MHR, "Four positions: refused", list(P = h5[1:4, ]), setNames(list(), character(0)), "mcp: at least 5 relocations are required", c("small"), expect = "error")

## ---- Added analyses (v1.94): spatial statistics ----
MPP <- "Biology Toolkit: point pattern"; MSA <- "Biology Toolkit: spatial autocorrelation"
SPP <- "spatstat.explore::Kest (isotropic), clarkevans"; SSA <- "spdep::moran.test (row-standardised, randomisation, two-sided)"
suppressPackageStartupMessages({ library(spatstat.geom); library(spatstat.random); library(spatstat.explore); library(spdep) })
pp_case <- function(id, name, P, ring, rect, rmax, sims = NULL, edge = NULL) { P <- unname(as.matrix(P)); ring <- unname(as.matrix(ring)); r <- seq(0, rmax, length.out = 51)
  W <- if (rect) owin(range(ring[, 1]), range(ring[, 2])) else owin(poly = list(x = ring[, 1], y = ring[, 2])); mk <- function(q) ppp(q[, 1], q[, 2], window = W, check = FALSE)
  Lf <- function(q) sqrt(suppressWarnings(Kest(mk(q), r = r, correction = "isotropic", nlarge = Inf))$iso / pi); L <- Lf(P); dev <- max(abs(L - r)); nn <- mean(nndist(mk(P)))
  ref <- list(pp_L = L[c(11, 21, 31, 41, 51)], pp_R = num(clarkevans(mk(P), correction = if (rect) c("none", "Donnelly") else "none")), pp_nn = nn, pp_T = dev); I <- list(P = P, ring = ring, rect = rect, rmax = rmax)
  if (!is.null(sims)) { sims <- lapply(sims, function(q) unname(as.matrix(q))); S <- sapply(sims, function(q) max(abs(Lf(q) - r))); N <- sapply(sims, function(q) mean(nndist(mk(q)))); m <- length(sims) + 1
    ref$pp_p <- (1 + sum(S >= dev)) / m; ref$pp_pnn <- min(1, 2 * (1 + min(sum(N <= nn), sum(N >= nn))) / m); I$sims <- sims }
  if (!rect) ref$pp_R <- I(ref$pp_R)
  if (is.null(edge)) add(id, MPP, name, I, ref, SPP) else add(id, MPP, name, I, ref, SPP, edge) }
sa_test <- function(y, B) { B[is.na(B)] <- FALSE; storage.mode(B) <- "double"; dimnames(B) <- NULL; moran.test(y, mat2listw(B, style = "W", zero.policy = TRUE), zero.policy = TRUE, alternative = "two.sided") }
sa_case <- function(id, name, P, y, near, I, width, bands, edge = NULL) { P <- unname(as.matrix(P)); D <- as.matrix(dist(P)); diag(D) <- NA; m <- sa_test(y, near(D))
  b <- lapply(seq_len(bands), function(k) sa_test(y, D > (if (k > 1) (k - 1) * width * (1 + 1e-9) else -1) & D <= k * width * (1 + 1e-9)))
  ref <- list(sa_I = num(m$estimate[1]), sa_E = num(m$estimate[2]), sa_V = num(m$estimate[3]), sa_z = num(m$statistic), sa_p = num(m$p.value), sa_bI = I(sapply(b, function(z) num(z$estimate[1]))), sa_bp = I(p.adjust(sapply(b, function(z) num(z$p.value)), "holm")))
  I <- c(list(P = P, y = y, width = width, bands = bands, allBands = TRUE), I); if (is.null(edge)) add(id, MSA, name, I, ref, SSA) else add(id, MSA, name, I, ref, SSA, edge) }
pp_box <- function(w, h) cbind(c(0, w, w, 0), c(0, 0, h, h))
set.seed(9403); p5 <- round(cbind(runif(5, 0, 12), runif(5, 0, 8)), 2)
pp_case("c94_pp_five", "Five points, the smallest number accepted", p5, pp_box(12, 8), TRUE, 2, edge = c("small"))
pt <- cbind(sample(0:12, 40, TRUE), sample(0:8, 40, TRUE)); pp_case("c94_pp_ties", "Positions rounded to whole metres: points at the same place and on the edge", pt, pp_box(12, 8), TRUE, 2.3, edge = c("ties"))
pz <- cbind(c(0, 40, 0), c(0, 0, 9)); pq <- round(coords(runifpoint(25, owin(poly = list(x = pz[, 1], y = pz[, 2])))), 3)
pp_case("c94_pp_triangle", "A narrow triangular plot, distances up to its short side", pq, pz, FALSE, 8.7, edge = c("zeros_constant"))
add("c94_pp_four", MPP, "Four points: refused", list(P = p5[1:4, ], ring = pp_box(12, 8), rect = TRUE), setNames(list(), character(0)), "too few points", c("small"), expect = "error")
g8 <- as.matrix(expand.grid(0:5, 0:5)) * 10; gy <- round(rnorm(36), 2); sa_case("c94_sa_ties", "A regular grid: many equal distances, four nearest neighbours", g8, gy, function(D) D <= apply(D, 1, function(v) sort(v)[4]) * (1 + 1e-9), list(k = 4), 12, 2, edge = c("ties"))
s8 <- round(cbind(runif(8, 0, 50), runif(8, 0, 50)), 1); r8 <- max(apply(as.matrix(dist(s8)) + diag(1e9, 8), 1, min)); sa_case("c94_sa_eight", "Eight places, the smallest number accepted", s8, round(rnorm(8), 2), function(D) D <= r8 * (1 + 1e-9), list(), 40, 1, edge = c("small"))
si <- rbind(round(cbind(runif(24, 0, 60), runif(24, 0, 60)), 1), c(400, 400), c(500, 10)); sa_case("c94_sa_alone", "Two places far from all others have no neighbour", si, round(rnorm(26), 2), function(D) D <= 25 * (1 + 1e-9), list(d = 25), 30, 2, edge = c("unbalanced"))
add("c94_sa_same", MSA, "The same value everywhere: refused", list(P = g8, y = rep(3, 36)), setNames(list(), character(0)), "moran.test: variance 0", c("zeros_constant"), expect = "error")

## ---------------- Bayesian analyses (v2.1) ----------------
# Bayes factors: BayesFactor (two-sided). Distributions of the parameters and one-sided tests: exact integrals, because
# BayesFactor simulates them, and dt() with ncp loses digits for extreme values. Meta-analysis: bayesmeta with a fine grid.
suppressPackageStartupMessages({ library(BayesFactor); library(bayesmeta) })
MBY <- "Statistics Lab / Bayesian"
by_grid <- function(f, lo, hi, m = 4000) {
  x <- seq(lo, hi, length.out = m + 1); h <- x[2] - x[1]; y <- f(x)
  d <- c(-3 * y[1] + 4 * y[2] - y[3], y[-(1:2)] - y[1:(m - 1)], 3 * y[m + 1] - 4 * y[m] + y[m - 1]) / (2 * h)
  C <- c(0, cumsum((y[-1] + y[-(m + 1)]) / 2) * h) - h^2 / 12 * (d - d[1]); s <- splinefun(x, C); Z <- C[m + 1]
  list(Z = Z, q = sapply(c(.5, .025, .975), function(p) uniroot(function(v) s(v) / Z - p, c(lo, hi), tol = 1e-13)$root), up = 1 - s(0) / Z)
}
by_lt <- function(d, t, df, N) sapply(d, function(d) {
  g <- function(s) df * log(s) - df * s^2 / 2 - (t * s - d * sqrt(N))^2 / 2
  s0 <- (t * d * sqrt(N) + sqrt(t^2 * d^2 * N + 4 * (df + t^2) * df)) / (2 * (df + t^2)); w <- 1 / sqrt(df / s0^2 + df + t^2)
  g(s0) + log(integrate(function(s) exp(g(s) - g(s0)), max(0, s0 - 12 * w), s0 + 14 * w, rel.tol = 1e-12, subdivisions = 2000)$value) })
by_t <- function(id, label, a, b, paired = FALSE, r = sqrt(2) / 2, side = 0, range = NULL, ...) {
  tt <- if (paired) t.test(a, b, paired = TRUE) else t.test(a, b, var.equal = TRUE); t <- unname(tt$statistic); df <- unname(tt$parameter)
  N <- if (paired) length(a) else 1 / (1 / length(a) + 1 / length(b)); w <- sqrt((df + t^2) / df / N); R <- max(14, 60 / sqrt(df + 1)) * w; m <- t / sqrt(N)
  lo <- if (side > 0) 0 else if (side < 0 && t > 0) -8 / (t * sqrt(N)) - R / 4 else min(m - R, -R); hi <- if (side < 0) 0 else max(m + R, R)
  l0 <- by_lt(0, t, df, N); lm <- by_lt(m, t, df, N); G <- by_grid(function(x) exp(by_lt(x, t, df, N) - lm) * dcauchy(x, 0, r), lo, hi)
  bf <- extractBF(if (paired) ttestBF(a, b, paired = TRUE, rscale = r) else ttestBF(a, b, rscale = r))$bf
  if (side == 0) stopifnot(abs(log(G$Z * exp(lm - l0) / bf)) < 1e-6)
  add(id, MBY, label, list(a = a, b = b, paired = paired, r = r, side = side), c(list(by_bf = if (side) 2 * G$Z * exp(lm - l0) else bf, by_q = G$q), if (!side) list(by_up = G$up)),
      if (side) "exact integration (noncentral t, Cauchy prior)" else "BayesFactor::ttestBF; exact integration", ...)
}
by_cor <- function(id, label, x, y, k = 1 / 3, side = 0, ...) {
  r <- cor(x, y); n <- length(x)
  ll <- function(p) sapply(p, function(p) (n - 1) / 2 * log(1 - p^2) - (n - 1) * log(1 - p * r) + log(integrate(function(w) exp(-(n - 1) * log((cosh(w) - p * r) / (1 - p * r))), 0, 12 / sqrt((n - 1) / (1 - p * r)) + 40 / n, rel.tol = 1e-12, subdivisions = 4000)$value))
  R <- max(12 / sqrt(n - 1), 40 / (n - 1 + 2 / k)); z <- atanh(r); lr <- ll(r)
  # above |z| = 17 the correlation is 1 in double precision
  G <- by_grid(function(u) exp(ll(tanh(u)) - lr) * dbeta((tanh(u) + 1) / 2, 1 / k, 1 / k) / 2 / cosh(u)^2, if (side > 0) 0 else max(-17, min(z, 0) - R), if (side < 0) 0 else min(17, max(z, 0) + R))
  bf <- G$Z * exp(lr - ll(0)); if (side == 0) stopifnot(abs(log(bf / extractBF(correlationBF(x, y, rscale = k))$bf)) < 1e-5)
  add(id, MBY, label, list(x = x, y = y, k = k, side = side), c(list(by_bf = if (side) 2 * bf else bf, by_q = tanh(G$q)), if (!side) list(by_up = G$up)), "BayesFactor::correlationBF; exact integration (Jeffreys 1961; Ly et al. 2016)", ...)
}
by_beta <- function(a, b) qbeta(c(.5, .025, .975), a, b)
by_prop <- function(id, label, x, n, a = 1, b = 1, p0 = NULL, ...) add(id, MBY, label, c(list(x = x, n = n, a = a, b = b), if (!is.null(p0)) list(p0 = p0)),
  c(list(by_q = by_beta(a + x, b + n - x)), if (!is.null(p0)) list(by_bf = exp(lbeta(a + x, b + n - x) - lbeta(a, b) - x * log(p0) - (n - x) * log(1 - p0)), by_up = pbeta(p0, a + x, b + n - x, lower.tail = FALSE))), "qbeta, pbeta, lbeta", ...)
by_prop2 <- function(id, label, x1, n1, x2, n2, a = 1, b = 1, ...) {
  A <- a + c(x1, x2); B <- b + c(n1 - x1, n2 - x2)
  # over the logit of p2, so that a density that is infinite at 0 does no harm
  below <- function(d) integrate(function(u) { p <- plogis(u); dbeta(p, A[2], B[2]) * p * (1 - p) * pbeta(p + d, A[1], B[1]) }, -200, 0, rel.tol = 1e-11, subdivisions = 5000)$value +
    integrate(function(u) { p <- plogis(u); dbeta(p, A[2], B[2]) * p * (1 - p) * pbeta(p + d, A[1], B[1]) }, 0, 200, rel.tol = 1e-11, subdivisions = 5000)$value
  q <- sapply(c(.5, .025, .975), function(p) uniroot(function(d) below(d) - p, c(-1, 1), tol = 1e-12)$root)
  bf <- exp(sum(lbeta(A, B)) - lbeta(a + x1 + x2, b + n1 + n2 - x1 - x2) - lbeta(a, b))
  if (a == 1 && b == 1) stopifnot(abs(log(bf / extractBF(contingencyTableBF(matrix(c(x1, x2, n1 - x1, n2 - x2), 2), "indepMulti", fixedMargin = "rows"))$bf)) < 1e-8)
  add(id, MBY, label, list(x1 = x1, n1 = n1, x2 = x2, n2 = n2, a = a, b = b), list(by_q = q, by_one = by_beta(A[1], B[1]), by_two = by_beta(A[2], B[2]), by_bf = bf, by_up = 1 - below(0)), "BayesFactor::contingencyTableBF (uniform prior); integration of beta distributions", ...)
}
by_meta <- function(id, label, y, se, tau = "hn", scale = .5, s0 = NULL, ...) {
  pr <- switch(tau, hn = function(t) dhalfnormal(t, scale), hc = function(t) dhalfcauchy(t, scale), uni = "uniform")
  m <- if (is.null(s0)) bayesmeta(y, se, tau.prior = pr, interval.type = "central", delta = 1e-5, epsilon = 1e-8) else bayesmeta(y, se, tau.prior = pr, mu.prior = c(0, s0), interval.type = "central", delta = 1e-5, epsilon = 1e-8)
  v <- c("median", "95% lower", "95% upper")
  add(id, "Meta-Analysis Studio / Bayesian", label, c(list(y = y, se = se, tau = tau), if (tau != "uni") list(scale = scale), if (!is.null(s0)) list(s0 = s0)),
      c(list(by_mu = num(m$summary[v, "mu"]), by_tau = num(m$summary[v, "tau"]), by_pred = num(m$summary[v, "theta"]), by_up = 1 - m$pposterior(mu = 0), by_each = num(m$theta[v, ])),
        if (!is.null(s0)) list(by_bf = 1 / num(m$bayesfactor["actual", "mu=0"])),
        if (tau != "uni") list(by_bft = if (!is.null(s0)) 1 / num(m$bayesfactor["actual", "tau=0"]) else by_bft(y, se, pr))), "bayesmeta::bayesmeta(interval.type = \"central\")", ...)
}
# bayesmeta gives the Bayes factor of tau = 0 only with a proper prior for mu; the constant of a flat prior cancels, so it is integrated here
by_bft <- function(y, se, pr) { l <- function(t) sapply(t, function(t) { v <- 1 / (se^2 + t^2); m <- sum(v * y) / sum(v); sum(log(v)) / 2 - sum(v * (y - m)^2) / 2 - log(sum(v)) / 2 }); l0 <- l(0)
  integrate(function(u) { t <- exp(u); exp(l(t) - l0) * pr(t) * t }, -40, 0, rel.tol = 1e-11, subdivisions = 4000)$value + integrate(function(u) { t <- exp(u); exp(l(t) - l0) * pr(t) * t }, 0, 30, rel.tol = 1e-11, subdivisions = 4000)$value }
by_t("by_t_two", "Two values in each group, the smallest number", c(3.1, 4.4), c(5.2, 7.9), edge = c("small", "ci_df"))
by_t("by_t_unbalanced", "Three values against forty", c(12.1, 15.8, 14.2), round(seq(7, 13, length.out = 40) + sin(1:40), 2), edge = "unbalanced")
by_t("by_t_ties", "Counts with many equal values", c(2, 2, 3, 3, 3, 4, 2, 3), c(3, 4, 4, 4, 5, 3, 4, 4), edge = "ties"); by_t("by_t_pairs2", "Two pairs", c(5.1, 6.3), c(4.2, 6.1), paired = TRUE, edge = "small")
by_t("by_t_equal", "Two groups with exactly the same mean", c(1, 2, 3, 4, 5), c(2, 3, 3, 3, 4), edge = "zeros_constant")
E0 <- setNames(list(), character(0)); add("by_t_constant", MBY, "The same value everywhere: refused", list(a = c(4, 4, 4), b = c(4, 4, 4), r = .7071), E0, "t.test: data are essentially constant", "zeros_constant", expect = "error"); add("by_t_one", MBY, "One value in a group: refused", list(a = 4.2, b = c(4, 5, 6), r = .7071), E0, "too few values", "small", expect = "error")
by_cor("by_cor_three", "Three pairs, the smallest number", c(1.2, 3.4, 5.1), c(2.2, 2.9, 5.6), edge = c("small", "ci_df")); by_cor("by_cor_ties", "Ranks with many equal values", c(1, 1, 2, 2, 3, 3, 4, 4, 5, 5), c(2, 1, 2, 3, 3, 2, 4, 3, 4, 5), edge = "ties")
add("by_cor_perfect", MBY, "One column calculated from the other: refused", list(x = c(1, 2, 3, 4), y = c(2, 4, 6, 8), k = 1 / 3), E0, "correlation 1", "singular", expect = "error"); add("by_cor_constant", MBY, "A constant column: refused", list(x = c(1, 2, 3, 4), y = c(5, 5, 5, 5), k = 1 / 3), E0, "standard deviation 0", "zeros_constant", expect = "error")
by_prop("by_prop_zero", "None of 12, Jeffreys' prior", 0, 12, .5, .5, edge = c("zeros_constant", "ci_df")); by_prop("by_prop_all", "All of 9, compared with 90%", 9, 9, p0 = .9, edge = "zeros_constant"); by_prop("by_prop_single", "One individual", 1, 1, p0 = .5, edge = "small")
by_prop2("by_prop_unequal", "None of 9 against 3 of 900", 0, 9, 3, 900, .5, .5, edge = c("unbalanced", "zeros_constant")); add("by_prop_over", MBY, "More cases than individuals: refused", list(x = 13, n = 12, a = 1, b = 1), E0, "impossible", "zeros_constant", expect = "error")
by_meta("by_meta_two", "Two studies, the smallest number", c(.2, .9), c(.1, .2), "hc", .5, edge = c("small", "ci_df")); by_meta("by_meta_same", "The same effect in every study: no heterogeneity", rep(.4, 5), c(.1, .2, .15, .3, .12), edge = c("singular", "ties", "zeros_constant"))
by_meta("by_meta_unequal", "One very large study and four small ones", c(.05, .8, .6, 1.1, .7), c(.01, .4, .5, .45, .38), s0 = 1, edge = "unbalanced")
add("by_meta_uni2", "Meta-Analysis Studio / Bayesian", "Uniform prior with two studies: refused, the distribution would not end", list(y = c(.2, .9), se = c(.1, .2), tau = "uni"), E0, "improper posterior", "small", expect = "error")

out <- list(generated = format(Sys.Date()), R = R.version.string, metafor = as.character(packageVersion("metafor")),
            lme4 = as.character(packageVersion("lme4")), cases = cases)
writeLines(toJSON(out, auto_unbox = TRUE, digits = NA, null = "null", na = "null"), "fieldclass_reference_edge.json")
cat(length(cases), "edge cases written\n")
