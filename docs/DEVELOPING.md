# Developing FieldClass

FieldClass is delivered as one self-contained file, `fieldclass.html`, so that it runs offline from a double-click.
The code is kept in **`src/`** as ordinary files and `fieldclass.html` is **built** from them.

## The two rules

1. **Edit the files in `src/`, never `fieldclass.html` directly.**
2. **After editing, run `python tools/build.py`** and commit both the source change and the rebuilt `fieldclass.html`.

`python tools/build.py --check` fails if `fieldclass.html` is not exactly what `src/` builds, or if the R reference
data embedded in the app differ from `validation/`. The automated tests on GitHub run this check on every push.

## How the build works

`tools/manifest.txt` lists every source file in order. The build concatenates them byte for byte — nothing is
minified or rewritten, only the SHA-256 of the scripts is put into the security policy — so every line of `fieldclass.html` comes from exactly one source file, and
the browser runs the scripts in manifest order. Python 3 is all that is needed.

| Folder | What it holds |
|---|---|
| `src/page/` | The HTML around the scripts and styles: `<head>`, the app shell (sidebar, top bar), and the tags that open and close each script. |
| `src/css/` | `main.css` (layout and components) and `dark.css` (dark mode). Later features add their own CSS from JavaScript. |
| `src/js/<topic>/` | The scripts, in ten topic folders (`platform`, `research`, `meta-analysis`, `statistics`, `biology`, `data`, `dataviz`, `teaching`, `documents`, `validation`; see `src/js/README.md`). File names start with their place in the build order. |
| `src/js/<topic>/engine/` | Calculations only: functions and constants that use neither the page nor the workspace (v1.60). |
| `src/data/` | `r-reference-pack.js`: the R reference values and the R script that computes them, compressed; this is what goes into the app. `r-reference.json` and `r-reference-script.json` are readable copies for the tests. All three come from `validation/`; update them with `python tools/build.py --sync`. |
| `src/vendor/` | Bundled third-party engines (PDF.js, pdf-lib, SheetJS, OpenJPEG, Little CMS, JBIG2) as base64 — not edited by hand; each is recorded (version, licence, SHA-256) in `tools/vendor.json`, see `src/vendor/README.md`. |

## One definition per function

Until version 1.58 FieldClass grew in layers: a later file replaced an earlier function, or wrapped it
(`window.name = function () { … old.apply(…) … }`), so one function could have up to five versions in different files.
Versions 1.59 and 1.60 folded all of them: **every function is now defined exactly once**, and `cd tests && npm run checks`
(run by GitHub Actions) fails if a second definition, a wrapper or a reassignment (`name = function…`) appears.

### Adding to an existing function

When a new feature needs to add something to an earlier function — a card in Settings, a step when the sample
workspace loads, a button in the dataset editor — write the addition as its own function in the feature's file and
add one line that calls it to the earlier function:

```js
// src/js/platform/061-…js — the function lists its steps, in the order they run
function settings(){settingsBase();safetyCardFill();upSettingsCard();uaSettingsCard();fcStep('fcSampleSettingsCard');
  fcStep('pfSettingsCard');fcStep('fcEraseSettingsButton');fcStep('fcProtSettingsCard')}

// src/js/platform/1092-backup-status-recovery.js — the step lives with its feature
async function fcProtSettingsCard(){ … }
```

`fcStep(name, ...args)` (in `src/js/platform/000-start.js`) calls the named function if it exists, logs any error without
stopping the page, and returns the step's result, so a step can also return a value
(`return [...own, ...(fcStep('t153Resources') || [])]`) or change one (`h = fcStep('grResRowTools', m, h) ?? h`).
Where a function returns early, its main part is kept under a versioned name (`homeV145`, `abBackupNowV144`,
`abBackupNowV143`…) and the function itself is a short list: main part, then steps.

To find a function and see which steps it runs:

```bash
python tools/where.py datasetEditor     # where it is defined
grep -rn "fcStep('dvDatasetButton'" src  # which function runs a step
```

## Calculations are separate from the page

Each topic folder has an `engine/` subfolder holding its calculations: functions and constants that use neither the
page (`document`, dialogs, `content`…) nor the workspace (`state`, `save`…), only JavaScript and other engine files.
`npm run checks` fails if an engine file reaches outside, and then runs the whole R validation in Node from the engine
files alone (`tests/validate_node.mjs`) — so a calculation can be tested without a browser. When a calculation needs
something from the page, pass it in as an argument.

### The engine contract (v1.63)

A method on the engine contract is reached only through `fcRun(methodId, input, options)`
(`src/js/platform/engine/1120-engine-contract.js`). Its entry in `FC_ENGINES` names the engine functions it calls
(`fn`), the reference cases it answers for (`cases`), how to run it (`run`), the values compared with R (`values`) and
the standard fields (`std`: `n`, `estimate`, `ci`, `test`, `effect`). `fcRun` returns those fields with the method's id,
the engine's own result as `raw` (so pages show what they always showed) and `error` when the engine refuses.

Pages, the R-script export and the R validation (`valCompute`) all call `fcRun`, so the numbers checked against R come
from the path users run. Three checks hold this together: `tests/check_source.mjs` fails if code outside `engine/`
calls a contract method's engine functions directly; `tools/methods.py` fails if an engine's `cases` do not match its
method's reference cases exactly; and `tests/engine_contract.mjs` runs every engine on each of its reference cases and
checks the standard result. v1.63 moved the 11 Statistics Lab methods; v1.64 moved all the others, so all 70 are on it.

A method made of several engine functions has `ops` instead of `run`: one operation per function, chosen by
`input.op`, with the function's parameters as named fields or, for any call, `args` — e.g.
`fcRun('meta-random-effects', {op: 'metaFit', arr, model, kh, z}).raw`. For such methods the validation routers in
`valCompute` (and `tgValCompute`, `c40ValCompute` …) call `fcRun` the same way, and `tests/engine_contract.mjs`
checks that every reference case reaches its method through `fcRun`. Small helpers choose the method where one engine
function serves several (`fcEffectMethod`, `fcXaMethod`, `fcMmMethod`, `fcMmFamMethod`).

**Input that cannot be used (v1.97).** Before an engine starts, `fcRun` checks its input against the rules in `FC_NEED`
(`engine/1214-input-checks.js`): finite numbers, tables with equal rows, lists of equal length. Input that passes is not changed.
Each method has a rule or a reason in `FC_NEED_NONE`. `tests/wrong_input.mjs` damages the inputs of the reference cases one
by one and fails when a method still gives a result.

**Fuzzing (from 2.0).** `tests/fuzz.js` gives random input to everything that reads tables, CSV and Excel files, reference files, dates and times:
the reader always ends, a value is read as written or refused, and what FieldClass writes it also reads back. It runs in `npm run checks` with a
fixed seed. Search further with `FC_FUZZ_RUNS=5000 FC_FUZZ_SEED=$RANDOM node fuzz.js`, also with `TZ=America/New_York`. Add every fault that is found
as an ordinary assertion at the end of the file. (The name ends in `.js`, not `.mjs`, because the OpenSSF Scorecard looks only there. fast-check 5 needs Node 22 and
reports failures in another way: do not update it without checking that a wrong property still fails.)

**Saving files (from 2.0).** Every file goes through `download(data, name, type)` in `platform/1220-where-files-go.js`. It answers with a promise: `false`
when the user cancelled “Save as”. Wait for it before you record that something was saved. Never make a download link of your own.

To add a method: add its rule to `FC_NEED`, its entry to `FC_ENGINES` with the id it has in `validation/methods.json`, call it from pages only
through `fcRun('<id>', …)`, and run `npm run checks` and `python tools/methods.py`.

### Analysis records and dataset versions (v1.64)

`FC_RUN_OBSERVERS` (in the contract file) are told of every finished `fcRun` call. `src/js/platform/1122-analysis-history.js`
notes the method ids, and when a page reports a result (`rxSet`, where its R script and methods text are made) it saves
a record in `state.analyses`: kind, title, time, methods, key results, the R-script spec, and the data — a dataset id,
version and fingerprint, or `null` for typed data. A dataset is linked through a page's dataset setting (mixed models,
test guide, group charts) or through the loaders `xaDsLoad`, `bioLoadInto` and `msLoadDataset`. The pure part
(fingerprints, `fcDsVersionStep`, `fcAnalysisMake`, `fcAnalysisAdd`, `fcAnalysisStatus`) is in
`engine/1121-analysis-records.js` and tested by `tests/analysis_records.mjs`. Versions are kept in
`state.datasetVersions`; the newest 3 per dataset keep a copy of the data. Both are kinds of record in `FC_WORKSPACE`.
A new analysis page needs nothing more than its existing `rxAttach` call; if it takes data from a dataset in a new
way, add its loader with `fcDsLoaderHook` or its setting to `fcAnCfgDs`.

### Storage in parts (v1.65)

The workspace is kept in IndexedDB as one entry per top-level kind of record (`ws:k:<kind>`, the JSON text of
`state[kind]`) plus an index, `ws:meta` (`{format: 2, savedAt, appVersion, keys}`). `save()` splits the state
(`fcWsParts`), compares each part with what was last written (`fcWsPlan`) and writes only the changed parts, the deleted
ones and the index, in one transaction. The second copy in localStorage is the whole workspace joined from the parts
(`fcWsJoin`), when it fits (`FC_LS_MIRROR_MAX`). On start, a workspace in the old single `state` entry is loaded,
a safety copy is kept, and the first save writes the parts and removes `state`. A part that cannot be read is kept
in a `ws_damaged_…` entry and reported; it is never replaced silently by an empty one. Pure part:
`engine/1123-workspace-parts.js` (tested by `tests/workspace_parts.mjs`); reading and writing: the storage file `001`.

### Tamper-evident analysis history (v1.65)

`state.analysisLog` (`{v: 1, entries}`) holds an entry for every change to `state.analyses`: `add`, `update`,
`delete`, `expire` (dropped to save space), `import` (merged from a backup), `adopt` (records kept before the log) and
`restart` (the log was missing). Each entry carries the SHA-256 of the record (`h`) and of the entry before it
(`prev`), and its own `hash`. `fcAnLogAppend` (after any change: `fcAnLogSync(why)` in the page file) diffs the list
against the log; `fcAnLogVerify` reports entries changed, removed or reordered and records added, changed or removed
outside FieldClass; above 5000 entries the log folds into a `checkpoint` that holds every record's fingerprint.
SHA-256 is computed in JavaScript (`fcSha256`, checked against Node's crypto), so the log works offline and without
a secure context. Code that changes `state.analyses` must call `fcAnLogSync`; a merge of a backup does so through
`fcStep('fcAnLogAfterMerge')`. Pure part: `engine/1124-analysis-log.js` (tested by `tests/analysis_log.mjs`).

### Background calculations (v1.65)

`fcRunAsync(id, input, options)` returns a promise of the same result as `fcRun`, computed in a Web Worker. The
worker's code is every engine file, copied from the page's own scripts by their markers (each engine file begins
with `/*fc-engine:begin*/` and ends with `/*fc-engine:end*/`; `check_source` rule 6 checks this), followed by a small
message loop. Engines are pure, so they run there unchanged, and the seeded generators (`mmRng`, `msRng`) give the
same numbers. A result that cannot be cloned between threads, a browser without workers, or `FC_WORKER_OFF = true`
falls back to `fcRun` on the page. `fcRunStop()` ends the worker; waiting calls reject with `{stopped: true}`.
Used for mixed models (fit, term tests, model selection, random slopes), iNEXT bootstraps and the Many sites
permutation tests. To move another slow step, replace `fcRun(...)` with `await fcRunAsync(...)` in an async
function and handle `e.stopped`.

### Status ladder, multiple testing and the experimental unit (v1.66)

`tools/methods.py` computes each method's level on the status ladder (1 implemented → 5 independently reviewed; see
`validation/README.md`) and writes it, with what is missing for the next level, into the cards, `METHODS.md` and the
app's copy (`FC_METHODS.methods[i].level`, `.next`; `FC_METHODS.levels`). Under every result, `rxAttach` adds
`fcResultStatusHTML(kind)` (`src/js/platform/1127-result-status.js`): a button per method the analysis ran
(`fcLevelBadge`, green only from level 4; `fcOpenMethodCard` opens the card on the validation page), and, when two or
more analyses with a p-value used the same dataset version, the multiple-testing note. Its pure part is
`engine/1126-multiple-testing.js`: `fcPAdjust` (Holm, BH, as `p.adjust`), `fcFamilyError`, `fcRecordP` (an analysis's
main p-value: its first check labelled as a p-value that is not an assumption test) and `fcTestsOnSameData`.
`rxSet` keeps the analysis record on the spec as a non-enumerable `_rec`. The test guide's experimental-unit question
(`unit`: same, cluster, unsure) is decided by `fcUnitApplies` and `fcUnitNote` in the guide's engine file.

### Analysis plans, simulations and reviews (v1.67)

Analysis plans are `state.analysisPlans` (a kind in `FC_WORKSPACE`). The pure part is `engine/1128-analysis-plan.js`:
`fcPlanEdit`, `fcPlanLock` (hashes `fcPlanCanon` with `fcSha256`, chained by `prevHash`), `fcPlanNewVersion`,
`fcPlanVerify`, `fcPlanMatch` (the version locked before a record ran, for its dataset) and `fcPlanReport`; the page is
`platform/1129-analysis-plans.js`, on the Analysis history page. `rxSet` adds the plan sentence to the methods text
once the record exists; reopening a record's methods text recomputes it.

`tests/simulations.mjs` runs the simulation studies through `fcRun` with seeded generators; `--write` regenerates
`validation/simulations.json`, and without it the run must reproduce the file (within 0.005) and stay inside every band.
`tools/methods.py` puts the tables on the cards and in the app. Review packets come from `tools/review_packet.py`
(`--check` in CI); `tools/methods.py` sets each method's review status from the signed forms in `validation/reviews/`
(`load_reviews`, `apply_reviews`; tested by `tests/test_reviews.py`), never from `methods.json`.

### The look (v1.69)

`src/css/look.css` is loaded last and holds the tokens (`--text`, `--muted`, `--line`, `--p1` … for charts), the six text
sizes (12, 13, 14, 16, 20, 28 px) and the shared parts: buttons, cards, tabs, tables, forms, messages. Put a new style
there as a class, not as `style="…"` in a page. `check_source.mjs` refuses other text sizes, and its ceiling on `style`
attributes (`MAX_INLINE_STYLES`) should be lowered when pages are cleaned up. Printed papers, exported files and drawings
have their own sizes.

Symbols in the source are ordinary characters (📈, ⚠) drawn with the font “FC Icons”. To add one, map the character to a
Lucide name in `tools/icons/map.json` and run `python3 tools/icons.py <lucide-static>/icons` (needs fonttools, brotli and
skia-pathops). Never put U+FE0F after a symbol: it forces the coloured emoji. An `<svg>` with `data-fc-icon` follows the
theme; other drawings get a white page in dark mode.

### The Statistics Lab (v1.69)

`SL_PAGES` in `statistics/1141-statistics-lab.js` lists the tests. All their forms are in the document as `[data-sl=key]`
and one is shown: `slOpen(key)` shows a page, `slShowFor(element)` the page that holds an element. A Run function ends with
`slResult(out, {title, h, m, rows, svg, cap, note})`: `h` is the finding, from `slTwo`, `slGroups` or `slCorr` in
`engine/1140-statistics-lab-results.js`, and `rows` are `[label, value, interval]`. Text typed by the user must be escaped
before it goes into `slResult`; the functions of 1140 do this.

### Tool pages and page sections (v1.70)

A Biology Toolkit tool writes cards and an empty `<div id="…Out">` with `bioBody()`, as before. `tlArrange()` in
`biology/1143-tool-pages.js` puts each card with a Run button beside its result and adds the step headings; several methods
become a row of tabs (`TL_SHORT` holds their short names). Add a tool to `BIO_TABS`, `BIO_GROUPS`, `TL_WHAT` and the list in
`biology()`. After writing a result call `tlFind('xOut', fnX(…))`; the sentence functions are in
`engine/1142-tool-findings.js`, escape typed names, and need a check in `tests/tool_findings.mjs`. `tlSplit(outId)` gives the
same two columns to a page that writes its own cards (linear and mixed models, power).

Long pages are divided by `platform/1144-page-sections.js`: each section takes the headings that match its pattern in
`FSEC.defs`. `goSection(id)` opens the section that holds an element.

Charts: `xaSvg` and `bioLinePlot` take their colours from `XA_COL`, and the dash and mark of a series from `chRank`.

### Distance sampling and behaviour (v1.71)

`biology/engine/1150-distance-sampling.js`: `dsRead` (sheet to transects), `dsFit` (one detection function), `dsDensity`,
`dsGof`. `biology/engine/1151-behaviour.js`: `bhRead`, `bhBudget`, `bhCompare`, `bhSeqCounts`, `bhQuasi`, and the rules of the
recorder (`brTap`, `brRows`). The recorder keeps a log of taps with clock times in `state.behaviourRec`, never a running
count, so a session survives a closed page. Reference cases start with `c71_` and are run by `valField`
(`validation/engine/1152-field-method-cases.js`). Pages: `biology/1153-…` and `1154-…`.

### Bayesian analyses (v2.1)

`statistics/engine/1221-bayes.js`: `byT`, `byCor`, `byProp`, `byProp2` and `byMeta`. Nothing is simulated: every integral is a sum over an even grid (trapezoidal rule, on a
scale where the integrand falls to zero at both ends), and quantiles come from the cubic through four points (`byGrid`). A density that is cut off at 0 needs the values just outside (`gl`, `gr`).
Bayes factors are kept as logarithms (`logbf`), because clear data give numbers beyond 1e308. The reference cases `by_*` use BayesFactor and bayesmeta where these are exact, and
integrals in R elsewhere: BayesFactor simulates posteriors and approximates one-sided tests, and R's `dt()` with `ncp` loses digits in the far tails.

### Spatial statistics (v1.94)

`biology/engine/1210-spatial-statistics.js`: `ppRun()` for points in a plot (`ppStats()` gives K, L and the nearest-neighbour distance; `ppArcBox()` is the
direct edge correction for rectangles, `ppArc()` the general one for polygons) and `saRun()` for Moran's I and the correlogram. The grey band and the
p value come from the same differences, so the curve leaves the band exactly when p is at most 0.05. Random patterns use a fixed seed; the reference
cases `c94_pp_*` check the test with random patterns that are given to both programs. They need the R packages spatstat and spdep.

### Home range (v1.93)

`biology/engine/1209-home-range.js`: `hrAnimal()` gives polygons, kernel areas, outlines, growth and Schoener's ratio of one animal; `hrOverlap()` puts all
animals on one grid; `hrProject()` converts degrees to UTM metres. Areas are counted in grid cells exactly as adehabitatHR does, and the exported R script
uses the same grid, so the values agree to the last cell. `hrRings()` draws the outline (marching squares) for the map and the files; its area differs
slightly from the counted one. Reference cases `c93_home_*` need the R packages adehabitatHR and sf.

### Cox regression (v1.92)

`biology/engine/1208-cox-regression.js`: `coxFit()` returns the coefficients, tests, `coxZph()` and the concordance; `coxCurves()` the expected
curves. One pass (`coxPass()`) sums over those at risk, from the latest time to the earliest, with Efron's method for ties. The reference cases are
`c92_cox_*`, computed with the R package survival. The page is `biology/1208-cox-regression.js`; choosing another column in a factor place clears its
kind and reference group.

### Enzyme kinetics and growth curves (v1.78)

`biology/engine/1176-curve-fitting.js`: the curves are listed in `CV_M` and written in `cvF()`. `cvFit()` fits one group, `cvGroups()` tests
the groups, `cvProfile()` finds the intervals. `biology/1177-…` is one page program for both tools (`CV_K`). A new curve needs an entry in
`CV_M`, a line in `cvF()`, first guesses in `cvStarts()`, its R formula in `CV_R` and a reference case (`c78_cv_…`).

### Checks of the project by outside services

`codeql.yml` (every change and weekly) and `scorecard.yml` (main and weekly) report under *Security → Code scanning*. Actions are fixed to a
commit; Dependabot offers newer ones once a month. `.bestpractices.json` holds the answers for the OpenSSF Best Practices badge: keep it true.

### Two windows, long lists and the logo (v1.77)

- **Two windows.** Every save writes a new mark (`rev`) in `ws:meta`. `idbWriteParts()` reads that mark in the same transaction; when it is
  not the one this window knows, another window saved, and `fcWsMerge(base, mine, theirs)` in `platform/engine/1123-workspace-parts.js`
  combines both copies before anything is written. `fcWsTake()` then updates `state` in place, so an open form keeps its record. Windows
  tell each other with a `BroadcastChannel`; the `storage` event and `focus` are the fallback. `1175-two-windows.js` shows the message.
  A new kind of record needs nothing extra, but records of a list should have an `id`.
- **Two versions of a record (v1.96.1).** What both windows changed is kept whole in `state.otherVersions` (`fcWsKept`), outside the data, for
  every list except those in `FC_WS_AUTO`. Fields are not mixed, because an effect and its variance belong together. Two exceptions:
  `fcWsMergeAdded` (a page completed an old record) and `fcWsMergeData` (one dataset, different parts). `FC_SEEN` in `1175-two-windows.js`
  remembers what the other window changed until this page shows it again; `fcSeenCheck()` runs before every save and `openForm()` asks
  `fcSeenForm()`, which finds the record by `values.id`: pass the record, or a copy with its `id`, as `values`.
- **Blackboard, undo (v1.96.1).** What is opened to write on is no step: `bdOpened()` puts its pages into every earlier step (`bdJoin`).
  A text item may have `b`, the width of its box; `bdWrap()` breaks the lines. The browser must never scroll `.bdst`: see `bdScrolled()`.
- **Never write by position after a wait.** Another window may have deleted a row. The dataset table checks with `fcCellMoved()`.
- **Long lists.** Use `fcMax(list)`, `fcMin(list)` and `fcPush(to, list)` (`platform/engine/000b-lists.js`), not `Math.max(...list)` or `push(...list)`: a browser stops
  with an error above about 125,000 values. `check_source.mjs` refuses the old form.
- **Logo.** `fcLogoShapes(small)` in `platform/engine/031-…js` holds the shapes once; `fcLogoSVG()` there and `brtdDrawIcon()` (canvas,
  in `platform/031-…js`) draw them, the canvas with the simpler shapes below 36 pixels. `docs/logo.svg` is a copy of `fcLogoSVG(512,'')`; a test compares the two.

### Pasting from a spreadsheet (v1.76)

`platform/engine/1171-paste.js` reads tab-separated cells (`pbTsv`), cleans numbers (`pbNums`: thousands, decimal commas), finds a
heading (`pbHasHead`, `pbListHead`) and splits two columns (`pbSplit`). `platform/1172-paste.js` is the only paste handler of the data
boxes and writes the note under each box; `pbKind()` says what a box holds. A new data box in a Biology tool is a `table` without
further work; a box for a list of values goes into `PB_LIST`. A tool that needs no heading reads its lines with
`pbLines(bioLines(text))`. Text that is not from a spreadsheet is not changed, because a comma then separates values.
`paste.spec.mjs` pastes every example as cells, with and without a heading row.

**Mixed tables and column types (v1.97).** `engine/1215-columns.js` decides, `1216-mixed-tables.js` asks. `pbMixed()` says whether a
pasted table has columns that do not belong in the box; then `pbAsk()` opens the question and fills the box after the answer.
`fcColumnType()` reads the type of an imported column (`dmTypesRead`, `dmTypesAsk`); it never changes a cell. `fcMissCode()` finds
−99, −999 … only when they lie clearly apart from the other values. A group may be called “None”: `PB_NOG`, not `PB_NA`, says
which group names are missing.

### Back, Reset and water quality (v1.75)

`platform/1168-back-reset.js`. **Back:** `navCheck()` runs after each change of the page and pushes one step (`navWhere()`: page, tool,
test, project) to the browser's history; the address stays the same. `navPop()` closes an open dialog or menu first. A new kind of
page state that Back should know goes into `navWhere()` and `navShow()`. **Reset:** `rsPlace()` adds the button to each `.tlunit` of
the Biology Toolkit, each test of the Statistics Lab and the pages in `RS_PAGE`. A new Biology tool only has to add its result object
to `RS_RES`; first values come from `RS_BIO`, the copy of `bioInputs` made at the start. `back-reset.spec.mjs` presses Reset and Undo in every calculation.

`biology/engine/1169-biotic-index.js` holds the score lists (`BI_SCORE`), other spellings (`BI_ALIAS`) and `biRun`; the page is
`1170-…`. The BMWP list equals that of the R package biotic, also for 300 random communities.

### Phones and the reports of the smaller tools (v1.74)

Up to 720 px wide the menu is a panel that `#navBtn` opens (`platform/1167-phone.js`, `phNav`; styles at the end of `look.css`);
while it is open `.main` is `inert`. Fields have 16 px text there, because iPhones zoom the page for smaller text. Up to 1020 px a
Run button scrolls to the new `.slfound`. `phone.spec.mjs` checks every page at 360 px.

`biology/1166-small-tool-reports.js` holds the R script (`rx…`), the methods text (`RXM`) and the hooks of Schnabel, removal, two
counts, logistic projection, degree-days, Hardy–Weinberg and point-centred quarters. `bioLinePlot` now takes its axis numbers from
`xaTicks`.

### Packed reference values, populations, feeding and networks (v1.73)

The reference values take 0.95 MB as text and 0.34 MB compressed, and only the Validation page needs them. `BRTD_REFERENCE` holds
the versions and the number of cases (`n`) at once; `cases` is empty and `BRTD_R_SCRIPT` is `''` until `await valReady()`
(`validation/052-reference-values.js`). Call it before you use either. `--sync` writes the packed file and a normal build only
copies it, because other versions of zlib give other bytes; `--check` unpacks it and compares it with `validation/`.

`biology/engine/1160-matrix-population.js` (`mpAnalyse`, `mpProject`, `mpWhatIf`, `mpBoot`, `mpStoch`, `mpStochSim`),
`1161-functional-response.js` (`frFit`, `frShape`, `frGroups`), `1162-interaction-network.js` (`niRun`, `niNull`); pages
`1163-…` to `1165-…`; reference cases `c73_`, run by `valPopFood`.

### Background calculations and limits (v1.72)

Start a calculation that can take more than about 0.2 s with `fcBusy(outputId, what, job, done, render)`
(`platform/1125-engine-worker.js`). `job` returns a promise from `fcRunAsync`; `done` keeps the result; `render` draws it if the
page is still open. It shows a message with Stop, ignores an older run of the same output, and returns a promise, which `rxHook`
waits for. `tests/limits.json` holds the limits: file size (checked by `check_source.mjs`), and start, page changes, saving and
the longest pause of the page (`tests/features/limits.spec.mjs`). Raise a limit only on purpose and say so in the changelog. A new
slow method gets an entry in that test.

`biology/engine/1155-repeated-counts.js` (`nmFit`, `nmStable`, `nmGof`) and `1156-functional-diversity.js` (`fdRead`, `fdRun`,
`fdNull`); pages `1157-…` and `1158-…`; reference cases `c72_`, run by `valCounts`.

### Project workflow and exchange files (v1.68)

`engine/1131-project-workflow.js` holds the pure part of the workflow: `pwHolds` (what belongs to a project), `pwSteps`,
`pwRecent`, `pwBlock` / `pwBlockState` (a result in a manuscript and whether it still agrees with the history),
`prismaChecklist` / `prismaFacts` and `pwQuarto`. The page is `platform/1133-project-workflow.js`. Links are kept in
`project.links`, never on analysis records: those are fingerprinted in the analysis log. A result block compares itself
with later records of the same kind, title, methods, labels and dataset; analyses of typed data are compared only with
their own record.

`engine/1130-interoperability.js` writes and reads the exchange formats as text (`[name, text]` files); buttons, dialogs
and zipping are in `platform/1132-exchange-files.js`. New buttons use `data-fcx="action"` with a handler in `FCX`, not an
inline `onclick`, which the security policy refuses; use this for all new buttons. After a change to a format:
`node tests/interop.mjs --write /tmp/io && sh tests/interop_schemas.sh /tmp/xsd && python3 tests/interop_external.py
/tmp/io /tmp/xsd`. When a kind of record gains a field worth documenting, add it to `FC_WS_FIELDS` and run
`node tools/schema.mjs`; run it at every version change too.

### Hard cases without the R package (v1.66)

The machine that writes `fieldclass_reference_edge.json` may lack a CRAN package. Then write the case from the
published formula in base R, say so in its `source`, and check the formula first against a case of the main script
that the real package computed (`mainref`, read from `fieldclass_reference.json`, with `stopifnot`), as the edge script
does for PERMANOVA, ANOSIM, PERMDISP, RDA, `specpool` and Watson–Williams. CI regenerates with the real packages
and compares (`tools/compare_refs.py`). After a new case: `cp validation/*.R validation/fieldclass_reference.json
/tmp/ref/`, run `Rscript fieldclass_reference_edge.R` there, copy the JSON back, `python3 tools/build.py --sync`,
`python3 tools/datasets.py` and `python3 tools/methods.py`. A kind of hard case that does not apply goes in the
method's `edges_not_applicable` with the reason.

## The workspace

`src/js/platform/engine/000a-workspace-schema.js` lists **every kind of record** FieldClass keeps (`FC_WORKSPACE`): its
shape (list, record, settings or value), its label, and whether it counts as the user's own work. Loading, restoring and
merging repair anything of the wrong shape (`fcWsRepair`) and say so; the restore preview's labels and the backup
status both come from this list. **A new kind of record must be added there** — a test fails if the app writes a key that
is not listed. New code can change a kind of record and save in one step with `fcUpdate('tasks', list => { … })`.

## Messages, dialogs and errors

Use the shared helpers in `src/js/platform/028-v1-11-in-app-dialogs-and-forms-replacing-browser-prompt.js`:
`appAlert`, `appConfirm`, `appChoice`, `appCopyBox`, `appDialog` for messages that need an answer; `fcToast(msg, {kind,
actions})` for short notes (`appNotice`, `tToast` and `trashToast` are shorthands); `openForm` and `t152Modal` for forms
and custom dialogs, both drawn by `fcModalShell` with one announced error line; `fcErr(msg, error)` for errors the code
expects. Any other error is caught by a safety net that shows a short note with copyable details instead of a broken page.

## Colours and sizes

Use the design tokens at the top of `src/css/main.css` — `var(--warn-text)`, `var(--surface-2)`, `var(--radius)`… — or
the classes `notice ok | warn | err` and `tone-ok | tone-warn | tone-danger | tone-muted`; each token has its dark-mode
value in `dark.css`. `npm run checks` fails if colours typed into `style="…"` attributes increase (the few left are in
exported files and charts, which need fixed colours).

## Third-party code

The libraries embedded in `src/vendor/` are listed with version, licence and SHA-256 in `tools/vendor.json`
(`src/vendor/README.md`); `npm run checks` fails if one changes without its record. `src/vendor/package.json` and its lock file name the npm packages
they come from. `node tools/vendor_check.mjs` downloads these and compares every packed file, and the Bengali font, with the published one, byte for byte; it runs
on every change. So nobody has to trust the packed files: what is inside can be read in the packages.

**What the repository holds.** This is the only repository of FieldClass; its wiki and its web page are made from it. It holds no compiled program. `fieldclass.html`
is generated, but it is text and is kept here on purpose: the archive of each release on Zenodo is a copy of the repository, and has to hold an app that still opens
in many years. `python tools/build.py --check` proves on every change that it is exactly what `src/` gives.

### Start-up

The page is drawn only when every part of `fieldclass.html` has loaded (`bootStorage` waits for `DOMContentLoaded`),
so no page is ever drawn by a half-loaded app. `tests/features/startup.spec.mjs` checks this on a computer slowed down
eightfold.

## Buttons and the security policy (v1.90)

The security policy at the top of the page (`src/page/00.html`) lets the browser run only the scripts of the file, by their SHA-256,
which `tools/build.py` fills in. Code in the HTML (`onclick="…"`), added scripts, `eval` and `new Function` are refused.

- A new button: `fcxBtn('action', 'Text')` or `data-fcx="action"`, with `FCX.action = …`; or a function set by script (`b.onclick = …`).
- The buttons from before 1.90 carry `data-onclick="…"` (`data-onchange`, `data-oninput` …). `platform/engine/1204-handlers.js` reads that text
  as a small part of JavaScript, without running it as code, and allows only the names and properties of `platform/1204-handler-names.js`.
  After adding or changing such a text run **`node tools/handlers.mjs`**; it also says when a text cannot be read. `npm run checks` compares.
- A value inside such a text: `data-onclick="openIt(${fcArg(id)})"`.
- Imported HTML or SVG must lose `on…`, `data-on…` and `data-fcx` attributes (see `grStoreSvg`).
- Every feature test fails when the policy refuses something. A test that attacks on purpose calls `refusedOnPurpose(errors)`.

## Keyboard and screen reader (v1.90)

`platform/1205-keyboard-screen-reader.js` keeps the focus when a page draws itself again, moves it to the heading of a page opened with the
keyboard, names the buttons in lists, and reads results out: the sentence in `.slfound`, or `fcSay('…')`. Use real `<button>`, `<a href>` and
form elements; `tests/features/keyboard.spec.mjs` fails for a control that only a mouse can reach.

## Adding a module (v1.88)

A new part of FieldClass, for example a Research Toolkit, is a folder `src/js/modules/<id>/` that describes itself. No file of the
Statistics Lab, the Teaching Studio or the platform has to change. **`examples/module-template/` is a complete small module; copy it.**
A test (`tests/features/modules.spec.mjs`) runs that template, so it stays correct.

`fcModule({id, title, pages, engines})` in `platform/1202-modules.js`:

- `pages: {key: {title, fn, icon, label, after, sub, kw}}`: `fn` is the *name* of the function that draws the page; `after` is the page
  after which its button stands in the menu (`sub`: the page under which it stands); `kw` are the words for the search box.
- `engines: {NAME}`: a constant of the module's engine file, `{'method-id': {fn, run}}`, as in the engine contract. Background workers
  get the same methods.
- A module id, a page or a method that exists already is refused, and the refused module leaves nothing behind.

`go(page)` asks `fcPageDraw`, which looks up `FC_PAGES`; the table at the end of the file lists the built-in pages.

**A module that waits.** Between `<script type="text/plain" data-fcmod='{…}'>` and `</script>` the code is only text; `fcModLoad` runs it
when one of its pages is opened for the first time. The Statistical Validation page works like this (`src/page/18c.html`). Use it for a
part that most people open rarely. Nothing outside the module may call its functions without `typeof f === 'function'`, except its
engine through `fcRun` after loading. The parts from before 1.88 are built in on purpose: preparing all of their code takes about
0.05 s in total, and they share functions. The PDF, Excel and OCR engines and the R reference values are unpacked on first use.

**What runs where.** `fcAuto({out, what, size, limit, steps, done, render})` decides: up to `limit` on the page at once, above it in a
worker. `steps` is a generator that yields `[method, input]` and receives each result, so the same code serves both ways.
`fcBusy(out, …)` is for work that always runs in a worker. There are up to three workers (`FC_WK_POOL`); a job belongs to the output that
started it, and `fcRunStop(out)` ends only the jobs of that output (without a name: all).

## Adding a feature

1. Put your script file(s) in the topic folder they belong to — calculations in its `engine/` subfolder — and add them
   to `tools/manifest.txt` (a new release's files go in a new `<script>` block at the end; copy the previous release). To add to an
   existing function, use a step (above) — never a second definition or a wrapper.
2. Register a new page with `fcModule` (see “Adding a module”), keep it offline
   (the Content Security Policy blocks network access anyway), escape every user-supplied text with `esc()`,
   and give dialogs and charts accessible names.
3. New calculations need R reference cases: add them to `validation/fieldclass_reference.R`, regenerate
   `validation/fieldclass_reference.json` in R, run `python tools/build.py --sync`, and route the case ids to your
   code: through an `FC_ENGINES` entry (the engine contract, above) for a new method, or in `valCompute` for a module
   not yet on the contract (see its first lines, for example the `dv_` prefix of data visualisation). Add the hard cases
   (missing values, ties, zeros, smallest sample, unbalanced groups, singular fits, CIs and df) to
   `validation/fieldclass_reference_edge.R` — `expect = "error"` for a case the app must refuse.
4. Describe the method in `validation/methods.json` (specification, R reference, functions, assumptions, the regular
   expressions of its case ids, hard cases not applicable or still open) and run `python tools/methods.py`. Add a design
   scenario to `validation/scenarios.json` if the test guide should lead to it, and a plausibility rule to
   `validation/plausibility.json` (with the rule in `src/js/validation/engine/1100-plausibility.js` and `fcPlausHTML()`
   on the page) for results that can be computed correctly yet be biologically impossible. See `validation/README.md`.
5. A new *Use example* changes the frozen results: check them, then `FC_UPDATE_GOLDEN=1 npx playwright test examples`
   and commit `tests/golden/examples.json`. The same applies to any intended change of a result.
6. **Every fixed calculation bug gets a case** (reference, hard case or feature test) that fails before the fix.
7. Add a feature test in `tests/features/` (see below) that would fail if the feature broke.
8. Update the user guide (`UG` chapters in `src/js/platform/049-…` and `docs/USER_GUIDE.md`) and `CHANGELOG.md`. The look of the guide is in `platform/engine/1213-user-guide-look.js`: `ugDocHTML()` builds the printed guide, and the pictures in `docs/images/` go into the PDF and the online guide only, not into the app.

## Checks before a pull request

```bash
python tools/build.py --check
cd tests && npm install && npx playwright install chromium && npm test
```

`npm test` runs the three sets of checks below. GitHub Actions runs them on every push to `main` and every pull
request, as three jobs — source checks and validation, the feature tests in Chromium, and the portable feature tests in
Firefox and WebKit (Safari's engine); the feature tests' reports (with a screenshot and a trace of any failure) are kept
as downloads on the workflow run.

- **`npm run checks`** (`tests/check_source.mjs`, `tests/validate_node.mjs`, `tests/plausibility.mjs`, `tests/review.mjs`, `tests/engine_contract.mjs`, `wrong_input.mjs`, `fuzz.js`, `analysis_records.mjs`, `workspace_parts.mjs`, `analysis_log.mjs`, from 1.66 `multiple_testing.mjs`, `design_prompts.mjs`, `lab_calculators.mjs`, and from 1.67 `analysis_plan.mjs`, `simulations.mjs`, `test_reviews.py` and `review_packet.py --check`, and from 1.68 `interop.mjs`, `project_workflow.mjs` and `tools/schema.mjs --check`, and from 1.69 `statistics_lab_results.mjs`, from 1.70 `tool_findings.mjs`) checks the source
  rules — one definition per function, separate engines, colour tokens, third-party records, one way into each method
  on the engine contract — runs the R validation in Node from the engine files alone (main and hard cases), runs the
  plausibility rules on their examples, checks the review-reproducibility calculations, and runs every method on the
  engine contract on its reference cases; it also checks the multiple-testing adjustment against R's `p.adjust()`, the
  experimental-unit prompts for every design scenario, and the laboratory calculators on hand-calculated cases.
- **`python tools/methods.py --check`** and **`python tools/datasets.py --check`**: the method registry is complete and
  its cards, the app's copy and the test datasets are up to date.
- **`npm run validate`** (`tests/run_validation.mjs`) runs every R reference case inside the app, opens every page
  and checks the example data.
- **`npm run features`** runs the browser tests in `tests/features/` with Playwright Test (about 3 minutes on two
  cores). `npx playwright test backup` runs only the files whose names contain "backup";
  `npx playwright test --ui` opens them in an interactive window; `npm run report` shows the last report.

| File | What it checks |
|---|---|
| `workspace.spec.mjs` | work survives a reload; backup restore (replace and merge, with a safety copy); Recently deleted |
| `backup-protection.spec.mjs` | password-protected backups: encrypted, wrong password and tampered file refused, check / change / turn off, Erase everything removes the key |
| `backup-status-recovery.spec.mjs` | the backup status indicator and reminder; encrypted automatic folder backups; recovering an empty workspace from the newest backup in a folder |
| `safeguards.spec.mjs` | attached HTML/SVG are downloaded (from a file and from a web address), the Content Security Policy blocks other sites, reset / safety copies / Erase everything |
| `profile.spec.mjs` | the profile, its photo and greeting, its use in outputs and backups, no HTML injection, clearing it |
| `data-visualisation.spec.mjs` | every chart type, awkward data, HTML in names |
| `teaching-studio.spec.mjs` | every Teaching Studio tab on a desktop and a phone; diagram export |
| `pages.spec.mjs` | every page and tab on a desktop, a phone and in dark mode — no "NaN"/"undefined", nothing wider than the window — pressing every *Use example* button and the main Run button after it |
| `extension-steps.spec.mjs` | every step that a feature adds to an earlier function (Settings cards, Home, sample workspace, resource library, lectures in the schedule, profile in outputs, storage information…) still runs |
| `startup.spec.mjs` | on a computer slowed eightfold, Home is complete after opening and nothing fails while loading |
| `html-injection.spec.mjs` | a workspace with HTML in every field runs none of it, on any page, tab, quiz code or dialog |
| `accessibility.spec.mjs` | axe-core WCAG 2.1 A/AA on every page, tab, chart type and the main dialogs, light and dark |
| `messages.spec.mjs` | toasts with Undo after a delete and a reset, form errors announced, the safety net for unexpected errors |
| `folder-path.spec.mjs` | the place of the backups: names from the browser, full path added by the user |
| `settings-order.spec.mjs` | Settings & Backup: six sections, no card lost |
| `attached-parts.spec.mjs` | attached files in several backup files: nothing lost, nothing written without need |
| `board-phone.spec.mjs` | the blackboard on a phone: touch, Back, a browser without storage |
| `password-fields.spec.mjs` | Show, the same password twice, Caps Lock, suggested password, trial before use |
| `validation-phone.spec.mjs` | Statistical Validation in groups, search, the button to the top |
| `backup-worker.spec.mjs` | backups from the worker and from the page are the same bytes; protected files; a worker that fails; both folders |
| `backup-reader.spec.mjs` | cut-off, changed, empty, newer and protected backup files; attached files after the decision; daily automatic backups |
| `workspace-schema.spec.mjs` | every key the app writes is in `FC_WORKSPACE`; a damaged backup is repaired on restore; `fcUpdate` |
| `scenarios.spec.mjs` | the test guide recommends the right method, with the right warnings, for each design in `validation/scenarios.json`; the method registry on the Validation page |
| `plausibility.spec.mjs` | implausible results are flagged on the page (length–weight exponent, τ² at 0 with few studies) |
| `storage.spec.mjs` | the workspace is kept in parts and a save writes only what changed; a workspace from 1.64 is upgraded with a safety copy; a damaged part is reported and kept |
| `worker.spec.mjs` | the worker gives the same results as the page, keeps the page responsive, can be stopped and falls back to the page; a mixed model fitted from the page runs there |
| `analysis-history.spec.mjs` | an analysis is kept with its methods, data, dataset version and R script; a change to the data is shown, the data as used can be opened again, and the history survives a reload; the log shows deletions, finds changes made outside FieldClass and checks an earlier export |
| `result-status.spec.mjs` | under a result, the status of each method it ran (level, green only from 4) links to the method card; several tests on one dataset version bring the multiple-testing note, adjusted p-values and a methods-text sentence; the test guide asks for the experimental unit and warns of pseudoreplication |
| `lab-calculators.spec.mjs` | percentage solutions, buffer recipe and dissolved-oxygen saturation give hand-checked answers; a dilution above the stock and a temperature outside 0–40 °C are refused |
| `analysis-plan.spec.mjs` | a plan is written, locked and versioned with a reason; results on its dataset are marked exploratory, then planned, in the page and the methods text; a change to a locked version is detected |
| `look.spec.mjs` | the Statistics Lab list and its pages, a result of every test in light and dark, the Home page, the app’s own icons and no text under 12 px |
| `spatial.spec.mjs` | point pattern and spatial autocorrelation: examples, plots of any shape, species, degrees, warnings, refusals, escaping |
| `home_range.spec.mjs` | home range: the example, metres and degrees, choices, warnings, refusals, files for GIS, escaping |
| `cox.spec.mjs` | Cox regression: the example, groups and reference, strata, repeated individuals, missing cells, refusals, warnings, escaping |
| `curves.spec.mjs` | enzyme kinetics and growth curves: the examples, groups, inhibitors, refusals, warnings; the button of the narrow side menu |
| `two-windows.spec.mjs` | two and three windows keep the work of all; open forms, editors and table cells; comparing versions; 200,000 rows; the logo, the name and the faults of the v1.76 audit |
| `paste.spec.mjs` | every example pasted as spreadsheet cells gives the same result; thousands, headings, two columns, refusals, the notes |
| `back-reset.spec.mjs`, `water-quality.spec.mjs`, `shortcut.spec.mjs` | Back and Forward, links to the page above, Reset with Undo in every calculation; water quality; steps for the Windows shortcut |
| `phone.spec.mjs` | at 360 px: the menu panel and the keyboard in it, nothing wider than the screen, fields of 16 px, results brought into view; the reports of the smaller tools |
| `project-workflow.spec.mjs` | the five steps and their warnings; a result inserted into a manuscript is flagged when a later run differs; figures; Data Package out and in; the Darwin Core dialog; CSL-JSON, Moodle, QTI, checklist, RO-Crate and schema downloads; search |
| `methods-text.spec.mjs` | the multiple-testing and planned/exploratory sentences appear in the methods dialog, the R script and the history |
| `proportions.spec.mjs` | two categories get a Wilson interval by default with Clopper–Pearson for comparison; choosing Clopper–Pearson changes the result and the R script |
| `engine-contract.spec.mjs` | the Statistics Lab page, its R script and the R validation reach a method through the same `fcRun` call; the method registry marks exactly the methods on the contract |
| `review.spec.mjs` | review reproducibility: provenance of imports, likely duplicates and PRISMA counts, the change log, conflict resolution, versioned extraction, risk of bias, GRADE, the reproducibility package (checksums, restore) and HTML injection on every tab |
| `examples.spec.mjs` | every *Use example* gives its frozen result (`tests/golden/examples.json`, Chromium only); with `FC_RSCRIPTS=<folder>` it also saves every R script offered |

Set `FC_BROWSERS=all` to run the portable tests in Firefox and WebKit as well (`npx playwright install firefox webkit` first).

**R in CI.** A fourth job, *Exported R scripts and reference values, run in R*, installs R and every package, saves
the R script of every example and runs each one (`tools/run_rscripts.R --require-all`: all values must match the app),
regenerates both reference files and compares them with the committed ones (`tools/compare_refs.py`), and checks that
`validation/datasets/make_r_datasets.R` reproduces the test datasets. It is not a required check, because a new R package
version can legitimately move a last digit; read its summary before a release.

**After a release is published**, `sign-release.yml` rebuilds the file, compares it with the released one and signs it.
`publish-npm.yml` puts the same file on npmjs.org as the package `fieldclass` (`tools/package.py`). It does nothing until the owner
has set up the package there with this workflow as trusted publisher and set the repository variable `NPM_READY` to `true`.

**Web app (v1.99).** `node tools/pwa.mjs FOLDER` makes the folder for a web address: `index.html` (the same bytes as `fieldclass.html`), `sw.js`,
`manifest.webmanifest`, icons and screenshots (from `web/`). The manifest and the worker are written by `platform/engine/1219-web-app.js`, which the
web package in Update & install uses too. The worker holds the SHA-256 of the page and refuses any other page. It never takes over by itself:
the page sends `fc-use-now` after everything is saved (`brtdPwaUpdate`). Do not change `start_url`, and do not add an `id`: installed apps
would become different apps. Storage belongs to the origin, not to the folder: two copies on one host share one workspace
(the offline copies are kept apart), and other pages of that host can read it. `pages.yml` publishes the folder on GitHub Pages after `sign-release.yml` has finished. It does nothing until the owner
has set *Settings → Pages → Source* to *GitHub Actions* and the repository variable `PAGES_READY` to `true`.
Test: `web-app.spec.mjs`.

**Backup files (v1.98).** Every backup is written by `fcBackupMake()` (v2.2, below) and opened by `fcBackupOpen()` (`1218-backup-reader.js`). The file holds
`check`, the SHA-256 of the state as compact JSON; a program that changes a file should leave it out. `engine/1217-backup-reader.js` reads
as much as possible of a cut or damaged file (`fcBackupRead`): it goes on at the next record by its line and indentation, so keep one line
for each kind of record. `tests/backup_reader.mjs` cuts a file at every character and damages every byte: no record may come out changed or
under another kind. A new field that a page cannot do without goes into `FC_WS_SHAPE` (`000a-workspace-schema.js`), which repairs a wrong
shape on loading. One database entry holds at most about 127 MB in Chrome: `idbPut` keeps larger safety copies and files as a Blob.

**Backups in the background (v2.2).** `fcBackupMake(o)` in `1222-backup-worker.js` takes a snapshot of the workspace in one moment (the same work as
one save) and makes the file in a worker of its own: text, check value, protection, base64 of attached files. `fcwPut()` writes the bytes and
`fcBackupSame()` compares the file that was read back, by SHA-256 and, when protected, by opening it. The worker is built from the functions in
`FC_BKW_FN` with their own source, so these may use nothing else of the page. When the worker cannot start, fails, or does not answer in time, the
whole job runs once more on the page with the same functions. `fcBackupText()` stays for the recovery screen and safety copies, and is the reference in
`backup-worker.spec.mjs`: both must give the same bytes.

**Release gate.** In the repository's settings, protect the `main` branch so that changes are accepted only when the
three jobs pass (Settings → Branches → Add rule → *Require status checks to pass*).

Each test opens FieldClass in a fresh browser profile through the `app` fixture in `tests/features/_app.mjs`, which
fails the test on any page error or any request that would leave the computer. Tests use the app's own functions
(`go()`, `state`, `save()`…) to set up data quickly and the real buttons and dialogs for what they check. Folder
backups need a web address (the browser's private file system is not available to `file://` pages), so
`backup-status-recovery` runs against a small local server that the test runner starts by itself.

To run the tests with a Chromium you already have, set `CHROMIUM_PATH` to its executable.

### Slides (v1.79)

A slide with `layout: 'free'` holds its elements in `els` (`{k: 'text'|'img'|'path'|'tbl', x, y, w, h, rot, …}`, units of 1600 × 900) and its background in `bg`.
`dkFreeHTML` and `dkFreeXML` draw one element as HTML and as a native PowerPoint object; `dkToFree` turns any other layout into elements. Elements with `m: 1`
come from the slide master and cannot be selected. `t154ReadPptx` reads a .pptx: placeholders inherit place, size and colour from layout, master and theme (`pxChain`).
Colours in slides are written `color: #…` with a space, because `dark.css` changes `color:#…` of pages. Pictures are named by `dkSlideFiles(slide)`; use it wherever files are counted or exported.
The show keeps its state in `T154S` and draws every place in `S.stages` (the main slide and the projector window), so both always agree.

## Release rhythm

From January 2027 the improvements of a week are collected on one branch (`release-X.Y`) and published together, normally
on Saturday. If a week brings nothing worth an update, there is no version. A fault that can lose work, give a wrong
number, stop the program or weaken security does not wait: it is published at once as `X.Y.1`, made from the released
version and holding nothing else.
