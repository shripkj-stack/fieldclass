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

out <- list(generated = format(Sys.Date()), R = R.version.string, metafor = as.character(packageVersion("metafor")),
            lme4 = as.character(packageVersion("lme4")), cases = cases)
writeLines(toJSON(out, auto_unbox = TRUE, digits = NA, null = "null", na = "null"), "fieldclass_reference_edge.json")
cat(length(cases), "edge cases written\n")
