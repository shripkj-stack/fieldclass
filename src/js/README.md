# FieldClass source code

`python tools/build.py` joins these files, in the order of `tools/manifest.txt`, into the single `fieldclass.html`.
The number at the start of each file name is its place in that order (`1xxx` files come from releases 1.47 and later);
the version in the name is the release that added it. See `docs/DEVELOPING.md` for the rules.

| Folder | What it holds |
|---|---|
| `platform/` | The app itself: start-up and storage, the workspace description (`engine/000a-workspace-schema.js`), dialogs and messages, menus, appearance, help and videos, backups and their protection, safety copies, Recently deleted, profile, safeguards |
| `research/` | Research Hub: literature import (RIS, BibTeX), screening with one or two reviewers, PRISMA |
| `meta-analysis/` | Meta-Analysis Studio: effect sizes, random-effects and multilevel models, meta-regression, publication bias, forest and orchard plots |
| `statistics/` | Statistics Lab: tests, the test guide, linear and mixed models, group comparisons, power |
| `biology/` | Biology Toolkit: diversity, population and field methods, many-sites community analysis |
| `data/` | Data Laboratory and Data Quality: datasets, data sheet designer, Excel writer, data checks |
| `dataviz/` | Data visualisation (Statistics Lab charts) |
| `teaching/` | Teaching Studio: syllabus, lectures, study materials, slides, diagrams, question bank, exam papers, student quizzes |
| `documents/` | Document Studio: PDF tools and OCR |
| `validation/` | The comparison of FieldClass's calculations with R |

A new part gets its own folder `modules/<id>/`: see “Adding a module” in `docs/DEVELOPING.md` and `examples/module-template/`.

Each folder has an **`engine/`** subfolder with its calculations: functions and constants that use neither the page
nor the workspace. `tests/check_source.mjs` keeps them that way, and `tests/validate_node.mjs` runs the whole R
validation from the engine files alone, without a browser. The file beside an engine file, with the same name, holds
the page code of the same feature.
