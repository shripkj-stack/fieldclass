# FieldClass - statistical benchmark reference values
# Reproduces every reference value used by the app's Validation page.
# Requires: R >= 4.0 (data visualisation cases use only base R and the datasets package), metafor, vegan, jsonlite, lme4, lmerTest, glmmTMB, performance, rstatix, multcompView,
#   car, emmeans, pwr, circular, pscl, clubSandwich, psych (MASS and survival come with R)
#   install.packages(c("metafor", "metadat", "vegan", "jsonlite", "car", "emmeans", "pwr", "circular", "clubSandwich", "psych"))
# Run:  Rscript fieldclass_validation_reference.R   (writes fieldclass_reference.json)

suppressPackageStartupMessages({ library(metafor); library(metadat); library(vegan); library(jsonlite) })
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
# Iterative estimators (REML) are run to a tight convergence threshold so that the reference values are the exact optimum
# (metafor's default threshold of 1e-5 can leave tau^2 about 1e-5 from the optimum). trimfill(), regtest(), leave1out()
# and predict() reuse the control settings of the fitted model.
CTRL <- list(threshold = 1e-12, maxiter = 5000)
cases <- list()
add <- function(id, module, label, inputs, ref, source) {
  cases[[length(cases) + 1]] <<- list(id = id, module = module, label = label,
                                      inputs = inputs, ref = ref, source = source)
}
num <- function(x) unname(as.numeric(x))

## ---------------- Meta-analysis: effect sizes ----------------
data(dat.bcg, package = "metadat"); data(dat.normand1999, package = "metadat")
bcg <- dat.bcg
bin <- lapply(seq_len(nrow(bcg)), function(i) list(study = paste0(bcg$author[i], " ", bcg$year[i]),
  e1 = bcg$tpos[i], n1 = bcg$tpos[i] + bcg$tneg[i], e0 = bcg$cpos[i], n0 = bcg$cpos[i] + bcg$cneg[i],
  group = as.character(bcg$alloc[i])))
zero <- data.frame(study = c("Z1","Z2","Z3","Z4","Z5"), e1 = c(0, 3, 1, 5, 0), n1 = c(20, 25, 30, 40, 15),
                   e0 = c(4, 6, 0, 9, 2), n0 = c(22, 24, 28, 41, 15))
zl <- lapply(seq_len(nrow(zero)), function(i) as.list(zero[i, ]))
nm <- dat.normand1999
cont <- lapply(seq_len(nrow(nm)), function(i) list(study = nm$source[i],
  m1 = nm$m1i[i], sd1 = nm$sd1i[i], n1 = nm$n1i[i], m0 = nm$m2i[i], sd0 = nm$sd2i[i], n0 = nm$n2i[i]))

es_case <- function(id, measure, label, studies, esc) {
  add(id, "Meta-analysis: effect sizes", label, list(measure = measure, studies = studies),
      list(yi = num(esc$yi), vi = num(esc$vi)), sprintf("metafor::escalc(measure = \"%s\")",
      c(logOR = "OR", logRR = "RR", MD = "MD", SMD = "SMD", logRRmean = "ROM")[[measure]]))
}
e_or  <- escalc("OR", ai = tpos, bi = tneg, ci = cpos, di = cneg, data = bcg)
e_rr  <- escalc("RR", ai = tpos, bi = tneg, ci = cpos, di = cneg, data = bcg)
e_zor <- escalc("OR", ai = e1, bi = n1 - e1, ci = e0, di = n0 - e0, data = zero)   # add = 1/2, to = "only0"
e_zrr <- escalc("RR", ai = e1, bi = n1 - e1, ci = e0, di = n0 - e0, data = zero)
e_md  <- escalc("MD",  m1i = m1i, sd1i = sd1i, n1i = n1i, m2i = m2i, sd2i = sd2i, n2i = n2i, data = nm)
e_smd <- escalc("SMD", m1i = m1i, sd1i = sd1i, n1i = n1i, m2i = m2i, sd2i = sd2i, n2i = n2i, data = nm)
e_rom <- escalc("ROM", m1i = m1i, sd1i = sd1i, n1i = n1i, m2i = m2i, sd2i = sd2i, n2i = n2i, data = nm)
e_rom$yi <- with(nm, log(m1i / m2i))   # the plain log ratio of means (Hedges et al. 1999), as FieldClass computes it; newer metafor versions may add a small-sample bias correction to yi
es_case("es_bcg_or", "logOR", "Log odds ratio - BCG vaccine trials (k = 13)", bin, e_or)
es_case("es_bcg_rr", "logRR", "Log risk ratio - BCG vaccine trials (k = 13)", bin, e_rr)
es_case("es_zero_or", "logOR", "Log odds ratio with zero cells (0.5 correction)", zl, e_zor)
es_case("es_zero_rr", "logRR", "Log risk ratio with zero cells (0.5 correction)", zl, e_zrr)
es_case("es_norm_md", "MD", "Mean difference - Normand 1999 (k = 9)", cont, e_md)
es_case("es_norm_smd", "SMD", "Hedges' g - Normand 1999 (k = 9)", cont, e_smd)
es_case("es_norm_rom", "logRRmean", "Log response ratio - Normand 1999 (k = 9)", cont, e_rom)

## ---------------- Meta-analysis: models ----------------
model_ref <- function(fit) list(mu = num(coef(fit)), se = num(fit$se), lo = num(fit$ci.lb), hi = num(fit$ci.ub),
  tau2 = num(fit$tau2), Q = num(fit$QE), Qp = num(fit$QEp), I2 = num(fit$I2), H2 = num(fit$H2), k = fit$k)
fit_case <- function(id, label, esc, method, test = "z", level = 95, measureLabel) {
  fit <- rma(yi, vi, control = CTRL, data = esc, method = method, test = test, level = level)
  add(id, "Meta-analysis: models", label,
      list(yi = num(esc$yi), vi = num(esc$vi), model = c(EE = "fixed", DL = "random", REML = "reml")[[method]],
           kh = test != "z", level = level),
      model_ref(fit), sprintf("metafor::rma(method = \"%s\"%s%s)", method,
      if (test != "z") sprintf(", test = \"%s\"", test) else "", if (level != 95) sprintf(", level = %d", level) else ""))
}
fit_case("ma_bcg_fe",   "BCG log RR - fixed effect (inverse variance)", e_rr, "EE")
fit_case("ma_bcg_dl",   "BCG log RR - random effects, DerSimonian-Laird", e_rr, "DL")
fit_case("ma_bcg_reml", "BCG log RR - random effects, REML", e_rr, "REML")
fit_case("ma_bcg_kh",   "BCG log RR - REML + modified Knapp-Hartung", e_rr, "REML", "adhoc")
fit_case("ma_bcg_dl90", "BCG log RR - DL, 90% CI", e_rr, "DL", level = 90)
fit_case("ma_bcg_or_reml", "BCG log OR - REML, 99% CI", e_or, "REML", level = 99)
fit_case("ma_norm_smd_reml", "Normand Hedges' g - REML", e_smd, "REML")
fit_case("ma_norm_md_dlkh", "Normand MD - DL + modified Knapp-Hartung", e_md, "DL", "adhoc")
fit_case("ma_zero_or_dl", "Zero-cell log OR - DL", e_zor, "DL")

loo <- leave1out(rma(yi, vi, control = CTRL, data = e_rr, method = "REML"))
add("ma_bcg_loo", "Meta-analysis: sensitivity", "Leave-one-out (REML) - BCG log RR",
    list(yi = num(e_rr$yi), vi = num(e_rr$vi), model = "reml", kh = FALSE, level = 95),
    list(mu = num(loo$estimate), lo = num(loo$ci.lb), hi = num(loo$ci.ub), tau2 = num(loo$tau2)), "metafor::leave1out()")
sg <- lapply(c("alternate", "random", "systematic"), function(g) { f <- rma(yi, vi, control = CTRL, data = e_rr, subset = alloc == g, method = "REML")
  list(group = g, k = f$k, mu = num(coef(f)), lo = num(f$ci.lb), hi = num(f$ci.ub), tau2 = num(f$tau2)) })
add("ma_bcg_subgroup", "Meta-analysis: sensitivity", "Subgroups by allocation (REML, fitted separately) - BCG log RR",
    list(yi = num(e_rr$yi), vi = num(e_rr$vi), groups = as.character(bcg$alloc), model = "reml", kh = FALSE, level = 95),
    list(groups = sg), "metafor::rma(subset = alloc == g)")

## ---------------- Statistics Lab ----------------
s1 <- sleep$extra[sleep$group == 1]; s2 <- sleep$extra[sleep$group == 2]
for (ve in c(FALSE, TRUE)) {
  tt <- t.test(s1, s2, var.equal = ve)
  add(if (ve) "st_t_student" else "st_t_welch", "Statistics Lab", sprintf("%s t-test - sleep data (unpaired)", if (ve) "Student" else "Welch"),
      list(a = s1, b = s2, method = if (ve) "student" else "welch"),
      list(t = num(tt$statistic), df = num(tt$parameter), p = num(tt$p.value), lo = num(tt$conf.int[1]), hi = num(tt$conf.int[2])),
      sprintf("t.test(var.equal = %s)", ve))
}
ct <- cor.test(cars$speed, cars$dist)
add("st_cor_cars", "Statistics Lab", "Pearson correlation - cars (speed vs distance)", list(x = cars$speed, y = cars$dist),
    list(r = num(ct$estimate), t = num(ct$statistic), df = num(ct$parameter), p = num(ct$p.value), lo = num(ct$conf.int[1]), hi = num(ct$conf.int[2])), "cor.test()")
ct2 <- cor.test(iris$Petal.Length, iris$Petal.Width)
add("st_cor_iris", "Statistics Lab", "Pearson correlation, extreme p - iris petal length vs width", list(x = iris$Petal.Length, y = iris$Petal.Width),
    list(r = num(ct2$estimate), t = num(ct2$statistic), df = num(ct2$parameter), p = num(ct2$p.value), lo = num(ct2$conf.int[1]), hi = num(ct2$conf.int[2])), "cor.test()")
av <- summary(aov(weight ~ group, data = PlantGrowth))[[1]]
add("st_anova_plant", "Statistics Lab", "One-way ANOVA - PlantGrowth (3 groups)",
    list(groups = lapply(split(PlantGrowth$weight, PlantGrowth$group), num)),
    list(F = num(av$`F value`[1]), df1 = num(av$Df[1]), df2 = num(av$Df[2]), p = num(av$`Pr(>F)`[1]),
         eta2 = num(av$`Sum Sq`[1] / sum(av$`Sum Sq`))), "aov()")
he <- margin.table(HairEyeColor, c(1, 2)); cs <- chisq.test(he, correct = FALSE)
add("st_chi_haireye", "Statistics Lab", "Chi-square independence - Hair x Eye colour (4 x 4)", list(table = unname(lapply(seq_len(nrow(he)), function(i) num(he[i, ])))),
    list(chi = num(cs$statistic), df = num(cs$parameter), p = num(cs$p.value), minE = min(cs$expected)), "chisq.test(correct = FALSE)")
m22 <- matrix(c(20, 15, 10, 25), 2, byrow = TRUE); cs2 <- chisq.test(m22, correct = FALSE)
add("st_chi_2x2", "Statistics Lab", "Chi-square independence - 2 x 2", list(table = list(c(20, 15), c(10, 25))),
    list(chi = num(cs2$statistic), df = num(cs2$parameter), p = num(cs2$p.value), minE = min(cs2$expected)), "chisq.test(correct = FALSE)")
tr <- t.test(rivers)
add("st_desc_rivers", "Statistics Lab", "Descriptive statistics - rivers (n = 141)", list(x = num(rivers)),
    list(mean = mean(rivers), sd = sd(rivers), median = median(rivers), q1 = num(quantile(rivers, .25, type = 7)), q3 = num(quantile(rivers, .75, type = 7)),
         lo = num(tr$conf.int[1]), hi = num(tr$conf.int[2])), "mean(), sd(), quantile(type = 7), t.test()$conf.int")

## ---------------- Biology Toolkit: ecology ----------------
data(BCI, package = "vegan")
x1 <- num(BCI[1, ][BCI[1, ] > 0]); x2 <- num(BCI[2, ][BCI[2, ] > 0])
er <- estimateR(num(BCI[1, ]))
add("eco_div_bci1", "Biology Toolkit: ecology", sprintf("Diversity - BCI plot 1 (S = %d, N = %d)", length(x1), sum(x1)), list(counts = x1),
    list(H = diversity(BCI[1, ]), simpson = diversity(BCI[1, ], "simpson"), invsimp = diversity(BCI[1, ], "invsimpson"),
         fisher = num(fisher.alpha(BCI[1, ])), chao1 = num(er["S.chao1"]), ace = num(er["S.ACE"]), rare50 = num(rarefy(BCI[1, ], 50)),
         hill1 = num(exp(renyi(BCI[1, ], scales = 1))), hill2 = num(renyi(BCI[1, ], scales = 2, hill = TRUE))),
    "vegan::diversity(), fisher.alpha(), estimateR(), rarefy(), renyi()")
small <- c(42, 17, 9, 5, 2, 1, 1, 1); ers <- estimateR(small)
add("eco_div_small", "Biology Toolkit: ecology", "Diversity - small sample with singletons", list(counts = small),
    list(H = diversity(small), simpson = diversity(small, "simpson"), invsimp = diversity(small, "invsimpson"),
         fisher = num(fisher.alpha(small)), chao1 = num(ers["S.chao1"]), ace = num(ers["S.ACE"]), rare50 = num(rarefy(small, 50)),
         hill1 = exp(diversity(small)), hill2 = diversity(small, "invsimpson")), "vegan")
pair <- BCI[1:2, colSums(BCI[1:2, ]) > 0]
add("eco_beta_bci12", "Biology Toolkit: ecology", "Similarity - BCI plots 1 vs 2", list(a = num(pair[1, ]), b = num(pair[2, ])),
    list(bray = num(vegdist(pair, "bray")), horn = 1 - num(vegdist(pair, "horn")), jaccard = 1 - num(vegdist(pair, "jaccard", binary = TRUE)),
         sorensen = 1 - num(vegdist(pair, "bray", binary = TRUE))), "vegan::vegdist(bray / horn / jaccard, binary)")
# Mark-recapture and dispersion: published formulas evaluated in base R
M <- 120; C <- 95; R <- 18
add("eco_mr", "Biology Toolkit: ecology", "Chapman mark-recapture (M = 120, C = 95, R = 18)", list(M = M, C = C, R = R),
    list(N = (M + 1) * (C + 1) / (R + 1) - 1, se = sqrt((M + 1) * (C + 1) * (M - R) * (C - R) / ((R + 1)^2 * (R + 2))),
         plo = (M + 1) * (C + 1) / (qchisq(.975, 2 * R + 2) / 2 + 1) - 1, phi = (M + 1) * (C + 1) / (qchisq(.025, 2 * R) / 2 + 1) - 1),
    "Chapman (1951); Seber (1982) variance; Poisson CI via qchisq (Krebs 1999)")
q <- c(0, 3, 1, 0, 7, 2, 0, 0, 5, 1, 0, 9, 0, 1, 2, 0, 4, 0, 0, 6); n <- length(q); Tt <- sum(q); vmr <- var(q) / mean(q)
Id <- n * sum(q * (q - 1)) / (Tt * (Tt - 1)); Mu <- (qchisq(.025, n - 1) - n + Tt) / (Tt - 1); Mc <- (qchisq(.975, n - 1) - n + Tt) / (Tt - 1)
Ip <- if (Id >= Mc && Mc > 1) 0.5 + 0.5 * (Id - Mc) / (n - Mc) else if (Mc > Id && Id >= 1) 0.5 * (Id - 1) / (Mc - 1) else
      if (1 > Id && Id > Mu) -0.5 * (Id - 1) / (Mu - 1) else -0.5 + 0.5 * (Id - Mu) / Mu
add("eco_disp", "Biology Toolkit: ecology", "Dispersion - 20 quadrat counts", list(counts = q),
    list(vmr = vmr, chi = vmr * (n - 1), pUpper = pchisq(vmr * (n - 1), n - 1, lower.tail = FALSE), Id = Id, Ip = Ip),
    "Index of dispersion; Morisita (1962); Smith-Gill (1975) via qchisq")

## ---------------- Extended coverage (v1.4 benchmark extension) ----------------
# Log choice ratio (Biology/behaviour choice tests): ln(n1/n0), var = 1/n1 + 1/n0
ch <- data.frame(n1 = c(34, 12, 50, 7), n0 = c(16, 20, 25, 3))
add("es_choice", "Meta-analysis: effect sizes", "Log choice ratio - 4 choice experiments",
    list(measure = "logChoice", studies = lapply(seq_len(nrow(ch)), function(i) list(n1 = ch$n1[i], n0 = ch$n0[i]))),
    list(yi = log(ch$n1 / ch$n0), vi = 1 / ch$n1 + 1 / ch$n0), "log(n1/n0); var = 1/n1 + 1/n0 (formula in base R)")
# Mean difference built from raw observations (Meta-Analysis Studio: Data Laboratory integration)
pg1 <- PlantGrowth$weight[PlantGrowth$group == "trt2"]; pg0 <- PlantGrowth$weight[PlantGrowth$group == "ctrl"]
emd <- escalc("MD", m1i = mean(pg1), sd1i = sd(pg1), n1i = length(pg1), m2i = mean(pg0), sd2i = sd(pg0), n2i = length(pg0))
add("es_md_raw", "Meta-analysis: effect sizes", "Mean difference from raw data - PlantGrowth trt2 vs ctrl",
    list(t = pg1, c = pg0), list(yi = num(emd$yi), vi = num(emd$vi)), "metafor::escalc(\"MD\") on mean(), sd(), length() of raw values")
# Leave-one-out with DL + modified Knapp-Hartung
loo2 <- leave1out(rma(yi, vi, control = CTRL, data = e_md, method = "DL", test = "adhoc"))
add("ma_norm_loo_dlkh", "Meta-analysis: sensitivity", "Leave-one-out (DL + modified Knapp-Hartung) - Normand MD",
    list(yi = num(e_md$yi), vi = num(e_md$vi), model = "random", kh = TRUE, level = 95),
    list(mu = num(loo2$estimate), lo = num(loo2$ci.lb), hi = num(loo2$ci.ub), tau2 = num(loo2$tau2)), "metafor::leave1out(rma(method = \"DL\", test = \"adhoc\"))")
# Effect sizes reported by the t-test: Cohen's d and Hedges' g (exact J)
eg <- escalc("SMD", m1i = mean(s1), sd1i = sd(s1), n1i = length(s1), m2i = mean(s2), sd2i = sd(s2), n2i = length(s2))
sp_ <- sqrt(((length(s1) - 1) * var(s1) + (length(s2) - 1) * var(s2)) / (length(s1) + length(s2) - 2))
add("st_t_effect", "Statistics Lab", "t-test effect sizes - sleep data (Cohen's d, Hedges' g)", list(a = s1, b = s2, method = "student"),
    list(d = (mean(s1) - mean(s2)) / sp_, g = num(eg$yi)), "Cohen's d (pooled SD); metafor::escalc(\"SMD\") for Hedges' g")
# ANOVA omega-squared, chi-square Cramer's V, descriptive CV and IQR
add("st_anova_es", "Statistics Lab", "ANOVA effect sizes - PlantGrowth (omega-squared)", list(groups = lapply(split(PlantGrowth$weight, PlantGrowth$group), num)),
    list(omega2 = num((av$`Sum Sq`[1] - av$Df[1] * av$`Mean Sq`[2]) / (sum(av$`Sum Sq`) + av$`Mean Sq`[2]))), "omega^2 = (SSB - df1*MSW)/(SST + MSW) from aov()")
add("st_chi_v", "Statistics Lab", "Cramer's V - Hair x Eye colour", list(table = unname(lapply(seq_len(nrow(he)), function(i) num(he[i, ])))),
    list(V = num(sqrt(cs$statistic / (sum(he) * (min(dim(he)) - 1))))), "sqrt(chisq / (N (min(r, c) - 1))) from chisq.test()")
add("st_desc_cv", "Statistics Lab", "Coefficient of variation and IQR - rivers", list(x = num(rivers)),
    list(cv = sd(rivers) / mean(rivers) * 100, iqr = IQR(rivers, type = 7), variance = var(rivers)), "sd()/mean(); IQR(type = 7); var()")
# Data Quality: IQR outlier fences (quantile type 7, 1.5 x IQR)
oz <- airquality$Ozone; qz <- quantile(oz, c(.25, .75), na.rm = TRUE, type = 7); iq <- diff(qz)
add("dq_iqr", "Data Quality", "IQR outlier fences - airquality Ozone (with missing values)", list(x = num(oz)),
    list(q1 = num(qz[1]), q3 = num(qz[2]), lo = num(qz[1] - 1.5 * iq), hi = num(qz[2] + 1.5 * iq), nflag = sum(oz < qz[1] - 1.5 * iq | oz > qz[2] + 1.5 * iq, na.rm = TRUE)),
    "quantile(type = 7, na.rm = TRUE); 1.5 x IQR rule")
# Remaining diversity indices
dext <- function(x) { x <- x[x > 0]; N <- sum(x); S <- length(x); H <- diversity(x)
  list(margalef = (S - 1) / log(N), menhinick = S / sqrt(N), brillouin = (lfactorial(N) - sum(lfactorial(x))) / N,
       pielou = H / log(S), bp = max(x) / N, simpson_unb = num(simpson.unb(x)), buzas = exp(H) / S, simpE = diversity(x, "invsimpson") / S) }
add("eco_div_extra_bci1", "Biology Toolkit: ecology", "Richness, evenness and dominance indices - BCI plot 1", list(counts = x1), dext(x1),
    "vegan::diversity(), simpson.unb(); Margalef, Menhinick, Brillouin (lfactorial), Pielou, Berger-Parker formulas")
add("eco_div_extra_small", "Biology Toolkit: ecology", "Richness, evenness and dominance indices - small sample", list(counts = small), dext(small), "as above")
# Hutcheson t-test for Shannon diversity (BCI plots 1 vs 2)
hut <- function(a, b) { v <- function(x) { x <- x[x > 0]; N <- sum(x); p <- x / N; H <- -sum(p * log(p)); list(H = H, var = (sum(p * log(p)^2) - H^2) / N + (length(x) - 1) / (2 * N^2), N = N) }
  A <- v(a); B <- v(b); t <- (A$H - B$H) / sqrt(A$var + B$var); df <- (A$var + B$var)^2 / (A$var^2 / A$N + B$var^2 / B$N)
  list(t = t, df = df, p = 2 * pt(-abs(t), df)) }
add("eco_hutcheson", "Biology Toolkit: ecology", "Hutcheson t-test for Shannon H' - BCI plots 1 vs 2", list(a = x1, b = x2), hut(x1, x2), "Hutcheson (1970) in base R; pt()")
# Lincoln-Petersen and normal CI for Chapman; dispersion extras
add("eco_mr_extra", "Biology Toolkit: ecology", "Lincoln-Petersen and normal-approximation CI (M = 120, C = 95, R = 18)", list(M = M, C = C, R = R),
    list(lp = M * C / R, nlo = (M + 1) * (C + 1) / (R + 1) - 1 - qnorm(.975) * sqrt((M + 1) * (C + 1) * (M - R) * (C - R) / ((R + 1)^2 * (R + 2))),
         nhi = (M + 1) * (C + 1) / (R + 1) - 1 + qnorm(.975) * sqrt((M + 1) * (C + 1) * (M - R) * (C - R) / ((R + 1)^2 * (R + 2)))), "Lincoln (1930), Petersen; qnorm()")
add("eco_disp_extra", "Biology Toolkit: ecology", "Green's index and Lloyd's mean crowding - 20 quadrats", list(counts = q),
    list(green = (vmr - 1) / (Tt - 1), mstar = mean(q) + (vmr - 1), patch = (mean(q) + (vmr - 1)) / mean(q), pLower = pchisq(vmr * (n - 1), n - 1)),
    "Green (1966); Lloyd (1967); pchisq()")
# Importance Value Index (Curtis & McIntosh 1951)
iv <- data.frame(sp = c("Shorea robusta", "Terminalia arjuna", "Syzygium cumini", "Madhuca longifolia", "Lantana camara"),
                 n = c(48, 12, 9, 4, 30), q = c(9, 5, 4, 3, 6), ba = c(3.42, 1.10, 0.86, 0.95, 0.04)); Qt <- 10
Fq <- iv$q / Qt * 100; RD <- iv$n / sum(iv$n) * 100; RF <- Fq / sum(Fq) * 100; RDo <- iv$ba / sum(iv$ba) * 100
add("eco_ivi", "Biology Toolkit: ecology", "Importance Value Index - 5 species, 10 quadrats",
    list(Q = Qt, species = lapply(seq_len(nrow(iv)), function(i) list(name = iv$sp[i], n = iv$n[i], q = iv$q[i], ba = iv$ba[i]))),
    list(RD = RD, RF = RF, RDo = RDo, IVI = RD + RF + RDo, AF = (iv$n / iv$q) / Fq), "Curtis & McIntosh (1951); Whitford (1949) A/F - formulas in base R")

## ---------------- v1.6: meta-regression, publication bias, prediction intervals ----------------
data(dat.hackshaw1998, package = "metadat"); hk <- dat.hackshaw1998
reg_ref <- function(f) list(b = num(f$beta), se = num(f$se), lo = num(f$ci.lb), hi = num(f$ci.ub), tau2 = num(f$tau2),
  QE = num(f$QE), QEp = num(f$QEp), QM = num(f$QM), QMp = num(f$QMp), I2 = num(f$I2), H2 = num(f$H2), R2 = if (is.null(f$R2)) NA else num(f$R2))
reg_case <- function(id, label, mods, types, method, test = "z") {
  fm <- as.formula(paste("~", paste(sapply(names(mods), function(m) if (types[[m]] == "categorical") sprintf("factor(%s)", m) else m), collapse = " + ")))
  d <- data.frame(yi = e_rr$yi, vi = e_rr$vi, mods); f <- rma(yi, vi, control = CTRL, mods = fm, data = d, method = method, test = test)
  add(id, "Meta-analysis: regression", label, list(yi = num(e_rr$yi), vi = num(e_rr$vi), mods = mods, types = types,
      model = c(EE = "fixed", DL = "random", REML = "reml")[[method]], kh = test != "z", level = 95), reg_ref(f),
      sprintf("metafor::rma(mods = %s, method = \"%s\"%s)", deparse(fm), method, if (test != "z") sprintf(", test = \"%s\"", test) else ""))
}
reg_case("mr_bcg_ablat_reml", "Meta-regression on latitude (REML) - BCG log RR", list(ablat = bcg$ablat), list(ablat = "continuous"), "REML")
reg_case("mr_bcg_ablat_dl", "Meta-regression on latitude (DL) - BCG log RR", list(ablat = bcg$ablat), list(ablat = "continuous"), "DL")
reg_case("mr_bcg_ablat_fe", "Meta-regression on latitude (fixed effect) - BCG log RR", list(ablat = bcg$ablat), list(ablat = "continuous"), "EE")
reg_case("mr_bcg_alloc_reml", "Categorical moderator: allocation (REML) - BCG log RR", list(alloc = as.character(bcg$alloc)), list(alloc = "categorical"), "REML")
reg_case("mr_bcg_two_kh", "Latitude + year, REML + modified Knapp-Hartung - BCG log RR", list(ablat = bcg$ablat, year = bcg$year), list(ablat = "continuous", year = "continuous"), "REML", "adhoc")
reg_case("mr_bcg_alloc_dl_kh", "Allocation, DL + modified Knapp-Hartung (F test) - BCG log RR", list(alloc = as.character(bcg$alloc)), list(alloc = "categorical"), "DL", "adhoc")
eg_case <- function(id, label, yi, vi, method, model) {
  f <- rma(yi, vi, control = CTRL, method = method); r <- regtest(f, model = model)
  add(id, "Meta-analysis: publication bias", label, list(yi = num(yi), vi = num(vi), model = c(EE = "fixed", DL = "random", REML = "reml")[[method]], eggerModel = model),
      list(stat = num(r$zval), p = num(r$pval), est = num(r$est), lo = num(r$ci.lb), hi = num(r$ci.ub)), sprintf("metafor::regtest(rma(method = \"%s\"), model = \"%s\")", method, model))
}
eg_case("eg_bcg_rma", "Egger's test, meta-regression on SE (REML) - BCG log RR", e_rr$yi, e_rr$vi, "REML", "rma")
eg_case("eg_bcg_lm", "Egger's test, classic weighted regression - BCG log RR", e_rr$yi, e_rr$vi, "REML", "lm")
eg_case("eg_hack_rma", "Egger's test, meta-regression on SE (fixed effect) - Hackshaw 1998", hk$yi, hk$vi, "EE", "rma")
eg_case("eg_hack_lm", "Egger's test, classic weighted regression - Hackshaw 1998", hk$yi, hk$vi, "EE", "lm")
tf_case <- function(id, label, yi, vi, method, estimator = "L0", side = NULL) {
  f <- rma(yi, vi, control = CTRL, method = method); t <- if (is.null(side)) trimfill(f, estimator = estimator) else trimfill(f, estimator = estimator, side = side)
  add(id, "Meta-analysis: publication bias", label, list(yi = num(yi), vi = num(vi), model = c(EE = "fixed", DL = "random", REML = "reml")[[method]], estimator = estimator, side = if (is.null(side)) NA else side),
      list(k0 = t$k0, side = t$side, mu = num(t$beta), se = num(t$se), lo = num(t$ci.lb), hi = num(t$ci.ub), tau2 = num(t$tau2), seK0 = num(t$se.k0), filled = num(t$yi[t$fill])),
      sprintf("metafor::trimfill(rma(method = \"%s\"), estimator = \"%s\"%s)", method, estimator, if (is.null(side)) "" else sprintf(", side = \"%s\"", side)))
}
tf_case("tf_hack_fe", "Trim-and-fill L0, fixed effect - Hackshaw 1998", hk$yi, hk$vi, "EE")
tf_case("tf_hack_dl", "Trim-and-fill L0, DL - Hackshaw 1998", hk$yi, hk$vi, "DL")
tf_case("tf_hack_reml_r0", "Trim-and-fill R0, REML - Hackshaw 1998", hk$yi, hk$vi, "REML", "R0")
tf_case("tf_bcg_reml", "Trim-and-fill L0 (side chosen automatically), REML - BCG log RR", e_rr$yi, e_rr$vi, "REML")
tf_case("tf_hack_right", "Trim-and-fill L0, side forced right, fixed effect - Hackshaw 1998", hk$yi, hk$vi, "EE", "L0", "right")
pr_case <- function(id, label, esc, method, test = "z") { f <- rma(yi, vi, control = CTRL, data = esc, method = method, test = test); p <- predict(f)
  add(id, "Meta-analysis: models", label, list(yi = num(esc$yi), vi = num(esc$vi), model = c(EE = "fixed", DL = "random", REML = "reml")[[method]], kh = test != "z", level = 95),
      list(pred = num(p$pred), piLo = num(p$pi.lb), piHi = num(p$pi.ub)), sprintf("metafor::predict(rma(method = \"%s\"%s))", method, if (test != "z") sprintf(", test = \"%s\"", test) else "")) }
pr_case("pi_bcg_reml", "95% prediction interval, REML - BCG log RR", e_rr, "REML")
pr_case("pi_bcg_reml_kh", "95% prediction interval, REML + modified Knapp-Hartung - BCG log RR", e_rr, "REML", "adhoc")
pr_case("pi_norm_dl", "95% prediction interval, DL - Normand Hedges' g", e_smd, "DL")

## ---------------- Statistics Lab: rank & post-hoc tests (v1.7) ----------------
M7 <- "Statistics Lab: rank & post-hoc tests"
pt7 <- t.test(s1, s2, paired = TRUE)
add("np_paired_sleep", M7, "Paired t-test - sleep data (10 pairs)", list(a = num(s1), b = num(s2)),
    list(t = num(pt7$statistic), df = num(pt7$parameter), p = num(pt7$p.value), lo = num(pt7$conf.int[1]), hi = num(pt7$conf.int[2]), meanDiff = num(pt7$estimate)), "t.test(paired = TRUE)")
sr7 <- suppressWarnings(wilcox_classic(s1, s2, paired = TRUE))
add("np_sr_sleep", M7, "Wilcoxon signed-rank - sleep data (ties and a zero; normal approximation)", list(a = num(s1), b = num(s2)),
    list(V = num(sr7$statistic), p = num(sr7$p.value)), "wilcox.test(paired = TRUE)")
dx <- c(1.83, 0.50, 1.62, 2.48, 1.68, 1.88, 1.55, 3.06, 1.30); dy <- c(0.878, 0.647, 0.598, 2.05, 1.06, 1.29, 1.06, 3.14, 1.29)
sr8 <- wilcox_classic(dx, dy, paired = TRUE)
add("np_sr_exact", M7, "Wilcoxon signed-rank - Hollander & Wolfe depression scores (exact, n = 9)", list(a = dx, b = dy),
    list(V = num(sr8$statistic), p = num(sr8$p.value)), "wilcox.test(paired = TRUE, exact)")
set.seed(7); la <- round(rnorm(60, 10, 2), 4); lb <- round(la + rnorm(60, 0.4, 1), 4)
sr9 <- wilcox_classic(la, lb, paired = TRUE)
add("np_sr_n60", M7, "Wilcoxon signed-rank - simulated 60 pairs (no ties; normal approximation)", list(a = la, b = lb),
    list(V = num(sr9$statistic), p = num(sr9$p.value)), "wilcox.test(paired = TRUE)")
mx <- c(0.80, 0.83, 1.89, 1.04, 1.45, 1.38, 1.91, 1.64, 0.73, 1.46); my <- c(1.15, 0.88, 0.90, 0.74, 1.21)
mw1 <- wilcox_classic(mx, my)
add("np_mw_exact", M7, "Mann-Whitney U - permeability data (exact, 10 vs 5)", list(x = mx, y = my),
    list(W = num(mw1$statistic), p = num(mw1$p.value)), "wilcox.test() exact")
mw2 <- suppressWarnings(wilcox_classic(dx, dy))
add("np_mw_ties", M7, "Mann-Whitney U - depression scores, unpaired (ties; normal approximation)", list(x = dx, y = dy),
    list(W = num(mw2$statistic), p = num(mw2$p.value)), "wilcox.test()")
oz5 <- na.omit(airquality$Ozone[airquality$Month == 5]); oz8 <- na.omit(airquality$Ozone[airquality$Month == 8])
mw3 <- suppressWarnings(wilcox_classic(oz5, oz8))
add("np_mw_airq", M7, "Mann-Whitney U - airquality ozone, May vs August", list(x = num(oz5), y = num(oz8)),
    list(W = num(mw3$statistic), p = num(mw3$p.value)), "wilcox.test()")
set.seed(11); ux <- round(rnorm(55, 0, 1), 5); uy <- round(rnorm(45, 0.5, 1), 5)
mw4 <- wilcox_classic(ux, uy)
add("np_mw_large", M7, "Mann-Whitney U - simulated 55 vs 45 (no ties; normal approximation)", list(x = ux, y = uy),
    list(W = num(mw4$statistic), p = num(mw4$p.value)), "wilcox.test()")
kw1 <- kruskal.test(weight ~ group, PlantGrowth)
add("np_kw_plant", M7, "Kruskal-Wallis - PlantGrowth (3 groups)", list(groups = lapply(split(PlantGrowth$weight, PlantGrowth$group), num)),
    list(H = num(kw1$statistic), df = num(kw1$parameter), p = num(kw1$p.value)), "kruskal.test()")
aq <- na.omit(airquality[, c("Ozone", "Month")]); kw2 <- kruskal.test(Ozone ~ Month, aq)
add("np_kw_airq", M7, "Kruskal-Wallis - airquality ozone by month (5 groups, many ties)", list(groups = lapply(split(aq$Ozone, aq$Month), num)),
    list(H = num(kw2$statistic), df = num(kw2$parameter), p = num(kw2$p.value)), "kruskal.test()")
spx <- 1:8; spy <- c(2, 1, 4, 3, 6, 5, 8, 7); sp1 <- cor.test(spx, spy, method = "spearman")
add("np_sp_exact", M7, "Spearman - n = 8, no ties (exact permutation)", list(x = spx, y = spy),
    list(rho = num(sp1$estimate), S = num(sp1$statistic), p = num(sp1$p.value)), "cor.test(method = 'spearman')")
set.seed(3); ex <- sample(25); ey <- order(order(ex + rnorm(25, 0, 9)))
sp2 <- cor.test(ex, ey, method = "spearman")
add("np_sp_edgeworth", M7, "Spearman - n = 25, no ties (AS 89 Edgeworth series)", list(x = num(ex), y = num(ey)),
    list(rho = num(sp2$estimate), S = num(sp2$statistic), p = num(sp2$p.value)), "cor.test(method = 'spearman')")
sp3 <- suppressWarnings(cor.test(cars$speed, cars$dist, method = "spearman"))
add("np_sp_ties", M7, "Spearman - cars speed vs distance (ties; t approximation)", list(x = num(cars$speed), y = num(cars$dist)),
    list(rho = num(sp3$estimate), S = num(sp3$statistic), p = num(sp3$p.value)), "cor.test(method = 'spearman')")
tk1 <- TukeyHSD(aov(weight ~ group, PlantGrowth))$group
add("np_tukey_plant", M7, "Tukey HSD - PlantGrowth (balanced, 3 groups)", list(groups = lapply(split(PlantGrowth$weight, PlantGrowth$group), num)),
    list(diff = num(tk1[, "diff"]), lo = num(tk1[, "lwr"]), hi = num(tk1[, "upr"]), p = num(tk1[, "p adj"])), "TukeyHSD(aov())")
tk2 <- TukeyHSD(aov(weight ~ feed, chickwts))$feed
add("np_tukey_chick", M7, "Tukey-Kramer HSD - chickwts (unbalanced, 6 feeds, 15 pairs)", list(groups = lapply(split(chickwts$weight, chickwts$feed), num)),
    list(diff = num(tk2[, "diff"]), lo = num(tk2[, "lwr"]), hi = num(tk2[, "upr"]), p = num(tk2[, "p adj"])), "TukeyHSD(aov())")
gq <- c(0.5, 2, 3.5, 5, 8, 3.2, 4.1, 2.9); gk <- c(2, 3, 3, 6, 10, 4, 5, 20); gdf <- c(5, 27, 12, 60, 200, 1500, 8000, 30000)
add("np_ptukey_grid", M7, "Studentized range - ptukey upper tail and qtukey(0.95) grid", list(q = gq, k = gk, df = gdf),
    list(pUpper = ptukey(gq, gk, gdf, lower.tail = FALSE), qcrit = qtukey(0.95, gk, gdf)), "ptukey(), qtukey()")

## ---------------- v1.8: Biology Toolkit - units, lab, population, selection, richness ----------------
MU <- "Biology Toolkit: units & lab"; MP <- "Biology Toolkit: population & field methods"
ft <- 0.3048
uc <- list(
  c("area", "bigha_wb", "m2", 1, 14400 * ft^2), c("area", "acre", "ha", 1, 4046.8564224 / 1e4), c("area", "ha", "katha_wb", 1, 1e4 / (720 * ft^2)),
  c("length", "mi", "km", 1, 1.609344), c("length", "um", "in", 2540, 2540e-6 / 0.0254), c("volume", "usgal", "l", 1, 3.785411784),
  c("mass", "lb", "kg", 1, 0.45359237), c("mass", "kDa", "g", 66.5, 66.5e3 * 1.66053906660e-24), c("temperature", "F", "C", 98.6, (98.6 - 32) * 5 / 9),
  c("temperature", "C", "K", -40, 233.15), c("temperature", "K", "F", 0, -459.67), c("pressure", "atm", "mmHg", 1, 760), c("pressure", "psi", "kPa", 14.7, 14.7 * 0.45359237 * 9.80665 / 0.0254^2 / 1e3),
  c("energy", "kcal", "kJ", 1, 4.184), c("speed", "kmh", "ms", 36, 10), c("flow", "cusec", "ls", 1, ft^3 * 1000), c("density", "m2", "ha", 0.35, 3500),
  c("massconc", "pctwv", "mgL", 0.9, 9000), c("molar", "mM", "nM", 0.25, 250000), c("light", "klux", "ppfd", 50, 925), c("light", "wm2", "ppfd", 100, 457),
  c("angle", "deg", "rad", 30, pi / 6), c("yield", "tha", "lbac", 2.5, 2500 * 0.40468564224 / 0.45359237), c("freq", "perMin", "Hz", 120, 2), c("time", "wk", "h", 2, 336))
add("bt_units", MU, "Unit conversions - 25 conversions across 18 quantities (exact definitions)",
    list(cat = sapply(uc, `[`, 1), from = sapply(uc, `[`, 2), to = sapply(uc, `[`, 3), value = as.numeric(sapply(uc, `[`, 4))),
    list(result = as.numeric(sapply(uc, `[`, 5))), "SI / NIST SP 811 exact factors; 1 ft = 0.3048 m")
dms <- function(d, m, s, sgn = 1) sgn * (d + m / 60 + s / 3600)
lat1 <- dms(22, 25, 24.6); lon1 <- dms(87, 19, 18.5); lat2 <- dms(21, 37, 12); lon2 <- dms(88, 3, 30)
hav <- function(a, b, c, d) { r <- pi / 180; h <- sin((c - a) * r / 2)^2 + cos(a * r) * cos(c * r) * sin((d - b) * r / 2)^2; 2 * 6371.0088 * asin(sqrt(h)) }
brg <- function(a, b, c, d) { r <- pi / 180; (atan2(sin((d - b) * r) * cos(c * r), cos(a * r) * sin(c * r) - sin(a * r) * cos(c * r) * cos((d - b) * r)) / r + 360) %% 360 }
add("bt_geo", MU, "Coordinates - DMS to decimal, haversine distance and bearing (Debra to Digha)",
    list(a = "22 25 24.6 N", b = "87 19 18.5 E", c = "21 37 12 N", d = "88 3 30 E"),
    list(dd = c(lat1, lon1, lat2, lon2), km = hav(lat1, lon1, lat2, lon2), bearing = brg(lat1, lon1, lat2, lon2)), "haversine formula (R = 6371.0088 km)")
hwe_exact <- function(AA, Aa, aa) {
  n <- AA + Aa + aa; nA <- 2 * AA + Aa; na <- 2 * aa + Aa; rare <- min(nA, na)
  h <- seq(rare %% 2, rare, by = 2); hr <- (rare - h) / 2; hc <- n - h - hr
  lp <- lfactorial(n) + lfactorial(nA) + lfactorial(na) + h * log(2) - lfactorial(hr) - lfactorial(h) - lfactorial(hc) - lfactorial(2 * n)
  pr <- exp(lp); pr <- pr / sum(pr); sum(pr[pr <= pr[h == Aa] * (1 + 1e-7)]) }
for (g in list(c(298, 489, 213), c(5, 2, 9), c(14, 2, 0), c(0, 21, 0))) {
  n <- sum(g); p <- (2 * g[1] + g[2]) / (2 * n); e <- n * c(p^2, 2 * p * (1 - p), (1 - p)^2); chi <- sum((g - e)^2 / e)
  add(sprintf("bt_hwe_%d_%d_%d", g[1], g[2], g[3]), MU, sprintf("Hardy-Weinberg exact and chi-square test - AA/Aa/aa = %d/%d/%d", g[1], g[2], g[3]),
      list(g = g), list(p = p, chi = chi, pchi = pchisq(chi, 1, lower.tail = FALSE), pExact = hwe_exact(g[1], g[2], g[3]), Fis = 1 - (g[2] / n) / (2 * p * (1 - p))),
      "full enumeration of the heterozygote distribution (Levene 1949; Wigginton et al. 2005)")
}
add("bt_molar", MU, "Molarity, dilution and centrifuge formulas", list(M = 0.1, V = 0.25, MW = 58.44, C1 = 10, C2 = 0.5, V2 = 100, rpm = 12000, r = 8.5),
    list(mass = 0.1 * 0.25 * 58.44, V1 = 0.5 * 100 / 10, rcf = 1.118e-5 * 8.5 * 12000^2), "mass = MVW; C1V1 = C2V2; RCF = 1.118e-5 r RPM^2")
## Schnabel / Schumacher-Eschmeyer (formulas of FSA::mrClosed, re-implemented)
sn <- c(10, 27, 17, 7, 1, 5, 6, 15, 9, 18, 16, 5, 7, 19); sm <- c(0, 0, 0, 0, 0, 0, 2, 1, 5, 5, 4, 2, 2, 3); sR <- sn; sR[length(sR)] <- 0
sM <- cumsum(sR - sm) - (sR - sm); s.m <- sum(sm); s.nM <- sum(sn * sM); s.nM2 <- sum(sn * sM^2); s.mM <- sum(sm * sM); s.m2n <- sum(sm^2 / sn)
Nsch <- s.nM / (s.m + 1); pl <- c(qchisq(0.025, 2 * s.m) / 2, qchisq(0.975, 2 * s.m + 2) / 2); Nse <- s.nM2 / s.mM
dfse <- length(sn) - 2; seI <- sqrt(((s.m2n - s.mM^2 / s.nM2) / dfse) / s.nM2); ciSE <- 1 / (1 / Nse + c(1, -1) * qt(0.975, dfse) * seI)
add("bt_schnabel", MP, "Schnabel and Schumacher-Eschmeyer - 14 occasions", list(n = sn, m = sm),
    list(N = Nsch, lo = s.nM / (pl[2] + 1), hi = s.nM / (pl[1] + 1), M = sM, Nse = Nse, seLo = ciSE[1], seHi = ciSE[2]), "FSA::mrClosed formulas (Chapman-modified Schnabel, Poisson CI; Schumacher-Eschmeyer t CI)")
sn2 <- c(32, 41, 38, 45, 40, 36); sm2 <- c(0, 6, 11, 19, 21, 22); sR2 <- c(30, 40, 35, 44, 38, 0)
sM2 <- cumsum(sR2 - sm2) - (sR2 - sm2); t.m <- sum(sm2); t.nM <- sum(sn2 * sM2); invse <- sqrt((t.m + 1) / t.nM^2); N2 <- t.nM / (t.m + 1)
ci2 <- rev(1 / (1 / N2 + c(-1, 1) * qt(0.975, length(sn2) - 1) * invse))
add("bt_schnabel_large", MP, "Schnabel with losses on capture (sum of recaptures >= 50; normal CI)", list(n = sn2, m = sm2, R = sR2),
    list(N = N2, lo = min(ci2), hi = max(ci2), M = sM2), "FSA::mrClosed formulas (normal CI on 1/N)")
## removal (FSA::removal formulas)
zN <- function(N, p, k) { q <- 1 - p; N * (1 - q^k) * q^k / ((1 - q^k)^2 - (p * k)^2 * q^(k - 1)) }
zP <- function(N, p, k) { q <- 1 - p; ((q * p)^2) * (1 - q^k) / (N * (q * ((1 - q^k)^2) - ((p * k)^2) * (q^k))) }
rem <- function(catch, method) {
  k <- length(catch); T <- sum(catch); X <- sum((k - seq_len(k)) * catch); i <- seq_len(k)
  if (method == "Seber2") { N <- catch[1]^2 / (catch[1] - catch[2]); vN <- catch[1]^2 * catch[2]^2 * (catch[1] + catch[2]) / (catch[1] - catch[2])^4; p <- 1 - catch[2] / catch[1]; vp <- catch[2] * (catch[1] + catch[2]) / catch[1]^3 }
  else { if (method == "Seber3") { N <- (6 * X^2 - 3 * X * T - T^2 + T * sqrt(T^2 + 6 * X * T - 3 * X^2)) / (18 * (X - T)); p <- (3 * X - T - sqrt(T^2 + 6 * X * T - 3 * X^2)) / (2 * X) }
    else if (method == "Zippin") { N <- T; while ((N + 0.5) * ((k * N - X - T)^k) >= (N - T + 0.5) * ((k * N - X)^k)) N <- N + 1; p <- T / (k * N - X) }
    else { N <- T; while (((N + 1) / (N - T + 1)) * prod((k * N - X - T + 1 + k - i) / (k * N - X + 2 + k - i)) >= 1) N <- N + 1; p <- T / (k * N - X) }
    vN <- zN(N, p, k); vp <- zP(N, p, k) }
  z <- qnorm(0.975); list(N = N, seN = sqrt(vN), lo = N - z * sqrt(vN), hi = N + z * sqrt(vN), p = p, sep = sqrt(vp)) }
for (cs in list(list(c(38, 26, 12), "CarleStrub"), list(c(38, 26, 12), "Zippin"), list(c(38, 26, 12), "Seber3"), list(c(45, 17), "Seber2"), list(c(120, 71, 48, 30), "CarleStrub"), list(c(120, 71, 48, 30), "Zippin")))
  add(sprintf("bt_removal_%s_%d", cs[[2]], length(cs[[1]])), MP, sprintf("Removal - %s, catches %s", cs[[2]], paste(cs[[1]], collapse = ", ")),
      list(catch = cs[[1]], method = cs[[2]]), rem(cs[[1]], cs[[2]]), "FSA::removal formulas")
## population growth
gt <- 0:5; gN <- c(52, 77, 108, 166, 238, 352); gf <- summary(lm(log(gN) ~ gt))$coefficients
add("bt_growth_series", MP, "Exponential growth rate from a census series (log-linear regression)", list(t = gt, N = gN),
    list(r = gf[2, 1], se = gf[2, 2], lo = confint(lm(log(gN) ~ gt))[2, 1], hi = confint(lm(log(gN) ~ gt))[2, 2], N0 = exp(gf[1, 1])), "lm(log(N) ~ t)")
add("bt_logistic", MP, "Logistic projection and time to K/2", list(N0 = 20, r = 0.6, K = 800, t = 7.5),
    list(Nt = 800 / (1 + (780 / 20) * exp(-0.6 * 7.5)), tHalf = log(780 / 20) / 0.6), "N(t) = K / (1 + ((K - N0)/N0) exp(-rt))")
## life table
lx0 <- 0:6; nx0 <- c(1000, 600, 340, 180, 80, 22, 4); mx0 <- c(0, 0, 0.6, 2.4, 3.1, 2.0, 0.5)
nxt <- c(nx0[-1], 0); Lx <- (nx0 + nxt) / 2; Tx <- rev(cumsum(rev(Lx))); lm0 <- nx0 / nx0[1] * mx0; R0 <- sum(lm0); Tc <- sum(lx0 * lm0) / R0
rEL <- uniroot(function(r) sum(exp(-r * lx0) * lm0) - 1, c(-2, 2), tol = 1e-14)$root
add("bt_lifetable", MP, "Cohort life table with fecundity (R0, Tc, Euler-Lotka r)", list(x = lx0, nx = nx0, mx = mx0),
    list(qx = (nx0 - nxt) / nx0, ex = Tx / nx0, R0 = R0, Tc = Tc, r = rEL), "life-table identities; uniroot(Euler-Lotka)")
## degree-days, single sine
ddS <- function(tn, tx, th) { if (tn >= th) return((tx + tn) / 2 - th); if (tx <= th) return(0); a <- (tx - tn) / 2; M <- (tx + tn) / 2; th0 <- asin((th - M) / a); ((M - th) * (pi / 2 - th0) + a * cos(th0)) / pi }
tmin <- c(14.2, 15.0, 13.1, 9.8, 8.5, 21, 3); tmax <- c(29.8, 31.1, 27.5, 24.0, 21.7, 38, 9.5)
add("bt_degreedays", MP, "Degree-days - single sine (10 C) and with 30 C horizontal cutoff; simple average",
    list(tmin = tmin, tmax = tmax, tl = 10, tu = 30),
    list(sine = mapply(ddS, tmin, tmax, 10), sineCut = mapply(function(a, b) ddS(a, b, 10) - ddS(a, b, 30), tmin, tmax), avg = pmax(0, (tmin + tmax) / 2 - 10)), "Baskerville & Emin (1969) closed form")
## length-weight
LL <- c(28.1, 30.4, 31.9, 33.0, 34.7, 36.2, 29.5, 32.4, 35.1, 37.0); WW <- c(0.031, 0.038, 0.045, 0.050, 0.057, 0.066, 0.036, 0.046, 0.060, 0.071)
lw <- lm(log10(WW) ~ log10(LL)); lwc <- summary(lw)$coefficients; t3 <- (lwc[2, 1] - 3) / lwc[2, 2]
add("bt_lengthweight", MP, "Length-weight relationship W = aL^b and test of isometry", list(L = LL, W = WW),
    list(a = 10^lwc[1, 1], b = lwc[2, 1], seb = lwc[2, 2], r2 = summary(lw)$r.squared, p3 = 2 * pt(-abs(t3), lw$df.residual)), "lm(log10(W) ~ log10(L))")
## resource selection (Manly et al. 2002 design I; Neu et al. 1974)
ru <- c(46, 31, 9, 3, 11); ra <- c(0.15, 0.25, 0.20, 0.15, 0.25); rn <- sum(ru); rr <- ru / rn; rp <- ra / sum(ra); rw <- rr / rp; zb <- qnorm(1 - 0.05 / (2 * length(ru)))
cs <- chisq.test(ru, p = rp)
add("bt_selection", MP, "Resource selection - oviposition substrates (Ivlev, Jacobs, Manly, Neu)", list(names = c("Floating leaves", "Emergent stems", "Submerged plants", "Algal mats", "Woody debris"), used = ru, avail = ra),
    list(E = (rr - rp) / (rr + rp), D = (rr - rp) / (rr + rp - 2 * rr * rp), w = rw, B = rw / sum(rw), lo = pmax(0, rr - zb * sqrt(rr * (1 - rr) / rn)), hi = pmin(1, rr + zb * sqrt(rr * (1 - rr) / rn)),
         wlo = pmax(0, rw - zb * sqrt(rr * (1 - rr) / (rn * rp^2))), chi = unname(cs$statistic), pchi = cs$p.value, G = 2 * sum(ru * log(ru / (rn * rp)))), "chisq.test(p = availability); Manly et al. (2002) formulas")
nA <- c(46, 31, 9, 3, 11); nB <- c(12, 40, 22, 1, 5); pA <- nA / sum(nA); pB <- nB / sum(nB); la <- sum(nA * (nA - 1)) / (sum(nA) * (sum(nA) - 1)); lb <- sum(nB * (nB - 1)) / (sum(nB) * (sum(nB) - 1))
add("bt_niche", MP, "Niche breadth (Levins, Hurlbert, Smith) and overlap (Pianka, Schoener, Morisita)", list(A = nA, B = nB, avail = ra),
    list(B_A = 1 / sum(pA^2), BA_A = (1 / sum(pA^2) - 1) / 4, hurlbert_A = 1 / sum(pA^2 / rp), smith_A = sum(sqrt(pA * rp)), pianka = sum(pA * pB) / sqrt(sum(pA^2) * sum(pB^2)),
         schoener = 1 - 0.5 * sum(abs(pA - pB)), morisita = 2 * sum(nA * nB) / ((la + lb) * sum(nA) * sum(nB)), horn = 2 * sum(pA * pB) / (sum(pA^2) + sum(pB^2))), "Krebs (1999) chapter 14 formulas")
## incidence-based richness and accumulation (vegan)
data(dune)
for (cc in list(list("dune", dune, "dune meadows (20 sites x 30 species, vegan)"),
                list("odonata", matrix(c(12,4,0,2,0,0, 8,0,3,0,1,0, 15,6,1,0,0,0, 0,2,5,1,0,0, 9,1,0,0,0,2, 11,0,2,3,0,0), 6, byrow = TRUE), "6 transects x 6 damselfly species"))) {
  sp <- specpool(cc[[2]]); sa <- specaccum(cc[[2]], method = "exact")
  add(paste0("bt_specpool_", cc[[1]]), MP, paste("Incidence richness estimators and exact accumulation -", cc[[3]]), list(X = unname(lapply(seq_len(nrow(cc[[2]])), function(i) num(cc[[2]][i, ])))),
      list(S = sp$Species, chao = sp$chao, chaoSE = sp$chao.se, jack1 = sp$jack1, jack1SE = sp$jack1.se, jack2 = sp$jack2, boot = sp$boot, bootSE = sp$boot.se, acc = num(sa$richness), accSD = num(sa$sd)),
      "vegan::specpool(); vegan::specaccum(method = 'exact')")
}
pa <- dune > 0; tab <- table(factor(pa[, "Agrostol"], c(TRUE, FALSE)), factor(pa[, "Alopgeni"], c(TRUE, FALSE)))
add("bt_assoc_dune", MP, "Species association 2 x 2 - dune: Agrostis stolonifera vs Alopecurus geniculatus", list(x = num(dune[, "Agrostol"]), y = num(dune[, "Alopgeni"])),
    list(chi = unname(suppressWarnings(chisq.test(tab, correct = FALSE))$statistic), p = suppressWarnings(chisq.test(tab, correct = FALSE))$p.value,
         chiY = unname(suppressWarnings(chisq.test(tab))$statistic), pY = suppressWarnings(chisq.test(tab))$p.value, ochiai = tab[1, 1] / sqrt(sum(tab[1, ]) * sum(tab[, 1]))), "chisq.test() on the 2 x 2 presence table")
## point-centred quarter
pq <- c(2.4, 3.1, 4.0, 2.2, 1.8, 3.6, 2.9, 5.2, 3.3, 2.0, 2.7, 4.4); Nq <- length(pq)
add("bt_pcq", MP, "Point-centred quarter method - Cottam-Curtis and Pollard densities", list(dist = pq, points = rep(1:3, each = 4)),
    list(dens = 1e4 / mean(pq)^2, pollard = 1e4 * 4 * (Nq - 1) / (pi * sum(pq^2)), lo = 1e4 * 2 * qchisq(0.025, 2 * Nq) / (pi * sum(pq^2)), hi = 1e4 * 2 * qchisq(0.975, 2 * Nq) / (pi * sum(pq^2))), "Cottam & Curtis (1956); Pollard (1971)")

## ---------------- v1.8.1: relative abundance, Shannon-Wiener and dominance status ----------------
domcode <- function(pct, br) { k <- length(br); sapply(pct, function(v) { i <- which(v >= br - 1e-12)[1]; k - i + 1 }) }
B6 <- c(32, 10, 3.2, 1, 0.32, 0); B5 <- c(31.7, 10.1, 3.2, 1, 0); B10 <- c(10.0000001, 5.0000001, 2.0000001, 1, 0)
data(BCI)
for (cc in list(list("odonata", c(42, 17, 9, 5, 2, 1), c(11, 9, 6, 4, 2, 1), 12), list("bci", sort(num(BCI[1, BCI[1, ] > 0]), decreasing = TRUE), NULL, 0))) {
  n <- cc[[2]]; N <- sum(n); p <- n / N; pct <- 100 * p; H <- -sum(p * log(p)); S <- length(n)
  v <- (sum(p * log(p)^2) - H^2) / N + (S - 1) / (2 * N^2)
  ref <- list(pct = pct, cum = cumsum(pct), H = H, H2 = H / log(2), varH = v, lo = H - qnorm(0.975) * sqrt(v), hi = H + qnorm(0.975) * sqrt(v),
              J = H / log(S), contrib = -p * log(p), eng6 = domcode(pct, B6), eng5 = domcode(pct, B5), five10 = domcode(pct, B10))
  inp <- list(counts = n)
  if (!is.null(cc[[3]])) { ref$freq <- 100 * cc[[3]] / cc[[4]]; inp$occ <- cc[[3]]; inp$nOcc <- cc[[4]] }
  add(paste0("bt_dom_", cc[[1]]), "Biology Toolkit: ecology", paste("Relative abundance, Shannon-Wiener H (Hutcheson variance) and dominance classes -", if (cc[[1]] == "bci") "BCI plot 1" else "six damselfly species"),
      inp, ref, "base R; vegan::diversity() for H; Engelmann (1978) class boundaries via findInterval logic")
  stopifnot(abs(H - vegan::diversity(n)) < 1e-12)
}

## ---- Biology Toolkit: multivariate community analysis (v1.16) ----
data(dune, package = "vegan"); data(dune.env, package = "vegan"); data(varespec, package = "vegan"); data(varechem, package = "vegan")
M16 <- "Biology Toolkit: multivariate community analysis"
mat <- function(x) unname(as.matrix(x))
dd <- vegan::vegdist(dune, "bray")
add("ms_dist_dune", M16, "Dissimilarities - dune meadows (20 sites x 30 species)", list(comm = mat(dune)),
    list(bray = as.vector(dd), jaccard = as.vector(vegan::vegdist(dune, "jaccard", binary = TRUE)),
         sorensen = as.vector(vegan::vegdist(dune, "bray", binary = TRUE)), euclidean = as.vector(vegan::vegdist(dune, "euclidean")),
         hellinger = as.vector(dist(vegan::decostand(dune, "hellinger"))), bray_wis = as.vector(vegan::vegdist(vegan::wisconsin(sqrt(dune)), "bray"))),
    "vegan::vegdist(), decostand(), wisconsin()")
hc <- lapply(c(average = "average", complete = "complete", single = "single", ward = "ward.D2"), function(m) hclust(dd, m))
add("ms_hclust_dune", M16, "Hierarchical clustering of Bray-Curtis - dune", list(comm = mat(dune)),
    c(setNames(lapply(hc, function(h) sort(h$height)), paste0("h_", names(hc))),
      setNames(lapply(hc, function(h) cor(cophenetic(h), dd)), paste0("coph_", names(hc))),
      list(cut3_average = unname(cutree(hc$average, 3)), cut4_ward = unname(cutree(hc$ward, 4)))),
    "stats::hclust(), cophenetic(), cutree()")
pc <- suppressWarnings(cmdscale(dd, k = nrow(dune) - 1, eig = TRUE))
add("ms_pcoa_dune", M16, "Principal coordinates (PCoA) of Bray-Curtis - dune", list(comm = mat(dune)),
    list(eig = pc$eig, abs_axis1 = abs(pc$points[, 1]), abs_axis2 = abs(pc$points[, 2])), "stats::cmdscale(eig = TRUE)")
add("ms_pca_vare", M16, "PCA - lichen pastures (24 sites x 44 species)", list(comm = mat(varespec)),
    list(sdev_hellinger = prcomp(vegan::decostand(varespec, "hellinger"))$sdev, sdev_scaled = prcomp(varespec, scale. = TRUE)$sdev),
    "stats::prcomp() on Hellinger-transformed and on standardised data")
for (cc in list(list("dune", dune), list("vare", varespec))) {
  x <- cc[[2]]; d <- vegan::vegdist(x, "bray"); dw <- vegan::vegdist(vegan::wisconsin(sqrt(x)), "bray")
  st <- function(D, k) { set.seed(1); vegan::metaMDS(D, k = k, trymax = 200, trace = 0)$stress }
  add(paste0("ms_nmds_", cc[[1]]), M16, paste0("NMDS global minimum stress - ", if (cc[[1]] == "dune") "dune" else "lichen pastures"),
      list(comm = mat(x), seed = 1), list(stress2 = st(d, 2), stress3 = st(d, 3), stress2_wis = st(dw, 2)),
      "vegan::metaMDS(trymax = 200) best stress; the app must reach the same minimum")
}
g <- as.character(dune.env$Management)
bd <- vegan::betadisper(dd, g, type = "centroid")
add("ms_groups_dune", M16, "PERMANOVA, ANOSIM and PERMDISP by management - dune", list(comm = mat(dune), group = g),
    list(F = vegan::adonis2(dd ~ g, permutations = 99)$F[1], R2 = vegan::adonis2(dd ~ g, permutations = 99)$R2[1],
         anosimR = unname(vegan::anosim(dd, g, permutations = 99)$statistic), dispDist = unname(bd$distances),
         dispF = anova(bd)$`F value`[1], p = anova(bd)$`Pr(>F)`[1]),
    "vegan::adonis2(), anosim(), betadisper(type = \"centroid\") + anova()")
bd2 <- vegan::betadisper(dd, g)
add("ms_disp_median_dune", M16, "PERMDISP around spatial medians (vegan default) - dune", list(comm = mat(dune), group = g),
    list(dispDist = unname(bd2$distances), dispF = anova(bd2)$`F value`[1], p = anova(bd2)$`Pr(>F)`[1]),
    "vegan::betadisper() (type = \"median\") + anova()")
set.seed(1); mv <- vegan::metaMDS(varespec, trace = 0, trymax = 200)
env <- varechem[, c("N", "P", "K", "Ca", "pH", "Humdepth")]; ef <- vegan::envfit(mv, env, permutations = 99)
add("ms_envfit_vare", M16, "Environmental vectors fitted to NMDS - lichen pastures", list(points = mat(scores(mv, "sites")), env = lapply(env, unname)),
    list(r2 = unname(ef$vectors$r), arrows = as.vector(t(ef$vectors$arrows))), "vegan::envfit() vectors (r² and unit direction)")

## ---- Statistics Lab: mixed models (v1.17) ----
M17 <- "Statistics Lab: mixed models"
fe_ <- function(m) { s <- coef(summary(m)); if (is.list(s) && !is.null(s$cond)) s <- s$cond; list(est = unname(s[, 1]), se = unname(s[, 2])) }
sd_ <- function(m) { if (inherits(m, "glmmTMB")) return(unname(sapply(glmmTMB::VarCorr(m)$cond, function(x) attr(x, "stddev")))); v <- as.data.frame(lme4::VarCorr(m)); v$sdcor }
ss <- lme4::sleepstudy; m <- lmerTest::lmer(Reaction ~ Days + (1 | Subject), ss)
add("mm_lmm_sleep", M17, "LMM, REML: sleepstudy (Reaction ~ Days + (1 | Subject))", list(y = ss$Reaction, Days = ss$Days, Subject = as.character(ss$Subject)),
    c(fe_(m), list(sd = sd_(m), remlcrit = unname(lme4::REMLcrit(m)), df = unname(coef(summary(m))[, "df"]), p = unname(coef(summary(m))[, 5]),
      r2 = rev(unname(unlist(performance::r2_nakagawa(m)))), loglik_ml = as.numeric(logLik(update(m, REML = FALSE))))),
    "lmerTest::lmer() (Satterthwaite df); performance::r2_nakagawa(); ML log-likelihood")
pn <- lme4::Penicillin; m <- lme4::lmer(diameter ~ 1 + (1 | plate) + (1 | sample), pn)
add("mm_lmm_crossed", M17, "LMM, crossed random intercepts: Penicillin", list(y = pn$diameter, plate = as.character(pn$plate), sample = as.character(pn$sample)),
    c(fe_(m), list(sd = sd_(m), remlcrit = unname(lme4::REMLcrit(m)))), "lme4::lmer(diameter ~ 1 + (1|plate) + (1|sample))")
pa <- lme4::Pastes; m <- lme4::lmer(strength ~ 1 + (1 | batch/cask), pa)
add("mm_lmm_nested", M17, "LMM, nested random intercepts: Pastes (cask within batch)", list(y = pa$strength, batch = as.character(pa$batch), cask = as.character(pa$cask)),
    c(fe_(m), list(sd = sd_(m)[c(2, 1, 3)], remlcrit = unname(lme4::REMLcrit(m)))), "lme4::lmer(strength ~ 1 + (1|batch/cask))")
# Nakagawa & Schielzeth (2013) R² on the latent (logit) scale, observation-level variance π²/3, as FieldClass computes it,
# from the exact Laplace fit (glmmTMB). Written out because performance 0.12 changed r2_nakagawa() for binomial models with
# several trials per observation, and glmer's approximate fit moves with the lme4 version.
r2_logit <- function(m, d) {
  sf <- var(as.vector(model.matrix(~ period, d) %*% glmmTMB::fixef(m)$cond)); sa <- glmmTMB::VarCorr(m)$cond$herd[1, 1]; se <- pi^2 / 3
  c(sf / (sf + sa + se), (sf + sa) / (sf + sa + se))
}
# lme4 before 1.1-36 left the binomial constant out of the log-likelihood with nAGQ > 1; later versions include it.
# Restore it only where it is missing (the Laplace fit, which always includes it, is within a few units of the AGQ fit).
agq_ll <- function(mq, d) {
  ll <- as.numeric(logLik(mq))
  lap <- as.numeric(logLik(lme4::glmer(formula(mq), d, binomial)))
  if (abs(ll - lap) > 5) ll <- ll - 0.5 * (mq@resp$aic() - sum(mq@resp$devResid()))
  ll
}
cb <- lme4::cbpp; m <- glmmTMB::glmmTMB(cbind(incidence, size - incidence) ~ period + (1 | herd), cb, family = binomial)
mq <- lme4::glmer(cbind(incidence, size - incidence) ~ period + (1 | herd), cb, binomial, nAGQ = 10)
add("mm_glmm_binomial", M17, "Binomial GLMM (successes/trials), Laplace and 10-point AGQ: cbpp", list(y = cb$incidence, size = cb$size, period = as.character(cb$period), herd = as.character(cb$herd)),
    c(fe_(m), list(sd = sd_(m), loglik = as.numeric(logLik(m)), r2 = r2_logit(m, cb),
      agq_est = unname(lme4::fixef(mq)), agq_sd = sd_(mq), agq_loglik = agq_ll(mq, cb))),
    "glmmTMB::glmmTMB(family = binomial) (exact Laplace); lme4::glmer(nAGQ = 10), log-likelihood with the binomial constant restored")
gt <- lme4::grouseticks; gt$YEAR <- as.character(gt$YEAR)
m <- glmmTMB::glmmTMB(TICKS ~ YEAR + cHEIGHT + (1 | BROOD) + (1 | LOCATION), gt, family = poisson)
m0 <- glmmTMB::glmmTMB(TICKS ~ cHEIGHT + (1 | BROOD) + (1 | LOCATION), gt, family = poisson)
pr <- residuals(m, type = "pearson"); chi <- sum(pr^2); rdf <- nrow(gt) - 6
add("mm_glmm_poisson", M17, "Poisson GLMM, two random intercepts: grouse ticks", list(y = gt$TICKS, YEAR = gt$YEAR, cHEIGHT = gt$cHEIGHT, BROOD = as.character(gt$BROOD), LOCATION = as.character(gt$LOCATION)),
    c(fe_(m), list(sd = c(attr(glmmTMB::VarCorr(m)$cond$BROOD, "stddev"), attr(glmmTMB::VarCorr(m)$cond$LOCATION, "stddev")), loglik = as.numeric(logLik(m)),
      lrt_year = 2 * (as.numeric(logLik(m)) - as.numeric(logLik(m0))), dispersion = chi / rdf)),
    "glmmTMB::glmmTMB(family = poisson); likelihood-ratio test for YEAR; Pearson dispersion ratio")
m <- glmmTMB::glmmTMB(TICKS ~ YEAR + cHEIGHT + (1 | LOCATION), gt, family = glmmTMB::nbinom2)
add("mm_glmm_nbinom", M17, "Negative binomial (NB2) GLMM: grouse ticks", list(y = gt$TICKS, YEAR = gt$YEAR, cHEIGHT = gt$cHEIGHT, LOCATION = as.character(gt$LOCATION)),
    c(fe_(m), list(sd = unname(attr(glmmTMB::VarCorr(m)$cond$LOCATION, "stddev")), loglik = as.numeric(logLik(m)), theta = sigma(m))), "glmmTMB::glmmTMB(family = nbinom2)")

## ---- Statistics Lab: post-hoc tests and compact letter displays (v1.18) ----
M18 <- "Statistics Lab: post-hoc tests & letters"
for (cc in list(list("plant", PlantGrowth$weight, PlantGrowth$group, "PlantGrowth (3 groups)"), list("insect", InsectSprays$count, InsectSprays$spray, "InsectSprays (6 groups)"), list("chick", chickwts$weight, chickwts$feed, "chickwts (6 groups, unequal n)"))) {
  y <- cc[[2]]; g <- as.character(cc[[3]]); lev <- unique(g); d <- data.frame(y = y, g = factor(g, levels = lev)); k <- length(lev)
  grp <- lapply(setNames(lev, lev), function(l) y[g == l])
  ow <- oneway.test(y ~ g, d, var.equal = FALSE)
  pr <- t(combn(k, 2)); m <- sapply(grp, mean); v <- sapply(grp, var); n <- sapply(grp, length)
  a <- v[pr[, 1]] / n[pr[, 1]]; b <- v[pr[, 2]] / n[pr[, 2]]; dfw <- (a + b)^2 / (a^2 / (n[pr[, 1]] - 1) + b^2 / (n[pr[, 2]] - 1))
  q <- abs(m[pr[, 2]] - m[pr[, 1]]) / sqrt((a + b) / 2); ghp <- ptukey(q, k, dfw, lower.tail = FALSE)
  gh <- rstatix::games_howell_test(d, y ~ g); stopifnot(max(abs(gh$estimate - unname(m[pr[, 2]] - m[pr[, 1]]))) < 1e-10, max(abs(round(ghp, 3) - round(gh$p.adj, 3))) < 1.1e-3)
  dn <- rstatix::dunn_test(d, y ~ g, p.adjust.method = "holm"); dbh <- rstatix::dunn_test(d, y ~ g, p.adjust.method = "BH")
  av <- aov(y ~ g, d); tk <- TukeyHSD(av); L <- multcompView::multcompLetters4(av, tk)$g$Letters
  q7 <- lapply(grp, function(v) unname(quantile(v, c(.25, .5, .75), type = 7)))
  add(paste0("ph_", cc[[1]]), M18, paste("Welch ANOVA, Games-Howell, Dunn, Tukey letters -", cc[[4]]), list(groups = unname(grp), labels = lev),
      list(welchF = unname(ow$statistic), welchDf2 = unname(ow$parameter[2]), welchP = ow$p.value,
           ghDiff = unname(m[pr[, 2]] - m[pr[, 1]]), ghP = unname(ghp),
           dunnZ = dn$statistic, dunnPholm = dn$p.adj, dunnPbh = dbh$p.adj,
           tukeyLetters = paste(unname(L[lev]), collapse = "|"), quartiles = unlist(q7, use.names = FALSE)),
      "oneway.test(var.equal = FALSE); Games-Howell via ptukey() (checked against rstatix::games_howell_test); rstatix::dunn_test(); multcompView::multcompLetters4(aov, TukeyHSD); quantile(type = 7)")
}

## ---- Mixed models: AIC/AICc model selection; KS test used by the simulated-residual check (v1.34) ----
M34 <- "Statistics Lab: model checking & selection"
aicc_ <- function(m) { k <- attr(logLik(m), "df"); n <- nobs(m); AIC(m) + 2 * k * (k + 1) / (n - k - 1) }
gt <- lme4::grouseticks; gt$YEAR <- as.character(gt$YEAR)
fs <- c("1", "YEAR", "cHEIGHT", "YEAR + cHEIGHT")
mp <- lapply(fs, function(f) glmmTMB::glmmTMB(as.formula(paste("TICKS ~", f, "+ (1 | BROOD) + (1 | LOCATION)")), gt, family = poisson))
mn <- lapply(fs, function(f) glmmTMB::glmmTMB(as.formula(paste("TICKS ~", f, "+ (1 | LOCATION)")), gt, family = glmmTMB::nbinom2))
allm <- c(mp, mn); ac <- sapply(allm, aicc_); wt <- exp(-(ac - min(ac)) / 2); wt <- wt / sum(wt)
add("mm_select_grouse", M34, "AIC/AICc model selection, Poisson and NB2 GLMMs: grouse ticks", list(y = gt$TICKS, YEAR = gt$YEAR, cHEIGHT = gt$cHEIGHT, BROOD = as.character(gt$BROOD), LOCATION = as.character(gt$LOCATION)),
    list(aic = sapply(allm, AIC), aicc = ac, k = sapply(allm, function(m) attr(logLik(m), "df")), weight = wt), "glmmTMB::glmmTMB(); AIC(); AICc = AIC + 2k(k + 1)/(n - k - 1); Akaike weights")
ss <- lme4::sleepstudy
ml <- list(lme4::lmer(Reaction ~ 1 + (1 | Subject), ss, REML = FALSE), lme4::lmer(Reaction ~ Days + (1 | Subject), ss, REML = FALSE))
add("mm_select_sleep", M34, "AIC/AICc for linear mixed models fitted by ML: sleepstudy", list(y = ss$Reaction, Days = ss$Days, Subject = as.character(ss$Subject)),
    list(aic = sapply(ml, AIC), aicc = sapply(ml, aicc_), k = sapply(ml, function(m) attr(logLik(m), "df"))), "lme4::lmer(REML = FALSE); AIC(); AICc")
set.seed(34); u1 <- round(rbeta(40, 1.3, 1), 6); u2 <- round(rbeta(150, 1, 1.15), 6)
k1 <- ks.test(u1, "punif"); k2 <- ks.test(u2, "punif")
add("ks_uniform", M34, "Kolmogorov-Smirnov test against the uniform distribution (exact, n = 40; asymptotic, n = 150)", list(u1 = u1, u2 = u2),
    list(D = c(unname(k1$statistic), unname(k2$statistic)), p = c(k1$p.value, k2$p.value)), "ks.test(x, \"punif\")")

## ---- Hill numbers: rarefaction & extrapolation (iNEXT 3.0.2 point estimators; v1.35) ----
M35 <- "Biology Toolkit: Hill numbers (rarefaction & extrapolation)"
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

inx_case <- function(id, label, data, inc, m = NULL, size = NULL, cov = NULL, end = NULL, src = "Base-R transcription of iNEXT 3.0.2 (Chao et al. 2014; Hsieh, Ma & Chao 2016)") {
  N <- sapply(data, function(v) if (inc) v[1] else sum(v))
  ref <- list(SC_ref = sapply(seq_along(data), function(i) inx_chat(data[[i]], N[i], inc)),
              D_obs = unlist(lapply(data, function(v) { s <- inx_split(v, inc); inx_obs(s$y, s$U) })),
              D_asy = unlist(lapply(data, function(v) { s <- inx_split(v, inc); inx_asy(s$y, s$N, s$U, inc) })))
  kflag <- !is.null(end) || isTRUE(attr(m, "k")); if (!is.null(m)) attr(m, "k") <- NULL
  if (identical(m, "knots")) m <- lapply(N, function(n) inx_knots(n, if (is.null(end)) 2 * n else end))
  if (!is.null(m)) m <- unname(m)
  if (!is.null(m)) { Q <- do.call(cbind, lapply(seq_along(data), function(i) inx_qd(data[[i]], m[[i]], inc)))
    ref$D0_m <- Q[1, ]; ref$D1_m <- Q[2, ]; ref$D2_m <- Q[3, ]
    ref$SC_m <- unlist(lapply(seq_along(data), function(i) inx_chat(data[[i]], m[[i]], inc)))
    if (kflag) ref$knots_m <- unlist(m) }
  sz <- if (identical(size, "default")) min(2 * N) else size; cv <- if (identical(cov, "default")) min(sapply(seq_along(data), function(i) inx_chat(data[[i]], 2 * N[i], inc))) else cov
  if (identical(size, "default") && identical(cov, "default")) ref$levels_std <- c(sz, cv)
  if (!is.null(sz)) ref$D_size <- unlist(lapply(data, function(v) inx_qd(v, sz, inc)))
  if (!is.null(cv)) { mc <- sapply(data, function(v) inx_m_for_C(v, cv, inc)); ref$m_cov <- unname(mc)
    ref$D_cov <- unlist(lapply(seq_along(data), function(i) inx_qd(data[[i]], mc[i], inc))) }
  inp <- list(inc = inc, names = names(data), data = unname(lapply(data, function(v) if (inc) v[-1] else v)), m = m, size = size, cov = cov, end = end)
  if (inc) inp$T <- unname(N)
  add(id, M35, label, inp[!sapply(inp, is.null)], ref, src)
}
spider <- list(Girdled = c(46, 22, 17, 15, 15, 9, 8, 6, 6, 4, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1),
               Logged = c(88, 22, 16, 15, 13, 10, 8, 8, 7, 7, 7, 5, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1))
ant <- list(h50m = c(599,rep(1,49),rep(2,23),rep(3,18),rep(4,14),rep(5,9),rep(6,10),rep(7,4),rep(8,8),rep(9,6),rep(10,2),rep(11,1),12,12,13,13,rep(14,5),15,15,rep(16,4),17,17,17,18,18,19,19,20,20,20,21,22,23,23,25,27,27,29,30,30,31,33,39,40,43,46,46,47,48,51,52,52,56,56,58,58,61,61,65,69,72,77,79,82,83,84,86,91,95,97,98,98,106,113,124,126,127,128,129,129,182,183,186,195,222,236,263,330),
  h500m = c(230,rep(1,71),rep(2,34),rep(3,12),rep(4,14),rep(5,9),rep(6,11),rep(7,8),rep(8,4),rep(9,7),rep(10,5),rep(11,2),12,12,12,13,13,13,13,14,14,15,16,16,17,17,17,17,18,19,20,21,21,23,24,25,25,25,26,27,30,31,31,32,32,33,34,36,37,38,38,38,38,39,39,41,42,43,44,45,46,47,49,52,52,53,54,56,60,60,65,73,78,123,131,133),
  h1070m = c(150,rep(1,28),rep(2,16),rep(3,13),rep(4,3),rep(5,1),rep(6,3),rep(7,6),rep(8,1),rep(9,1),rep(10,1),rep(11,4),12,12,12,13,13,13,13,14,15,16,16,16,16,18,19,19,21,22,23,24,25,25,25,26,30,31,31,31,32,34,36,38,39,43,43,45,45,46,54,60,68,74,80,96,99),
  h1500m = c(200,rep(1,13),rep(2,4),rep(3,2),rep(4,2),rep(5,4),rep(6,2),rep(9,4),rep(11,2),rep(17,2),18,19,23,23,24,25,25,25,29,30,32,33,43,50,53,73,74,76,79,113,144),
  h2000m = c(200,1,2,2,3,4,8,8,13,15,19,23,34,59,80))
ciliates <- list(EtoshaPan = c(19, 14, 12, 11, 10, 10, 9, 9, 8, 8, 8, 7, 7, 7, 7, 6, 6, 6, 6, 6, 5, 5, 5, 5, 5, 5, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1),
  CentralNamibDesert = c(17, 16, 16, 16, 15, 15, 15, 12, 11, 9, 8, 8, 7, 6, 6, 6, 6, 6, 6, 6, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1),
  SouthernNamibDesert = c(15, 13, 12, 12, 11, 11, 10, 9, 9, 8, 8, 7, 6, 5, 5, 5, 5, 5, 5, 4, 4, 4, 4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1))
pub <- "Published output in the iNEXT 3.0.2 package vignette (Hsieh, Ma & Chao); values printed to 3-4 decimals"
add("inext_pub_spider", M35, "Published iNEXT output, abundance data (spider): coverage, asymptotes, richness curve", list(inc = FALSE, names = names(spider), data = unname(spider), m = list(c(84, 168, 248, 336), c(126, 252, 371, 504))),
    list(SC_ref = c(0.9289, 0.9446), D_obs = c(26, 12.060, 7.840, 37, 14.421, 6.761), D_asy = c(43.893, 13.826, 8.175, 61.403, 16.337, 6.920),
         D0_m = c(18.912, 26.000, 30.883, 34.731, 28.268, 37.000, 42.786, 47.644), SC_m = c(0.900, 0.929, 0.948, 0.964, 0.908, 0.945, 0.958, 0.969)), pub)
add("inext_pub_ciliates", M35, "Published iNEXT output, incidence data (ciliates): coverage, asymptotes, richness curve", list(inc = TRUE, names = names(ciliates), data = unname(lapply(ciliates, function(v) v[-1])), T = unname(sapply(ciliates, `[`, 1)), m = list(c(1, 10, 20, 88, 150), c(1, 10, 24, 87, 150), c(1, 9, 30, 93, 150))),
    list(SC_ref = c(0.8017, 0.8425, 0.7816), D_obs = c(216, 158.367, 116.677, 130, 81.812, 54.225, 150, 103.705, 72.327), D_asy = c(339.255, 222.936, 142.833, 196.706, 106.480, 59.556, 262.067, 149.910, 84.597),
         D0_m = c(27.158, 153.260, 221.386, 333.606, 338.901, 22.294, 98.993, 151.018, 195.191, 196.656, 23.867, 112.485, 207.213, 259.337, 261.886),
         SC_m = c(0.1901402, 0.6799226, 0.8103610, 0.9909111, 0.9994305, 0.3743404, 0.7635124, 0.8921419, 0.9964228, 0.9998814, 0.2821229, 0.6993084, 0.8931001, 0.9946808, 0.9996478)), pub)
add("inext_pub_ant", M35, "Published iNEXT output, incidence data (ants): diversity at 98.5% coverage", list(inc = TRUE, names = names(ant), data = unname(lapply(ant, function(v) v[-1])), T = unname(sapply(ant, `[`, 1)), cov = 0.985),
    list(m_cov = c(327.165, 342.859, 158.951, 125.959, 104.631), D_cov = c(197.488, 78.053, 50.461, 268.726, 103.847, 64.758, 123.609, 59.592, 41.775, 50.479, 26.249, 18.649, 12.910, 7.711, 5.795)), pub)
mk <- function(m) { attr(m, "k") <- TRUE; m }
inx_case("inext_ref_spider", "Abundance curves q = 0, 1, 2 at iNEXT's 40 knots, asymptotes, default size and coverage comparisons (spider)", spider, FALSE, m = mk(lapply(sapply(spider, sum), function(n) inx_knots(n))), size = "default", cov = "default")
inx_case("inext_ref_ant", "Incidence curves at 40 knots, asymptotes, default comparisons (ants, 5 elevations)", ant, TRUE, m = mk(lapply(sapply(ant, `[`, 1), function(n) inx_knots(n))), size = "default", cov = "default")
inx_case("inext_ref_ciliates", "Incidence curves to endpoint 150, comparison at 300 units and 99% coverage (ciliates)", ciliates, TRUE, m = "knots", end = 150, size = 300, cov = 0.99)
edge <- list(nodoubletons = c(10, 3, 1, 1, 1), onesingleton = c(9, 4, 3, 3, 1), nosingletons = c(12, 5, 4, 2, 2), few = c(3, 1, 1), allbutone = c(6, 1, 1, 1, 1, 1, 1))
inx_case("inext_ref_edge", "Edge cases: no doubletons, one singleton, no singletons, tiny samples; fractional sizes", edge, FALSE, m = lapply(edge, function(v) { n <- sum(v); c(1, 2, n - 1, n, n + 0.5, 2 * n, 5 * n, n / 2 + 0.37) }), size = 25, cov = 0.8)
edgei <- list(noQ2 = c(6, 1, 1, 1, 3, 5), allQ1 = c(4, 1, 1, 1), T2 = c(2, 2, 1, 1, 1))
inx_case("inext_ref_edge_inc", "Edge cases for incidence data: no duplicates, only uniques, two sampling units", edgei, TRUE, m = lapply(edgei, function(v) { n <- v[1]; c(1, n - 1, n, n + 1, 2 * n, 3.5 * n) }), size = 5, cov = 0.6)

## ---- Assumption checks and added tests for the test-choice guide (v1.36) ----
M36 <- "Statistics Lab: assumption checks & added tests"
tg_fisher_tight <- function(t, conf = 0.95) { m <- sum(t[, 1]); n <- sum(t[, 2]); k <- sum(t[1, ]); x <- t[1, 1]; lo <- max(0, k - n); hi <- min(k, m); s <- lo:hi; ld <- dhyper(s, m, n, k, log = TRUE)
  pn <- function(psi, upper) { l <- ld + s * log(psi); w <- exp(l - max(l)); sum(w[if (upper) s >= x else s <= x]) / sum(w) }
  mn <- function(psi) { l <- ld + s * log(psi); w <- exp(l - max(l)); sum(s * w) / sum(w) }
  a <- (1 - conf) / 2; f <- function(g, tg) uniroot(function(u) g(exp(u)) - tg, c(-60, 60), tol = 1e-13)$root
  c(or = if (x == lo) 0 else if (x == hi) Inf else exp(f(mn, x)), lo = if (x == lo) 0 else exp(f(function(p) pn(p, TRUE), a)), hi = if (x == hi) Inf else exp(f(function(p) pn(p, FALSE), a))) }
set.seed(2036)
sw_data <- list(n3 = c(4.1, 5.0, 9.7), n4 = c(2.2, 2.9, 3.1, 7.5), n7 = round(rnorm(7, 10, 2), 2), n11 = round(rexp(11), 3), n12 = round(rnorm(12, 50, 8), 1),
  n20_ties = c(3, 4, 4, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 8, 8, 9, 10, 12, 15, 21), n50 = round(rlnorm(50), 3), n200 = round(rnorm(200), 4), n1000 = round(runif(1000), 4))
for (k in names(sw_data)) { x <- sw_data[[k]]; r <- shapiro.test(x); add(paste0("tg_sw_", k), M36, sprintf("Shapiro–Wilk test, n = %d%s", length(x), if (grepl("ties", k)) " (ties)" else ""), list(kind = "sw", x = x), list(sw_W = unname(r$statistic), sw_p = r$p.value), "R stats::shapiro.test") }
lev_data <- list(a = list(c(12.1, 13.4, 11.8, 14.2, 12.9), c(15.2, 18.9, 11.3, 20.4, 16.1, 13.8), c(12.5, 12.8, 13.1, 12.2)),
  b = list(round(rnorm(15, 5, 1), 2), round(rnorm(12, 6, 3), 2)), c = list(c(1, 1, 2, 2, 3), c(4, 8, 9, 13, 20, 2), c(5, 5, 6), c(7, 7.5, 9, 14)))
for (k in names(lev_data)) { g <- lev_data[[k]]; y <- unlist(g); f <- factor(rep(seq_along(g), lengths(g))); a1 <- anova(lm(abs(y - ave(y, f, FUN = median)) ~ f)); a2 <- anova(lm(abs(y - ave(y, f, FUN = mean)) ~ f))
  add(paste0("tg_lev_", k), M36, sprintf("Brown–Forsythe and Levene tests, %d groups", length(g)), list(kind = "lev", g = g), list(bf_F = a1$`F value`[1], bf_p = a1$`Pr(>F)`[1], lev_F = a2$`F value`[1], lev_p = a2$`Pr(>F)`[1]), "Brown–Forsythe = car::leveneTest default (centre = median), computed as anova(lm(|y - median| ~ g)); Levene with means likewise") }
fi_data <- list(a = matrix(c(3, 1, 1, 3), 2), b = matrix(c(1, 13, 4, 2), 2), c = matrix(c(12, 3, 0, 9), 2), d = matrix(c(18, 6, 7, 14), 2), e = matrix(c(40, 35, 12, 28), 2))
for (k in names(fi_data)) { t <- fi_data[[k]]; r <- fisher.test(t); tt <- tg_fisher_tight(t); ref <- list(fe_p = r$p.value, fe_pl = fisher.test(t, alternative = "less")$p.value, fe_pg = fisher.test(t, alternative = "greater")$p.value, fe_or = unname(tt["or"]), fe_lo = unname(tt["lo"]))
  if (is.finite(tt["hi"])) ref$fe_hi <- unname(tt["hi"]); add(paste0("tg_fisher_", k), M36, sprintf("Fisher's exact test, 2 x 2 table (%s)", paste(t, collapse = ", ")), list(kind = "fisher", t = lapply(1:2, function(i) t[i, ])), ref, "R fisher.test (p-values); odds ratio and CI: the same conditional-likelihood equations as fisher.test, solved with uniroot(tol = 1e-13)") }
gof_data <- list(mendel = list(c(315, 101, 108, 32), c(9, 3, 3, 1)), equal = list(c(12, 30, 18, 20), c(1, 1, 1, 1)), two = list(c(14, 6), c(3, 1)))
for (k in names(gof_data)) { x <- gof_data[[k]][[1]]; p <- gof_data[[k]][[2]]; r <- suppressWarnings(chisq.test(x, p = p / sum(p))); ref <- list(gof_chi = unname(r$statistic), gof_p = r$p.value)
  if (length(x) == 2) { b <- binom.test(x[1], sum(x), p[1] / sum(p)); ref$bin_p <- b$p.value; ref$bin_lo <- b$conf.int[1]; ref$bin_hi <- b$conf.int[2] }
  add(paste0("tg_gof_", k), M36, sprintf("Goodness of fit, %d categories%s", length(x), if (length(x) == 2) " + exact binomial" else ""), list(kind = "gof", x = x, p = p), ref, "R chisq.test(x, p = ) and binom.test") }
for (b in list(c(0, 9, 0.5), c(7, 7, 0.25), c(3, 40, 0.1))) { r <- binom.test(b[1], b[2], b[3]); add(sprintf("tg_binom_%d_%d", b[1], b[2]), M36, sprintf("Exact binomial test, %d of %d, p0 = %g", b[1], b[2], b[3]), list(kind = "binom", x = b[1], n = b[2], p0 = b[3]), list(bin_p = r$p.value, bin_lo = r$conf.int[1], bin_hi = r$conf.int[2]), "R binom.test") }
fr_data <- list(a = matrix(c(12, 14, 15, 10, 13, 13, 11, 12, 16, 14, 15, 17, 9, 12, 12, 13, 13, 16, 12, 15, 14, 10, 11, 14), ncol = 3, byrow = TRUE), b = matrix(round(rnorm(40, rep(c(1, 1.5, 1.2, 2), 10), 1), 1), ncol = 4, byrow = TRUE))
for (k in names(fr_data)) { m <- fr_data[[k]]; r <- friedman.test(m); add(paste0("tg_friedman_", k), M36, sprintf("Friedman test, %d subjects x %d conditions%s", nrow(m), ncol(m), if (k == "a") " (ties)" else ""), list(kind = "friedman", m = lapply(seq_len(nrow(m)), function(i) m[i, ])), list(fr_chi = unname(r$statistic), fr_p = r$p.value), "R friedman.test") }
lr_data <- list(a = list(x = c(21.3, 22.8, 23.1, 24.0, 24.6, 25.2, 25.9, 26.4, 27.1, 28.0, 28.7, 29.5), y = c(17.0, 18.1, 18.0, 19.2, 19.0, 19.9, 20.6, 20.4, 21.5, 22.0, 22.4, 23.3)), b = list(x = round(runif(30, 0, 50), 1), y = NULL))
lr_data$b$y <- round(3 - 0.2 * lr_data$b$x + rnorm(30, 0, 4), 2)
for (k in names(lr_data)) { x <- lr_data[[k]]$x; y <- lr_data[[k]]$y; f <- lm(y ~ x); s <- summary(f); ci <- confint(f)
  add(paste0("tg_linreg_", k), M36, sprintf("Simple linear regression, n = %d", length(x)), list(kind = "linreg", x = x, y = y), list(lr_a = coef(s)[1, 1], lr_b = coef(s)[2, 1], lr_seA = coef(s)[1, 2], lr_seB = coef(s)[2, 2], lr_pB = coef(s)[2, 4], lr_r2 = s$r.squared, lr_adj = s$adj.r.squared, lr_loB = ci[2, 1], lr_hiB = ci[2, 2]), "R lm(y ~ x), confint()") }
sk_x <- c(1.2, 1.9, 2.0, 2.4, 3.1, 3.3, 4.8, 7.9, 12.5, 2.2); n <- length(sk_x); g1 <- mean((sk_x - mean(sk_x))^3) / mean((sk_x - mean(sk_x))^2)^1.5
add("tg_skew", M36, "Sample skewness G1 (adjusted Fisher–Pearson)", list(kind = "skew", x = sk_x), list(skew_G1 = g1 * sqrt(n * (n - 1)) / (n - 2)), "Formula G1 = g1 * sqrt(n(n-1)) / (n-2), as e1071::skewness(type = 2)")
## ---- Added analyses (v1.40): dose-response, survival, linear models & GLMs, power, circular, McNemar, Mantel ----
suppressPackageStartupMessages({ library(MASS); library(survival); library(car); library(emmeans); library(pwr); library(circular) })
emm_options(msg.interaction = FALSE)
## Dose-response: probit/logit on log dose, Abbott correction, Pearson heterogeneity, Fieller (fiducial) limits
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
  list(dr_a = a, dr_b = b, dr_seb = sqrt(V[2, 2]), dr_X2 = X2, dr_lc = un((eta - a) / b), dr_lo = un(fl[1, ]), dr_hi = un(fl[2, ])) }
DRD <- list(
  list(id = "a", lab = "probit, Abbott (control 6%)", dose = c(0, 0, 1, 2, 4, 8, 16, 32), n = rep(25, 8), dead = c(1, 2, 3, 6, 11, 17, 22, 25), link = "probit"),
  list(id = "b", lab = "logit, Abbott (control 6%)", dose = c(0, 0, 1, 2, 4, 8, 16, 32), n = rep(25, 8), dead = c(1, 2, 3, 6, 11, 17, 22, 25), link = "logit"),
  list(id = "c", lab = "probit, heterogeneous data (Finney correction)", dose = c(0.5, 1, 2, 4, 8, 16), n = rep(40, 6), dead = c(1, 14, 6, 30, 20, 39), link = "probit"),
  list(id = "d", lab = "probit, unequal group sizes", dose = c(0, 10, 18, 32, 56, 100, 180), n = c(50, 48, 50, 49, 50, 50, 47), dead = c(4, 7, 12, 21, 33, 44, 46), link = "probit"),
  list(id = "e", lab = "logit on ln(dose), known control mortality 5%, no heterogeneity correction", dose = c(0, 10, 18, 32, 56, 100, 180), n = c(50, 48, 50, 49, 50, 50, 47), dead = c(4, 7, 12, 21, 33, 44, 46), link = "logit", logt = "ln", abbott = 0.05, het = "never"))
for (D in DRD) { lg <- if (is.null(D$logt)) "log10" else D$logt; ab <- if (is.null(D$abbott)) "auto" else D$abbott; ht <- if (is.null(D$het)) "auto" else D$het
  add(paste0("c40_dr_", D$id), MDR, paste("Dose-response:", D$lab), list(kind = "dr", dose = D$dose, n = D$n, dead = D$dead, link = D$link, log = lg, abbott = ab, het = ht, ps = c(0.1, 0.5, 0.9)),
    fc_dr(D$dose, D$n, D$dead, D$link, lg, ab, ht), "R glm(binomial, weights = n) on Abbott-corrected proportions; Fieller limits (Finney 1971)") }
## Survival: Kaplan-Meier and log-rank / Peto-Peto
MSV <- "Biology Toolkit: survival (Kaplan-Meier, log-rank)"
set.seed(41); mkS <- function(n, rate, cens) { t <- round(rexp(n, rate), 1) + 0.1; c <- round(runif(n, 0, cens), 1) + 0.1; list(time = pmin(t, c), status = as.integer(t <= c)) }
g1 <- mkS(30, 0.1, 25); g2 <- mkS(28, 0.18, 25); g3 <- mkS(25, 0.06, 30)
SV <- data.frame(time = c(g1$time, g2$time, g3$time), status = c(g1$status, g2$status, g3$status), grp = rep(c("A", "B", "C"), c(30, 28, 25))); SV$time[c(5, 40, 70)] <- SV$time[c(6, 41, 71)]
for (g in c("A", "B", "C")) { x <- SV[SV$grp == g, ]; s <- survfit(Surv(time, status) ~ 1, data = x); at <- c(2, 5, 10); ss <- summary(s, times = at, extend = TRUE); tb <- summary(s)$table
  ref <- list(km_surv = ss$surv, km_lo = ss$lower, km_hi = ss$upper, km_med = unname(tb["median"]), km_medlo = unname(tb["0.95LCL"])); if (is.finite(tb["0.95UCL"])) ref$km_medhi <- unname(tb["0.95UCL"])
  add(paste0("c40_km_", g), MSV, sprintf("Kaplan-Meier, group %s (n = %d, %d events)", g, nrow(x), sum(x$status)), list(kind = "km", time = x$time, status = x$status, at = at), ref, "R survival::survfit (log confidence limits)") }
for (rho in 0:1) { sd <- survdiff(Surv(time, status) ~ grp, data = SV, rho = rho)
  add(paste0("c40_lr_", rho), MSV, if (rho == 0) "Log-rank test, 3 groups with ties" else "Peto-Peto test (rho = 1), 3 groups", list(kind = "lr", time = SV$time, status = SV$status, group = SV$grp, rho = rho),
    list(lr_chisq = sd$chisq, lr_p = pchisq(sd$chisq, 2, lower.tail = FALSE), lr_O = sd$obs, lr_E = sd$exp), "R survival::survdiff") }
half <- c(1, 2, 3, 4, 5, 6); hs <- c(1, 1, 1, 0, 1, 1); add("c40_km_half", MSV, "Kaplan-Meier median when the curve is exactly 0.5 on an interval", list(kind = "km", time = half, status = hs, at = c(2, 4)),
  list(km_surv = summary(survfit(Surv(half, hs) ~ 1), times = c(2, 4))$surv, km_med = unname(summary(survfit(Surv(half, hs) ~ 1))$table["median"])), "R survival::survfit")
## Linear models and GLMs without random effects
MGL <- "Statistics Lab: linear models & GLMs"
set.seed(140); n <- 60; A <- rep(c("a1", "a2", "a3"), each = 20); B <- rep(rep(c("b1", "b2"), each = 10), 3); x <- round(runif(n, 1, 10), 2)
y <- round(5 + (A == "a2") * 2 + (A == "a3") * 3.5 + (B == "b2") * 1.2 + 0.4 * x + (A == "a3" & B == "b2") * 1.5 + rnorm(n, 0, 1.2), 2); keep <- -c(3, 17, 25, 44, 59)
cnt <- rnbinom(n, mu = exp(0.5 + 0.4 * (A == "a2") + 0.8 * (B == "b2") + 0.08 * x), size = 2.5); cntp <- rpois(n, exp(0.8 + 0.3 * (A == "a3") + 0.06 * x))
tri <- sample(5:15, n, replace = TRUE); suc <- rbinom(n, tri, plogis(-0.6 + 0.7 * (A == "a2") + 0.15 * x)); bin <- rbinom(n, 1, plogis(-1 + 0.9 * (B == "b2") + 0.2 * x)); eff <- round(runif(n, 1, 4), 1)
GD <- data.frame(A, B, x, y, cnt, cntp, tri, suc, bin, eff)[keep, ]; GD$A <- factor(GD$A); GD$B <- factor(GD$B)
CT <- glm.control(epsilon = 1e-14, maxit = 200)
fc_glm <- function(id, lab, fo, fam, terms, type = 2, emm = NULL, extra = list(), link = "logit", ycol, trials = NULL, offset = NULL) {
  fitf <- function() switch(fam, gaussian = lm(fo, data = GD), poisson = glm(fo, family = poisson, data = GD, control = CT), nbinom = glm.nb(fo, data = GD, control = glm.control(epsilon = 1e-12, maxit = 200)), binomial = glm(fo, family = binomial(link = link), data = GD, control = CT))
  m <- fitf(); if (type == 3) { op <- options(contrasts = c("contr.sum", "contr.poly")); m3 <- fitf(); a <- Anova(m3, type = 3); options(op) } else a <- Anova(m, type = 2)
  st <- if (fam == "gaussian") a$`F value` else a$`LR Chisq`; pv <- a[[grep("^Pr", names(a))[1]]]; ok <- !is.na(st) & rownames(a) != "(Intercept)"
  ref <- list(gl_coef = unname(coef(m)), gl_se = unname(sqrt(diag(vcov(m)))), gl_aic = AIC(m), gl_stat = st[ok], gl_p = pv[ok])
  if (fam == "nbinom") ref$gl_theta <- m$theta
  if (!is.null(emm)) { em <- if (is.null(offset)) emmeans(m, emm) else emmeans(m, emm, offset = 0); e <- summary(em); pr <- summary(pairs(em, adjust = "tukey")); ref$gl_emm <- e$emmean; ref$gl_emmse <- e$SE; ref$gl_pairp <- pr$p.value }
  inp <- list(kind = "glm", y = GD[[ycol]], fam = fam, link = link, type = type, terms = terms, emm = if (is.null(emm)) "" else emm,
    factors = list(A = as.character(GD$A), B = as.character(GD$B)), nums = list(x = GD$x))
  if (!is.null(trials)) inp$m <- GD[[trials]]; if (!is.null(offset)) inp$offset <- log(GD[[offset]])
  add(paste0("c40_glm_", id), MGL, lab, inp, ref, paste("R", if (fam == "gaussian") "lm" else if (fam == "nbinom") "MASS::glm.nb" else "glm", "+ car::Anova", if (!is.null(emm)) "+ emmeans (Tukey)" else "")) }
fc_glm("anova2", "Two-way ANOVA with interaction, unbalanced (Type II)", y ~ A * B, "gaussian", list("A", "B", c("A", "B")), 2, "A", ycol = "y")
fc_glm("anova3", "Two-way ANOVA with interaction, unbalanced (Type III)", y ~ A * B, "gaussian", list("A", "B", c("A", "B")), 3, ycol = "y")
fc_glm("ancova", "ANCOVA: factor + covariate", y ~ A + x, "gaussian", list("A", "x"), 2, "A", ycol = "y")
fc_glm("slopes", "ANCOVA with factor x covariate (separate slopes)", y ~ A * x, "gaussian", list("A", "x", c("A", "x")), 2, ycol = "y")
fc_glm("pois", "Poisson GLM, factor + covariate", cntp ~ A + x, "poisson", list("A", "x"), 2, "A", ycol = "cntp")
fc_glm("poisoff", "Poisson GLM with effort offset", cntp ~ A + x + offset(log(eff)), "poisson", list("A", "x"), 2, "A", ycol = "cntp", offset = "eff")
fc_glm("nb", "Negative binomial GLM, two factors + covariate", cnt ~ A + B + x, "nbinom", list("A", "B", "x"), 2, "B", ycol = "cnt")
fc_glm("nbint", "Negative binomial GLM with interaction (Type III)", cnt ~ A * B, "nbinom", list("A", "B", c("A", "B")), 3, ycol = "cnt")
fc_glm("binT", "Binomial GLM (successes out of trials), logit", cbind(suc, tri - suc) ~ A + x, "binomial", list("A", "x"), 2, "A", ycol = "suc", trials = "tri")
fc_glm("binP", "Binomial GLM (successes out of trials), probit", cbind(suc, tri - suc) ~ A + x, "binomial", list("A", "x"), 2, ycol = "suc", trials = "tri", link = "probit")
fc_glm("bin01", "Logistic regression (0/1) with factor x covariate (Type III)", bin ~ B * x, "binomial", list("B", "x", c("B", "x")), 3, ycol = "bin")
## Power and sample size
MPW <- "Statistics Lab: power & sample size"; TL <- 1e-12
PW <- list(
  list("t_power", "Two-sample t: power (n = 15, delta = 1.2, sd = 1.5)", list(fn = "t", type = "two", n = 15, delta = 1.2, sd = 1.5), power.t.test(n = 15, delta = 1.2, sd = 1.5)$power),
  list("t_n", "Two-sample t: n for 80% power (delta = 0.8, sd = 1)", list(fn = "t", type = "two", solve = "n", delta = 0.8, sd = 1, power = 0.8), power.t.test(delta = 0.8, sd = 1, power = 0.8, tol = TL)$n),
  list("t_delta", "Two-sample t: detectable difference (n = 12, sd = 2, power 0.9)", list(fn = "t", type = "two", solve = "delta", n = 12, sd = 2, power = 0.9), power.t.test(n = 12, sd = 2, power = 0.9, tol = TL)$delta),
  list("t_paired", "Paired t: number of pairs (delta = 3, sd = 4)", list(fn = "t", type = "paired", solve = "n", delta = 3, sd = 4, power = 0.8), power.t.test(delta = 3, sd = 4, power = 0.8, type = "paired", tol = TL)$n),
  list("t_one", "One-sample t, one-sided: power (n = 20)", list(fn = "t", type = "one", alt = "one", n = 20, delta = 1, sd = 2), power.t.test(n = 20, delta = 1, sd = 2, type = "one.sample", alternative = "one.sided")$power),
  list("a_power", "One-way ANOVA: power (4 groups, n = 6)", list(fn = "anova", groups = 4, n = 6, bv = 1.5, wv = 4), power.anova.test(groups = 4, n = 6, between.var = 1.5, within.var = 4)$power),
  list("a_n", "One-way ANOVA: n per group (3 groups, 80% power)", list(fn = "anova", groups = 3, solve = "n", bv = 1, wv = 3, power = 0.8), uniroot(function(n) power.anova.test(groups = 3, n = n, between.var = 1, within.var = 3)$power - 0.8, c(2, 1e5), tol = TL)$root),
  list("p_power", "Two proportions: power (0.5 vs 0.75, n = 50)", list(fn = "prop", n = 50, p1 = 0.5, p2 = 0.75), power.prop.test(n = 50, p1 = 0.5, p2 = 0.75)$power),
  list("p_n", "Two proportions: n per group (0.2 vs 0.35, 90% power)", list(fn = "prop", solve = "n", p1 = 0.2, p2 = 0.35, power = 0.9), power.prop.test(p1 = 0.2, p2 = 0.35, power = 0.9, tol = TL)$n),
  list("p_one", "Two proportions, one-sided: power", list(fn = "prop", n = 40, p1 = 0.3, p2 = 0.6, alt = "one"), power.prop.test(n = 40, p1 = 0.3, p2 = 0.6, alternative = "one.sided")$power),
  list("r_power", "Correlation: power (r = 0.4, n = 30)", list(fn = "r", n = 30, r = 0.4), pwr.r.test(n = 30, r = 0.4)$power),
  list("r_one", "Correlation, one-sided: power (r = 0.5, n = 25)", list(fn = "r", n = 25, r = 0.5, alt = "one"), pwr.r.test(n = 25, r = 0.5, alternative = "greater")$power))
for (P in PW) add(paste0("c40_pw_", P[[1]]), MPW, P[[2]], c(list(kind = "pw"), P[[3]]), list(pw = P[[4]]), "R stats power.t.test / power.anova.test / power.prop.test; pwr::pwr.r.test")
## Circular statistics
MCI <- "Biology Toolkit: circular statistics"
zar <- function(deg, conf = 0.95) { x <- deg * pi / 180; n <- length(x); R <- sqrt(sum(cos(x))^2 + sum(sin(x))^2); rb <- R / n; chi <- qchisq(conf, 1)
  if (rb <= 0.9 && rb > sqrt(chi / (2 * n))) acos(sqrt(2 * n * (2 * R^2 - n * chi) / (4 * n - chi)) / R) else if (rb > 0.9) acos(sqrt(n^2 - (n^2 - R^2) * exp(chi / n)) / R) else NA }
CID <- list(times = c(5.5, 6.2, 6.0, 7.1, 5.8, 18.2, 6.4, 6.9, 7.5, 5.2, 6.6, 8.1, 6.3, 5.9) * 15, dirs = c(350, 10, 20, 340, 5, 355, 30, 15, 2, 345), wide = c(10, 80, 150, 200, 260, 300, 330, 40, 120, 220, 250, 95))
for (k in names(CID)) { d <- CID[[k]]; cx <- circular(d * pi / 180); ref <- list(ci_mu = (as.numeric(mean(cx)) %% (2 * pi)) * 180 / pi, ci_rbar = as.numeric(rho.circular(cx)), ci_p = rayleigh.test(cx)$p.value, ci_sd = as.numeric(sd.circular(cx)), ci_kappa = as.numeric(A1inv(as.numeric(rho.circular(cx))))); z <- zar(d); if (is.finite(z)) ref$ci_delta <- z * 180 / pi
  add(paste0("c40_ci_", k), MCI, paste("Circular summary and Rayleigh test:", k), list(kind = "circ", deg = d), ref, "R circular 0.5 (mean, rho, sd.circular, rayleigh.test, A1inv); Zar (2010) confidence interval") }
ww <- suppressWarnings(watson.williams.test(list(circular(CID$dirs * pi / 180), circular(c(80, 95, 110, 70, 100, 90, 85, 120, 75, 105, 98) * pi / 180))))
add("c40_ci_ww", MCI, "Watson-Williams test, two groups", list(kind = "ww", g = list(CID$dirs, c(80, 95, 110, 70, 100, 90, 85, 120, 75, 105, 98))), list(ww_F = unname(ww$statistic), ww_p = ww$p.value), "R circular::watson.williams.test")
## McNemar
MMC <- "Statistics Lab: McNemar test"
for (t in list(c(30, 14, 5, 51), c(10, 9, 2, 4), c(45, 12, 11, 32))) { m <- matrix(t, 2, byrow = TRUE); a <- mcnemar.test(m); u <- mcnemar.test(m, correct = FALSE)
  add(paste0("c40_mc_", paste(t, collapse = "_")), MMC, sprintf("McNemar test, b = %d, c = %d", t[2], t[3]), list(kind = "mcn", t = list(t[1:2], t[3:4])), list(mc_chi = unname(a$statistic), mc_p = a$p.value, mc_chiU = unname(u$statistic), mc_pU = u$p.value, mc_pe = binom.test(t[2], t[2] + t[3])$p.value), "R stats::mcnemar.test, binom.test") }
## Mantel
MMT <- "Biology Toolkit: Mantel test"
data(mite, package = "vegan"); data(mite.xy, package = "vegan"); sp <- as.matrix(mite[1:30, 1:12]); xy <- as.matrix(mite.xy[1:30, ])
for (k in list(c("bray", "pearson"), c("bray", "spearman"), c("jaccard", "pearson"))) { r <- mantel(vegdist(sp, k[1]), dist(xy), method = k[2], permutations = 99)$statistic
  add(paste0("c40_mt_", k[1], "_", k[2]), MMT, sprintf("Mantel r: %s dissimilarity vs Euclidean distance (%s), mite data", k[1], k[2]), list(kind = "mantel", A = lapply(seq_len(nrow(sp)), function(i) sp[i, ]), B = lapply(seq_len(nrow(xy)), function(i) xy[i, ]), dA = k[1], method = k[2]), list(mt_r = unname(r)), "R vegan::mantel (statistic)") }

## ---- Added analyses (v1.42): indicator species, SIMPER, CCA/RDA, random slopes, occupancy, Cormack-Jolly-Seber ----
suppressPackageStartupMessages({ library(vegan); library(lme4); library(lmerTest); library(glmmTMB) })
TXT <- list(
  plants_comm = "Site,Shorea robusta,Syzygium cumini,Terminalia arjuna,Lantana camara,Chromolaena odorata,Cynodon dactylon,Imperata cylindrica,Desmodium triflorum,Typha domingensis,Ipomoea aquatica,Cyperus rotundus,Nymphaea nouchali
Forest 1,19,25,9,56,19,0,0,0,0,0,0,0
Forest 2,30,24,8,32,33,0,0,0,0,1,2,0
Forest 3,22,5,11,7,6,0,0,0,0,0,0,0
Forest 4,32,11,13,17,25,0,0,0,0,1,1,0
Forest 5,11,1,15,30,1,0,0,0,0,0,0,0
Grassland 1,0,0,2,16,7,30,35,3,0,0,26,0
Grassland 2,0,0,0,24,20,19,21,7,1,1,11,0
Grassland 3,0,0,1,4,4,9,79,8,0,0,0,0
Grassland 4,0,2,1,15,6,111,16,16,0,0,5,0
Grassland 5,0,1,2,11,16,62,2,3,0,2,8,0
Wetland 1,2,7,20,10,10,15,5,26,16,25,27,9
Wetland 2,1,12,6,24,22,8,8,4,21,50,10,0
Wetland 3,0,5,1,10,9,12,7,11,1,21,4,5
Wetland 4,0,1,12,13,9,15,8,0,16,20,31,5
Wetland 5,3,0,5,3,5,21,1,4,25,6,10,3",
  plants_info = "Site,Habitat,Soil_moisture_pct,Soil_pH,Canopy_cover_pct
Forest 1,Forest,34,5.2,88
Forest 2,Forest,38,4.8,61
Forest 3,Forest,33,5.5,78
Forest 4,Forest,27,6.0,88
Forest 5,Forest,32,6.1,84
Grassland 1,Grassland,19,6.8,0
Grassland 2,Grassland,30,6.6,7
Grassland 3,Grassland,20,7.2,7
Grassland 4,Grassland,21,6.4,12
Grassland 5,Grassland,26,6.8,11
Wetland 1,Wetland,92,6.8,11
Wetland 2,Wetland,59,7.2,32
Wetland 3,Wetland,67,6.7,7
Wetland 4,Wetland,75,7.3,25
Wetland 5,Wetland,61,7.1,19",
  reef_comm = "Site,Abudefduf vaigiensis,Acanthurus triostegus,Thalassoma lunare,Dascyllus aruanus,Chaetodon trifascialis,Pomacentrus moluccensis,Chromis viridis,Ctenochaetus striatus,Scarus ghobban,Lutjanus kasmira,Pseudanthias squamipinnis,Parupeneus barberinus
Flat 1,24,29,12,0,0,1,7,1,0,0,0,10
Flat 2,17,70,29,0,0,1,0,9,0,0,0,5
Flat 3,25,39,11,0,0,0,0,4,3,0,0,3
Flat 4,30,27,1,0,0,0,0,2,3,1,0,0
Flat 5,0,46,19,0,1,0,1,0,3,0,0,0
Crest 1,6,8,12,3,9,44,62,7,7,1,0,0
Crest 2,3,6,22,91,1,10,86,4,4,1,3,9
Crest 3,1,0,13,29,13,6,44,15,1,1,19,2
Crest 4,2,6,35,19,13,16,125,26,16,1,5,1
Crest 5,5,12,8,39,3,5,44,22,0,1,3,0
Slope 1,0,0,2,0,3,8,28,30,5,15,36,3
Slope 2,0,0,4,0,2,52,60,13,9,5,21,7
Slope 3,0,0,5,6,11,6,10,38,2,62,17,15
Slope 4,2,4,7,17,6,10,11,7,22,5,14,4
Slope 5,10,10,4,0,0,0,5,13,9,0,0,4",
  reef_info = "Site,Zone,Depth_m,Coral_cover_pct,Rugosity
Flat 1,Reef flat,1.4,24,1.40
Flat 2,Reef flat,0.9,12,1.48
Flat 3,Reef flat,1.2,8,1.37
Flat 4,Reef flat,1.8,7,1.34
Flat 5,Reef flat,2.0,26,1.40
Crest 1,Reef crest,2.8,52,1.73
Crest 2,Reef crest,4.2,59,2.16
Crest 3,Reef crest,7.9,65,1.77
Crest 4,Reef crest,5.6,58,1.83
Crest 5,Reef crest,5.2,59,1.79
Slope 1,Reef slope,10.5,30,1.75
Slope 2,Reef slope,14.0,39,1.76
Slope 3,Reef slope,12.2,45,1.69
Slope 4,Reef slope,8.1,53,1.48
Slope 5,Reef slope,6.1,22,1.35",
  fish = "Lake,Fish,Sex,Age,Length
Lake 1,F1,Female,3,18.0
Lake 1,F2,Male,1,12.3
Lake 1,F3,Female,6,35.6
Lake 1,F4,Male,1,13.6
Lake 1,F5,Female,6,32.7
Lake 1,F6,Male,4,25.3
Lake 1,F7,Female,0,8.0
Lake 1,F8,Male,0,7.5
Lake 1,F9,Female,3,24.8
Lake 1,F10,Male,0,7.5
Lake 1,F11,Female,1,14.1
Lake 1,F12,Male,4,27.9
Lake 2,F13,Female,5,29.7
Lake 2,F14,Male,1,9.8
Lake 2,F15,Female,4,25.4
Lake 2,F16,Male,2,16.4
Lake 2,F17,Female,7,32.8
Lake 2,F18,Male,7,37.0
Lake 2,F19,Female,1,15.0
Lake 2,F20,Male,4,20.7
Lake 2,F21,Female,7,34.1
Lake 2,F22,Male,6,30.9
Lake 2,F23,Female,5,26.8
Lake 2,F24,Male,5,27.7
Lake 3,F25,Female,3,20.5
Lake 3,F26,Male,3,17.2
Lake 3,F27,Female,4,22.4
Lake 3,F28,Male,7,32.2
Lake 3,F29,Female,3,21.9
Lake 3,F30,Male,4,24.9
Lake 3,F31,Female,3,17.7
Lake 3,F32,Male,4,21.2
Lake 3,F33,Female,3,21.5
Lake 3,F34,Male,5,22.2
Lake 3,F35,Female,4,22.6
Lake 3,F36,Male,5,25.8
Lake 4,F37,Female,6,39.2
Lake 4,F38,Male,6,38.7
Lake 4,F39,Female,3,25.6
Lake 4,F40,Male,7,44.0
Lake 4,F41,Female,4,29.6
Lake 4,F42,Male,7,42.2
Lake 4,F43,Female,7,45.1
Lake 4,F44,Male,4,28.4
Lake 4,F45,Female,2,22.2
Lake 4,F46,Male,1,15.4
Lake 4,F47,Female,4,30.0
Lake 4,F48,Male,1,15.4
Lake 5,F49,Female,6,28.4
Lake 5,F50,Male,4,19.9
Lake 5,F51,Female,3,20.5
Lake 5,F52,Male,2,15.0
Lake 5,F53,Female,3,21.4
Lake 5,F54,Male,6,35.1
Lake 5,F55,Female,0,8.9
Lake 5,F56,Male,0,8.5
Lake 5,F57,Female,5,28.5
Lake 5,F58,Male,2,17.7
Lake 5,F59,Female,6,31.3
Lake 5,F60,Male,0,9.3
Lake 6,F61,Female,6,36.6
Lake 6,F62,Male,7,38.1
Lake 6,F63,Female,7,42.4
Lake 6,F64,Male,1,13.1
Lake 6,F65,Female,3,22.7
Lake 6,F66,Male,7,38.6
Lake 6,F67,Female,2,17.8
Lake 6,F68,Male,0,4.5
Lake 6,F69,Female,4,24.9
Lake 6,F70,Male,6,36.0
Lake 6,F71,Female,5,27.5
Lake 6,F72,Male,6,36.9
Lake 7,F73,Female,3,22.4
Lake 7,F74,Male,2,18.5
Lake 7,F75,Female,2,16.4
Lake 7,F76,Male,7,32.7
Lake 7,F77,Female,6,30.2
Lake 7,F78,Male,4,20.9
Lake 7,F79,Female,7,36.1
Lake 7,F80,Male,2,14.7
Lake 7,F81,Female,1,12.9
Lake 7,F82,Male,2,14.2
Lake 7,F83,Female,0,8.3
Lake 7,F84,Male,7,30.8
Lake 8,F85,Female,1,13.4
Lake 8,F86,Male,3,22.8
Lake 8,F87,Female,1,13.8
Lake 8,F88,Male,4,26.8
Lake 8,F89,Female,4,25.6
Lake 8,F90,Male,7,39.5
Lake 8,F91,Female,5,35.9
Lake 8,F92,Male,2,17.0
Lake 8,F93,Female,6,35.3
Lake 8,F94,Male,6,37.2
Lake 8,F95,Female,5,35.4
Lake 8,F96,Male,5,29.2
Lake 9,F97,Female,3,20.5
Lake 9,F98,Male,5,28.7
Lake 9,F99,Female,3,20.9
Lake 9,F100,Male,2,17.5
Lake 9,F101,Female,1,13.1
Lake 9,F102,Male,7,32.3
Lake 9,F103,Female,6,34.6
Lake 9,F104,Male,3,20.2
Lake 9,F105,Female,1,15.8
Lake 9,F106,Male,5,27.8
Lake 9,F107,Female,3,21.1
Lake 9,F108,Male,5,26.9
Lake 10,F109,Female,2,18.6
Lake 10,F110,Male,0,10.8
Lake 10,F111,Female,1,12.6
Lake 10,F112,Male,0,13.7
Lake 10,F113,Female,3,22.3
Lake 10,F114,Male,0,11.6
Lake 10,F115,Female,2,18.9
Lake 10,F116,Male,2,18.6
Lake 10,F117,Female,5,27.3
Lake 10,F118,Male,1,16.2
Lake 10,F119,Female,7,30.1
Lake 10,F120,Male,1,17.3
",
  birds = "Site,Temp,Count,Present
S1,-1.92,2,0
S1,-0.23,1,0
S1,1.04,1,1
S1,-1.28,0,1
S1,0.53,1,1
S1,0.96,1,1
S1,-0.25,2,1
S1,0.6,2,1
S1,0.63,8,0
S1,-0.3,0,0
S2,-1.78,3,0
S2,-0.2,2,0
S2,-0.49,1,1
S2,2.11,1,0
S2,-0.82,1,0
S2,0.19,3,1
S2,0.8,1,0
S2,1.02,0,0
S2,-1.13,0,0
S2,-1.92,1,0
S3,-0.72,8,0
S3,-0.17,0,0
S3,0.82,6,0
S3,0.58,2,1
S3,0.29,3,0
S3,-1.56,4,0
S3,0.26,2,1
S3,-0.94,3,1
S3,0.7,4,0
S3,-1.52,1,1
S4,-0.26,1,1
S4,0.57,4,0
S4,1.73,1,0
S4,-0.39,6,1
S4,1.54,2,1
S4,-1.17,1,1
S4,0.64,0,1
S4,1.18,6,1
S4,0.28,2,1
S4,-0.22,3,0
S5,-0.31,1,1
S5,1.64,1,0
S5,-0.04,1,0
S5,2.64,2,0
S5,1.93,2,1
S5,0.53,2,0
S5,-0.64,0,1
S5,1.05,1,0
S5,1.61,3,1
S5,-0.13,2,0
S6,-0.12,3,1
S6,-0.1,2,0
S6,0.61,0,0
S6,-2.36,2,0
S6,0.35,0,0
S6,-0.21,0,0
S6,-0.04,2,0
S6,-0.42,1,0
S6,-1.42,1,0
S6,-1.66,2,0
S7,-0.18,1,0
S7,-1.52,2,0
S7,1.35,1,1
S7,1.08,3,1
S7,2.39,3,1
S7,0.68,2,1
S7,0.79,2,0
S7,-2.08,1,0
S7,-0.74,4,0
S7,0.73,3,0
S8,-0.75,2,0
S8,0.47,5,1
S8,0.6,6,0
S8,0.49,2,0
S8,1.08,2,1
S8,1.1,9,1
S8,0.56,3,1
S8,-0.18,1,1
S8,0.29,1,0
S8,1.32,5,1
S9,0.48,1,1
S9,0.83,3,1
S9,-1.42,1,0
S9,-0.16,2,0
S9,-1.4,0,0
S9,-1.07,0,0
S9,-0.12,2,0
S9,0.47,2,0
S9,-0.03,2,1
S9,-1.74,0,0
S10,1.21,6,1
S10,-0.76,0,1
S10,-1.2,2,0
S10,-0.28,1,1
S10,-1.14,5,0
S10,0.15,4,0
S10,-0.19,3,1
S10,-0.13,2,0
S10,2.04,4,1
S10,0.97,4,1
S11,1.88,7,1
S11,-0.73,5,1
S11,-0.26,7,1
S11,1.2,3,1
S11,-0.74,1,1
S11,0.31,3,1
S11,-1.15,1,1
S11,-0.03,5,1
S11,-2.1,3,0
S11,0.26,0,0
S12,-0.92,1,1
S12,0.88,1,0
S12,-0.64,1,1
S12,0.5,12,0
S12,-1.73,0,0
S12,-1.46,3,1
S12,1.15,4,1
S12,0.26,0,0
S12,0.99,0,1
S12,-1.17,2,1
",
  dipper = "\"ch\",\"sex\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000100\",\"Female\"
\"0000100\",\"Female\"
\"0000100\",\"Female\"
\"0000100\",\"Female\"
\"0000100\",\"Female\"
\"0000100\",\"Female\"
\"0000100\",\"Female\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000110\",\"Female\"
\"0000110\",\"Female\"
\"0000110\",\"Female\"
\"0000110\",\"Female\"
\"0000110\",\"Female\"
\"0000110\",\"Female\"
\"0000110\",\"Male\"
\"0000110\",\"Male\"
\"0000110\",\"Male\"
\"0000111\",\"Female\"
\"0000111\",\"Female\"
\"0000111\",\"Female\"
\"0000111\",\"Female\"
\"0000111\",\"Female\"
\"0000111\",\"Female\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Male\"
\"0001000\",\"Male\"
\"0001000\",\"Male\"
\"0001000\",\"Male\"
\"0001000\",\"Male\"
\"0001000\",\"Male\"
\"0001001\",\"Female\"
\"0001001\",\"Male\"
\"0001011\",\"Female\"
\"0001100\",\"Female\"
\"0001100\",\"Female\"
\"0001100\",\"Female\"
\"0001100\",\"Female\"
\"0001100\",\"Female\"
\"0001100\",\"Male\"
\"0001100\",\"Male\"
\"0001100\",\"Male\"
\"0001100\",\"Male\"
\"0001100\",\"Male\"
\"0001100\",\"Male\"
\"0001110\",\"Female\"
\"0001110\",\"Female\"
\"0001110\",\"Female\"
\"0001110\",\"Female\"
\"0001110\",\"Male\"
\"0001110\",\"Male\"
\"0001110\",\"Male\"
\"0001111\",\"Female\"
\"0001111\",\"Female\"
\"0001111\",\"Male\"
\"0001111\",\"Male\"
\"0001111\",\"Male\"
\"0001111\",\"Male\"
\"0001111\",\"Male\"
\"0001111\",\"Male\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010110\",\"Male\"
\"0011000\",\"Female\"
\"0011000\",\"Female\"
\"0011000\",\"Female\"
\"0011000\",\"Female\"
\"0011000\",\"Male\"
\"0011000\",\"Male\"
\"0011000\",\"Male\"
\"0011000\",\"Male\"
\"0011000\",\"Male\"
\"0011000\",\"Male\"
\"0011000\",\"Male\"
\"0011000\",\"Male\"
\"0011100\",\"Female\"
\"0011100\",\"Female\"
\"0011100\",\"Male\"
\"0011100\",\"Male\"
\"0011100\",\"Male\"
\"0011100\",\"Male\"
\"0011110\",\"Female\"
\"0011110\",\"Male\"
\"0011111\",\"Female\"
\"0011111\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0110000\",\"Female\"
\"0110000\",\"Female\"
\"0110000\",\"Female\"
\"0110000\",\"Female\"
\"0110000\",\"Male\"
\"0110000\",\"Male\"
\"0110000\",\"Male\"
\"0110000\",\"Male\"
\"0110000\",\"Male\"
\"0110000\",\"Male\"
\"0110000\",\"Male\"
\"0110110\",\"Female\"
\"0111000\",\"Female\"
\"0111000\",\"Male\"
\"0111100\",\"Female\"
\"0111100\",\"Female\"
\"0111100\",\"Male\"
\"0111110\",\"Female\"
\"0111111\",\"Female\"
\"0111111\",\"Female\"
\"1000000\",\"Female\"
\"1000000\",\"Female\"
\"1000000\",\"Female\"
\"1000000\",\"Female\"
\"1000000\",\"Male\"
\"1000000\",\"Male\"
\"1000000\",\"Male\"
\"1000000\",\"Male\"
\"1000000\",\"Male\"
\"1010000\",\"Female\"
\"1010000\",\"Male\"
\"1100000\",\"Female\"
\"1100000\",\"Female\"
\"1100000\",\"Male\"
\"1100000\",\"Male\"
\"1100000\",\"Male\"
\"1100000\",\"Male\"
\"1101110\",\"Female\"
\"1111000\",\"Female\"
\"1111000\",\"Male\"
\"1111100\",\"Female\"
\"1111110\",\"Male\"
",
  mice = "ID,History,Sex
M001,1110000,Female
M002,1100000,Female
M003,1100101,Female
M004,1111101,Female
M005,1111101,Female
M006,1011000,Female
M007,1110000,Female
M008,1110000,Female
M009,1111111,Female
M010,1000000,Female
M011,1010000,Male
M012,1000000,Male
M013,1000000,Male
M014,1000000,Male
M015,1010000,Male
M016,1000000,Male
M017,1000000,Male
M018,1000000,Male
M019,1100000,Male
M020,1000000,Male
M021,1001101,Male
M022,1011000,Male
M023,1010000,Male
M024,0111100,Female
M025,0100000,Female
M026,0111000,Female
M027,0101111,Female
M028,0101000,Female
M029,0101111,Female
M030,0110000,Female
M031,0101001,Female
M032,0111000,Female
M033,0110100,Female
M034,0111111,Female
M035,0101000,Female
M036,0110000,Female
M037,0100000,Female
M038,0100000,Male
M039,0110010,Male
M040,0100000,Male
M041,0111000,Male
M042,0111011,Male
M043,0110000,Male
M044,0111000,Male
M045,0110000,Male
M046,0100000,Male
M047,0110000,Male
M048,0111101,Male
M049,0110000,Male
M050,0100000,Male
M051,0100000,Male
M052,0011101,Female
M053,0010000,Female
M054,0010000,Female
M055,0010010,Female
M056,0010000,Female
M057,0010000,Female
M058,0010111,Female
M059,0010000,Female
M060,0011011,Female
M061,0010000,Female
M062,0010000,Male
M063,0011100,Male
M064,0010000,Male
M065,0010000,Male
M066,0011100,Male
M067,0011001,Male
M068,0010000,Male
M069,0011100,Male
M070,0011100,Male
M071,0010000,Male
M072,0011000,Male
M073,0011001,Male
M074,0001001,Female
M075,0001000,Female
M076,0001100,Female
M077,0001100,Female
M078,0001000,Female
M079,0001110,Female
M080,0001100,Female
M081,0001111,Female
M082,0001001,Female
M083,0001110,Female
M084,0001011,Female
M085,0001101,Female
M086,0001110,Female
M087,0001101,Male
M088,0001111,Male
M089,0001100,Male
M090,0001000,Male
M091,0001110,Male
M092,0001000,Male
M093,0001100,Male
M094,0001100,Male
M095,0001011,Male
M096,0001111,Male
M097,0001010,Male
M098,0001100,Male
M099,0001000,Male
M100,0001000,Male
M101,0000100,Female
M102,0000100,Female
M103,0000110,Female
M104,0000111,Female
M105,0000110,Female
M106,0000101,Female
M107,0000111,Female
M108,0000111,Female
M109,0000111,Female
M110,0000110,Female
M111,0000100,Female
M112,0000111,Female
M113,0000100,Female
M114,0000100,Male
M115,0000110,Male
M116,0000100,Male
M117,0000101,Male
M118,0000110,Male
M119,0000101,Male
M120,0000100,Male
M121,0000100,Male
M122,0000110,Male
M123,0000111,Male
M124,0000100,Male
M125,0000011,Female
M126,0000011,Female
M127,0000011,Female
M128,0000011,Female
M129,0000011,Female
M130,0000011,Female
M131,0000011,Female
M132,0000011,Female
M133,0000011,Female
M134,0000011,Male
M135,0000010,Male
M136,0000010,Male
M137,0000010,Male
M138,0000011,Male
M139,0000010,Male
M140,0000011,Male
M141,0000010,Male
M142,0000011,Male",
  occ_frogs_det = "Site,Visit 1,Visit 2,Visit 3,Visit 4
Pond 1,0,1,0,0
Pond 2,0,0,0,0
Pond 3,0,1,0,0
Pond 4,1,1,1,0
Pond 5,0,0,1,1
Pond 6,0,0,0,0
Pond 7,0,0,0,
Pond 8,0,0,0,0
Pond 9,0,0,0,0
Pond 10,0,0,0,0
Pond 11,1,0,0,1
Pond 12,1,,0,0
Pond 13,0,0,0,0
Pond 14,0,0,0,
Pond 15,0,1,,0
Pond 16,1,0,0,
Pond 17,1,1,1,1
Pond 18,,0,1,
Pond 19,1,0,0,0
Pond 20,0,0,0,0
Pond 21,0,0,0,0
Pond 22,1,0,1,1
Pond 23,0,0,0,0
Pond 24,1,0,0,0
Pond 25,0,0,1,0
Pond 26,1,1,1,0
Pond 27,0,0,0,0
Pond 28,0,0,0,0
Pond 29,1,0,0,1
Pond 30,0,0,0,0
Pond 31,1,0,1,1
Pond 32,0,0,0,0
Pond 33,0,0,0,0
Pond 34,,0,0,
Pond 35,1,1,0,1
Pond 36,1,,0,0
Pond 37,,0,0,0
Pond 38,0,1,1,1
Pond 39,0,0,0,0
Pond 40,0,0,0,0",
  occ_frogs_site = "Site,Emergent_veg_pct
Pond 1,90
Pond 2,2
Pond 3,54
Pond 4,33
Pond 5,35
Pond 6,40
Pond 7,2
Pond 8,40
Pond 9,26
Pond 10,98
Pond 11,50
Pond 12,37
Pond 13,39
Pond 14,30
Pond 15,22
Pond 16,36
Pond 17,56
Pond 18,40
Pond 19,66
Pond 20,41
Pond 21,46
Pond 22,79
Pond 23,57
Pond 24,34
Pond 25,41
Pond 26,57
Pond 27,88
Pond 28,39
Pond 29,40
Pond 30,67
Pond 31,25
Pond 32,39
Pond 33,64
Pond 34,58
Pond 35,47
Pond 36,60
Pond 37,2
Pond 38,67
Pond 39,24
Pond 40,8",
  occ_frogs_obs = "Site,Visit 1,Visit 2,Visit 3,Visit 4
Pond 1,24.8,26.1,22.7,20.8
Pond 2,24.1,23.8,28.2,26.2
Pond 3,24.6,27.3,23.4,21.2
Pond 4,25.8,25.7,23.4,21.7
Pond 5,24.7,16.5,26.1,25.5
Pond 6,19.1,24.2,21.1,26.3
Pond 7,17.9,21.3,26.1,
Pond 8,17.5,22.5,25.0,22.2
Pond 9,28.8,20.4,25.1,20.9
Pond 10,28.2,23.9,22.9,18.8
Pond 11,29.0,26.3,26.3,27.4
Pond 12,25.0,,21.6,21.6
Pond 13,28.1,19.6,22.2,23.0
Pond 14,24.7,25.7,20.3,
Pond 15,24.0,27.6,,24.6
Pond 16,23.0,24.9,23.3,
Pond 17,21.6,24.4,23.7,25.6
Pond 18,,31.7,28.5,
Pond 19,17.9,23.0,22.2,25.6
Pond 20,17.2,27.5,27.2,20.1
Pond 21,21.1,21.6,24.1,25.9
Pond 22,30.1,23.4,26.3,24.5
Pond 23,29.3,26.2,28.1,20.8
Pond 24,23.4,21.6,28.5,26.0
Pond 25,23.1,22.6,25.5,21.9
Pond 26,21.2,25.4,31.4,23.3
Pond 27,22.3,20.5,20.0,25.6
Pond 28,26.6,24.0,25.0,24.3
Pond 29,24.4,19.4,22.6,24.3
Pond 30,21.7,22.6,21.5,23.0
Pond 31,26.6,22.8,23.5,26.4
Pond 32,25.9,29.1,17.7,26.6
Pond 33,22.6,24.4,26.5,27.2
Pond 34,,24.5,28.8,
Pond 35,23.6,26.4,22.3,30.5
Pond 36,27.1,,23.9,22.9
Pond 37,,26.2,22.2,25.1
Pond 38,23.9,28.8,22.0,27.1
Pond 39,22.1,21.1,21.9,20.4
Pond 40,24.4,27.1,24.5,25.9",
  occ_birds_det = "Site,Visit 1,Visit 2,Visit 3
Point 1,0,0,0
Point 2,0,0,0
Point 3,0,0,0
Point 4,0,1,0
Point 5,1,0,1
Point 6,0,0,0
Point 7,0,0,0
Point 8,0,0,0
Point 9,0,0,0
Point 10,0,0,1
Point 11,1,1,0
Point 12,1,0,1
Point 13,1,1,0
Point 14,1,0,1
Point 15,1,1,0
Point 16,0,0,0
Point 17,0,0,0
Point 18,0,0,0
Point 19,1,1,1
Point 20,1,0,0
Point 21,0,0,0
Point 22,0,0,0
Point 23,0,0,0
Point 24,0,0,0
Point 25,0,0,1
Point 26,0,0,0
Point 27,0,0,0
Point 28,0,0,0
Point 29,1,1,0
Point 30,0,0,0",
  occ_birds_site = "Site,Canopy_height_m
Point 1,14.0
Point 2,11.4
Point 3,16.8
Point 4,20.1
Point 5,23.7
Point 6,18.5
Point 7,15.2
Point 8,14.1
Point 9,21.7
Point 10,26.2
Point 11,19.4
Point 12,11.8
Point 13,13.2
Point 14,26.0
Point 15,19.0
Point 16,9.3
Point 17,17.6
Point 18,12.2
Point 19,14.9
Point 20,15.6
Point 21,14.4
Point 22,20.8
Point 23,17.7
Point 24,15.1
Point 25,20.0
Point 26,22.1
Point 27,9.8
Point 28,16.7
Point 29,13.1
Point 30,17.1",
  occ_birds_obs = "Site,Visit 1,Visit 2,Visit 3
Point 1,32,91,88
Point 2,76,43,72
Point 3,41,29,100
Point 4,40,143,122
Point 5,5,102,40
Point 6,91,92,5
Point 7,79,78,133
Point 8,37,123,41
Point 9,75,52,155
Point 10,116,199,119
Point 11,128,128,63
Point 12,87,151,72
Point 13,98,89,117
Point 14,74,83,101
Point 15,95,51,130
Point 16,32,36,32
Point 17,134,74,46
Point 18,39,109,43
Point 19,33,118,36
Point 20,75,90,70
Point 21,88,150,67
Point 22,33,7,81
Point 23,74,102,69
Point 24,68,58,67
Point 25,97,73,95
Point 26,176,112,19
Point 27,168,106,48
Point 28,131,91,62
Point 29,61,45,92
Point 30,138,75,109")
rd <- function(f) read.csv(text = f, check.names = FALSE, stringsAsFactors = FALSE, colClasses = "character")
## Indicator species (IndVal.g, single groups) and SIMPER
MIV <- "Biology Toolkit: indicator species & SIMPER"
iv_stat <- function(X, g) { m <- sapply(levels(g), function(l) colMeans(X[g == l, , drop = FALSE])); A <- m / rowSums(m); A[is.na(A)] <- 0
  B <- sapply(levels(g), function(l) colMeans(X[g == l, , drop = FALSE] > 0)); iv <- sqrt(A * B); k <- apply(iv, 1, which.max)
  list(stat = iv[cbind(seq_len(nrow(iv)), k)], A = A[cbind(seq_len(nrow(iv)), k)], B = B[cbind(seq_len(nrow(iv)), k)]) }
for (k in c("plants", "reef")) {
  cm <- rd(TXT[[paste0(k, "_comm")]]); inf <- rd(TXT[[paste0(k, "_info")]]); X <- as.matrix(sapply(cm[, -1], as.numeric)); grp <- inf[[2]]; g <- factor(grp, levels = unique(grp))
  o <- iv_stat(X, g); sm <- simper(X, g, permutations = 0)
  add(paste0("c42_iv_", k), MIV, paste("IndVal.g and SIMPER:", if (k == "plants") "plants in forest, grassland and wetland plots" else "fish in three reef zones"),
    list(kind = "indval", X = unname(X), groups = grp),
    list(iv_stat = num(o$stat), iv_A = num(o$A), iv_B = num(o$B), sm_overall = num(sapply(sm, function(s) sum(s$average))), sm_avg = num(unlist(lapply(sm, function(s) s$average)))),
    "IndVal.g formula as indicspecies::multipatt(duleg = TRUE); vegan::simper") }
## Constrained ordination
MCO <- "Biology Toolkit: constrained ordination (CCA, RDA)"
for (k in c("plants", "reef")) for (meth in c("cca", "rda")) {
  cm <- rd(TXT[[paste0(k, "_comm")]]); inf <- rd(TXT[[paste0(k, "_info")]]); X <- as.matrix(sapply(cm[, -1], as.numeric)); env <- as.data.frame(sapply(inf[, 3:5], as.numeric))
  mod <- if (meth == "cca") cca(X ~ ., data = env) else rda(decostand(X, "hellinger") ~ ., data = env)
  f_all <- (mod$CCA$tot.chi / mod$CCA$qrank) / (mod$CA$tot.chi / (nrow(X) - mod$CCA$qrank - 1))
  mar <- sapply(names(env), function(v) { red <- if (meth == "cca") cca(X ~ ., data = env[, setdiff(names(env), v), drop = FALSE]) else rda(decostand(X, "hellinger") ~ ., data = env[, setdiff(names(env), v), drop = FALSE]); (mod$CCA$tot.chi - red$CCA$tot.chi) / (mod$CA$tot.chi / (nrow(X) - 4)) })
  add(paste0("c42_", meth, "_", k), MCO, paste(toupper(meth), if (meth == "rda") "(Hellinger)" else "", "on the", if (k == "plants") "plant plots" else "reef fish", "example, 3 environmental variables"),
    list(kind = "constr", method = meth, trans = if (meth == "rda") "hel" else "none", X = unname(X), env = lapply(env, num), envNames = names(env)),
    list(co_tot = mod$tot.chi, co_con = mod$CCA$tot.chi, co_eig = num(mod$CCA$eig), co_F = f_all, co_margF = num(mar), co_vif = num(vif.cca(mod)), co_bp1 = num(abs(mod$CCA$biplot[, 1]))),
    paste0("vegan::", meth, ", vif.cca; marginal F as anova(..., by = \"margin\")")) }
## Mixed models with a random slope
MRS <- "Statistics Lab: mixed models with random slopes"
fd <- read.csv(text = TXT[["fish"]]); fd$Sex <- factor(fd$Sex, levels = c("Female", "Male"))
for (reml in c(TRUE, FALSE)) { m <- lmer(Length ~ Age + Sex + (1 + Age | Lake), data = fd, REML = reml); vc <- as.data.frame(VarCorr(m))
  ref <- list(rs_beta = num(fixef(m)), rs_se = num(sqrt(diag(as.matrix(vcov(m))))), rs_sd0 = vc$sdcor[vc$grp == "Lake" & vc$var1 == "(Intercept)" & is.na(vc$var2)], rs_sd1 = vc$sdcor[vc$grp == "Lake" & vc$var1 == "Age" & is.na(vc$var2)], rs_cor = vc$sdcor[vc$grp == "Lake" & !is.na(vc$var2)], rs_sigma = sigma(m), rs_ll = as.numeric(logLik(m)))
  if (reml) ref$rs_df <- num(summary(m)$coefficients[, "df"])
  add(paste0("c42_rs_fish_", if (reml) "reml" else "ml"), MRS, paste("LMM (1 + Age | Lake), fish growth in 10 lakes,", if (reml) "REML, Satterthwaite df" else "ML"),
    list(kind = "rs", fam = "gaussian", reml = reml, y = fd$Length, x = fd$Age, fac = as.character(fd$Sex), facRef = "Female", group = fd$Lake), ref, if (reml) "lme4::lmer + lmerTest (Satterthwaite)" else "lme4::lmer (REML = FALSE)") }
bd <- read.csv(text = TXT[["birds"]])
m <- glmmTMB(Present ~ Temp + (1 + Temp | Site), data = bd, family = binomial); S <- VarCorr(m)$cond$Site
add("c42_rs_bird_bin", MRS, "Binomial GLMM (1 + Temp | Site), Laplace", list(kind = "rs", fam = "binomial", reml = FALSE, y = bd$Present, x = bd$Temp, fac = NULL, group = bd$Site),
  list(rs_beta = num(fixef(m)$cond), rs_se = num(sqrt(diag(vcov(m)$cond))), rs_sd0 = num(attr(S, "stddev")[1]), rs_sd1 = num(attr(S, "stddev")[2]), rs_cor = attr(S, "correlation")[1, 2], rs_ll = as.numeric(logLik(m))), "glmmTMB (Laplace)")
## Single-season occupancy (likelihood of MacKenzie et al. 2002, fitted with optim)
MOC <- "Biology Toolkit: occupancy (single season)"
occ_fit <- function(y, xpsi, xp) { nb <- if (is.null(xpsi)) 1 else 2; na <- if (is.null(xp)) 1 else 2
  nll <- function(par) { psi <- rep_len(plogis(par[1] + if (nb == 2) par[2] * xpsi else 0), nrow(y)); ll <- 0
    for (i in seq_len(nrow(y))) { ok <- !is.na(y[i, ]); if (!is.null(xp)) ok <- ok & !is.na(xp[i, ]); if (!any(ok)) next
      p <- rep_len(plogis(par[nb + 1] + if (na == 2) par[nb + 2] * xp[i, ok] else 0), sum(ok)); yi <- y[i, ok]
      ll <- ll + if (any(yi == 1)) log(psi[i]) + sum(dbinom(yi, 1, p, log = TRUE)) else log(psi[i] * prod(1 - p) + 1 - psi[i]) }
    -ll }
  f <- optim(rep(0, nb + na), nll, method = "BFGS", hessian = TRUE, control = list(reltol = 1e-14, maxit = 5000)); f <- optim(f$par, nll, method = "BFGS", hessian = TRUE, control = list(reltol = 1e-14, maxit = 5000))
  list(oc_est = num(f$par), oc_se = num(sqrt(diag(solve(f$hessian)))), oc_ll = -f$value) }
for (k in c("frogs", "birds")) { dt <- rd(TXT[[paste0("occ_", k, "_det")]]); st <- rd(TXT[[paste0("occ_", k, "_site")]]); ob <- rd(TXT[[paste0("occ_", k, "_obs")]])
  y <- suppressWarnings(matrix(as.numeric(as.matrix(dt[, -1])), nrow = nrow(dt))); sc <- as.numeric(st[[2]]); xs <- as.numeric(scale(sc)); O <- suppressWarnings(matrix(as.numeric(as.matrix(ob[, -1])), nrow = nrow(ob)))
  xo <- matrix((O - mean(O, na.rm = TRUE)) / sd(O, na.rm = TRUE), nrow = nrow(O))
  ycl <- lapply(seq_len(nrow(y)), function(i) ifelse(is.na(y[i, ]), NA, y[i, ]))
  for (mm in list(c("full", TRUE, TRUE), c("null", FALSE, FALSE))) { full <- mm[2] == "TRUE"
    add(paste0("c42_occ_", k, "_", mm[1]), MOC, paste("Occupancy,", if (k == "frogs") "frogs at 40 ponds" else "woodpeckers at 30 points", if (full) "psi(site covariate) p(visit covariate)" else "psi(.) p(.)"),
      list(kind = "occ", y = ycl, site = sc, obs = lapply(seq_len(nrow(O)), function(i) O[i, ]), psiCov = full, pCov = full),
      occ_fit(y, if (full) xs else NULL, if (full) xo else NULL), "Occupancy likelihood (MacKenzie et al. 2002) in base R, optim BFGS") } }
## Cormack-Jolly-Seber
MCJ <- "Biology Toolkit: Cormack-Jolly-Seber survival"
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
dp <- read.csv(text = TXT[["dipper"]], colClasses = "character"); mi <- read.csv(text = TXT[["mice"]], colClasses = "character")
for (mm in list(list("dipper_dot", dp, ".", ".", FALSE, "European dipper (Lebreton et al. 1992), phi(.) p(.)"), list("dipper_t", dp, "t", ".", FALSE, "European dipper, phi(t) p(.)"),
                list("dipper_sex", dp, "g", ".", TRUE, "European dipper, phi(sex) p(.)"), list("mice_gt", mi, "g", "t", TRUE, "wood mice by sex, phi(sex) p(t)"))) {
  d <- mm[[2]]; ch <- if (is.null(d$ch)) d$History else d$ch; gr <- if (mm[[5]]) (if (is.null(d$sex)) d$Sex else d$sex) else rep("", length(ch))
  add(paste0("c42_cjs_", mm[[1]]), MCJ, paste("CJS:", mm[[6]]), list(kind = "cjs", ch = ch, group = gr, phi = mm[[3]], p = mm[[4]]), cjs_fit(ch, gr, mm[[3]], mm[[4]]), "CJS likelihood (Lebreton et al. 1992) in base R, optim BFGS; dipper phi(.)p(.) agrees with the published 0.5602 / 0.9026") }

## ---- Added analyses (v1.43): beta-diversity partitioning, CJS goodness of fit (U-CARE), Jolly-Seber (POPAN), zero-inflated and hurdle counts ----
suppressPackageStartupMessages({ library(pscl); library(MASS) })
TXT43 <- list(
  islands_comm = "Site,Pycnonotus cafer,Acridotheres tristis,Corvus splendens,Dicrurus macrocercus,Copsychus saularis,Orthotomus sutorius,Nectarinia asiatica,Halcyon smyrnensis,Psittacula krameri,Oriolus xanthornus,Dendrocitta vagabunda,Megalaima haemacephala,Ploceus philippinus,Treron phoenicopterus,Eudynamys scolopaceus,Merops orientalis
Island A,14,17,19,18,8,9,11,8,8,11,0,6,3,1,1,1
Island B,9,19,20,15,9,11,14,11,3,7,4,1,2,0,0,0
Island C,18,9,18,13,12,4,15,8,5,4,3,3,1,0,0,0
Island D,15,18,8,11,10,11,5,5,7,1,0,1,0,0,0,0
Island E,12,11,9,10,5,8,3,5,4,0,1,0,0,0,0,0
Island F,14,5,8,7,7,9,5,5,2,3,0,2,0,0,0,0
Island G,10,14,8,11,4,5,10,2,4,0,0,0,0,0,0,0
Island H,9,11,6,6,3,2,6,5,0,0,0,0,0,0,0,0
Island I,7,7,5,9,4,4,0,0,0,0,0,0,0,0,0,0
Island J,10,4,7,3,4,0,0,0,0,0,0,0,0,0,0,0
Island K,5,5,5,3,1,0,0,0,0,0,0,0,0,0,0,0
Island L,4,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0
",
  plants_comm = "Site,Shorea robusta,Syzygium cumini,Terminalia arjuna,Lantana camara,Chromolaena odorata,Cynodon dactylon,Imperata cylindrica,Desmodium triflorum,Typha domingensis,Ipomoea aquatica,Cyperus rotundus,Nymphaea nouchali
Forest 1,19,25,9,56,19,0,0,0,0,0,0,0
Forest 2,30,24,8,32,33,0,0,0,0,1,2,0
Forest 3,22,5,11,7,6,0,0,0,0,0,0,0
Forest 4,32,11,13,17,25,0,0,0,0,1,1,0
Forest 5,11,1,15,30,1,0,0,0,0,0,0,0
Grassland 1,0,0,2,16,7,30,35,3,0,0,26,0
Grassland 2,0,0,0,24,20,19,21,7,1,1,11,0
Grassland 3,0,0,1,4,4,9,79,8,0,0,0,0
Grassland 4,0,2,1,15,6,111,16,16,0,0,5,0
Grassland 5,0,1,2,11,16,62,2,3,0,2,8,0
Wetland 1,2,7,20,10,10,15,5,26,16,25,27,9
Wetland 2,1,12,6,24,22,8,8,4,21,50,10,0
Wetland 3,0,5,1,10,9,12,7,11,1,21,4,5
Wetland 4,0,1,12,13,9,15,8,0,16,20,31,5
Wetland 5,3,0,5,3,5,21,1,4,25,6,10,3",
  reef_comm = "Site,Abudefduf vaigiensis,Acanthurus triostegus,Thalassoma lunare,Dascyllus aruanus,Chaetodon trifascialis,Pomacentrus moluccensis,Chromis viridis,Ctenochaetus striatus,Scarus ghobban,Lutjanus kasmira,Pseudanthias squamipinnis,Parupeneus barberinus
Flat 1,24,29,12,0,0,1,7,1,0,0,0,10
Flat 2,17,70,29,0,0,1,0,9,0,0,0,5
Flat 3,25,39,11,0,0,0,0,4,3,0,0,3
Flat 4,30,27,1,0,0,0,0,2,3,1,0,0
Flat 5,0,46,19,0,1,0,1,0,3,0,0,0
Crest 1,6,8,12,3,9,44,62,7,7,1,0,0
Crest 2,3,6,22,91,1,10,86,4,4,1,3,9
Crest 3,1,0,13,29,13,6,44,15,1,1,19,2
Crest 4,2,6,35,19,13,16,125,26,16,1,5,1
Crest 5,5,12,8,39,3,5,44,22,0,1,3,0
Slope 1,0,0,2,0,3,8,28,30,5,15,36,3
Slope 2,0,0,4,0,2,52,60,13,9,5,21,7
Slope 3,0,0,5,6,11,6,10,38,2,62,17,15
Slope 4,2,4,7,17,6,10,11,7,22,5,14,4
Slope 5,10,10,4,0,0,0,5,13,9,0,0,4",
  dipper = "\"ch\",\"sex\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Female\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000001\",\"Male\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Female\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000010\",\"Male\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Female\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000011\",\"Male\"
\"0000100\",\"Female\"
\"0000100\",\"Female\"
\"0000100\",\"Female\"
\"0000100\",\"Female\"
\"0000100\",\"Female\"
\"0000100\",\"Female\"
\"0000100\",\"Female\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000100\",\"Male\"
\"0000110\",\"Female\"
\"0000110\",\"Female\"
\"0000110\",\"Female\"
\"0000110\",\"Female\"
\"0000110\",\"Female\"
\"0000110\",\"Female\"
\"0000110\",\"Male\"
\"0000110\",\"Male\"
\"0000110\",\"Male\"
\"0000111\",\"Female\"
\"0000111\",\"Female\"
\"0000111\",\"Female\"
\"0000111\",\"Female\"
\"0000111\",\"Female\"
\"0000111\",\"Female\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0000111\",\"Male\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Female\"
\"0001000\",\"Male\"
\"0001000\",\"Male\"
\"0001000\",\"Male\"
\"0001000\",\"Male\"
\"0001000\",\"Male\"
\"0001000\",\"Male\"
\"0001001\",\"Female\"
\"0001001\",\"Male\"
\"0001011\",\"Female\"
\"0001100\",\"Female\"
\"0001100\",\"Female\"
\"0001100\",\"Female\"
\"0001100\",\"Female\"
\"0001100\",\"Female\"
\"0001100\",\"Male\"
\"0001100\",\"Male\"
\"0001100\",\"Male\"
\"0001100\",\"Male\"
\"0001100\",\"Male\"
\"0001100\",\"Male\"
\"0001110\",\"Female\"
\"0001110\",\"Female\"
\"0001110\",\"Female\"
\"0001110\",\"Female\"
\"0001110\",\"Male\"
\"0001110\",\"Male\"
\"0001110\",\"Male\"
\"0001111\",\"Female\"
\"0001111\",\"Female\"
\"0001111\",\"Male\"
\"0001111\",\"Male\"
\"0001111\",\"Male\"
\"0001111\",\"Male\"
\"0001111\",\"Male\"
\"0001111\",\"Male\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Female\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010000\",\"Male\"
\"0010110\",\"Male\"
\"0011000\",\"Female\"
\"0011000\",\"Female\"
\"0011000\",\"Female\"
\"0011000\",\"Female\"
\"0011000\",\"Male\"
\"0011000\",\"Male\"
\"0011000\",\"Male\"
\"0011000\",\"Male\"
\"0011000\",\"Male\"
\"0011000\",\"Male\"
\"0011000\",\"Male\"
\"0011000\",\"Male\"
\"0011100\",\"Female\"
\"0011100\",\"Female\"
\"0011100\",\"Male\"
\"0011100\",\"Male\"
\"0011100\",\"Male\"
\"0011100\",\"Male\"
\"0011110\",\"Female\"
\"0011110\",\"Male\"
\"0011111\",\"Female\"
\"0011111\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Female\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0100000\",\"Male\"
\"0110000\",\"Female\"
\"0110000\",\"Female\"
\"0110000\",\"Female\"
\"0110000\",\"Female\"
\"0110000\",\"Male\"
\"0110000\",\"Male\"
\"0110000\",\"Male\"
\"0110000\",\"Male\"
\"0110000\",\"Male\"
\"0110000\",\"Male\"
\"0110000\",\"Male\"
\"0110110\",\"Female\"
\"0111000\",\"Female\"
\"0111000\",\"Male\"
\"0111100\",\"Female\"
\"0111100\",\"Female\"
\"0111100\",\"Male\"
\"0111110\",\"Female\"
\"0111111\",\"Female\"
\"0111111\",\"Female\"
\"1000000\",\"Female\"
\"1000000\",\"Female\"
\"1000000\",\"Female\"
\"1000000\",\"Female\"
\"1000000\",\"Male\"
\"1000000\",\"Male\"
\"1000000\",\"Male\"
\"1000000\",\"Male\"
\"1000000\",\"Male\"
\"1010000\",\"Female\"
\"1010000\",\"Male\"
\"1100000\",\"Female\"
\"1100000\",\"Female\"
\"1100000\",\"Male\"
\"1100000\",\"Male\"
\"1100000\",\"Male\"
\"1100000\",\"Male\"
\"1101110\",\"Female\"
\"1111000\",\"Female\"
\"1111000\",\"Male\"
\"1111100\",\"Female\"
\"1111110\",\"Male\"
",
  mice = "ID,History,Sex
M001,1110000,Female
M002,1100000,Female
M003,1100101,Female
M004,1111101,Female
M005,1111101,Female
M006,1011000,Female
M007,1110000,Female
M008,1110000,Female
M009,1111111,Female
M010,1000000,Female
M011,1010000,Male
M012,1000000,Male
M013,1000000,Male
M014,1000000,Male
M015,1010000,Male
M016,1000000,Male
M017,1000000,Male
M018,1000000,Male
M019,1100000,Male
M020,1000000,Male
M021,1001101,Male
M022,1011000,Male
M023,1010000,Male
M024,0111100,Female
M025,0100000,Female
M026,0111000,Female
M027,0101111,Female
M028,0101000,Female
M029,0101111,Female
M030,0110000,Female
M031,0101001,Female
M032,0111000,Female
M033,0110100,Female
M034,0111111,Female
M035,0101000,Female
M036,0110000,Female
M037,0100000,Female
M038,0100000,Male
M039,0110010,Male
M040,0100000,Male
M041,0111000,Male
M042,0111011,Male
M043,0110000,Male
M044,0111000,Male
M045,0110000,Male
M046,0100000,Male
M047,0110000,Male
M048,0111101,Male
M049,0110000,Male
M050,0100000,Male
M051,0100000,Male
M052,0011101,Female
M053,0010000,Female
M054,0010000,Female
M055,0010010,Female
M056,0010000,Female
M057,0010000,Female
M058,0010111,Female
M059,0010000,Female
M060,0011011,Female
M061,0010000,Female
M062,0010000,Male
M063,0011100,Male
M064,0010000,Male
M065,0010000,Male
M066,0011100,Male
M067,0011001,Male
M068,0010000,Male
M069,0011100,Male
M070,0011100,Male
M071,0010000,Male
M072,0011000,Male
M073,0011001,Male
M074,0001001,Female
M075,0001000,Female
M076,0001100,Female
M077,0001100,Female
M078,0001000,Female
M079,0001110,Female
M080,0001100,Female
M081,0001111,Female
M082,0001001,Female
M083,0001110,Female
M084,0001011,Female
M085,0001101,Female
M086,0001110,Female
M087,0001101,Male
M088,0001111,Male
M089,0001100,Male
M090,0001000,Male
M091,0001110,Male
M092,0001000,Male
M093,0001100,Male
M094,0001100,Male
M095,0001011,Male
M096,0001111,Male
M097,0001010,Male
M098,0001100,Male
M099,0001000,Male
M100,0001000,Male
M101,0000100,Female
M102,0000100,Female
M103,0000110,Female
M104,0000111,Female
M105,0000110,Female
M106,0000101,Female
M107,0000111,Female
M108,0000111,Female
M109,0000111,Female
M110,0000110,Female
M111,0000100,Female
M112,0000111,Female
M113,0000100,Female
M114,0000100,Male
M115,0000110,Male
M116,0000100,Male
M117,0000101,Male
M118,0000110,Male
M119,0000101,Male
M120,0000100,Male
M121,0000100,Male
M122,0000110,Male
M123,0000111,Male
M124,0000100,Male
M125,0000011,Female
M126,0000011,Female
M127,0000011,Female
M128,0000011,Female
M129,0000011,Female
M130,0000011,Female
M131,0000011,Female
M132,0000011,Female
M133,0000011,Female
M134,0000011,Male
M135,0000010,Male
M136,0000010,Male
M137,0000010,Male
M138,0000011,Male
M139,0000010,Male
M140,0000011,Male
M141,0000010,Male
M142,0000011,Male",
  toads = "ID,History,Sex
T001,0000100,Male
T002,1000000,Male
T003,0110000,Male
T004,0011000,Male
T005,0100000,Male
T006,1110000,Male
T007,0011000,Male
T008,0001011,Male
T009,1000000,Male
T010,1011010,Male
T011,0010000,Male
T012,0000011,Male
T013,0000110,Male
T014,0100000,Male
T015,0000010,Male
T016,0010101,Male
T017,1001000,Male
T018,0000110,Male
T019,0100110,Male
T020,0100000,Male
T021,0000100,Male
T022,0001100,Male
T023,0101000,Male
T024,0000110,Male
T025,1100011,Male
T026,0100000,Male
T027,0001011,Male
T028,0100000,Male
T029,1000000,Male
T030,1000000,Male
T031,0001111,Male
T032,0001000,Male
T033,0000001,Male
T034,0000010,Male
T035,1111000,Male
T036,1100000,Male
T037,0100010,Male
T038,0010000,Male
T039,0101011,Male
T040,1000000,Male
T041,0111001,Male
T042,0010010,Male
T043,0011100,Male
T044,0000101,Male
T045,1001110,Male
T046,0000100,Male
T047,0000001,Male
T048,0011010,Male
T049,0001100,Male
T050,0000101,Male
T051,0000010,Male
T052,0000010,Male
T053,0100010,Male
T054,0101000,Male
T055,1000000,Male
T056,0001000,Male
T057,1000000,Male
T058,1010010,Male
T059,0011010,Male
T060,0000001,Male
T061,0110010,Male
T062,0111100,Male
T063,0100100,Male
T064,0010000,Male
T065,0000111,Male
T066,1110011,Male
T067,0100110,Male
T068,0000101,Male
T069,1101100,Male
T070,0000101,Male
T071,0001010,Male
T072,0010101,Male
T073,0011100,Male
T074,1000111,Male
T075,0010000,Male
T076,0000101,Male
T077,0000100,Male
T078,0001100,Male
T079,1000000,Male
T080,1010000,Male
T081,1110001,Male
T082,1000000,Male
T083,1001000,Male
T084,0100100,Male
T085,0001000,Male
T086,1111000,Male
T087,0001100,Male
T088,0001000,Male
T089,0011100,Male
T090,0000100,Male
T091,0100111,Male
T092,0100000,Male
T093,0000101,Male
T094,0100100,Male
T095,0000010,Male
T096,0101100,Male
T097,0110000,Male
T098,0001000,Male
T099,0111011,Male
T100,0111000,Male
T101,0111000,Male
T102,0110100,Male
T103,0001111,Male
T104,0010100,Male
T105,0000100,Male
T106,0010101,Male
T107,0001010,Male
T108,1100000,Male
T109,1000000,Male
T110,1100000,Male
T111,0110000,Male
T112,0001110,Male
T113,0110000,Male
T114,0000001,Male
T115,0001010,Male
T116,0001000,Male
T117,0010100,Male
T118,0100111,Male
T119,0000110,Male
T120,1111000,Male
T121,0101011,Male
T122,0001000,Male
T123,0000111,Male
T124,0011000,Male
T125,0101000,Male
T126,0110001,Male
T127,0000001,Female
T128,0010000,Female
T129,1000000,Female
T130,0000001,Female
T131,0011000,Female
T132,0101000,Female
T133,0000001,Female
T134,0011100,Female
T135,1000000,Female
T136,0010000,Female
T137,0010010,Female
T138,0011000,Female
T139,0000010,Female
T140,0010100,Female
T141,0010101,Female
T142,0001000,Female
T143,0001000,Female
T144,0100000,Female
T145,0001110,Female
T146,0111000,Female
T147,0001001,Female
T148,0000100,Female
T149,0011000,Female
T150,0001110,Female
T151,0010000,Female
T152,0001010,Female
T153,0001100,Female
T154,1100000,Female
T155,0100000,Female
T156,0000100,Female
T157,0101111,Female
T158,0000011,Female
T159,0001000,Female
T160,0000011,Female
T161,0000010,Female
T162,0100000,Female
T163,0001000,Female
T164,0011100,Female
T165,0000110,Female
T166,0000110,Female
T167,0101000,Female
T168,0010011,Female
T169,0110000,Female
T170,0010000,Female
T171,0100000,Female
T172,1100000,Female
T173,0010000,Female
T174,0110000,Female
T175,0000001,Female
T176,0000010,Female
T177,0100000,Female
T178,0001000,Female
T179,0100000,Female
T180,0000010,Female
T181,0110000,Female
T182,0100000,Female
T183,0010000,Female
T184,0000110,Female
T185,0000110,Female
T186,0100000,Female
T187,0010000,Female
T188,0001010,Female
T189,0001000,Female
T190,0010000,Female
T191,0000010,Female
T192,0000100,Female
T193,0001000,Female
",
  reefjuv = "Quadrat	Substrate	Depth_m	Juveniles
Q001	Live coral	5.6	12
Q002	Live coral	2	7
Q003	Live coral	8.6	1
Q004	Live coral	2.2	12
Q005	Live coral	2.8	7
Q006	Live coral	14.4	0
Q007	Live coral	3.1	0
Q008	Live coral	5.8	0
Q009	Live coral	13.4	2
Q010	Live coral	3.6	8
Q011	Live coral	4.3	6
Q012	Live coral	7.7	4
Q013	Live coral	13.8	0
Q014	Live coral	13.1	0
Q015	Live coral	11.5	0
Q016	Live coral	9.5	0
Q017	Live coral	8.3	5
Q018	Live coral	6.3	1
Q019	Live coral	4	0
Q020	Live coral	8.2	1
Q021	Live coral	4.6	0
Q022	Live coral	10.8	0
Q023	Live coral	6.7	9
Q024	Live coral	6.6	3
Q025	Live coral	2.8	9
Q026	Live coral	8.3	5
Q027	Live coral	7.2	4
Q028	Live coral	2.2	2
Q029	Live coral	3.6	0
Q030	Live coral	7.2	8
Q031	Live coral	8.6	1
Q032	Live coral	6.3	2
Q033	Live coral	7.4	4
Q034	Live coral	4.6	1
Q035	Live coral	12.6	2
Q036	Live coral	10.3	4
Q037	Live coral	5.6	0
Q038	Live coral	3.3	9
Q039	Live coral	5.3	1
Q040	Live coral	2.8	10
Q041	Rubble	5.2	2
Q042	Rubble	4.8	0
Q043	Rubble	8.4	2
Q044	Rubble	10.5	0
Q045	Rubble	6.3	0
Q046	Rubble	13.2	2
Q047	Rubble	10.3	0
Q048	Rubble	2.2	0
Q049	Rubble	8.9	0
Q050	Rubble	12.8	0
Q051	Rubble	8.5	0
Q052	Rubble	9.8	0
Q053	Rubble	7.5	0
Q054	Rubble	6.1	0
Q055	Rubble	4.9	4
Q056	Rubble	7.8	3
Q057	Rubble	7.4	0
Q058	Rubble	12.6	0
Q059	Rubble	4.1	0
Q060	Rubble	9.8	0
Q061	Rubble	3.8	2
Q062	Rubble	11.8	0
Q063	Rubble	4.3	0
Q064	Rubble	9.5	0
Q065	Rubble	11.8	5
Q066	Rubble	4.4	0
Q067	Rubble	2.7	0
Q068	Rubble	8.5	0
Q069	Rubble	4.5	0
Q070	Rubble	10.1	0
Q071	Rubble	10.9	0
Q072	Rubble	7.5	0
Q073	Rubble	7.5	0
Q074	Rubble	4.7	1
Q075	Rubble	14.2	0
Q076	Rubble	9	0
Q077	Rubble	5.5	1
Q078	Rubble	6.3	6
Q079	Rubble	6.7	0
Q080	Rubble	4.9	11
Q081	Sand	2.7	0
Q082	Sand	8.5	0
Q083	Sand	8.6	0
Q084	Sand	5.1	0
Q085	Sand	12.6	0
Q086	Sand	7.4	0
Q087	Sand	4.5	0
Q088	Sand	10.4	0
Q089	Sand	12.6	0
Q090	Sand	4.9	0
Q091	Sand	6.8	0
Q092	Sand	11.9	0
Q093	Sand	2.2	0
Q094	Sand	8.2	0
Q095	Sand	12.5	0
Q096	Sand	5.1	1
Q097	Sand	12	1
Q098	Sand	4.5	0
Q099	Sand	9.6	0
Q100	Sand	4.9	1
Q101	Sand	12.2	0
Q102	Sand	10.8	4
Q103	Sand	7.3	2
Q104	Sand	7.3	0
Q105	Sand	4.7	0
Q106	Sand	5.4	4
Q107	Sand	11	0
Q108	Sand	11.6	0
Q109	Sand	9.3	0
Q110	Sand	3.9	0
Q111	Sand	11.2	0
Q112	Sand	3.2	0
Q113	Sand	7.7	0
Q114	Sand	12.7	0
Q115	Sand	10.7	0
Q116	Sand	5.9	0
Q117	Sand	14.1	0
Q118	Sand	7.8	3
Q119	Sand	8.8	0
Q120	Sand	5.2	0
")
rd43 <- function(f) read.csv(text = f, check.names = FALSE, stringsAsFactors = FALSE, colClasses = "character")
## Multiple-site beta diversity partitioning (Baselga 2010, 2013), formulas as betapart::beta.multi and beta.multi.abund
MBP <- "Biology Toolkit: beta-diversity partitioning"
bp_multi <- function(X) {
  P <- (X > 0) * 1; sh <- P %*% t(P); ns <- abs(sweep(sh, 2, diag(sh))); lt <- lower.tri(sh)
  mn <- sum(pmin(ns, t(ns))[lt]); mx <- sum(pmax(ns, t(ns))[lt]); a <- sum(diag(sh)) - sum(colSums(P) > 0)
  n <- nrow(X); A <- B <- matrix(0, n, n); for (i in 1:n) for (j in 1:n) { A[i, j] <- sum(pmin(X[i, ], X[j, ])); B[i, j] <- sum(X[i, ]) - A[i, j] }
  amn <- sum(pmin(B, t(B))[lt]); amx <- sum(pmax(B, t(B))[lt]); Ash <- sum(X) - sum(apply(X, 2, max))
  c(sor = (mn + mx) / (mn + mx + 2 * a), sim = mn / (mn + a), sne = (a / (mn + a)) * ((mx - mn) / (2 * a + mx + mn)),
    jac = (mn + mx) / (mn + mx + a), jtu = 2 * mn / (2 * mn + a), jne = (a / (2 * mn + a)) * ((mx - mn) / (a + mx + mn)),
    bray = (amn + amx) / (amn + amx + 2 * Ash), bal = amn / (amn + Ash), gra = (Ash / (amn + Ash)) * ((amx - amn) / (2 * Ash + amx + amn)))
}
for (k in c("islands", "plants", "reef")) {
  cm <- rd43(TXT43[[paste0(k, "_comm")]]); X <- as.matrix(sapply(cm[, -1], as.numeric)); b <- bp_multi(X)
  add(paste0("c43_beta_", k), MBP, paste("Multiple-site beta diversity (Sorensen, Jaccard, Bray-Curtis):", c(islands = "birds on 12 islands", plants = "plants in forest, grassland and wetland plots", reef = "fish in three reef zones")[[k]]),
    list(kind = "beta", X = unname(X)), list(bp = num(b)), "Formulas of betapart::beta.multi and beta.multi.abund (Baselga 2010, 2013), written out in base R")
}
## Goodness of fit of the CJS model: U-CARE tests 3.SR, 3.SM, 2.CT, 2.CL (as R2ucare), per group and summed
MGF <- "Biology Toolkit: CJS goodness of fit (U-CARE)"
uc_test <- function(M, two = FALSE) {
  rs <- rowSums(M); cs <- colSums(M); keepr <- rs > 0; keepc <- cs > 0
  df <- if (any(keepr) && any(keepc)) (sum(keepr) - 1) * (sum(keepc) - 1) else 0
  if (df <= 0) return(c(stat = 0, p = 0, df = 0, signed = 0, done = 0))
  S <- M[keepr, keepc, drop = FALSE]; E <- outer(rowSums(S), colSums(S)) / sum(S)
  if (any(E < 2)) { p <- fisher.test(S)$p.value; if (1 - p < 1e-15) p <- 1; st <- round(qchisq(1 - p, if (two) 1 else df), 3); p <- round(p, 3) }
  else { st <- round(sum((S - E)^2 / E), 3); p <- round(pchisq(sum((S - E)^2 / E), df, lower.tail = FALSE), 3) }
  c(stat = st, p = p, df = if (two) 1 else df, signed = if (two) round(sign(S[1, 1] - E[1, 1]) * sqrt(st), 3) else 0, done = 1)
}
uc_pool <- function(M) {          # pool the last columns of a 2 x k table until all expected values are >= 2
  tr <- FALSE; if (nrow(M) > 2) { M <- t(M); tr <- TRUE }
  if (ncol(M) <= 2) return(if (tr) t(M) else M)
  N <- sum(M); if (N == 0) return(matrix(0, 2, 2))
  low <- function(A) any(outer(rowSums(A), colSums(A)) / N < 2); flip <- FALSE
  while (low(M)) { k <- ncol(M); if (k == 2) break
    M[, k - 1] <- M[, k - 1] + M[, k]; M <- M[, 1:(k - 1), drop = FALSE]
    if (colSums(M)[1] < colSums(M)[ncol(M)]) { M <- M[, ncol(M):1, drop = FALSE]; flip <- !flip } }
  if (flip) M <- M[, ncol(M):1, drop = FALSE]
  if (tr) t(M) else M
}
uc_gof <- function(X) {
  n <- nrow(X); K <- ncol(X)
  m <- matrix(0, K - 1, K - 1)                      # m-array: released at i, next seen at j
  for (r in 1:n) { d <- which(X[r, ] == 1); if (length(d) > 1) for (t in 2:length(d)) m[d[t - 1], d[t] - 1] <- m[d[t - 1], d[t] - 1] + 1 }
  sr <- sm <- NULL; before <- rep(0, n); after <- rowSums(X) - X[, 1]
  for (j in 2:(K - 1)) {
    before <- before + X[, j - 1]; after <- after - X[, j]; seen <- which(X[, j] == 1)
    T3 <- matrix(0, 2, 2); for (i in seen) T3[if (before[i] > 0) 1 else 2, if (after[i] > 0) 1 else 2] <- T3[if (before[i] > 0) 1 else 2, if (after[i] > 0) 1 else 2] + 1
    sr <- rbind(sr, if (length(seen) && all(rowSums(T3) > 0) && all(colSums(T3) > 0)) uc_test(T3, TRUE) else c(stat = 0, p = 0, df = 0, signed = 0, done = 0))
    again <- seen[after[seen] > 0]; U <- c(stat = 0, p = 0, df = 0, signed = 0, done = 0)
    if (length(again)) { W <- matrix(0, 2, K - j); for (i in again) { t1 <- which(X[i, (j + 1):K] == 1)[1]; W[if (before[i] > 0) 1 else 2, t1] <- W[if (before[i] > 0) 1 else 2, t1] + 1 }
      W <- uc_pool(W); if (any(W > 0) && (sum(rowSums(W) > 0) - 1) * (sum(colSums(W) > 0) - 1) > 0) U <- uc_test(W) }
    sm <- rbind(sm, U) }
  km1 <- K - 1; ct <- cl <- NULL
  for (i in 2:(km1 - 1)) { rw <- 1:(i - 1); cc <- (i + 1):km1
    T2 <- matrix(c(sum(m[rw, i]), sum(m[rw, cc]), m[i, i], sum(m[i, cc])), 2, 2, byrow = TRUE)
    ct <- rbind(ct, if (all(rowSums(T2) > 0) && all(colSums(T2) > 0)) uc_test(T2, TRUE) else c(stat = 0, p = 0, df = 0, signed = 0, done = 0)) }
  if (km1 - 2 >= 2) for (i in 2:(km1 - 2)) { rw <- 1:(i - 1); cc <- (i + 1):km1
    T2 <- rbind(colSums(m[rw, cc, drop = FALSE]), m[i, cc]); T2 <- uc_pool(T2)
    cl <- rbind(cl, if (any(T2 > 0) && (sum(rowSums(T2) > 0) - 1) * (sum(colSums(T2) > 0) - 1) > 0) uc_test(T2) else c(stat = 0, p = 0, df = 0, signed = 0, done = 0)) }
  comp <- function(A, dfcol) c(stat = round(sum(A[, "stat"]), 3), df = sum(A[, dfcol]))
  out <- rbind(sr = comp(sr, "done"), sm = comp(sm, "df"), ct = comp(ct, "done"), cl = if (is.null(cl)) c(stat = 0, df = 0) else comp(cl, "df"))
  list(components = out, total = c(stat = round(sum(out[, "stat"]), 3), df = sum(out[, "df"])),
       signed_sr = round(sum(sr[, "signed"]) / sqrt(nrow(sr)), 3), signed_ct = round(sum(ct[, "signed"]) / sqrt(nrow(ct)), 3))
}
hist_of <- function(d) { h <- d[[2]]; T <- nchar(h[1]); f <- regexpr("1", h); keep <- f > 0 & f < T; list(h = h[keep], g = d[[3]][keep]) }
for (k in c("dipper", "mice")) for (byg in c(TRUE, FALSE)) {
  dd <- if (k == "dipper") read.csv(text = TXT43[["dipper"]], colClasses = "character") else { x <- read.csv(text = TXT43[["mice"]], colClasses = "character"); x[, c(1, 2, 3)] }
  if (k == "dipper") dd <- data.frame(id = seq_len(nrow(dd)), h = dd$ch, g = dd$sex, stringsAsFactors = FALSE)
  hh <- hist_of(dd); g <- if (byg) hh$g else rep("", length(hh$h)); H <- do.call(rbind, lapply(strsplit(hh$h, ""), as.integer))
  res <- lapply(unique(g), function(l) uc_gof(H[g == l, , drop = FALSE])); comp <- Reduce(`+`, lapply(res, function(x) x$components)); tot <- Reduce(`+`, lapply(res, function(x) x$total))
  add(paste0("c43_gof_", k, if (byg) "_sex" else "_pooled"), MGF, paste("U-CARE tests,", if (k == "dipper") "European dipper (Lebreton et al. 1992)" else "wood mice example", if (byg) "by sex, summed" else "pooled"),
    list(kind = "gof", ch = hh$h, group = if (byg) hh$g else rep("", length(hh$h))),
    list(gf_stat = num(round(comp[, "stat"], 3)), gf_df = num(comp[, "df"]), gf_total = num(round(tot[["stat"]], 3)), gf_chat = num(tot[["stat"]] / tot[["df"]])),
    "Independent base-R implementation following R2ucare (Gimenez et al. 2018): Pearson chi-square, Fisher's exact test when an expected value < 2")
}
## Jolly-Seber, POPAN parameterisation (Schwarz & Arnason 1996), maximum likelihood with optim
MPO <- "Biology Toolkit: Jolly-Seber (POPAN) population size"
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
for (cs in list(c("toads", ".", "."), c("toads", "t", "."), c("mice", ".", "."), c("dipper", ".", "."))) {
  k <- cs[1]; dd <- if (k == "dipper") { x <- read.csv(text = TXT43[["dipper"]], colClasses = "character"); data.frame(id = seq_len(nrow(x)), h = x$ch, g = x$sex) } else read.csv(text = TXT43[[k]], colClasses = "character")
  h <- dd[[2]]; g <- dd[[3]]; keep <- grepl("1", h); h <- h[keep]; g <- g[keep]; gl <- unique(g)
  fits <- lapply(gl, function(l) popan_fit(do.call(rbind, lapply(strsplit(h[g == l], ""), as.integer)), cs[2], cs[3]))
  add(paste0("c43_popan_", k, "_", if (cs[2] == "t") "phit" else "phidot"), MPO, paste0("POPAN phi(", cs[2], ") p(", cs[3], ") pent(t), ", c(toads = "common toads at a breeding pond", mice = "wood mice", dipper = "European dipper")[[k]], ", by sex"),
    list(kind = "popan", ch = h, group = g, phi = cs[2], p = cs[3]),
    list(po_ll = sum(sapply(fits, function(x) x$ll)), po_N = num(sapply(fits, function(x) x$N)), po_Nt = num(unlist(lapply(fits, function(x) x$Nt))), po_phi = num(unlist(lapply(fits, function(x) x$phi))), po_p = num(sapply(fits, function(x) x$p[2]))),
    "POPAN likelihood (Schwarz & Arnason 1996) written out in base R, maximised with optim (BFGS and Nelder-Mead)")
}
## Zero-inflated and hurdle count models (pscl)
MZI <- "Statistics Lab: zero-inflated and hurdle count models"
zd <- read.delim(text = TXT43[["reefjuv"]], stringsAsFactors = FALSE); zd$Substrate <- factor(zd$Substrate, levels = c("Live coral", "Rubble", "Sand"))
for (k in c("zip", "zinb", "hp", "hnb")) {
  for (zf in c("Substrate", "Substrate + Depth_m")) {
    fo <- as.formula(paste("Juveniles ~ Substrate + Depth_m |", zf))
    m <- if (k %in% c("zip", "zinb")) zeroinfl(fo, data = zd, dist = if (k == "zinb") "negbin" else "poisson", control = zeroinfl.control(reltol = 1e-14, maxit = 20000))
         else hurdle(fo, data = zd, dist = if (k == "hnb") "negbin" else "poisson", zero.dist = "binomial", control = hurdle.control(reltol = 1e-14, maxit = 20000))
    ref <- list(zi_count = num(coef(m, model = "count")), zi_zero = num(coef(m, model = "zero")), zi_se = num(sqrt(diag(vcov(m)))), zi_ll = as.numeric(logLik(m)))
    if (k %in% c("zinb", "hnb")) ref$zi_theta <- m$theta
    add(paste0("c43_zi_", k, if (zf == "Substrate") "_z1" else "_z2"), MZI, paste0(c(zip = "Zero-inflated Poisson", zinb = "Zero-inflated negative binomial", hp = "Hurdle Poisson", hnb = "Hurdle negative binomial")[[k]], ", juvenile reef fish per quadrat: Substrate + Depth | ", zf),
      list(kind = "zi", model = k, y = zd$Juveniles, substrate = as.character(zd$Substrate), depth = zd$Depth_m, zeroDepth = zf != "Substrate"), ref, paste0("pscl::", if (k %in% c("zip", "zinb")) "zeroinfl" else "hurdle", " (reltol = 1e-14)"))
  }
}

## ---------------- Meta-analysis: multilevel (three-level) models (v1.48) ----------------
# rma.mv(yi, vi, random = ~ 1 | cluster/effect), REML; likelihood-ratio tests for each level; I^2 per level
# (typical sampling variance); cluster-robust CR1 inference with robust(adjust = TRUE).
suppressPackageStartupMessages(library(clubSandwich))
MML <- "Meta-analysis: multilevel models"
MLCTRL <- list(rel.tol = 1e-10, iter.max = 10000, eval.max = 10000)
data(dat.konstantopoulos2011, package = "metadat"); data(dat.assink2016, package = "metadat")
ml_add <- function(id, label, dat, cl, mods = NULL, test = "z") {
  dat$cl <- as.character(dat[[cl]]); dat$eff <- seq_len(nrow(dat))
  f <- if (is.null(mods)) ~ 1 else as.formula(paste("~", paste(mods, collapse = " + ")))
  res <- rma.mv(yi, vi, mods = f, random = ~ 1 | cl/eff, data = dat, test = test, control = MLCTRL)
  r3 <- rma.mv(yi, vi, mods = f, random = ~ 1 | cl/eff, data = dat, test = test, sigma2 = c(0, NA), control = MLCTRL)
  r2 <- rma.mv(yi, vi, mods = f, random = ~ 1 | cl/eff, data = dat, test = test, sigma2 = c(NA, 0), control = MLCTRL)
  rb <- robust(res, cluster = dat$cl, adjust = TRUE)
  rb2 <- robust(res, cluster = dat$cl, clubSandwich = TRUE)
  W <- diag(1 / res$vi); X <- model.matrix(res); P <- W - W %*% X %*% solve(t(X) %*% W %*% X) %*% t(X) %*% W
  I2 <- 100 * res$sigma2 / (sum(res$sigma2) + (res$k - res$p) / sum(diag(P)))
  ref <- list(b = num(res$b), se = num(res$se), pval = num(res$pval), lo = num(res$ci.lb), hi = num(res$ci.ub),
    sigma2 = num(res$sigma2), ll = num(logLik(res)), QE = res$QE, QEp = res$QEp, I2 = num(I2),
    lrt3 = num(anova(res, r3)$LRT), lrt3p = num(anova(res, r3)$pval), lrt2 = num(anova(res, r2)$LRT), lrt2p = num(anova(res, r2)$pval),
    rb_se = num(rb$se), rb_p = num(rb$pval), rb_lo = num(rb$ci.lb), rb_hi = num(rb$ci.ub), rb_df = num(rb$dfs[1]),
    rb2_se = num(rb2$se), rb2_df = num(rb2$dfs), rb2_p = num(rb2$pval), rb2_lo = num(rb2$ci.lb), rb2_hi = num(rb2$ci.ub))
  if (!is.null(mods)) { ref$QM <- res$QM; ref$QMp <- res$QMp } else { pr <- predict(res); ref$pi_lo <- pr$pi.lb; ref$pi_hi <- pr$pi.ub }
  if (length(mods) == 1 && is.character(dat[[mods]])) {   # v1.50: group means for the orchard plot, as predict(res, newmods = ...)
    lv <- sort(unique(dat[[mods]])); nd <- setNames(data.frame(factor(lv, levels = lv)), mods); nm <- model.matrix(as.formula(paste("~", mods)), nd)[, -1, drop = FALSE]
    pr <- predict(res, newmods = nm)
    ref$lv_est <- num(pr$pred); ref$lv_se <- num(pr$se); ref$lv_lo <- num(pr$ci.lb); ref$lv_hi <- num(pr$ci.ub); ref$lv_pilo <- num(pr$pi.lb); ref$lv_pihi <- num(pr$pi.ub)
  }
  modv <- if (is.null(mods)) setNames(list(), character(0)) else setNames(lapply(mods, function(m) dat[[m]]), mods)
  add(id, MML, label, list(yi = num(dat$yi), vi = num(dat$vi), cluster = dat$cl, mods = modv, test = test), ref,
      paste0("metafor::rma.mv(random = ~ 1 | ", cl, "/effect), robust(adjust = TRUE) and robust(clubSandwich = TRUE); metafor ", packageVersion("metafor"), ", clubSandwich ", packageVersion("clubSandwich")))
}
ml_add("ml_konst_z", "Three-level model, school-calendar effects (Konstantopoulos 2011; 56 schools in 11 districts)", dat.konstantopoulos2011, "district")
ml_add("ml_konst_t_year", "Three-level meta-regression on year, t-tests (Konstantopoulos 2011)", dat.konstantopoulos2011, "district", mods = "year", test = "t")
ml_add("ml_assink_z", "Three-level model, delinquency effects (Assink & Wibbelink 2016; 100 effects in 17 studies)", dat.assink2016, "study")
dA <- dat.assink2016; dA$deltype <- as.character(dA$deltype)
ml_add("ml_assink_deltype", "Three-level meta-regression on delinquency type (Assink & Wibbelink 2016)", dA, "study", mods = "deltype")
dK <- dat.konstantopoulos2011; set.seed(1); dK$grp <- sample(rep(1:10, length.out = nrow(dK)))
ml_add("ml_boundary", "Three-level model with a between-cluster variance of zero (Konstantopoulos 2011 schools in 10 arbitrary groups)", dK, "grp")
## ---------------- Research Hub: agreement between two screening reviewers (v1.48) ----------------
# Cohen's kappa, its standard error and CI from psych::cohen.kappa (Fleiss, Cohen & Everitt 1969);
# PABAK (Byrt et al. 1993) and Gwet's AC1 (Gwet 2008) from their formulas in base R.
suppressPackageStartupMessages(library(psych))

KAM <- "Research Hub: screening agreement"
ka_add <- function(id, label, lv, M) {
  a <- unlist(lapply(seq_along(lv), function(i) rep(lv[i], sum(M[i, ]))))
  b <- unlist(lapply(seq_along(lv), function(i) rep(lv, M[i, ])))
  ck <- cohen.kappa(cbind(a, b))
  q <- length(unique(c(a, b))); p <- table(factor(a, sort(unique(c(a, b)))), factor(b, sort(unique(c(a, b))))) / length(a)
  po <- sum(diag(p)); pk <- (rowSums(p) + colSums(p)) / 2; pe <- sum(pk * (1 - pk)) / (q - 1)
  ref <- list(n = length(a), po = po, kappa = ck$kappa, se = sqrt(ck$var.kappa), lo = ck$confid[1, 1], hi = ck$confid[1, 3],
              pabak = (q * po - 1) / (q - 1), ac1 = (po - pe) / (1 - pe))
  add(id, KAM, label, list(a = a, b = b), ref, paste0("psych::cohen.kappa (psych ", packageVersion("psych"), "); PABAK and AC1 in base R"))
}
ka_add("ka_ta_binary", "Title/abstract screening, Include/Exclude (200 records)", c("Exclude", "Include"), matrix(c(170, 7, 9, 14), 2, byrow = TRUE))
ka_add("ka_ta_three", "Title/abstract screening with Maybe (180 records)", c("Exclude", "Include", "Maybe"), matrix(c(140, 1, 6, 2, 12, 3, 5, 2, 9), 3, byrow = TRUE))
ka_add("ka_ft_binary", "Full-text screening, Include/Exclude (40 reports)", c("Exclude", "Include"), matrix(c(17, 2, 3, 18), 2, byrow = TRUE))
ka_add("ka_paradox", "High agreement, low kappa: one decision dominates (100 records)", c("Exclude", "Include"), matrix(c(92, 3, 4, 1), 2, byrow = TRUE))

## ---------------- Statistics Lab: data visualisation (v1.56) ----------------
# Histogram breaks and counts: hist(plot = FALSE) with Sturges, Scott, Freedman-Diaconis or n requested bins (pretty());
# kernel density: bw.nrd0() and the Gaussian kernel sum mean(dnorm((x0 - x)/bw))/bw evaluated exactly;
# Q-Q plot: qnorm(ppoints(n)) and qqline(); fitted line: lm() with predict(interval = "confidence");
# correlation matrix: cor.test() for every pair (Spearman with exact = FALSE), p.adjust(); line-graph summaries;
# heatmap: scale() and hclust(dist()) leaf order and heights.
DVM <- "Statistics Lab: data visualisation"
set.seed(42); xl <- round(rlnorm(80, 2, 0.6), 2)
sl <- iris$Sepal.Length
for (cs in list(list("dv_hist_sturges_iris", "Histogram, Sturges rule - iris sepal length (n = 150, values on bin edges)", sl, "sturges", NULL),
                list("dv_hist_scott_ln", "Histogram, Scott rule - skewed sample (n = 80)", xl, "scott", NULL),
                list("dv_hist_fd_ln", "Histogram, Freedman-Diaconis rule - skewed sample (n = 80)", xl, "fd", NULL),
                list("dv_hist_fd_iris", "Histogram, Freedman-Diaconis rule - iris sepal length", sl, "fd", NULL),
                list("dv_hist_n12", "Histogram, 12 requested bins - skewed sample", xl, "n", 12))) {
  br <- switch(cs[[4]], sturges = "Sturges", scott = "Scott", fd = "FD", n = cs[[5]])
  h <- hist(cs[[3]], breaks = br, plot = FALSE)
  add(cs[[1]], DVM, cs[[2]], list(x = cs[[3]], rule = cs[[4]], n = cs[[5]]),
      list(breaks = h$breaks, counts = h$counts, density = h$density), "graphics::hist(plot = FALSE)")
}
pl <- iris$Petal.Length; at <- seq(1, 7, by = 0.75); bw <- bw.nrd0(pl)
add("dv_kde_iris", DVM, "Kernel density, bandwidth nrd0 - iris petal length", list(x = pl, at = at),
    list(bw = bw, dens = sapply(at, function(a) mean(dnorm((a - pl) / bw)) / bw)), "stats::bw.nrd0; Gaussian kernel sum")
qq_case <- function(id, label, y) { q <- qqnorm(y, plot.it = FALSE); yq <- quantile(y, c(0.25, 0.75)); xq <- qnorm(c(0.25, 0.75))
  sl <- diff(yq) / diff(xq); add(id, DVM, label, list(y = y), list(theo = sort(q$x), int = unname(yq[1] - sl * xq[1]), slope = unname(sl)), "stats::qqnorm, qqline") }
qq_case("dv_qq_n8", "Normal Q-Q plot, n = 8 (ppoints a = 3/8)", c(3.1, 2.4, 5.6, 4.4, 3.9, 6.1, 2.9, 4.8))
qq_case("dv_qq_n30", "Normal Q-Q plot, n = 30 (ppoints a = 1/2)", xl[1:30])
fit <- lm(dist ~ speed, data = cars); at2 <- c(4, 10, 15, 20, 25); pr <- predict(fit, data.frame(speed = at2), interval = "confidence")
add("dv_lm_cars", DVM, "Scatter plot fitted line with 95% confidence band - cars", list(x = cars$speed, y = cars$dist, at = at2),
    list(a = unname(coef(fit)[1]), b = unname(coef(fit)[2]), r2 = summary(fit)$r.squared, p = summary(fit)$coefficients[2, 4],
         fit = unname(pr[, 1]), lwr = unname(pr[, 2]), upr = unname(pr[, 3])), "stats::lm, predict(interval = \"confidence\")")
cor_case <- function(id, label, D, method, adjust) { k <- ncol(D); r <- p <- c()
  for (i in 1:(k - 1)) for (j in (i + 1):k) { ok <- complete.cases(D[, i], D[, j])
    tt <- suppressWarnings(cor.test(D[ok, i], D[ok, j], method = method, exact = FALSE)); r <- c(r, unname(tt$estimate)); p <- c(p, tt$p.value) }
  add(id, DVM, label, list(cols = lapply(seq_len(k), function(i) D[, i]), method = method, adjust = adjust),
      list(r = r, p = p, padj = p.adjust(p, if (adjust == "bh") "BH" else adjust)), sprintf("stats::cor.test(method = \"%s\", exact = FALSE), p.adjust(\"%s\")", method, adjust)) }
cor_case("dv_cor_pearson_mtcars", "Correlation matrix, Pearson - mtcars (5 variables)", mtcars[, c("mpg", "disp", "hp", "wt", "qsec")], "pearson", "none")
cor_case("dv_cor_spearman_holm", "Correlation matrix, Spearman with Holm adjustment - mtcars (ties)", mtcars[, c("mpg", "disp", "hp", "wt", "qsec")], "spearman", "holm")
cor_case("dv_cor_pearson_na_bh", "Correlation matrix, Pearson, pairwise complete, BH adjustment - airquality (missing values)", airquality[, c("Ozone", "Solar.R", "Wind", "Temp")], "pearson", "bh")
cw <- split(ChickWeight$weight[ChickWeight$Time == 21], ChickWeight$Diet[ChickWeight$Time == 21])
add("dv_sum_chick", DVM, "Line graph summaries: mean, SD, SE, 95% CI - chick weight at day 21 by diet", list(groups = unname(lapply(cw, as.numeric))),
    list(mean = unname(sapply(cw, mean)), sd = unname(sapply(cw, sd)), se = unname(sapply(cw, function(v) sd(v) / sqrt(length(v)))),
         lo = unname(sapply(cw, function(v) mean(v) - qt(0.975, length(v) - 1) * sd(v) / sqrt(length(v)))),
         hi = unname(sapply(cw, function(v) mean(v) + qt(0.975, length(v) - 1) * sd(v) / sqrt(length(v))))), "base R: mean, sd, qt")
M <- as.matrix(USArrests[1:6, ]); Ml <- lapply(seq_len(nrow(M)), function(i) unname(M[i, ]))
add("dv_scale_rows", DVM, "Heatmap scaling by rows (z-scores) - USArrests", list(M = Ml, by = "row"), list(z = as.vector(t(t(scale(t(M)))))), "base::scale (rows)")
add("dv_scale_cols", DVM, "Heatmap scaling by columns (z-scores) - USArrests", list(M = Ml, by = "col"), list(z = as.vector(t(scale(M)))), "base::scale (columns)")
Z <- scale(as.matrix(USArrests[1:12, ])); Zl <- lapply(seq_len(nrow(Z)), function(i) unname(Z[i, ]))
for (m in c("complete", "average")) { hc <- hclust(dist(Z), method = m)
  add(paste0("dv_hclust_", m), DVM, sprintf("Heatmap row clustering, %s linkage - USArrests (12 states, scaled)", m),
      list(M = Zl, method = m), list(order = hc$order, height = hc$height), sprintf("stats::hclust(dist(), method = \"%s\")", m)) }
for (cs in list(list("dv_pretty_a", 0.137, 9.86, 5), list("dv_pretty_b", -3.2, 47, 7), list("dv_pretty_c", 1001, 1009, 5)))
  add(cs[[1]], DVM, sprintf("Axis ticks: pretty(c(%s, %s), n = %s)", cs[[2]], cs[[3]], cs[[4]]), list(lo = cs[[2]], hi = cs[[3]], n = cs[[4]]),
      list(at = pretty(c(cs[[2]], cs[[3]]), cs[[4]])), "base::pretty")

## ---- Added analyses (v1.71): distance sampling and behaviour ----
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
ds_line <- read.csv(text = "Transect,Length_km,Distance_m,Group_size
T01,2,9,3
T01,2,33,1
T02,2,4,7
T02,2,19,8
T03,2.5,50,3
T03,2.5,27,5
T03,2.5,79,2
T03,2.5,6,2
T03,2.5,38,3
T04,3,66,4
T04,3,17,4
T04,3,11,5
T04,3,39,2
T04,3,40,5
T04,3,63,3
T05,2,43,3
T05,2,67,5
T05,2,125,2
T05,2,8,4
T05,2,34,3
T05,2,47,5
T05,2,3,5
T05,2,28,2
T05,2,46,2
T05,2,47,8
T05,2,6,4
T05,2,18,2
T06,2.5,15,5
T06,2.5,51,3
T06,2.5,11,2
T06,2.5,43,2
T06,2.5,49,4
T06,2.5,98,5
T06,2.5,38,3
T06,2.5,39,5
T06,2.5,10,2
T06,2.5,13,4
T06,2.5,9,4
T07,3,18,2
T07,3,72,3
T07,3,19,3
T07,3,22,7
T07,3,51,4
T07,3,68,3
T07,3,27,3
T07,3,32,1
T07,3,1,4
T08,2,88,5
T08,2,44,4
T08,2,9,4
T08,2,4,3
T08,2,8,1
T08,2,26,3
T08,2,31,4
T08,2,81,4
T08,2,12,2
T09,2.5,57,2
T09,2.5,38,6
T09,2.5,34,5
T09,2.5,71,8
T09,2.5,34,4
T09,2.5,22,5
T09,2.5,30,3
T09,2.5,72,4
T09,2.5,56,4
T09,2.5,89,2
T10,2,35,4
T10,2,58,5
T10,2,22,4
T10,2,83,3
T11,3,9,4
T11,3,10,4
T11,3,74,6
T11,3,5,7
T11,3,53,2
T11,3,41,4
T12,2,45,4
T12,2,41,1
T12,2,10,2
T12,2,17,1
T12,2,89,4
T12,2,43,5
T12,2,98,7")
ds_point <- read.csv(text = "Point,Visits,Distance_m
P01,2,53
P01,2,32
P02,2,62
P03,2,24
P03,2,52
P03,2,18
P03,2,12
P03,2,63
P04,2,51
P05,2,40
P05,2,91
P05,2,15
P05,2,20
P05,2,46
P06,2,48
P06,2,63
P07,2,21
P07,2,83
P08,2,7
P08,2,32
P08,2,65
P09,2,20
P09,2,42
P10,2,30
P10,2,47
P10,2,40
P10,2,87
P10,2,60
P11,2,76
P11,2,43
P11,2,16
P11,2,57
P12,2,29
P12,2,24
P12,2,39
P13,2,31
P13,2,22
P13,2,35
P13,2,78
P13,2,34
P13,2,59
P13,2,42
P14,2,44
P14,2,38
P14,2,37
P15,2,58
P15,2,64
P15,2,28
P15,2,16
P15,2,91
P15,2,40
P16,2,7
P16,2,51
P17,2,16
P17,2,38
P17,2,69
P18,2,20
P18,2,70
P18,2,54
P19,2,50
P19,2,57
P20,2,
P21,2,51
P21,2,40
P21,2,41
P21,2,10
P22,2,
P23,2,80
P23,2,85
P23,2,48
P23,2,84
P23,2,52
P23,2,25
P23,2,9
P24,2,20
P25,2,48
P25,2,6
P26,2,6
P26,2,79
P26,2,18
P26,2,94
P26,2,25
P26,2,33
P27,2,52
P27,2,52
P27,2,73
P27,2,23
P28,2,30
P28,2,32
P29,2,45
P30,2,84")
KN <- c(hn = "half-normal", hr = "hazard-rate", unif = "uniform + cosine")
for (kk in c("hn", "hr")) { i <- ds_in(ds_line, 120, FALSE, TRUE); add(paste0("c71_ds_line_", kk), MDS, paste0("Line transects, ", KN[[kk]], " - 82 groups of deer on 12 transects"), c(list(w = 120, key = kk, point = FALSE, k = 9), i), ds_ref(i$x, 120, kk, FALSE, i$L, i$n, i$s, 9), SRCD) }
for (kk in names(KN)) { i <- ds_in(ds_point, 90, TRUE, FALSE); add(paste0("c71_ds_point_", kk), MDS, paste0("Point transects, ", KN[[kk]], " - 86 birds at 30 points"), c(list(w = 90, key = kk, point = TRUE, k = 9), i), ds_ref(i$x, 90, kk, TRUE, i$L, i$n, i$s, 9), SRCD) }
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
bh_lang <- setNames(read.csv(text = "Observation,Subject,Group,Behaviour,Start_s,End_s
Obs1,F1,Forest,Feeding,0,113
Obs1,F1,Forest,Vigilant,113,135
Obs1,F1,Forest,Resting,135,334
Obs1,F1,Forest,Moving,334,344
Obs1,F1,Forest,Feeding,344,386
Obs1,F1,Forest,Vigilant,386,390
Obs1,F1,Forest,Moving,390,410
Obs1,F1,Forest,Feeding,410,502
Obs1,F1,Forest,Resting,502,524
Obs1,F1,Forest,Call,511,
Obs1,F1,Forest,Feeding,524,716
Obs1,F1,Forest,Resting,716,822
Obs1,F1,Forest,Grooming,822,900
Obs1,F1,Forest,Call,856,
Obs2,F2,Forest,Feeding,0,279
Obs2,F2,Forest,Moving,279,305
Obs2,F2,Forest,Call,292,
Obs2,F2,Forest,Feeding,305,323
Obs2,F2,Forest,Vigilant,323,333
Obs2,F2,Forest,Moving,333,390
Obs2,F2,Forest,Feeding,390,565
Obs2,F2,Forest,Moving,565,571
Obs2,F2,Forest,Feeding,571,735
Obs2,F2,Forest,Grooming,735,794
Obs2,F2,Forest,Resting,794,851
Obs2,F2,Forest,Feeding,851,900
Obs3,F3,Forest,Moving,0,13
Obs3,F3,Forest,Call,4,
Obs3,F3,Forest,Feeding,13,71
Obs3,F3,Forest,Moving,71,113
Obs3,F3,Forest,Vigilant,113,143
Obs3,F3,Forest,Moving,143,187
Obs3,F3,Forest,Feeding,187,272
Obs3,F3,Forest,Moving,272,323
Obs3,F3,Forest,Grooming,323,407
Obs3,F3,Forest,Moving,407,481
Obs3,F3,Forest,Feeding,481,570
Obs3,F3,Forest,Moving,570,582
Obs3,F3,Forest,Feeding,582,598
Obs3,F3,Forest,Resting,598,612
Obs3,F3,Forest,Grooming,612,705
Obs3,F3,Forest,Resting,705,900
Obs4,F4,Forest,Moving,0,22
Obs4,F4,Forest,Resting,22,60
Obs4,F4,Forest,Feeding,60,107
Obs4,F4,Forest,Resting,107,245
Obs4,F4,Forest,Call,191,
Obs4,F4,Forest,Feeding,245,282
Obs4,F4,Forest,Resting,282,455
Obs4,F4,Forest,Grooming,455,682
Obs4,F4,Forest,Moving,682,725
Obs4,F4,Forest,Grooming,725,742
Obs4,F4,Forest,Resting,742,789
Obs4,F4,Forest,Call,781,
Obs4,F4,Forest,Feeding,789,857
Obs4,F4,Forest,Resting,857,877
Obs4,F4,Forest,Grooming,877,900
Obs5,F5,Forest,Resting,0,32
Obs5,F5,Forest,Grooming,32,57
Obs5,F5,Forest,Resting,57,335
Obs5,F5,Forest,Feeding,335,414
Obs5,F5,Forest,Moving,414,432
Obs5,F5,Forest,Resting,432,445
Obs5,F5,Forest,Moving,445,457
Obs5,F5,Forest,Resting,457,549
Obs5,F5,Forest,Vigilant,549,554
Obs5,F5,Forest,Grooming,554,594
Obs5,F5,Forest,Feeding,594,655
Obs5,F5,Forest,Moving,655,705
Obs5,F5,Forest,Feeding,705,900
Obs6,F6,Forest,Moving,0,11
Obs6,F6,Forest,Resting,11,18
Obs6,F6,Forest,Grooming,18,77
Obs6,F6,Forest,Vigilant,77,96
Obs6,F6,Forest,Resting,96,234
Obs6,F6,Forest,Moving,234,264
Obs6,F6,Forest,Call,261,
Obs6,F6,Forest,Feeding,264,387
Obs6,F6,Forest,Resting,387,455
Obs6,F6,Forest,Moving,455,492
Obs6,F6,Forest,Resting,492,599
Obs6,F6,Forest,Feeding,599,669
Obs6,F6,Forest,Moving,669,711
Obs6,F6,Forest,Resting,711,832
Obs6,F6,Forest,Feeding,832,900
Obs7,T1,Town,Grooming,0,36
Obs7,T1,Town,Resting,36,290
Obs7,T1,Town,Grooming,290,355
Obs7,T1,Town,Resting,355,494
Obs7,T1,Town,Moving,494,499
Obs7,T1,Town,Vigilant,499,518
Obs7,T1,Town,Feeding,518,532
Obs7,T1,Town,Vigilant,532,580
Obs7,T1,Town,Resting,580,609
Obs7,T1,Town,Grooming,609,657
Obs7,T1,Town,Resting,657,735
Obs7,T1,Town,Grooming,735,796
Obs7,T1,Town,Feeding,796,801
Obs7,T1,Town,Resting,801,900
Obs8,T2,Town,Resting,0,76
Obs8,T2,Town,Vigilant,76,100
Obs8,T2,Town,Grooming,100,136
Obs8,T2,Town,Resting,136,304
Obs8,T2,Town,Grooming,304,316
Obs8,T2,Town,Vigilant,316,407
Obs8,T2,Town,Moving,407,421
Obs8,T2,Town,Feeding,421,460
Obs8,T2,Town,Moving,460,488
Obs8,T2,Town,Resting,488,518
Obs8,T2,Town,Grooming,518,542
Obs8,T2,Town,Resting,542,551
Obs8,T2,Town,Moving,551,565
Obs8,T2,Town,Vigilant,565,588
Obs8,T2,Town,Call,576,
Obs8,T2,Town,Resting,588,626
Obs8,T2,Town,Vigilant,626,675
Obs8,T2,Town,Moving,675,743
Obs8,T2,Town,Feeding,743,803
Obs8,T2,Town,Moving,803,818
Obs8,T2,Town,Feeding,818,882
Obs8,T2,Town,Moving,882,900
Obs9,T3,Town,Resting,0,117
Obs9,T3,Town,Feeding,117,246
Obs9,T3,Town,Vigilant,246,277
Obs9,T3,Town,Grooming,277,332
Obs9,T3,Town,Call,327,
Obs9,T3,Town,Feeding,332,417
Obs9,T3,Town,Grooming,417,508
Obs9,T3,Town,Resting,508,538
Obs9,T3,Town,Grooming,538,560
Obs9,T3,Town,Moving,560,601
Obs9,T3,Town,Call,576,
Obs9,T3,Town,Feeding,601,663
Obs9,T3,Town,Vigilant,663,691
Obs9,T3,Town,Call,671,
Obs9,T3,Town,Feeding,691,868
Obs9,T3,Town,Vigilant,868,884
Obs9,T3,Town,Moving,884,900
Obs9,T3,Town,Call,888,
Obs10,T4,Town,Grooming,0,69
Obs10,T4,Town,Vigilant,69,116
Obs10,T4,Town,Feeding,116,224
Obs10,T4,Town,Call,167,
Obs10,T4,Town,Vigilant,224,323
Obs10,T4,Town,Moving,323,372
Obs10,T4,Town,Resting,372,478
Obs10,T4,Town,Vigilant,478,512
Obs10,T4,Town,Moving,512,533
Obs10,T4,Town,Resting,533,629
Obs10,T4,Town,Feeding,629,712
Obs10,T4,Town,Vigilant,712,826
Obs10,T4,Town,Grooming,826,883
Obs10,T4,Town,Resting,883,900
Obs11,T5,Town,Moving,0,49
Obs11,T5,Town,Vigilant,49,58
Obs11,T5,Town,Moving,58,85
Obs11,T5,Town,Feeding,85,125
Obs11,T5,Town,Call,88,
Obs11,T5,Town,Grooming,125,227
Obs11,T5,Town,Resting,227,231
Obs11,T5,Town,Moving,231,236
Obs11,T5,Town,Feeding,236,294
Obs11,T5,Town,Resting,294,378
Obs11,T5,Town,Feeding,378,504
Obs11,T5,Town,Moving,504,522
Obs11,T5,Town,Vigilant,522,551
Obs11,T5,Town,Moving,551,573
Obs11,T5,Town,Resting,573,659
Obs11,T5,Town,Moving,659,667
Obs11,T5,Town,Feeding,667,717
Obs11,T5,Town,Vigilant,717,800
Obs11,T5,Town,Feeding,800,850
Obs11,T5,Town,Resting,850,900
Obs12,T6,Town,Feeding,0,20
Obs12,T6,Town,Vigilant,20,55
Obs12,T6,Town,Feeding,55,60
Obs12,T6,Town,Vigilant,60,91
Obs12,T6,Town,Moving,91,103
Obs12,T6,Town,Grooming,103,269
Obs12,T6,Town,Call,241,
Obs12,T6,Town,Vigilant,269,402
Obs12,T6,Town,Moving,402,482
Obs12,T6,Town,Call,447,
Obs12,T6,Town,Resting,482,537
Obs12,T6,Town,Feeding,537,581
Obs12,T6,Town,Resting,581,744
Obs12,T6,Town,Call,703,
Obs12,T6,Town,Vigilant,744,817
Obs12,T6,Town,Call,761,
Obs12,T6,Town,Feeding,817,890
Obs12,T6,Town,Moving,890,894
Obs12,T6,Town,Resting,894,900"), c("obs", "sub", "g", "b", "s", "e"))
add("c71_bh_langur", MBH, "Time budget of 12 langurs in two troops, exact rank-sum tests with Holm", bh_inp(bh_lang), bh_budget(bh_lang, 3600), "base R: tapply, qt, combn (exact rank-sum), p.adjust")
bh_N <- bh_trans(bh_lang[!is.na(bh_lang$e), ])
add("c71_sq_langur", MBH, "Transitions between five behaviours, quasi-independence", c(bh_inp(bh_lang), list(fromRecords = TRUE)), c(list(sq_n = as.vector(bh_N)), bh_quasi(bh_N)), "loglin(start = 1 - diag), glm(poisson), rstandard(type = \"pearson\")")

## ---- Added analyses (v1.72): repeated counts and functional diversity ----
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
tu_y <- as.matrix(read.csv(text = "Site, Visit 1, Visit 2, Visit 3, Visit 4\nPond 1, 0, 0, 2, 1\nPond 2, 1, 3, 3, 2\nPond 3, 1, 1, 2, 1\nPond 4, 0, 1, 0, 0\nPond 5, 2, 1, 1, 2\nPond 6, 1, 2, , 3\nPond 7, 0, 2, 1, 2\nPond 8, 6, 6, 5, 6\nPond 9, 0, 1, 0, 2\nPond 10, 3, 3, 3, 3\nPond 11, 2, 2, 4, 3\nPond 12, 0, 1, 1, 1\nPond 13, 0, 1, 2, 0\nPond 14, 3, 5, 4, 4\nPond 15, 0, 0, 0, 0\nPond 16, 0, , 2, 0\nPond 17, 0, 0, 3, 2\nPond 18, 3, 4, 1, 0\nPond 19, 0, 2, 4, 1\nPond 20, 2, 0, 1, 2\nPond 21, 2, 0, 2, 2\nPond 22, 0, 1, 0, 2\nPond 23, 2, 1, 2, \nPond 24, 1, 3, 2, 3\nPond 25, 1, 2, 0, 4\nPond 26, 2, 1, 0, 1\nPond 27, , 0, 0, 0\nPond 28, 0, 2, 1, 1\nPond 29, 0, 0, 0, 1\nPond 30, , 0, 0, 1\nPond 31, 3, 1, 3, 3\nPond 32, , 0, 1, 0\nPond 33, 10, 15, 2, 10\nPond 34, 1, 3, 0, 4\nPond 35, 3, 2, 1, 3\nPond 36, 1, 1, 0, 0\nPond 37, 1, 2, 1, 2\nPond 38, 5, 1, 2, 2\nPond 39, 6, 16, 9, 10\nPond 40, 0, 0, 0, 0", row.names = 1, strip.white = TRUE)); tu_a <- read.csv(text = "Site, Pond_area_ha\nPond 1, 0.8\nPond 2, 1.47\nPond 3, 1.09\nPond 4, 0.46\nPond 5, 1.28\nPond 6, 0.96\nPond 7, 0.47\nPond 8, 2.15\nPond 9, 0.61\nPond 10, 0.4\nPond 11, 2.15\nPond 12, 0.43\nPond 13, 0.79\nPond 14, 1.54\nPond 15, 0.61\nPond 16, 0.54\nPond 17, 0.93\nPond 18, 1.08\nPond 19, 1\nPond 20, 0.44\nPond 21, 0.63\nPond 22, 0.46\nPond 23, 1.15\nPond 24, 1.99\nPond 25, 1.5\nPond 26, 0.71\nPond 27, 0.26\nPond 28, 1.18\nPond 29, 0.41\nPond 30, 0.38\nPond 31, 0.85\nPond 32, 0.39\nPond 33, 2.34\nPond 34, 1.49\nPond 35, 0.73\nPond 36, 0.67\nPond 37, 0.38\nPond 38, 1.69\nPond 39, 2.49\nPond 40, 0.08", row.names = 1)[[1]]; tu_t <- as.matrix(read.csv(text = "Site, Visit 1, Visit 2, Visit 3, Visit 4\nPond 1, 21.6, 18.3, 24.4, 24.8\nPond 2, 22.4, 28.7, 26.4, 27.4\nPond 3, 24.4, 23.3, 17.6, 23.5\nPond 4, 24.9, 21.9, 22.9, 23\nPond 5, 21.5, 23.5, 24.9, 25.2\nPond 6, 21.1, 25.8, 23.5, 30.8\nPond 7, 20.9, 26.9, 23.7, 20.9\nPond 8, 26.6, 24.6, 25, 23.1\nPond 9, 20.9, 27.2, 27.7, 23.8\nPond 10, 28, 24.8, 24.2, 26.7\nPond 11, 25, 24.8, 24.9, 21.9\nPond 12, 21.2, 26.3, 20.5, 27.8\nPond 13, 21.7, 23.3, 23.2, 21\nPond 14, 24.6, 26, 27.4, 20.1\nPond 15, 25, 26.8, 18.8, 19.9\nPond 16, 17.2, 20.3, 23.2, 32.6\nPond 17, 20.7, 17.9, 26.3, 26.2\nPond 18, 26.4, 27.3, 20.4, 23.7\nPond 19, 21.9, 22, 25.9, 26.6\nPond 20, 24.7, 23.2, 20.2, 28.4\nPond 21, 23.2, 18.6, 17.1, 22.9\nPond 22, 21.5, 28, 23.6, 25.6\nPond 23, 23.8, 21, 20.6, 25.8\nPond 24, 20.9, 20.7, 27.5, 26.1\nPond 25, 25.8, 25.3, 18.6, 25\nPond 26, 27.2, 29.7, 20.2, 24.4\nPond 27, 24.5, 25.4, 25.5, 25.5\nPond 28, 22.5, 26.5, 22.5, 20.7\nPond 29, 21.1, 21.9, 27.8, 27.3\nPond 30, 22.2, 21.4, 27.3, 26\nPond 31, 27.2, 19, 25, 21.5\nPond 32, 21.6, 20.1, 21.5, 22.9\nPond 33, 25.4, 29.9, 18.8, 23.5\nPond 34, 21.9, 24.5, 22.2, 24\nPond 35, 27.8, 24.3, 22.6, 23.4\nPond 36, 21.1, 28.3, 22.8, 21.1\nPond 37, 29.3, 29, 23.7, 23.5\nPond 38, 29.8, 22, 26.1, 26.2\nPond 39, 22.2, 28.9, 24, 22.1\nPond 40, 22.8, 28.5, 22.5, 21.7", row.names = 1))
nm_case <- function(id, label, y, xl = NULL, xp = NULL, nb = FALSE) add(id, MNM, label, list(y = nm_rows(y), lam = xl, obs = if (is.null(xp)) NULL else nm_rows(xp), mix = if (nb) "NB" else "P"), nm_ref(y, if (is.null(xl)) NULL else nm_z(xl), if (is.null(xp)) NULL else nm_z(xp), nb), SNM)
nm_case("c72_nm_const", "Turtles at 40 ponds, constant abundance and detection, Poisson", tu_y)
nm_case("c72_nm_cov", "Turtles at 40 ponds, abundance with pond area and detection with water temperature", tu_y, tu_a, tu_t)
set.seed(7241); nb_N <- rnbinom(60, mu = 6, size = 1.2); nb_y <- matrix(rbinom(300, nb_N, 0.45), 60)
nm_case("c72_nm_nb", "Counts that vary more than a Poisson distribution allows: negative binomial", nb_y, nb = TRUE)
fd_get <- function(tr, com) { x <- read.csv(text = tr, row.names = 1, strip.white = TRUE, stringsAsFactors = FALSE); a <- read.csv(text = com, row.names = 1, strip.white = TRUE); k <- colSums(a) > 0; list(x = x[k, , drop = FALSE], a = a[, k]) }
fd1 <- fd_get("Species, Length_cm, Depth_ratio, Diet, Zone, Air_breathing\nBarb, 12, 0.34, plants, middle, no\nCarp, 45, 0.32, plants, bottom, no\nCatfish, 60, 0.18, animals, bottom, yes\nEel, 70, 0.07, animals, bottom, yes\nFeatherback, 75, 0.27, animals, middle, yes\nGarfish, 35, 0.09, animals, surface, no\nGlassfish, 7, 0.4, plankton, middle, no\nGoby, 8, 0.18, invertebrates, bottom, no\nGourami, 9, 0.46, plants, surface, yes\nHalfbeak, 14, 0.1, invertebrates, surface, no\nLoach, 9, 0.15, invertebrates, bottom, no\nMinnow, 6, 0.26, plankton, surface, no\nMurrel, 55, 0.19, animals, middle, yes\nPerch, 16, 0.38, invertebrates, middle, yes", "Site, Barb, Carp, Catfish, Eel, Featherback, Garfish, Glassfish, Goby, Gourami, Halfbeak, Loach, Minnow, Murrel, Perch\nUpstream 1, 29, 0, 0, 0, 0, 0, 1, 15, 0, 2, 4, 7, 0, 1\nUpstream 2, 11, 0, 1, 0, 0, 1, 0, 19, 0, 0, 3, 24, 0, 1\nUpstream 3, 3, 5, 1, 0, 0, 1, 0, 0, 0, 0, 11, 9, 0, 0\nMiddle 1, 3, 9, 2, 0, 0, 0, 4, 5, 0, 1, 3, 18, 2, 5\nMiddle 2, 16, 3, 6, 1, 0, 11, 6, 5, 2, 0, 2, 3, 1, 5\nMiddle 3, 12, 18, 3, 1, 0, 3, 0, 2, 1, 3, 2, 20, 0, 0\nPool 1, 5, 3, 5, 1, 0, 0, 2, 1, 5, 0, 0, 2, 0, 3\nPool 2, 0, 2, 3, 0, 7, 0, 0, 1, 8, 0, 2, 0, 16, 1\nPool 3, 0, 4, 1, 1, 6, 1, 1, 4, 5, 0, 0, 0, 9, 4"); fd2 <- fd_get("Species, Height_cm, SLA, Seed_mass_mg\nBluestem, 80, 17, 1.6\nButtercup, 30, 23, 1.9\nClover, 18, 26, 0.7\nDaisy, 9, 21, 0.1\nFescue, 28, 13, 0.4\nKnapweed, 55, 19, 2.1\nOrchid, 22, 20, 0.01\nPlantain, 14, 24, 1.2\nRyegrass, 45, 28, 2\nSedge, 24, 15, 1.1\nSorrel, 38, 27, 0.8\nVetch, 40, 25, 14\nYarrow, 35, 16, 0.15", "Site, Bluestem, Buttercup, Clover, Daisy, Fescue, Knapweed, Orchid, Plantain, Ryegrass, Sedge, Sorrel, Vetch, Yarrow\nHay 1, 15, 10, 7, 0, 7, 23, 0, 1, 15, 0, 0, 1, 2\nHay 2, 5, 0, 0, 0, 3, 3, 1, 6, 5, 0, 3, 5, 4\nHay 3, 11, 2, 0, 0, 27, 2, 0, 0, 36, 3, 5, 0, 19\nHay 4, 17, 5, 0, 0, 1, 39, 2, 0, 20, 0, 3, 11, 0\nPasture 1, 0, 3, 30, 5, 24, 2, 13, 27, 1, 1, 4, 0, 7\nPasture 2, 3, 1, 42, 2, 3, 0, 0, 26, 1, 3, 0, 5, 3\nPasture 3, 2, 9, 0, 32, 9, 0, 0, 1, 10, 5, 2, 1, 1\nPasture 4, 0, 0, 50, 13, 2, 3, 1, 9, 0, 4, 4, 1, 9")
add("c72_fd_fish", MFD, "River fish: numeric traits and traits in words (Gower distance, square-root correction)", fd_inp(fd1$x, fd1$a), fd_ref(fd1$x, fd1$a), SFD)
add("c72_fd_meadow", MFD, "Meadow plants: three numeric traits (standardised Euclidean distance)", fd_inp(fd2$x, fd2$a), fd_ref(fd2$x, fd2$a), SFD)

## ---- Added analyses (v1.73): matrix population models, functional response, interaction networks ----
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
mp_get <- function(t) unname(as.matrix(read.csv(text = t, row.names = 1, strip.white = TRUE)))
mp_t <- mp_get("From, Hatchlings, Small juveniles, Large juveniles, Subadults, First breeders, Next year, Mature\nHatchlings, 0, 0, 0, 0, 127, 4, 80\nSmall juveniles, 0.6747, 0.737, 0, 0, 0, 0, 0\nLarge juveniles, 0, 0.0486, 0.661, 0, 0, 0, 0\nSubadults, 0, 0, 0.0147, 0.6907, 0, 0, 0\nFirst breeders, 0, 0, 0, 0.0518, 0, 0, 0\nNext year, 0, 0, 0, 0, 0.8091, 0, 0\nMature, 0, 0, 0, 0, 0, 0.8091, 0.8089"); add("c73_mp_turtle", MMP, "Loggerhead turtle, 7 stages (Crouse, Crowder & Caswell 1987)", list(A = mp_rows(mp_t)), mp_ref(mp_t), SMP)
mp_h <- lapply(c("From, Seedling, Rosette, Flowering\nSeedling, 0, 0, 3.1\nRosette, 0.34, 0.52, 0.05\nFlowering, 0.02, 0.21, 0.44", "From, Seedling, Rosette, Flowering\nSeedling, 0, 0, 1.6\nRosette, 0.21, 0.44, 0.04\nFlowering, 0.01, 0.12, 0.35", "From, Seedling, Rosette, Flowering\nSeedling, 0, 0, 4.2\nRosette, 0.41, 0.57, 0.06\nFlowering, 0.03, 0.29, 0.52", "From, Seedling, Rosette, Flowering\nSeedling, 0, 0, 2.4\nRosette, 0.28, 0.5, 0.05\nFlowering, 0.01, 0.17, 0.41"), mp_get)
add("c73_mp_years", MMP, "Herb in four years: growth rate in a changing environment (Tuljapurkar)", list(years = lapply(mp_h, mp_rows)), mp_stoch(mp_h), "base R: eigen, cov; equal to popbio::stoch.growth.rate()$approx")
fr_d <- read.csv(text = "Prey_offered, Prey_eaten, Water\n2, 1, 15 C\n2, 1, 15 C\n2, 1, 15 C\n2, 1, 15 C\n2, 1, 15 C\n4, 1, 15 C\n4, 2, 15 C\n4, 4, 15 C\n4, 2, 15 C\n4, 2, 15 C\n8, 3, 15 C\n8, 4, 15 C\n8, 3, 15 C\n8, 3, 15 C\n8, 3, 15 C\n16, 6, 15 C\n16, 8, 15 C\n16, 9, 15 C\n16, 4, 15 C\n16, 6, 15 C\n30, 17, 15 C\n30, 11, 15 C\n30, 7, 15 C\n30, 8, 15 C\n30, 6, 15 C\n50, 16, 15 C\n50, 15, 15 C\n50, 18, 15 C\n50, 14, 15 C\n50, 11, 15 C\n80, 10, 15 C\n80, 17, 15 C\n80, 12, 15 C\n80, 13, 15 C\n80, 7, 15 C\n2, 2, 22 C\n2, 2, 22 C\n2, 1, 22 C\n2, 2, 22 C\n2, 2, 22 C\n4, 3, 22 C\n4, 3, 22 C\n4, 4, 22 C\n4, 3, 22 C\n4, 3, 22 C\n8, 8, 22 C\n8, 7, 22 C\n8, 6, 22 C\n8, 6, 22 C\n8, 5, 22 C\n16, 13, 22 C\n16, 11, 22 C\n16, 12, 22 C\n16, 11, 22 C\n16, 12, 22 C\n30, 21, 22 C\n30, 23, 22 C\n30, 11, 22 C\n30, 19, 22 C\n30, 18, 22 C\n50, 25, 22 C\n50, 25, 22 C\n50, 27, 22 C\n50, 26, 22 C\n50, 28, 22 C\n80, 28, 22 C\n80, 26, 22 C\n80, 24, 22 C\n80, 26, 22 C\n80, 40, 22 C", strip.white = TRUE); fr_g <- split(fr_d, fr_d$Water)
for (z in list(c("II", 1), c("III", 1), c("II", 2), c("I", 2))) { x <- fr_g[[as.integer(z[2])]]; add(paste0("c73_fr_", z[1], "_", z[2]), MFR, paste0("Perch feeding for 6 h at ", names(fr_g)[as.integer(z[2])], ", type ", z[1], ", food not replaced"), list(N = x$Prey_offered, e = x$Prey_eaten, type = z[1], T = 6), fr_ref(x$Prey_offered, x$Prey_eaten, z[1], FALSE, 6), SFR) }
set.seed(733); fr_N <- rep(c(5, 10, 20, 40, 80, 160), each = 4); fr_e <- rpois(24, 0.9 * fr_N * 2 / (1 + 0.9 * 0.05 * fr_N)); add("c73_fr_disc", MFR, "Food replaced as it is eaten: Holling disc equation, Poisson counts", list(N = fr_N, e = fr_e, type = "II", T = 2, rep = TRUE), fr_ref(fr_N, fr_e, "II", TRUE, 2), "Likelihood in base R (dpois, optim)")
add("c73_fr_shape", MFR, "Share eaten against food offered: linear and quadratic logistic regression", list(N = fr_d$Prey_offered, e = fr_d$Prey_eaten, shape = TRUE), fr_shape(fr_d$Prey_offered, fr_d$Prey_eaten), "glm(binomial), as frair::frair_test")
{ f <- lapply(fr_g, function(x) fr_ref(x$Prey_offered, x$Prey_eaten, "II", FALSE, 6)); a <- fr_ref(fr_d$Prey_offered, fr_d$Prey_eaten, "II", FALSE, 6); chi <- 2 * (f[[1]]$fr_ll + f[[2]]$fr_ll - a$fr_ll); ch <- sum(sapply(f, function(z) z$fr_chat) * 33) / 66
add("c73_fr_groups", MFR, "Two temperatures against one common curve", list(N = fr_d$Prey_offered, e = fr_d$Prey_eaten, g = fr_d$Water, type = "II", T = 6), list(fr_chi = chi, fr_p = pchisq(chi, 2, lower.tail = FALSE), fr_F = chi / 2 / ch, fr_pF = pf(chi / 2 / ch, 2, 66, lower.tail = FALSE)), "likelihood ratio and F tests from base R fits") }
ni_get <- function(t) as.matrix(read.csv(text = t, row.names = 1, strip.white = TRUE, check.names = FALSE))
ni_f <- ni_get("Bird, Fig, Banyan, Neem, Jamun, Sandalwood, Mistletoe, Lantana, Cinnamon, Date palm, Elaeocarpus\nBarbet, 9, 11, 1, 1, 1, 1, 0, 1, 1, 1\nBulbul, 6, 3, 14, 1, 4, 0, 11, 0, 0, 0\nHornbill, 13, 4, 0, 2, 0, 0, 0, 1, 0, 3\nMyna, 7, 7, 6, 2, 0, 0, 6, 0, 2, 0\nKoel, 3, 2, 2, 4, 0, 0, 0, 0, 1, 0\nPigeon, 6, 5, 0, 0, 0, 0, 0, 1, 0, 0\nOriole, 5, 1, 1, 1, 0, 0, 0, 0, 0, 0\nWhite-eye, 1, 0, 0, 0, 0, 0, 4, 0, 0, 0\nFlowerpecker, 0, 0, 0, 0, 0, 12, 0, 0, 0, 0"); ni_p <- ni_get("Host, Gill fluke, Anchor worm, Fish louse, White spot, Round worm, Tape worm, Leech, Eye fluke\nCarp, 9, 4, 11, 6, 0, 6, 2, 2\nCatla, 7, 7, 10, 3, 0, 1, 0, 2\nRohu, 11, 10, 11, 8, 0, 3, 0, 4\nCatfish, 0, 0, 0, 2, 11, 2, 7, 0\nMurrel, 0, 0, 2, 1, 13, 4, 7, 0\nTilapia, 1, 0, 5, 12, 0, 0, 0, 1\nEel, 0, 0, 0, 0, 5, 7, 9, 0\nBarb, 3, 0, 0, 0, 0, 0, 0, 0")
add("c73_ni_fruit", MNI, "Birds that eat fruits: 9 birds and 10 trees", list(W = mp_rows(ni_f)), ni_ref(ni_f), SNI)
add("c73_ni_parasites", MNI, "Fish and their parasites: 8 hosts and 8 parasites", list(W = mp_rows(ni_p)), ni_ref(ni_p), SNI)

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
bi_d <- read.csv(text = "Family, Hill stream, Village, Below the town drain, 12 km below\nHeptageniidae, 22, 4, 0, 0\nLeptophlebiidae, 15, 3, 0, 1\nPerlidae, 9, 0, 0, 0\nBaetidae, 31, 26, 0, 12\nCaenidae, 6, 9, 0, 4\nHydropsychidae, 18, 21, 0, 9\nPhilopotamidae, 7, 0, 0, 0\nPsephenidae, 5, 2, 0, 0\nElmidae, 8, 6, 0, 2\nGomphidae, 3, 4, 0, 1\nCoenagrionidae, 0, 7, 0, 6\nPalaemonidae, 2, 8, 0, 5\nGecarcinucidae, 3, 2, 0, 1\nViviparidae, 0, 11, 0, 7\nThiaridae, 0, 14, 2, 19\nLymnaeidae, 0, 3, 9, 8\nPhysidae, 0, 0, 16, 5\nGlossiphoniidae, 0, 1, 7, 3\nChironomidae, 6, 12, 148, 37\nSyrphidae, 0, 0, 12, 0\nTubificidae, 0, 2, 210, 21", strip.white = TRUE, check.names = FALSE); bi_v <- unname(as.matrix(bi_d[, -1]))
for (s in c("cpcb", "bmwp", "fbi")) add(paste0("c75_bi_", s), MBI, paste("A river with a town, 4 sites:", s), bi_in(bi_d$Family, bi_v, s), bi_ref(bi_d$Family, bi_v, s), SBI)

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
cv_p <- split(datasets::Puromycin, datasets::Puromycin$state)
add("c78_cv_mm_treated", MCV, "Puromycin: reaction rate in treated cells, Michaelis-Menten", cv_in(cv_p$treated$conc, cv_p$treated$rate, "mm"), cv_ref(cv_p$treated$conc, cv_p$treated$rate, "mm", cv_s(V = 200, K = .05)), SCV)
add("c78_cv_mm_untreated", MCV, "Puromycin: untreated cells, Michaelis-Menten, scatter in proportion to the rate", cv_in(cv_p$untreated$conc, cv_p$untreated$rate, "mm", err = "mult"), cv_ref(cv_p$untreated$conc, cv_p$untreated$rate, "mm", cv_s(V = 160, K = .05), err = "mult"), SCV)
add("c78_cv_hill", MCV, "Puromycin: treated cells, Hill equation", cv_in(cv_p$treated$conc, cv_p$treated$rate, "hill"), cv_ref(cv_p$treated$conc, cv_p$treated$rate, "hill", cv_s(V = 200, K = .05, n = 1)), SCV)
set.seed(7801); cv_S <- rep(c(.25, .5, 1, 2, 4, 8), 6); cv_I <- rep(rep(c(0, 2, 5), each = 6), 2); cv_e <- rnorm(36, 0, .8)
cv_y <- list(comp = 46 * cv_S / (.9 * (1 + cv_I / 1.8) + cv_S), noncomp = 46 * cv_S / ((.9 + cv_S) * (1 + cv_I / 4)), uncomp = 46 * cv_S / (.9 + cv_S * (1 + cv_I / 3)), mixed = 46 * cv_S / (.9 * (1 + cv_I / 1.2) + cv_S * (1 + cv_I / 6)))
cv_st <- list(comp = cv_s(V = 46, K = .9, Ki = 1.8), noncomp = cv_s(V = 46, K = .9, Ki = 4), uncomp = cv_s(V = 46, K = .9, Ki = 3), mixed = cv_s(V = 46, K = .9, Kc = 1.2, Ku = 6))
for (m in names(cv_y)) { y <- round(cv_y[[m]] + cv_e, 2); add(paste0("c78_cv_", m), MCV, paste("Enzyme with an inhibitor at three concentrations:", m, "inhibition"), cv_in(cv_S, y, m, cv_I), cv_ref(cv_S, y, m, cv_st[[m]], cv_I), SCV) }
set.seed(7802); cv_x <- rep(c(.5, 1, 2, 4, 8, 16, 32, 64), 2); y <- round(90 * cv_x / (3 + cv_x + cv_x^2 / 25) + rnorm(16), 2); add("c78_cv_subin", MCV, "Rate that falls at high concentrations: inhibition by the substrate", cv_in(cv_x, y, "subin"), cv_ref(cv_x, y, "subin", cv_s(V = 90, K = 3, Ks = 25)), SCV)
cv_o <- datasets::Orange; for (z in list(list("logis", cv_s(L = 190, k = .003, ti = 700)), list("gomp", cv_s(L = 200, k = .002, ti = 500)))) add(paste0("c78_cv_orange_", z[[1]]), MCV, paste("Circumference of orange trees with age:", z[[1]]), cv_in(cv_o$age, cv_o$circumference, z[[1]]), cv_ref(cv_o$age, cv_o$circumference, z[[1]], z[[2]]), SCV)
cv_l <- datasets::Loblolly[datasets::Loblolly$Seed == "301", ]; add("c78_cv_pine_vb", MCV, "Height of a loblolly pine with age: von Bertalanffy", cv_in(cv_l$age, cv_l$height, "vb"), cv_ref(cv_l$age, cv_l$height, "vb", cv_s(L = 100, k = .04, t0 = 0)), SCV)
set.seed(7803); cv_t <- rep(1:10, 2); y <- round(2500 * (1 - exp(-.35 * (cv_t - .1)))^3 * exp(rnorm(20, 0, .07)), 1); add("c78_cv_weight", MCV, "Weight with age, scatter in proportion to the weight: von Bertalanffy for weight", cv_in(cv_t, y, "vbw", err = "mult"), cv_ref(cv_t, y, "vbw", cv_s(L = 2500, k = .35, t0 = .1), err = "mult"), SCV)
{ d <- datasets::Puromycin; d$x <- d$conc; d$y <- d$rate; d$g <- as.integer(factor(d$state, unique(d$state))); s <- nls(y ~ V[g] * x / (K[g] + x), d, start = list(V = c(200, 160), K = c(.06, .05)), control = cv_ctl); o <- list(nls(y ~ V * x / (K + x), d, start = list(V = 180, K = .05), control = cv_ctl), nls(y ~ V * x / (K[g] + x), d, start = list(V = 180, K = c(.06, .05)), control = cv_ctl), nls(y ~ V[g] * x / (K + x), d, start = list(V = c(200, 160), K = .05), control = cv_ctl))
  a <- lapply(o, function(m) anova(m, s)); add("c78_cv_groups", MCV, "Puromycin: treated against untreated cells, the whole curve and each parameter", list(x = d$x, y = d$y, g = d$g, model = "mm"), list(cv_F = sapply(a, function(z) z$F[2]), cv_p = sapply(a, function(z) z$`Pr(>F)`[2])), "anova() of nested nls() fits") }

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
cox_add <- function(id, label, d, terms, ...) { a <- list(...); add(id, MCX, label, cox_in(d, terms, a$strata, a$who, a$curve), cox_ref(d, terms, a$strata, a$who, a$newdata, a$curve$at), SCX) }
cl <- na.omit(survival::lung[, c("time", "status", "age", "sex", "ph.ecog", "wt.loss")]); cl$status <- cl$status - 1; cl$ecog <- ifelse(cl$ph.ecog > 1, "poor", "good")
cox_add("c92_cox_lung", "Lung cancer: age, sex, state of health and weight loss", cl, list(age = "num", sex = c("fac", "1"), ecog = c("fac", "good"), wt.loss = "num"))
cox_add("c92_cox_strata", "Lung cancer: a separate baseline for each sex, with an expected curve", cl, list(age = "num", ecog = c("fac", "good")), strata = "sex", curve = list(x = c(50, 1), stratum = 0, at = c(100, 250, 500)), newdata = data.frame(age = 50, ecog = "poor", sex = 1))
cv <- survival::veteran; cox_add("c92_cox_veteran", "Veterans: four types of cells and the Karnofsky score; the hazards are not proportional", cv, list(celltype = c("fac", "squamous"), karno = "num"), curve = list(x = c(0, 1, 0, 60), at = c(20, 100, 300)), newdata = data.frame(celltype = "large", karno = 60))
ck <- survival::kidney; cox_add("c92_cox_repeated", "Kidney catheters: two infections of each patient, robust standard errors", ck, list(age = "num", sex = c("fac", "1"), disease = c("fac", "Other")), who = "id")
co <- data.frame(time = survival::ovarian$futime, status = survival::ovarian$fustat, age = survival::ovarian$age, rx = survival::ovarian$rx); cox_add("c92_cox_ovarian", "Ovarian cancer: age and treatment, 12 events", co, list(age = "num", rx = c("fac", "1")))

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
data(puechabonsp); hp <- lapply(split(as.data.frame(coordinates(puechabonsp$relocs)), puechabonsp$relocs$Name), function(d) unname(as.matrix(d)))
add("c93_home_boar", MHR, "Wild boar Chou: polygons, kernel areas, growth of the polygon", hr_in(hp$Chou, 150, 1.2, first = c(3, 10, 25, 40)), hr_ref(hp$Chou, 150, 1.2, first = c(3, 10, 25, 40)), SHR)
add("c93_home_boar2", MHR, "Wild boar Jean, with an own bandwidth of 150 m", hr_in(hp$Jean, 160, 1, h = 150), hr_ref(hp$Jean, 160, 1, h = 150), SHR)
add("c93_home_overlap", MHR, "Overlap of four wild boar, each with its own reference bandwidth", list(S = unname(hp), grid = 120, extent = 1), hr_lap(hp, 120, 1), SHR)
set.seed(9301); h2 <- round(rbind(cbind(rnorm(34, 512000, 180), rnorm(34, 2480000, 120)), cbind(rnorm(26, 513400, 140), rnorm(26, 2480900, 220))), 1)
add("c93_home_two", MHR, "Two centres of activity, UTM coordinates, a small bandwidth", hr_in(h2, 200, .8, h = 90, first = c(20, 40, 60)), hr_ref(h2, 200, .8, h = 90, first = c(20, 40, 60)), SHR)
hl <- data.frame(lat = c(22.42, 22.4312, 22.3987, 22.45, 22.41), lon = c(87.12, 87.1406, 87.0911, 87.2, 84.6)); hu <- sf::st_coordinates(sf::st_transform(sf::st_as_sf(hl, coords = c("lon", "lat"), crs = 4326), 32645))
add("c93_home_utm", MHR, "Latitude and longitude to UTM zone 45N", as.list(hl), list(hr_x = num(hu[, 1]), hr_y = num(hu[, 2]), hr_zone = 45), "sf::st_transform (PROJ), EPSG:4326 to EPSG:32645")
hd <- data.frame(lat = c(-16.8, -16.75, -16.9, -17.1), lon = c(179.95, -179.98, 179.7, -179.9)); hv <- sf::st_coordinates(sf::st_transform(sf::st_as_sf(hd, coords = c("lon", "lat"), crs = 4326), 32760))
add("c93_home_dateline", MHR, "Positions south of the equator on both sides of 180 degrees", as.list(hd), list(hr_x = num(hv[, 1]), hr_y = num(hv[, 2]), hr_zone = 60), "sf::st_transform (PROJ), EPSG:4326 to EPSG:32760")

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
set.seed(9401); pc <- round(coords(rMatClust(.05, 1.2, 8, win = owin(c(0, 20), c(0, 10)))), 3)
pp_case("c94_pp_cluster", "Clustered points in a plot of 20 x 10", pc, pp_box(20, 10), TRUE, 2.5)
ps <- lapply(1:19, function(i) round(coords(runifpoint(30, owin(c(0, 20), c(0, 10)))), 3)); pr <- round(coords(rSSI(1.6, 30, owin(c(0, 20), c(0, 10)))), 3)
pp_case("c94_pp_regular", "Evenly spaced points, with 19 given random patterns for the test", pr, pp_box(20, 10), TRUE, 2.5, sims = ps)
pl <- cbind(c(0, 30, 30, 12, 12, 0), c(0, 0, 10, 10, 25, 25)); po <- round(coords(runifpoint(60, owin(poly = list(x = pl[, 1], y = pl[, 2])))), 3)
pp_case("c94_pp_polygon", "Points in an L-shaped plot", po, pl, FALSE, 6)
set.seed(9402); sp <- round(cbind(runif(50, 0, 200), runif(50, 0, 160)), 1); sy <- round(sp[, 1] / 60 + sin(sp[, 2] / 30) + rnorm(50, 0, .5), 3)
reach <- max(apply(as.matrix(dist(sp)) + diag(1e9, 50), 1, min))
sa_case("c94_sa_distance", "Fifty places, neighbours within the smallest distance that gives everyone one", sp, sy, function(D) D <= reach * (1 + 1e-9), list(), 25, 4)
sa_case("c94_sa_nearest", "The same places, five nearest neighbours", sp, sy, function(D) D <= apply(D, 1, function(v) sort(v)[5]) * (1 + 1e-9), list(k = 5), 40, 3)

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
by_a <- c(42, 38, 51, 47, 35, 44, 49, 40, 46, 39); by_b <- c(31, 36, 28, 33, 40, 29, 34, 30, 37, 32)
by_t("by_t_clear", "Seedling height with two kinds of manure: a clear difference", by_a, by_b)
set.seed(2101); by_n1 <- round(rnorm(40, 20, 4), 1); by_n2 <- round(rnorm(45, 20.2, 4), 1)
by_t("by_t_none", "Two similar groups: evidence for no difference", by_n1, by_n2)
by_t("by_t_wide", "The same groups with a wide prior", by_n1, by_n2, r = 1)
by_t("by_t_up", "One direction: is the first group higher?", round(rnorm(18, 11, 2), 2), round(rnorm(21, 9.6, 2), 2), side = 1)
by_t("by_t_against", "One direction, against the data", by_a, by_b, side = -1)
by_t("by_t_paired", "Earthworms before and after mulching", c(14, 9, 22, 17, 11, 25, 8, 19, 13, 16), c(21, 12, 30, 19, 18, 33, 10, 27, 15, 24), paired = TRUE)
by_x <- c(26.1, 27.4, 28.0, 28.8, 29.5, 30.1, 30.6, 31.2, 31.9, 32.4, 33.0, 33.8); by_y <- c(18, 21, 19, 25, 24, 28, 27, 31, 29, 34, 33, 36)
by_cor("by_cor_strong", "Soil moisture and seedlings", by_x, by_y)
by_u <- round(rnorm(60, 50, 9), 1); by_v <- round(rnorm(60, 12, 3), 1)
by_cor("by_cor_none", "Two unrelated measurements, every correlation equally likely before", by_u, by_v, k = 1)
by_w <- round(.05 * by_u + rnorm(60, 10, 1.2), 2); by_cor("by_cor_narrow", "A weak relationship with a narrow prior", by_u, by_w, k = 1 / sqrt(27)); by_cor("by_cor_up", "Only positive correlations", by_u, by_w, side = 1); by_cor("by_cor_down", "Only negative correlations, against the data", by_u, by_w, side = -1)
by_prop("by_prop_half", "34 of 50, compared with one half", 34, 50, p0 = .5); by_prop("by_prop_prior", "Earlier data (12 of 30) as the prior", 34, 50, 13, 19)
by_prop2("by_prop_two", "Germination with and without smoke", 34, 50, 21, 50); by_prop2("by_prop_jeff", "Infected fish in two ponds, Jeffreys' prior", 9, 120, 4, 87, .5, .5)
by_my <- c(1.21, .33, .86, -.12, 1.45, .52, .97, .18); by_ms <- c(.31, .22, .4, .28, .45, .19, .35, .26)
by_meta("by_meta_hn", "Eight studies, half-normal prior of tau", by_my, by_ms); by_meta("by_meta_hc", "The same, half-Cauchy prior of tau and a normal prior of the mean", by_my, by_ms, "hc", .5, 1)
by_meta("by_meta_uni", "The same, uniform prior of tau", by_my, by_ms, "uni"); by_meta("by_meta_hn1", "The same, wide priors", by_my, by_ms, "hn", 1, 2)

out <- list(generated = format(Sys.time(), "%Y-%m-%d"), R = R.version.string,
            metafor = as.character(packageVersion("metafor")), vegan = as.character(packageVersion("vegan")), cases = cases)
writeLines(toJSON(out, auto_unbox = TRUE, digits = NA, na = "null", pretty = TRUE), "fieldclass_reference.json")
cat("Wrote", length(cases), "benchmark cases to fieldclass_reference.json\n")
