# Runs every R script that FieldClass exported for its examples (tests/features/examples.spec.mjs with FC_RSCRIPTS=<folder>)
# and checks that each one ends with every value matching the app.
# Usage: Rscript tools/run_rscripts.R <folder> [--require-all]
# --require-all (used in CI): a script whose packages are not installed fails instead of being skipped.
args <- commandArgs(trailingOnly = TRUE)
dir <- args[1]; require_all <- "--require-all" %in% args
idx <- list()
for (f in c("index.json", "review_index.json")) if (file.exists(file.path(dir, f))) idx <- c(idx, jsonlite::fromJSON(file.path(dir, f), simplifyVector = FALSE))
res <- data.frame(script = character(), result = character(), values = character(), stringsAsFactors = FALSE)
for (s in idx) {
  lab <- if (is.null(s$script)) s$dir else paste0(s$dir, "/", s$script)
  pk <- unlist(s$packages); miss <- pk[!vapply(pk, requireNamespace, logical(1), quietly = TRUE)]
  if (length(miss)) { res[nrow(res) + 1, ] <- list(lab, if (require_all) "FAIL" else "skipped", paste("not installed:", paste(miss, collapse = ", "))); next }
  wd <- file.path(dir, s$dir)
  # system2 runs in the current directory: run the script from its own folder
  out <- local({ old <- setwd(wd); on.exit(setwd(old)); suppressWarnings(system2(file.path(R.home("bin"), "Rscript"), c("--vanilla", if (is.null(s$script)) "analysis.R" else s$script), stdout = TRUE, stderr = TRUE, timeout = 600)) })
  status <- attr(out, "status"); if (is.null(status)) status <- 0
  writeLines(out, file.path(wd, paste0(if (is.null(s$script)) "analysis" else sub("[.]R$", "", s$script), "_output.txt")))
  nm <- sum(grepl(" MATCH$", out)); nd <- sum(grepl(" DIFFERS$", out))
  compare <- is.null(s$compare) || isTRUE(s$compare)
  ok <- status == 0 && nd == 0 && (nm > 0 || !compare)
  why <- if (status != 0) paste("R stopped:", tail(out[nzchar(out)], 1)) else if (nd) paste(nd, "of", nm + nd, "values differ") else if (!nm && compare) "no comparison values" else if (!nm) "ran without errors" else paste(nm, "values match")
  res[nrow(res) + 1, ] <- list(lab, if (ok) "pass" else "FAIL", why)
  if (!ok || !compare) { cat("\n----- ", lab, ": last lines of R output -----\n", sep = ""); writeLines(tail(out, 25)); cat("-----\n") }
}
print(res, row.names = FALSE)
md <- c("### R scripts exported by FieldClass, run in R", "", "| Script | Result | Values |", "|---|---|---|", sprintf("| %s | %s | %s |", res$script, res$result, res$values))
if (nzchar(Sys.getenv("GITHUB_STEP_SUMMARY"))) cat(md, sep = "\n", file = Sys.getenv("GITHUB_STEP_SUMMARY"), append = TRUE)
nf <- sum(res$result == "FAIL")
cat(sprintf("\n%d scripts: %d pass, %d skipped, %d fail.\n", nrow(res), sum(res$result == "pass"), sum(res$result == "skipped"), nf))
if (nf) quit(status = 1)
