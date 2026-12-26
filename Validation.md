# Validation

FieldClass is checked against R (R 4.3.3; metafor, vegan, lme4, lmerTest, glmmTMB, performance, survival, MASS, car, emmeans, circular, pscl, unmarked and others).

- **2788 of 2788 reference values agree** with R (version 1.85), in **572 reference cases**. 260 of them are hard cases: missing values, ties, zeros, tiny and unbalanced samples, singular fits and inputs that must be refused.
- The check can be **re-run inside the app**: *Statistical Validation → Run all checks*. It runs on your own computer.
- **Every analysis exports an R script** that re-runs it and confirms that R gives the same numbers. GitHub Actions runs all the example scripts in R on every change.

## One path for every method
Since version 1.64, all statistical methods, now **80**, run through one entry point, the *engine contract* (`fcRun`). The page, its R script and the R validation all reach a method through this one call, so what is checked against R is exactly what you run. Each record in the [[Analysis history|Reproducibility and Analysis history]] names the methods it ran.

## Beyond the numbers
- **Method registry**: each of the 80 methods has a card with its specification, reference implementation, assumptions and how FieldClass handles them, its reference cases and hard cases.
- **Test guide**: the guided test choice is checked on 30 standard study designs.
- **Plausibility checks**: 46 checks flag results that are biologically or statistically implausible.

Details: [`validation/`](https://github.com/shripkj-stack/fieldclass/tree/main/validation) · [method list (METHODS.md)](https://github.com/shripkj-stack/fieldclass/blob/main/validation/METHODS.md) · [example R scripts](https://github.com/shripkj-stack/fieldclass/tree/main/examples/r-scripts).

## What has not been done yet
No method has had an independent review by another person yet. The [review packets](https://github.com/shripkj-stack/fieldclass/tree/main/validation/review-packets) for ten methods are ready, and reviewers are welcome: see [how to review](https://github.com/shripkj-stack/fieldclass/blob/main/validation/reviews/README.md). FieldClass shows on each result how far its method has been checked.

## Found a number that differs from R?
Please [open an issue](https://github.com/shripkj-stack/fieldclass/issues/new/choose) with the **Result differs from R** template. Export the analysis with **R script**, run it in R and attach the output.
