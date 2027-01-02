# Changelog

## 2.4 — 2027-01-02
**The first weekly version.** From January 2027 the improvements of a week are published together. No result changes.

**New**
- A simple first screen for new users: three examples that open ready made (a question paper, two groups with a t-test, species diversity), the pages for a teacher, a researcher or a student, and *I used FieldClass before* to bring back earlier work. It does not appear when there is work in FieldClass (`platform/1228-first-screen.js`).
- Video 20, *Settings and backup*, opens from Settings & Backup. Video 21 shows how a method is reviewed; Statistical Validation links to it. Video 22, *Which statistical test should I use?*, opens from the Statistics Lab and the test guide; it replaces video 3. Video 23, *Species diversity of two sites*, opens from Diversity indices, Compare communities and Rarefaction & extrapolation; it replaces video 4.
- Exam papers: *Answer any five of eight*. Write the number under **Answer any** in the blueprint or the draft; the instruction, the section marks and the full marks follow, in print, Word and text. Papers saved before are unchanged.
- Question bank: import questions from Excel, with a column for each option. The new Excel template has a page that explains the columns. The CSV files of earlier versions still work.

**Repaired**
- The **▶ Video** buttons of the Statistics Lab, the test guide and the diversity tools opened two old videos; they open videos 22 and 23.
- The heading of a result or a card is no longer hidden under the top bar when the page scrolls to it.
- Phones: the questions of a draft paper in the exam builder can be read; they were one word wide.
- Phones: words in tables are no longer cut in two (*Scopu-s*, *Domi-nance*); a wide table scrolls inside its frame.
- Phones: all pages of a Teaching Studio section can be seen; *Exam builder*, *Saved papers* and others were outside the screen.
- Phones: the questions of the question bank, the resource library and the course list use the full width, with their buttons below.
- Phones: *Open* buttons in Review reproducibility, full species names beside the IVI bars, larger links and folding headings for a finger, and more room for the search field (the clock is a sign only).
- *Which test should I use?* now hands the names of the groups and of the measurement to the test. The result says “higher for Male than for Female”; before, it said “Group 1” and “Group 2”.
- Rarefaction & extrapolation says “about 1 species was probably missed”, not “were”.
- The red sign *Not backed up* no longer appears after only trying the examples.

**For reviewers and developers**
- A review form that opens in the browser: the packet, the ten questions, the verdict and *Save my review* on one page (`tools/review_form.py`, `tools/review_form.html`, `tests/features/review-form.spec.mjs`).

## 2.3.1 — 2027-01-02
**Corrections. Please update: one of them concerns results.** Your saved work does not change.

- **Tables with an empty top-left cell, pasted from Excel:** Interaction networks, Water quality, Functional diversity, Repeated counts and Occupancy read the headings one column too far to the left and left out the last column, without a message. The names and all columns are now read correctly. **If your table had an empty top-left cell in one of these five tools, run the analysis again.** Tables with a word in that cell, such as *Site*, were always read correctly.
- The same for tables whose heading has no cell above the row names, as R writes them; here Many sites was affected too.
- Question bank, importing a CSV file: a correct answer written in full (*Left ventricle*) was stored as its first letter, so the answer key could be wrong. FieldClass now finds the option, and names the questions whose correct answer is not clear. Please check the answer key of questions that you imported in this way.
- Exam builder: after a question was swapped, the list moved up by one row, so a second click swapped the next question. It now stays in place.
- Scientific names are in italics in every chart: *Shorea robusta*, *C. cerinorubellum*, *Quercus* sp. Exported pictures, slides and manuscripts have them too. Settings & Backup → Profile and appearance turns this off, or takes your own list (`platform/engine/1229-scientific-names.js`).
- Data visualisation → *Box & bar plots*: the link at the top goes back to Data visualisation, not to the Statistics Lab.
- The button for a Word paper says *.docx*, which is the file you get.

## 2.3 — 2026-12-31
**All your attached files are in the automatic backup, and long pages are easier on a phone.** No result changes.

**Better**
- Attached files of more than about 180 MB together are divided into several backup files, in the backup folders and in the FieldClass folder. Before, more than about 380 MB could not be written at all. After a change, only the file concerned is written again.
- When you open the work of another computer, or the newest backup in a folder, all files with attached files are read. The password is asked once.
- Statistical Validation can be read on a phone: the results and the method registry are in groups that open, and you can search for a method.
- A button *Top* on phones and tablets brings you back to the top of a long page, for example in Help & user guide.
- Passwords: *Show* on every password box, a line that says while you type whether the second password is the same, a sign for Caps Lock, a suggested strong password, and a note to print. A new backup password is tried out before it is used, and Settings & Backup shows when you last checked it.
- Very common passwords, and passwords made of a few characters, are now called weak whatever their length.

**Repaired**
- Phones: *Back* closes a blackboard, a slide show or fast screening. Before, the page behind it changed and the board stayed in front.
- Phones: when the file is opened from the file manager, the browser may allow no storage at all. The blackboard, also with a PDF or pictures, now works there until the window is closed, and FieldClass says at once that nothing can be saved, with a button to the web app.
- If a blackboard cannot be opened, FieldClass says why. In a locked window the program no longer stops while it starts.
- If this browser had lost an attached file, the next automatic backup could replace the only file that still held it. That file is now kept.
- An error in the second backup folder was not noticed for attached files. It is now shown, and the files are written the next time.

**For developers**
- `platform/1225-attached-files-in-parts.js`, `fcwSplit` in `engine/1203-work-copy.js`, `platform/1226-to-top.js`. Version 2.2.1 reads the first of several files by itself; the others can be opened there with *Restore from a backup file*.

## 2.2.1 — 2026-12-31
**Settings & Backup in order, with the place of your backups.** Every setting works as before; saved work, backups and results are the same.

**New**
- **Backup location** shows where automatic backups go, for the first and the second folder, and where a downloaded backup goes. The browser tells FieldClass only the names of folders; you can add the full path once (**Add full path…**), and copy it from there later. It stays in this browser.

**Better**
- The page has six named sections: Back up and restore, Folders and files, Get something back, Profile and appearance, Practice and updates, Storage and removal. The links to them stay in place while you scroll, and the section that you are reading is marked.
- Backup and restore come first. “Reset workspace” and “Erase everything” come last, away from the backup buttons.

**For developers**
- The details for Zenodo named version 2.1 in release 2.2; a check now compares the version in all files.

## 2.2 — 2026-12-31
**Backups no longer interrupt your work.** No result changes: the reference values are the same as in 2.1. The backup files have the same format, and versions 2.1 and 2.2 open each other’s files.

**Better**
- Backups, the copy of your work in the FieldClass folder, and the check of the written file are made in the background. On a slow computer (simulated) with 10,000 references, 100,000 rows of data and 120 MB of attached files, the page was stopped for up to 1.8 seconds at a time before, and now for about 0.2 seconds.
- With two backup folders, the backup is made once and written to both, so both hold exactly the same file.
- When attached files cannot be written to the backup folder, for example because together they are larger than about 380 MB, you are told. Before, this was not shown.

**For developers**
- `platform/1222-backup-worker.js`; the page does the same work with the same code when a worker is not available. New test: `backup-worker.spec.mjs`.

## 2.1 — 2026-12-30
**How strong is the evidence? Bayesian analyses, beside the ordinary ones.** No earlier result changes, and saved work is the same. 3116 of 3116 values agree with R (2990 in 2.0).

**New**
- **Bayesian t-test** (two groups or pairs) and **Bayesian correlation**: a button beside the ordinary tests, on the same data. The Bayes factor says how strongly the data speak for an effect, or for no effect. The effect size has an interval that can be read as a probability.
- **Estimate a proportion** (Statistics Lab): one group or two, such as germination, infection or survival, with or without earlier data.
- **Bayesian meta-analysis** (Meta-Analysis Studio → 6. Bayesian): useful above all with few studies; with the effect to expect in a new study.
- Every one of them shows whether the conclusion depends on the prior, writes the methods text, and exports an R script. Data can be loaded from a dataset, and the analyses can be part of a recipe.

**For developers**
- Four methods (`statistics/engine/1221-bayes.js`), 39 reference cases computed with BayesFactor, bayesmeta and exact integrals in R. Nothing is simulated.

## 2.0 — 2026-12-30
**Files go where you want them, and home ranges are safer to read.** Your saved work and the 2990 reference values are unchanged.

**New**
- **Where should files be saved?** (Settings & Backup): the Downloads folder as before, “Save as” each time, or the FieldClass folder under *Saved files*. A file is never written over; when the chosen way is not possible, it goes to Downloads with a message. A cancelled backup does not count as a backup. In Chrome and Edge on a computer.
- The card of the FieldClass folder offers a password when the copy of the work and the backups in it are not protected.
- **Home range:** a warning when the reference bandwidth does not suit the positions (several separate places, or a narrow strip), with the area at 60% of it and a button to use it. The bandwidth can be 80% or 60% of the reference bandwidth; the methods text and the R script say so.
- Update & install in the downloaded file names the address of the web app.

**Repaired**
- **Menu:** a second click on Statistics Lab, Data Laboratory or Research Hub closes the list of its pages again. A small arrow shows which entries have a list.
- **Backups and copies with large attached files** stop the page for a shorter time, and a message says that the backup is being made. The files themselves are the same as before.
- **A drive that no longer answers:** “Copying…” stayed for ever and “Copy now” gave no answer. FieldClass now says that the drive is slow, and what to do.
- **Home range, times with AM and PM:** “2:30 PM” was read as 2:30 at night. If your times had AM and PM, calculate again: the areas stay the same, but Schoener’s ratio, the interval and the curve of the growing area can change. Dates that do not exist, such as 31/02/2025, are refused and named; names of months are read.
- **Excel import:** seconds were lost; a time without a date came in as 1899-12-31; in countries with summer time a time in the skipped hour was shifted.
- **Pasted tables:** decimal commas in every column of a table with semicolons; quotation marks in tables with tabs or semicolons, and within a text; numbers such as 1,5E-07; the code for “missing” in tables with semicolons.
- **Data Package and other CSV files:** an empty cell in a table of one column was lost.

**For developers**
- **Fuzzing** with fast-check: 18 rules for everything that reads tables, files, references, dates and times (`tests/fuzz.js`). It found most of the faults above.

## 1.99.1 — 2026-12-29
**A repair for phones.** Statistical methods, results and the format of saved work are unchanged.
- **Repaired:** on a phone with a new version of Chrome, the side menu was longer than the screen and could not be scrolled. *Update & install* and *Settings & Backup* were out of reach. Found by the author on his own Android phone. This concerned the file and the web app.
- **Repaired:** the button *Install FieldClass* said nothing when the browser refused to install, or when the phone added no icon. It now says what happened and what to do, step by step for Android.
- The user guide and the README name the address of the web app: https://shripkj-stack.github.io/fieldclass/.

## 1.99 — 2026-12-29
**FieldClass as an app that can be installed.** The statistical methods, their results and the format of saved work are the same as in 1.98. The file for ordinary use, opened from a folder, works as before.

**When FieldClass is opened from a web address (https)**
- **New, installation as an app** on Windows, Mac, Linux, Android, iPhone and iPad, with pictures in the install window and a menu on the icon (Statistics Lab, Biology Toolkit, Data Laboratory, Teaching Studio).
- **New, Update now:** a new version is fetched from the same address and waits until you load it. FieldClass saves your work first. Before, the version could change while other windows were open, and Update & install explained how to replace a file, which an installed app does not have.
- **New, the offline copy is checked:** the page is kept only when its SHA-256 is that of the version it belongs to. A half-finished upload is refused, and the version you have goes on working.
- **Repaired:** the app was downloaded twice for offline use (14 MB in place of 7), possibly from an old copy in the cache of the browser. Two copies in different folders of one address deleted each other's offline copy, and were taken for one app.
- **Repaired:** the first visit could stop while loading, mostly in a private window, because the offline copy was made before the page was complete. On an ordinary host the app is now downloaded only once.
- **Repaired:** Update & install showed the instructions for the file when it was opened just after the start.
- The start card says that a web address has a workspace of its own, and how to bring your work with a backup.
- **Good to know, one address, one workspace:** a browser keeps saved work for a whole address, not for one folder. The guide, the start card and the web package say so, and advise an address with nothing else on it.

**On a phone**
- **Repaired:** the buttons under Component updates were squeezed to a few letters; each component now has a block of its own.

**For developers:** `node tools/pwa.mjs FOLDER` makes the folder for a web address. `pages.yml` puts each signed release on GitHub Pages, when the owner has turned it on.

## 1.98 — 2026-12-29
**Proven on ordinary computers.** The statistical methods and their results are the same as in 1.97. Backups can be exchanged with 1.97 in both directions.

**Damaged backups**
- **New, a cut-off or damaged backup can still be used:** FieldClass shows what can be read and what is missing, and adds it to your work with Merge. Before, such a file was refused completely. A dataset with missing rows is marked “(incomplete)”.
- **New, a check value in every backup:** FieldClass says when the contents were changed after the file was saved, for example by a failing USB drive.
- **New:** a warning when a backup was made with a newer version, and plain words for an empty file, a wrong file and a protected file that is not complete.
- **New, automatic backups go back further:** beside the newest files, the last one of each of the seven latest days is kept. “Find the newest backup” passes over files that are not complete.
- **Repaired:** the attached files of a backup were already put into the browser when you only looked at it and chose Cancel. A damaged attached file is now left out, and FieldClass says so. Many large attached files are downloaded in several files.
- **Repaired:** 62 kinds of damage inside a record, such as a quiz without questions, stopped a page. They are now repaired on opening, and FieldClass says so.

**Large files and slow computers**
- **Repaired, large PDFs on the blackboard:** a PDF above about 127 MB could not be opened. PDFs of 246 and 473 MB were opened in the test.
- **New:** when changes cannot be saved, a bar says so on every page, with the reason and a button for a backup. Before, there was one message only.
- The measured limits are in the user guide, under Limitations.

**Keyboard and screen reader**
- **Repaired:** when you went backwards with Shift+Tab, the bar at the top could cover the selected field. The pages are now tested with the rules of WCAG 2.2.
- **Repaired:** the data boxes of the Biology Toolkit have names for screen readers, the contents list of the guide can be scrolled on low screens, and pages do not glide when your computer is set to reduce motion.

## 1.97 — 2026-12-29
**No wrong number that looks right.** No correct statistical result changes (one faulty one does, see life table), and the format of saved work stays the same.

**Excel sheets with many columns**
- **New, FieldClass asks which columns you want** when you paste a table that holds more than the test needs. Before, the box for three or more groups took every column of numbers as a group, also plot numbers or a second measurement. It now asks in the boxes for one list, two groups, pairs and several groups. A simple table, with one column for each group, is pasted as before.
- **New, the types of the columns are recognised** when you import an Excel or CSV file: number, date or text. You see the list at once, with the cells that do not fit, and can correct it there or later under ⚙ Variable. Before, every column was “text”, so a wrong entry was not marked. Numbers such as 007 stay text.

**Codes for “not measured”**
- **New:** a number such as −99 or −999 that lies far from your other values is pointed out under the box and after an import. One click treats it as missing. Nothing is changed without your click.

**Inside the calculations**
- **New, a second guard:** each statistical method now refuses input that it cannot use, such as a word or an infinite number in a list, rows of different length, or lists that belong together but differ in length. The pages already checked what you type; the methods now also check by themselves. 747 damaged inputs are tried on every change, and all are refused. The 2990 values compared with R are the same as before.

- **Repaired, life table:** when the number of daughters was missing for one age, it was counted as 0 without a word. FieldClass now asks you to write 0 or leave the column out. If you made a life table with an empty cell in that column, run it again.
- **Repaired:** an infinite value in a table of species and samples stopped the page. It is now refused with the row.

**For those who want to check the file**
- **New, a signed release:** GitHub builds the file again from the source, compares it with the file of the release and signs a statement of where it comes from. The list of the libraries inside is added to the release. How to check a copy: SECURITY.md.
- Small tidy-ups after an automatic code check (CodeQL); none of the points could be used for an attack.

## 1.96.1 — 2026-12-29
**Repairs for the blackboard and for work in two windows.** No statistical result changes, and the format of saved work stays the same.

**Blackboard**
- **Repaired, undo no longer removes a PDF** or picture that you opened to write on. It takes back your writing only. A PDF goes when you close its tab or delete its page, and that can be undone. When the next step to undo is in another tab, FieldClass says so and stays where you are.
- **Repaired:** a text that grew longer than the screen could push the page out of sight. The page now moves along.
- **New, auto-hide the tools:** a button in the toolbar. The tools go away when you write and come back at the lower edge, with the button or with H. The page does not jump.
- **New, text boxes can be moved and resized** while you write, on the board and on a PDF: move, width, size of the letters. Long lines are broken at the edge of the paper, and letters start at a fitting size on a PDF.

**Two windows** (with one window open, nothing was affected)
- **Repaired, a value could reach the wrong row:** with a dataset open in one window, and a row above deleted in the other, a correction in the first window was written one row too low. The table is now drawn again, and an entry you are typing goes to its own row or, if that is not certain, is not written and is shown to you.
- **Repaired, an open form could undo the other window's change:** saving a form that was open wrote all its old fields back. Fields you did not touch now follow the other window, and FieldClass asks when both changed the same field. A record deleted in the other window is kept if you save its form.
- **Repaired, one of two versions could be lost:** when both windows changed the same record at the same time, only records with a name or title kept both versions. Now every kind of record does, also questions, lectures, evidence, screening decisions, effect sizes and ratings.
- **New, Compare the versions:** the second version is kept beside your work, not among it, so it is never counted as one more study. See what differs and keep one, use the other, or keep both. Undo is there.
- **If you worked in two windows before:** look through datasets that you edited in one window while deleting rows in the other.
- One of these problems was found by an outside technical audit of 1.96, the other two while repairing it.

## 1.96 — 2026-12-28
**A new logo, and a test guide that also covers field studies.** No statistical result changes, and saved work is not touched.
- **“Which test should I use?” now asks about the design** for species diversity, for “How many animals are there?” (new) and for combining studies. It names the method, says why, lists what to make sure of, and opens the right page. Before, it only listed links, and mark–recapture was missing.
- 19 more study designs are tested (49 in all), so 35 of the 84 methods have passed every check that comes before an independent review; it was 19.
- **A new look for the user guide.** The PDF has an illustrated cover, contents with page numbers that can be clicked, a colour for each area, pictures of the app, numbered steps and page headers. The Help page has the same colours, and links to each part of a chapter. The chapters now follow the order of the menu.
- **Video 19**, black out names and set a password, opens from the Video button on these two pages of the Document Studio.
- **Repaired:** in the dose–response chart a point at 100% or 0% was cut off at the edge.
- The upper arm of the F is now a damselfly that rests on the tip of a young shoot, with a leaf at the middle of the stem. The F is white and the C green, on the same blue sky and green field. It is used in the menu, the browser tab, the desktop icon, the web package and the printed guide.
- At sizes below 36 pixels, as in a browser tab, a simpler F with thicker lines is drawn, so that both letters stay readable.
- **Good to know:** a desktop icon made earlier keeps the old picture until you make it again under Update & install.

## 1.95.1 — 2026-12-28
**A repair for “Black out text”.** No statistical result changes.
- **Repaired:** when a second file was opened right after the first one, a message (“the worker is being destroyed”) could stand in place of the page. Saved files were not affected.
- **New:** “Larger view” shows the page as wide as the window, so that boxes can be drawn more exactly.
- Practice files for blacking out names are in `examples/`.

## 1.95 — 2026-12-28
**Document Studio: black out names, and set a password.** No statistical result changes.

**New**
- **Black out text:** find words, e-mail addresses and long numbers, or draw boxes over text, pictures and faces. A page with a box becomes a picture that was painted black before it was stored; the other pages stay text, and only what they show is copied. Author, title, bookmarks, comments, attached files, scripts and form fields are left out. The finished file is opened again and searched before it is saved.
- **Screenshots and photos** can be blacked out too: open or paste (Ctrl+V) PNG, JPG or WebP pictures and save them as pictures again, or as one PDF. With OCR set up, names in pictures and scans are found by themselves, also in tables with lines.
- **Password:** save a copy that is encrypted with AES-256 (PDF 2.0, revision 6), with optional requests not to print, copy or change. For a file with a password that you know, save a copy without it; files protected with RC4 and AES since PDF 1.1 can be read.
- A PDF cannot stop screenshots. The tool says so, and helps to write the reader's name on every page instead.
- Checked with qpdf: 15 kinds of protected files, and copies that hide text in forms, comments, layers, thumbnails and shared pictures.
- **Videos 17 and 18**, Point pattern and Spatial autocorrelation, open from the Video button on these pages; their practice files are in `examples/`.
- **Repaired:** with positions in degrees, the two spatial tools also named “Home range” under “How far the method is checked” and in the Analysis history. No result was wrong.

## 1.94 — 2026-12-28
**Spatial statistics: are points clustered, and are neighbours alike?** No existing result changes.

**New**
- **Point pattern** (Biology Toolkit → Field, vegetation and laboratory): are nests, trees, burrows or colonies clustered, evenly spaced or random? Ripley's K and L and the Clark–Evans index from mapped positions, in a rectangle or a plot of any shape, for all points or one species, tested against random patterns.
- **Spatial autocorrelation:** do places close together have similar values? Moran's I with a permutation test, a map, and a correlogram that shows how far the similarity reaches. Also for the residuals of a model.
- Positions in metres or in latitude and longitude, R script and methods text for both.
- **Warnings:** an estimated plot, few points or places, equal positions, and places without a neighbour.
- Checked against the R packages spatstat and spdep: 13 new cases with 63 values, all equal. The app now compares 2,990 values with R.
- **Videos 15 and 16**, Cox regression and Home range, open from the Video button on these pages; their practice files are in `examples/`.

**Not included:** kriging, patterns of two species, inhomogeneous patterns, local Moran's I and spatial regression.

## 1.93 — 2026-12-27
**Home range: how large is the area that an animal uses?** No existing result changes.

**New**
- **Home range** (Biology Toolkit → Populations and animals): from GPS, radio-tracking or sighting positions, for each animal the kernel areas (95% and the 50% core) and the minimum convex polygons (100, 95 and 50%), with a map to scale.
- **Latitude and longitude or metres.** Degrees are converted to metres in the right UTM zone.
- **Overlap:** how much of each home range other animals used too, and Bhattacharyya's affinity.
- **Warnings:** too few positions, an area that still grows, positions that are not independent, and a position very far from the others.
- **Areas for GIS and Google Earth:** GeoJSON and KML files, R script and methods text.
- Checked against the R packages adehabitatHR and sf: 13 new cases with 44 values, all equal. The app now compares 2,927 values with R.

**Not included:** a background map, movement paths, and kernels for autocorrelated positions.

## 1.92 — 2026-12-27
**Cox regression: what makes an event come sooner or later?** No existing result changes.

**New**
- **Cox regression** (Biology Toolkit → Populations and animals): the effect of several factors at the same time, numbers and groups, on the time to death, germination, hatching or recovery. Hazard ratios with intervals and a chart, a test of each factor, expected curves, R script and methods text.
- **Check of the assumption:** FieldClass tests whether each effect stays the same over time, and says what to do when it does not.
- **More choices:** a separate baseline for each group (strata), and several rows of the same individual (robust standard errors).
- **Warnings and refusals:** too few events for the number of factors, a group in which nobody had the event, factors that say the same.
- Checked against the R package survival: 13 new cases with 95 values, all equal. The app now compares 2,883 values with R.
- Recipes can repeat a Cox regression on new data.
- Video 14, Repeat your statistics on new data, is linked in the guide and on the Analysis history page.

**Not included:** factors that change during the study, late entry, competing risks and random effects.

## 1.91.1 — 2026-12-27
**Two small repairs.** No statistical result changes.
- Analysis history: after the first analysis in a new workspace a message said that the log was found missing and was restarted. Nothing was missing. The message now appears only when a log is really gone. (Older than 1.91.)
- *Open in the tool* now also says how many cells were left out because a value is missing.

## 1.91 — 2026-12-27
**Repeat your analyses on new data.** No statistical result changes, and the analyses you have already made stay as they are.

**New**
- **Recipes** (Statistics Lab → Analysis history): tick analyses that you have made, save them as a recipe, and run them with the same options on another dataset. When a column or group has another name in the new data, FieldClass asks which one it is.
- **Two runs side by side:** every number of the new run beside the earlier one, with the difference. Two records of the history can also be compared.
- **Every test of the Statistics Lab can load a dataset** by the names of its columns, with all rows or only some, such as one site. Before, values had to be pasted or typed.
- **Open in the tool:** an analysis from the history opens again with its data and options.
- **Share a recipe** as a file, for a colleague or a class. The data are not in it.
- **▶ Video on Home** opens the list of all videos instead of the first one. On the page of a tool it still opens the video about that tool.

**Good to know**
- A step needs an analysis made with 1.91 or later on data from a dataset. Meta-analyses cannot be steps yet.
- A difference between two runs is not a test. To ask whether two years or sites differ, test their data together.

## 1.90 — 2026-12-27
**Stricter protection, and work without a mouse.** No statistical result changes.

**Security**
- **The browser now runs only FieldClass's own scripts.** All 1,146 buttons, boxes and menus with code in the page were changed to a form that the browser never runs as code. Code hidden in an imported file or pasted text is refused, also if it got past the other checks.

**Keyboard and screen reader**
- After a choice the focus stays where it was. Before, many pages sent the keyboard back to the start of the page.
- After opening a page with the keyboard, the focus is on its heading, and the title of the window names the page.
- A screen reader hears that a calculation runs and the first sentence of the result, and what a button in a list acts on ("Delete: Lake 2").

**New**
- **Report a problem** (Give your opinion, or Details in an error message): a report for the developer without research data. You see all of it first; nothing is sent.

**Repaired**
- Screening: Edit and Delete did nothing for the records of the example data.
- OCR: when a PDF already holds text, that text is shown with its lines, and Bengali and other Indian letters that were stored in pieces are put together again (also in Extract text and in the syllabus import). FieldClass now says that OCR was not used, and offers to read these pages with OCR.
- OCR: some PDFs from Word look right but hold wrong Bengali letters (fonts such as Kalpurush). FieldClass now notices this and reads these pages with OCR by itself, in Bengali alone when there is almost no English. Extract text and the syllabus import give a warning.
- OCR: three certain misreadings of Bengali are corrected and listed, such as খতু → ঋতু.
- OCR: words that mix two scripts, such as 119০০9, are listed for checking. New buttons Clear (file and result) and Clear result.
- Guide: the chapter about the limits of FieldClass did not open. (Older than this version.)
- Forms: the cursor could jump back to the first box just after a form opened.

## 1.89 — 2026-12-27
**Your work on a USB drive, safely.** No statistical result changes.

**Please update if you use one FieldClass folder or backup folder on more than one computer.** In versions 1.87 to 1.88.1 (and earlier with a shared backup folder) each computer deleted the oldest automatic backups in the folder, also those of the other computer, and replaced its file of attached files. The work in the browser was never touched. Now each computer writes and deletes only its own files.

**New**
- **A copy of all your work** goes to the folder *Workspace* in the FieldClass folder a few seconds after each change. "📁 Copied" in the top bar shows the time; "Copy now" says when a USB drive can be ejected. It can be switched off in Settings.
- **Open the work on another computer:** "Open my FieldClass folder…" on Home. You see what is in the copy before anything changes; a safety copy is kept, and Undo goes back. When another computer has newer work, a message says so; nothing is taken over by itself.
- **Restore shows what exists only on this computer,** and offers Merge first in that case.
- **Backups are read back after writing.** Older ones are deleted only when the new one is correct.
- **Check a backup file** in Settings: see whether a file can be restored, without changing anything.
- **A question before closing** the window while a calculation runs.
- When most of the work is removed, the earlier copy in the folder is kept beside the new one.

**Not in this version:** combining two copies by itself, and clearing a computer with one click.

## 1.88.1 — 2026-12-26
**A repair of the start.** No statistical result changes.
- Version 1.88 showed the message "This page could not be shown. Part of the saved workspace seems to be damaged" for a moment at every start, on a slow computer for a second or longer. Nothing was damaged: the first page was drawn before all of the program was read. A test now watches the start for this.
- Biology Toolkit, *Many sites*: opening another view, or Reset and Undo, while the permutation tests were still running could stop the page with an error or leave it waiting. Undo now starts the calculation again. (This fault is older than 1.88.)

## 1.88 — 2026-12-26
**Go on working while a large analysis runs.** No statistical result changes: all 2788 compared values agree with R as before.

**For users**
- **Large calculations run in the background,** now also linear models and GLMs, and Fisher's exact test with large counts. Small tests are still done at once.
- **🔄 running** in the top bar shows what is being calculated, with Stop and a way to its page. When you are on another page, a message says that the result is ready.
- **Up to three calculations at the same time.** Stop ends only the one you choose. Before, there was one queue, and Stop ended everything.
- **Large data no longer freezes the window.** Longest pause before and after, on our test computer: ANOVA with 10 groups of 5,000 values 2.5 → 0.1 s; mixed model with 5,000 rows 3.8 → 0.2 s; Fisher's test with 34,500 counts 1.5 → 0.3 s; GLM with 20,000 rows 0.9 → 0.1 s; t-test with 2 × 50,000 values 1.1 → 0.2 s.
- Charts with thousands of values draw an even selection of the points and say so. The calculation uses every value.

**For developers**
- **Modules.** A new part of FieldClass describes itself with `fcModule({…})`: pages, menu, search words, calculations. No existing file has to change. A module can wait in the file until its page is opened for the first time; the Statistical Validation page is the first that does.
- `examples/module-template/` is a working module to copy; see "Adding a module" in `docs/DEVELOPING.md`.
- `fcAuto` runs small work on the page and large work in a worker, with the same code.

## 1.87 — 2026-12-26
**One folder for your files, on this computer or on a USB drive.** No statistical result changes.

**For users** (Chrome or Edge on a computer)
- **Settings & Backup → FieldClass folder:** choose a place once. FieldClass makes the folder and everything in it, for new projects too, and makes any folder again that is missing. Automatic backups and blackboards go there as well, unless you chose other folders for them.
- **Each project in its own folders:** *1 Data*, *2 Literature PDFs*, *3 Manuscripts*, *4 Results and figures*, *5 Reproducibility*. Click **💾 Save to its folders** on the project page. A file that you changed yourself is never written over.
- **PDFs of papers:** add many at once. FieldClass finds the reference of each PDF by its DOI, title or file name, shows the list to check, and saves each file with a clear name. Open a paper from the list of references or from Fast screening; show only the references with or without a PDF.
- **Look in the folder** finds PDFs that you put into the folders yourself, or renamed.

**In every browser**
- **⤓ ZIP** on the project page saves the same folders in one file. PDFs of papers are left out, because most are under copyright.

**Good to know**
- Your work itself still stays in the browser; the folder holds copies, PDFs and backups. Working directly from a USB drive on several computers is planned for a later version.
- Project files and PDFs in the folder are ordinary files. Backup protection covers only the backups.

**For developers**
- `engine/1201-folder.js` (names, matching of PDFs), `platform/1201-folder.js` (folder access). `rvPackageFiles`, `msDocxFile` and `refRis` return files without downloading them.

## 1.86 — 2026-12-26
**Document Studio: handouts, smaller files, and nothing lost on the way.** No statistical result changes.

**Please read, if you shared part of a PDF:** in earlier versions a PDF made with *Split / extract*, *Organise pages* or *Merge* could secretly still store pages that you had left out, when a link (for example in a contents page) or a form field led to them. They were not shown, but they could be found in the file. This is repaired. If you shared such a file, for example some pages of an exam paper with answers, make it again with this version. *Metadata & privacy → Inspect this PDF* now shows hidden pages, and *Save cleaned copy* takes them out.

**New**
- **Handouts & booklet:** 2, 4, 6 or 9 slides on a sheet, or 1 to 3 with lines for notes; a heading in any language; or a booklet to print on both sides and fold.
- **Compress → Smaller pictures:** only the pictures become smaller; the text stays text and can be searched.
- **Bookmarks, links and fillable fields are kept** when you merge, organise or split. You are told what could not be kept.
- **Preview first**, before a file is saved.
- **Go on with this new file:** use the result in the next tool, or open it on the blackboard. Any PDF in the Document Studio can be opened on the blackboard.
- **A practice PDF** (an invented lesson about mangroves) to try the tools.

**Smaller changes**
- Video 13, a literature review step by step, is linked from the Research Hub and the guide.
- Meta-Analysis Studio: a short help on choosing the model; the heading of the forest plot is no longer covered by the download button.
- Fast screening: the example words are about general biology.

**For developers**
- `pdftTake` copies pages between PDFs without following links to other pages; `pdftKeep` rebuilds bookmarks and forms; `pdftGhosts` finds pages that are stored but not shown.

## 1.85.1 — 2026-12-26
**Repairs in the Document Studio.** No statistical result changes.

**Please read, if you cleaned a PDF with “Metadata & privacy”:** in earlier versions attached files, scripts and comments were made invisible, but they were still stored in the cleaned copy. Update, and clean the **original** PDF again before you share it. *Inspect this PDF* now shows such leftovers, also in copies that you made earlier.

**Repaired**
- **Metadata & privacy:** what you tick is really taken out, and the finished file is opened again and searched before you get it. *Inspect this PDF* no longer stops with an error when a PDF has an XMP block.
- **Read scanned pages (OCR):** the text of one scan can no longer be saved on the pages of another PDF.
- **Watermark & page numbers:** page numbers and footer stand inside the visible page, also in cropped PDFs; Bengali and other scripts work in the page number.
- **Merge:** bookmarks with Bengali names or brackets are correct; WebP pictures can be added; protected PDFs are marked in the list.
- **Split / extract:** “Extract” uses all page groups that you write. Page groups of the last PDF are not kept for the next one.
- **Compress:** a copy that is less than 1 % smaller is not saved.
- **Merge, organise and split** tell you when bookmarks or fillable form fields are not kept.
- Files and pages can be reached with the keyboard; selected pages are readable in dark mode; wider fields on a phone.

**For developers**
- pdf-lib writes every object that it knows, also unreachable ones: `pdftPrune` removes them, `pdftHidden` searches a file. New tests in `tests/features/document-studio.spec.mjs` examine the saved files.

## 1.85 — 2026-12-26
**From search to manuscript: a better Research Hub.** No statistical result changes.

**For users** (Research Hub)
- **Import that you can check first.** Choose several files at once; a window shows what was found, the duplicates and what is missing before anything is saved. New formats: PubMed (.nbib), Web of Science, EndNote (.enw), and CSV files from Scopus, PubMed, Zotero or your own table. Volume, issue, pages, publisher and links are kept.
- **Repaired:** all records of a PubMed .nbib file became one reference; CSV files were added without a check for duplicates, and some of their columns were lost.
- **Clearer list of references:** status of each reference, filters, DOI links.
- **Several reviews**, each with its own references, screening, PRISMA diagram, evidence, risk of bias and effect sizes. References can be moved from one review to another.
- **Evidence:** the included studies that still need a record, your own fields, ready sets of fields, CSV, and the numbers of a study sent to the effect-size calculator.
- **Citations in manuscripts:** ＋ Cite, and a reference list in APA, Harvard or Vancouver style, with a preview. **＋ From the review** inserts the methods text, PRISMA numbers and diagram, and a table of the studies.
- **Word file:** figures are now placed in the document, not saved beside it.
- **An example review** (invented data), and a "Next" line in each section.

**For users** (Teaching Studio → Blackboard)
- **A PDF opens much faster.** The first page appears at once, because each page is drawn only when you come to it. Before, all pages were turned into pictures first.
- **Tabs:** each PDF has its own tab beside the board. **Repaired:** a second PDF was put between the pages of the first one.
- **Choose how to open a PDF:** the whole PDF to scroll, page by page, or as pages of the board; all pages or only some.
- **Saving as PDF:** only this tab, or only the pages that you wrote on. PDF pages without writing are copied as they are, so their text stays text.

**For developers**
- `src/js/research/engine/1192-reference-files.js`, `1193-citations.js`, `1194-reviews.js`; pages in `src/js/research/1195`–`1198`. Tests: `tests/references.mjs`, `tests/features/research-hub.spec.mjs`.
- Blackboard: a page of a PDF is `{im: file, pg: page, pw, ph}` and the PDF is kept once; `t` names the tab of a page. `bdRange`, `bdAfter`, `bdPick` in `engine/1186-blackboard.js`; two more tests in `tests/features/blackboard.spec.mjs`. Boards from earlier versions open without a change.
- New in a workspace: `reviews`, `reviewId`, `extractCfg`; `litId` in extraction records; `rv` in the data of a meta-analysis record. The open review stays in the same places as before (`literature`, `screening`, …), so older backups open without a change.

## 1.84.1 — 2026-12-25
**A repair for presenting slides.** No statistical result changes.

**For users** (Teaching Studio → Presentations, while presenting)
- **Repaired:** when you pressed the mouse on a picture, the browser started to drag the picture, and the pointer trail, "enlarge a part" and moving an enlarged slide stopped. They now work on pictures too. The pen was not affected.
- **New video:** [Digital blackboard and presentations for teachers](https://youtu.be/AQta8DUGECc) (3:22). The ▶ Video button opens it on the Blackboard and Presentations pages.

**For developers**
- One more test in `tests/features/present-tools.spec.mjs`; it fails without the repair.

## 1.84 — 2026-12-25
**Pointer with a trail, spotlight, easy zoom and neat lines, on the blackboard and on your slides.** No statistical result changes.

**For users** (Teaching Studio → Blackboard)
- **Pointer with a trail** that goes away by itself. Press while you move and it stays about two seconds, to underline or circle something. Four colours.
- **Spotlight:** the page is dark except round the pointer, in four sizes.
- **Zoom bar:** larger, smaller, whole page; **enlarge a part** by drawing a box round it; **page as wide as the screen** for PDF pages; and a hand to move the page. The space bar, Page Down and the arrows work too.
- **Neat lines:** hold the pen still at the end of a line or a circle and it becomes straight or round. Letters are not changed.
- **More room:** H hides or shows the tools and F switches full screen on or off; both have a button too. **?** shows all keyboard shortcuts.
- **Sharper PDF pages** when you enlarge them (for PDF files that you open from now on).

**For users** (Teaching Studio → Presentations, while presenting)
- The same **pointer** (trail, dot, spotlight, four colours), also in the projector window.
- **Zoom:** enlarge a part of a slide by drawing a box round it, with + and −, with two fingers or Ctrl + wheel; drag the slide to move it.
- **Eraser** and **neat lines** for the pen; **H** hides the tools, **F** switches full screen, **?** shows all keys.

**For developers**
- `bdTrail` and `bdNeat` in `src/js/teaching/engine/1186-blackboard.js`; four more tests in `tests/features/blackboard.spec.mjs` and one file `tests/features/present-tools.spec.mjs`.

## 1.83 — 2026-12-25
**An easy start for teachers, researchers and students, and a form for your opinion.** No statistical result changes.

**For users**
- **How will you use FieldClass?** Home asks this on the first visit and then shows the first steps for a teacher, a researcher or a student. The side menu shows the pages for that work first; all other pages are under *More pages*. Change it on Home or in Settings.
- **Give your opinion** (System): a form of about five minutes. You rate only the parts that you used, answer the ten statements of the System Usability Scale, and write what is missing. It asks for no name and works without internet. Send it as an Excel file, or online with a Google Form that opens with your answers filled in.
- **For people who collect opinions**, for example after a workshop: open all answer files at once and see the usability score, the ratings of each part and all comments.
- *Erase everything* now also removes the small settings of the timer, the blackboard and the update check.

**For developers**
- `src/js/platform/engine/1190-opinion.js`, `src/js/platform/1190-opinion.js`, `src/js/platform/1191-use-as.js`; `state.useAs` in the workspace; `tests/features/opinion.spec.mjs`. The Content Security Policy is unchanged: the online form is opened as a page of its own.

## 1.82 — 2026-12-25
**A blackboard for your classroom, updates inside FieldClass, and a clock with timer.** No statistical result changes.

**For users**
- **Blackboard** (Teaching Studio → 🖍 Blackboard): a full-screen board for touch screens, pen tablets and online classes. Pen, highlighter, eraser, shapes, text with sub- and superscripts, pointer, curtain, eight chalk colours, zoom with two fingers, undo.
- **Graph paper** and other lines on five kinds of board; shapes can snap to the lines.
- **Pages:** add, copy, move, delete and see all pages at once. **Reset** clears a page or the whole board, and can be undone.
- **Write on pictures and PDF files:** each picture or PDF page becomes a page to write on. Pictures, the drawings without labels and your own diagrams can be put on the board.
- **Save as PDF:** all pages or one, on white paper to save ink, with or without the lines. In Chrome and Edge, boards can also be saved in a folder of your computer each time you close them.
- **Window for online classes:** share only the board in Meet, Zoom or Teams, without your tools.
- **Update & install** (side menu → System): look for a new version, read what is new, download it, and put it over your file without leaving FieldClass. The download is checked against the released file. FieldClass looks only when you click, or once a week if you switch that on. How to install and start, the desktop shortcut, offline use and component updates moved here from Settings.
- **Clock and timer** in the bar at the top of every page, with a stopwatch. The timer keeps running when you change the page, and is shown on the blackboard.

**For developers**
- `src/js/platform/engine/1188-app-update.js`, `src/js/platform/1188-app-update.js`; the Content Security Policy now also allows the releases and files of this repository on GitHub, and no other address there; `tests/features/app-update.spec.mjs`. The release must keep the asset name `fieldclass.html`, and the file in the tagged commit must be the same as the asset.
- `src/js/teaching/engine/1186-blackboard.js`, `src/js/teaching/1186-blackboard.js`, `src/js/platform/engine/1187-timer.js`, `src/js/platform/1187-clock-timer.js`; `state.boards` in the workspace; `tests/features/blackboard.spec.mjs`.

## 1.81 — 2026-12-24
**Richer diagrams for biology.** No statistical result changes.

**For users** (Teaching Studio → Diagrams & infographics)
- **Twelve new templates:** drawing to label, food web, ecological pyramid, pedigree, Punnett square, phylogenetic tree, pathway, identification key, layout of a field experiment, Venn diagram, timeline and graphical abstract. Ratios of crosses, shares in a pyramid, places in a pedigree and random field plans are worked out for you.
- **Eight drawings with labels:** animal, plant and bacterial cell, nerve cell, leaf, flower, heart and eye. Labels as names, numbers or lines to fill in; in colour or in black lines.
- **172 icons** in groups with a search box (before: 28).
- **Group, lock, crop,** resizing several things together, five more shapes, and arrows that mean "inhibits".
- **Scale bars** that keep the right length when the picture is resized or cropped.
- **Step by step on a slide:** the parts of a diagram appear with your clicks.
- **Colours of a slide theme** for the whole diagram.
- **Open an SVG file:** a diagram saved by FieldClass can be changed again in every part; a drawing from another program opens as a picture.

**Corrected**
- Labels now follow their picture when both are moved, and stay on their parts when the picture is resized.
- Diagrams from files and backups are checked more strictly when they are opened.

**For developers**
- `src/js/teaching/engine/1182-diagram-icons.js` (made by `tools/diagram_icons.py`), `1183-diagram-drawings.js`, `1184-diagram-templates.js`, `1185-diagram-tools.js`, and the page side `1185-diagram-studio.js`; `tests/features/diagram-studio.spec.mjs`.

## 1.80 — 2026-12-24
**Design your slides, and print handouts.** No statistical result changes.

**For users**
- **Design** (in an open presentation): 13 themes, your own colours, five decorations, six fonts, and the name and logo of your college on the slides.
- **New slides:** question with hidden answer, several pictures, big number, quotation, timeline, equation, and references from your library.
- **Questions from the bank** become slides whose answer appears with the next click.
- **Chart to slide:** a chart from an analysis or from any chart page goes on a slide, with its numbers. The slide says so when a later run gives other numbers. Diagrams on slides offer the new drawing when you change them.
- **Handouts:** 2, 3 or 6 slides on a page with lines for notes, or your own notes.
- **Free slides:** lines show when things are level; 20 shapes to add; things can be turned, coloured, or kept hidden until the last click.

**Corrected**
- **Imported shapes:** suns, moons, drops, hearts, lightning, frames, arcs, waves and rectangles with cut or round corners are drawn in their own form. Some of them became plain circles or rectangles without a word; every shape that is still simplified is now counted in the import note.
- **The search box** in the list of references for study materials did not hide what did not match.
- The number of the selected slide could not be seen in the list.

**For developers**
- `src/js/teaching/engine/1181-slide-design.js` (themes, contrast, layouts, snapping) and `1181-slide-design.js`; `dkT(deck)` is the one place that resolves a theme; `tests/features/slide-design.spec.mjs`.

## 1.79 — 2026-12-24
**Import your slides, and present with notes and a pen.** No statistical result changes.

**For users**
- **Import slides** (Teaching Studio → Presentations): PowerPoint files keep their look (texts, pictures, shapes, tables, charts, notes); PDF pages, Word files and text become slides. Choose the slides you want, and see what was left out. Pictures are made as small as the slide needs.
- **Free slides:** move, resize and rewrite texts and pictures on the slide. Any layout can be turned into a free slide.
- **Presenter view:** your screen shows the notes, the next slide and a timer; a second window for the projector shows only the slide.
- **While presenting:** pen, highlighter, pointer, white page, black screen, all slides at a glance, points one by one, hidden slides.
- **Undo and Redo,** dragging slides into order, and slides from your other presentations.
- **News on WhatsApp:** the guide and the README link to the FieldClass channel, which announces new versions.

**Corrected**
- **Dark mode** changed the colours of some texts on slides.
- The presentation editor was too wide for a phone.
- Distance sampling and Repeated counts now have line icons like the other tools.
- Outdated counts of test cases and methods in the README and the guide. The tests now also check that the guide in the app has every section of the online guide.

**For developers**
- `src/js/teaching/engine/1178-slide-elements.js` (pure drawing and PowerPoint XML of free elements), `1178-slide-import.js`, `1179-slide-show.js`, `1180-slide-editing.js`; `tests/features/presentations.spec.mjs` with two files in `tests/fixtures/`.

## 1.78 — 2026-12-24
**Enzyme kinetics and growth curves.** No earlier result changes. All 2788 R reference values agree (125 of them new).

**For users**
- **Enzyme kinetics** (Biology Toolkit): Vmax and Km from the curve itself, with 95% intervals; the Hill curve and inhibition by the substrate; and, with an inhibitor, which kind of inhibition fits best and its constant Ki. A double-reciprocal plot is shown for teaching.
- **Growth curves** (Biology Toolkit): von Bertalanffy (length or weight), Gompertz and logistic curves for animals, plants and cultures, with the final size, the time of the fastest growth, and tests of differences between groups.
- Both say so when the data do not reach far enough, instead of giving a number that means nothing.

**Corrected**
- **Side menu:** when it was closed to icons, the Home button covered the button that opens it again. That button now has its own place and is larger.
- **Reset during a calculation, then Undo** left the message “Fitting…” on the page for ever. The calculation now starts again.

**For the code and testing**
- 22 new R reference cases, 9 of them hard cases, among them Puromycin, orange trees and loblolly pine.

## 1.77 — 2026-12-24
**Two windows are safe, and a new logo.** The calculations have not changed. All 2663 R reference values agree.

**Corrected**
- **Two windows open at once.** The window that saved last could overwrite the datasets of the other window without a warning. Each window now takes over what the other one saves. If the same record was changed in both, both versions are kept.
- **Large data files.** A CSV file with more than about 125,000 rows was not read, and no message appeared. A file of 400,000 rows is now read.
- **Repeated counts** stopped with a raw program message when the visit conditions named other sites than the counts. It now says what to check.
- “1 species were found” is now “1 species was found”.

**For users**
- **New logo:** the letters F and C, with the F as a young plant in a green field under a blue sky. It is in the menu, the browser tab, the desktop icon, the student quizzes and the user guide. To get it on the desktop and the taskbar, make the shortcut again in Settings & Backup.
- **Full name:** FieldClass: Biology Research & Teaching. FieldClass is not connected with FieldClass AI or Fieldglass.
- **Videos:** the new videos 1 and 2, and video 11 on pasting from Excel, which the Data Laboratory now links to.
- The boxes of “Many sites” also say what was read after you paste.

**For the code and testing**
- New tests open two windows, save in both at the same moment and check that nothing is lost, also in the tamper-evident analysis log.

## 1.76 — 2026-12-23
**Paste from Excel into every data box.** The calculations have not changed. All 2663 R reference values agree.

**Corrected**
- **Two groups side by side** pasted from Excel into “Compare three or more groups” or the group charts were read as a group column and a value column, which gave wrong groups. The box showed them as such. Three or more columns were read correctly. If you pasted two columns there, check that analysis.
- **1,234** pasted from Excel into a list of values was read as the two values 1 and 234.
- A heading with a number, such as “Plot 1”, above a list of values added the value 1.

**For users**
- Headings can be copied with the data in every tool. Before, nine tools refused them.
- Paste two columns into the first of two boxes and both are filled, with their names. A group column beside a value column works too.
- Each data box says how to paste, and then what was read: the numbers of values, groups, rows and columns, and any cells that are not numbers.
- **Desktop shortcut on Windows:** a new shortcut script gives the pinned icon and the open window the same identity, so that the taskbar shows one icon. Settings names the file that the shortcut opens.
- The results table of the Statistics Lab is no longer cut off in windows between 1180 and 1380 pixels wide.
- Names with commas, empty corner cells, Indian grouping (1,23,456) and decimal commas in pasted cells are understood.

**For the code and testing**
- Every example is pasted as spreadsheet cells, with and without a heading row, and must give the same result.

## 1.75 — 2026-12-23
**Back and Reset everywhere, and water quality from the animals that live in the water.** No earlier result changes. All 2663 R reference values agree (72 of them new).

**For users**
- **Back** goes to the previous page of FieldClass. Before, the Back button of the browser or phone left FieldClass. A ← button at the top does the same, which helps in the desktop window that has no browser buttons. All inner pages have a link to the page above them.
- **Reset** in every calculation: it empties the boxes, puts the options back and removes the result, with **Undo**. Saved data, manuscripts and the analysis history stay.
- Values typed in the Statistics Lab stay when you open another page and come back.
- **Water quality from invertebrates** (Biology Toolkit): the saprobic score and classes of the Central Pollution Control Board of India (2021), BMWP and ASPT, the family biotic index of Hilsenhoff, and EPT families, for any number of sites. It says when the class is uncertain, knows older family names, and accepts your own scores.
- **Desktop shortcut on Windows:** Settings & Backup now shows every step after the download, including **Unblock**, which Windows often needs. If the file stays blocked, the page gives a line to paste, to make the shortcut by hand. It also tells how to pin FieldClass to the taskbar with its own logo.

**For the code and testing**
- 11 new R reference cases, 8 of them hard cases. BMWP and ASPT equal those of the R package biotic, also in 300 random communities.
- A test presses Reset and Undo in every calculation.


## 1.74 — 2026-12-23
**Easier on phones, and a report for every calculation of the Biology Toolkit that tests or estimates something.** No result changes. All 2591 R reference values agree.

**For users**
- **Methods text and R script** for seven more tools: several samples (Schnabel; Schumacher and Eschmeyer), removal sampling, growth from two counts, logistic projection, degree-days, Hardy–Weinberg, and point-centred quarters. Their results can now also be added to a manuscript and are kept in the analysis history.
- **Phones:** the menu opens from a ☰ button and shows names, not only icons; the page has the full width of the screen. After pressing a Run button the page moves to the result. Fields no longer make an iPhone zoom in, small buttons are easier to press, and charts can be read by swiping.
- **Charts** of the older Biology Toolkit tools have round numbers on their axes (0, 10, 20 instead of 0, 9.34, 18.68).

**For the code and testing**
- Every page and tool is checked at the width of a small phone (360 px).
- Every page and every example was timed on a simulated computer six times slower: it starts in about 1.6 s and no step stops the page for more than 0.45 s.

## 1.73 — 2026-12-22
**Three new methods for populations, feeding and links between species, and a file that is smaller than the last one.** No earlier result changes. All 2591 R reference values agree (124 of them new).

**For users**
- **Matrix population models** (Biology Toolkit). Growth rate, generation time, stable stages and reproductive values, a projection, and which survival or reproduction matters most. With tables from several years: growth in the long run and the risk of falling below a number. With the numbers of individuals followed: a 95% interval of the growth rate.
- **Functional response** (Biology Toolkit). How much an animal eats as more food is offered: types I, II and III, food replaced or not, attack rate, handling time and the most that can be eaten, with 95% intervals. Groups are compared, and FieldClass says when the trials do not show a limit.
- **Interaction networks** (Biology Toolkit). Specialisation (H2′ and d′) and nestedness (NODF) of the links between two groups of species, compared with random networks, with a chart.
- All three have example data (loggerhead turtles, a woodland herb, perch at two temperatures, birds and fruit trees, fish and their parasites), an R script that checks the numbers, a methods text with references, and sheets in the example workbook.
- **Smaller file:** 5.6 MB instead of 6.1 MB, although three methods were added.

**For the code and testing**
- The R reference values and script are stored compressed and unpacked when the Validation page needs them. The PDF and Excel libraries were already compressed.
- 25 new R reference cases, 14 of them hard cases. The results equal those of the R packages popbio, frair, bipartite and vegan.

**Not in this version:** density dependence in matrix models, functional responses with several predators, and modules (groups) in networks.

## 1.72 — 2026-12-22
**Slow calculations run in the background, FieldClass has limits on its size and speed, and two new methods: repeated counts and functional diversity.** No earlier result changes. All 2467 R reference values agree (71 of them new).

**For users**
- **The page stays free during long calculations.** The Mantel test, indicator species, RDA and CCA, beta-diversity groups, occupancy, survival (Cormack–Jolly–Seber), population size (Jolly–Seber), zero-inflated models and the simulated residual checks now run in the background, with a Stop button. You can work on another page meanwhile.
- **Some are also much faster, with the same results:** the Mantel test with Spearman ranks about 29 times and the permutation tests of RDA and CCA about 8 times on 100 sites.
- **Repeated counts** (Biology Toolkit). Number of animals from counts repeated at the same sites, allowing for those missed (N-mixture models; Poisson and negative binomial; conditions of sites and visits). Estimated number at each site, comparison of models and a simulated check of the fit. FieldClass tests whether the estimate is stable and tells you not to report it if it is not.
- **Functional diversity** (Biology Toolkit). Functional richness, evenness, divergence and dispersion, Rao’s Q and average traits, from traits in numbers or words, also with gaps. Each site is compared with random communities, and a chart shows the species in trait space.
- Both have example data (turtles at ponds, river fish, meadow plants), an R script that checks the numbers, a methods text with references, and sheets in the example workbook.

**For the code and testing**
- Limits in `tests/limits.json`, checked with every change: file size 8 MB, start 3 s on a computer four times slower, opening a page 0.5 s, saving 100,000 rows 0.25 s, longest pause of the page during a calculation 0.5 s.
- One helper for background work (`fcBusy`). Multilevel meta-analysis, trim-and-fill and distance sampling were measured too; they take less than 0.2 s with 400 to 600 records and stay on the page.
- 16 new R reference cases, 11 of them hard cases. The indices equal those of the R package FD, and the counts those of unmarked. The comparison with chance is tested against all possible arrangements of a small example.

**Not in this version:** several conditions at once in the repeated-counts model, open populations, and weights for traits.

## 1.71 — 2026-12-22
**Distance sampling, and behaviour from the field to the result: a recorder, time budgets and sequences.** No earlier result changes. All 2396 R reference values agree (132 of them new).

**For users**
- **Distance sampling** (Biology Toolkit). Density of animals from line or point transects when some are missed. Half-normal, hazard-rate and uniform + cosine detection functions, compared by AIC; groups of animals; density per km² or hectare with a 95% interval; total number for a study area; a chart of the sightings with the fitted curve; goodness of fit. Warnings for few sightings, few transects, a poor fit and an estimate at its limit.
- **Field recorder of behaviour.** Large buttons for a phone, tablet or laptop; works offline. Taps are saved with the clock time, so an observation goes on after the page was closed. Undo, short events, “Out of sight”. Records go to the analysis, to the Data Laboratory or to a CSV file.
- **Time budgets.** Continuous records or scans. The animal is the unit, so many bouts of one animal do not count as many animals. Bouts per hour, bout length, exact comparison of two groups or Kruskal–Wallis for more, Holm adjustment, and a chart of each observation as it went.
- **Sequences of behaviour.** Which behaviour follows which more often than expected, with a flow diagram. The model leaves out the diagonal, because a behaviour cannot follow itself.
- Each has example data (deer along transects, birds at points, langurs in a forest and a town troop), an R script that checks the numbers, and a methods text with references. The example workbook has three new sheets.

**For the code and testing**
- 21 new R reference cases, 14 of them hard cases. Half-normal and uniform fits equal the R package Distance; for the hazard-rate function Distance uses a coarser integral, so the reference here is the exact one.
- Three methods on the engine contract and in the method registry, six plausibility rules, and browser tests that record an observation, close the page and go on.
- `tools/compare_refs.py` no longer stops with an error when a case exists in one file only.

**Not in this version:** pooling detection across species or surveys, covariates of detection, and distances grouped into bands.

## 1.70 — 2026-12-22
**One layout for the field methods, models and meta-analysis, a finding in plain words for each, one chart style, and examples from more parts of biology.** No earlier result changes: all 2264 R reference values agree, and every frozen example gives the numbers of version 1.69.

**For users**
- **Biology Toolkit.** It opens on a list of tools in three groups. Each tool has its own page: data, options, result, report. Tools with several methods show one at a time.
- **The finding first.** Nearly every field method, the linear and mixed models, power and meta-analysis now start their result with one sentence and its main caution. The sentence never claims more than the test shows.
- **Research Hub and Meta-Analysis Studio** are divided into sections, in place of pages about 8,000 pixels long.
- **One chart style.** Colour-blind-safe colours, and a different dash and mark for each series, so charts also work in grey. Counts beside a fitted line are no longer joined by a line.
- **Exact p-values with tied values** for the Mann–Whitney and Wilcoxon signed-rank tests, as an option. This is the method of `wilcox.test()` in R 4.6 and later. The normal approximation stays the default.
- **More varied examples:** seedlings and manure, earthworms and mulching, nests of crows and mynas, camera traps, antibiotic discs, waterbirds, trees, fish, water fleas and seed germination. Most earlier examples were about insects. The example workbook follows.
- *Use example data* now also fills the molarity, dilution, percentage and centrifuge calculators.
- Printing leaves out the forms and buttons.

**Fixed**
- The example of the Mantel test filled only one of its two tables.

**For the code and testing**
- `biology/1143-tool-pages.js` arranges the cards of a tool; `engine/1142-tool-findings.js` writes the sentences; `platform/1144-page-sections.js` divides long pages.
- `tests/tool_findings.mjs` (50 checks), an exact test of ties against counting every arrangement, and browser tests of the new pages. All pages and tools are opened at desktop and phone width and in dark mode.

**Not in this version:** about 980 inline event handlers remain, and `unsafe-eval` is still needed by the optional text recognition (OCR). The new page code adds none; they will go as pages are rewritten.

## 1.69 — 2026-12-22
**A new look for the whole app, a new Home page and a page for each test in the Statistics Lab.** No calculation, saved record or file format changes. All 2264 R reference values agree, and the numbers of every everyday test were compared with version 1.68 and are the same.

**For users**
- **One set of text sizes, colours and icons** on every page, in light and dark mode. No text on a page is smaller than 12 pixels. The coloured emoji are replaced by plain line icons that look the same on every computer. The icons are part of the file, so they work offline.
- **Home** starts with the project you are working on, its five steps and what to do next; then what you may want to do, your tasks, what is coming up and recent work. Planned lectures are now listed under *Coming up*.
- **Statistics Lab: one page for each test.** The Lab opens on a list (compare two groups, relate two categories …). Each page has the same order: data, options, result, report.
- **Results you can read at a glance:** the finding in one sentence, a chart that shows every value, and a table with effect sizes and 95% intervals. With **Names for the report** the sentence, chart and table use your own names of the groups and measurements. A result that is not significant is worded as “did not differ clearly”.
- The buttons under a result are now **Add to manuscript**, **Methods text** and **R script** on every page.

**Fixed**
- The hint in the search box was cut off; cards touched each other or stood alone in a row; messages covered the content.
- The rank tests describe the direction of the ranks. When two medians are equal, the sentence no longer names a “higher median”.
- **R scripts of the Mann–Whitney and Wilcoxon signed-rank tests in new versions of R.** From R 4.6, `wilcox.test()` gives an exact p-value also when values are tied; FieldClass uses the normal approximation there, as earlier versions of R do. A script exported from FieldClass 1.68 or earlier and run in R 4.6 could therefore report *DIFFERS* for the p-value. The scripts now state which p-value is used, so that every R version gives the same result. The p-values in FieldClass have not changed.
- A chart inserted into a manuscript while the app is in dark mode keeps the colours of light mode.
- The McNemar page’s example fills in the pairs, and the table is counted from them.

**For the code and testing**
- `src/css/look.css` holds the colours, sizes and shared parts; `tools/icons.py` builds the icon font (`src/css/icons.css`) from `tools/icons/map.json` and the Lucide icons (ISC licence).
- `engine/1140-statistics-lab-results.js` writes the sentences, tables and charts; `statistics/1141-statistics-lab.js` is the page.
- The source rules now refuse text sizes outside the set and coloured-emoji markers, and hold the number of `style` attributes in pages at its present level so that it can only fall.
- New tests: `tests/statistics_lab_results.mjs`, `tests/features/look.spec.mjs`. The frozen examples now cover every everyday test (14 results; 9 before).

**Planned for 1.70:** the same four-step page for the other analyses, sections in the Research Hub and Meta-Analysis Studio, groups in the Biology Toolkit, one style for all charts, and the removal of inline event handlers and `unsafe-eval`.

## 1.68 — 2026-12-22
**One page for each study, results linked into manuscripts, and files that other programs read.** No statistical method or result changes; all 2264 R reference values agree.

**For users**
- **Project workflow** (Research Hub). One page for each study: question, data or evidence, analysis, result, report — what each step holds, whether it is in place, what to do next, and what needs a look because the data have changed. With *Make active*, new analyses are added to the project. Projects have new fields: aim, hypotheses, design, experimental unit, registered protocol. A recent-work list; linked courses show their path from syllabus to quiz results.
- **Manuscripts with linked results.** *→ Manuscript* under any analysis, in the Analysis history and on the project page inserts a sentence, a table or the figure. The manuscript says when a re-run gave different numbers (take the new ones or keep these), when the dataset has changed, and when the analysis was deleted. Text parts; saved as Word or Markdown.
- **Quarto report** of a project: `report.qmd` with the data, references and figures, which repeats every analysis in R and compares the values.
- **Files for other programs**, all made offline: Frictionless Data Package (in and out), Darwin Core Archive with EML for GBIF (says what GBIF would not accept), CSL-JSON (in and out), Moodle XML and QTI 2.1 for the question bank, a PRISMA 2020 checklist filled from the review records (Word, CSV), RO-Crate metadata in the reproducibility package, and a JSON Schema of the backup file.
- **Workspace search** also finds analyses and analysis plans.

**Fixed**
- **Sentences that did not reach the methods text.** In 1.66 and 1.67, *Add Holm / Benjamini–Hochberg to the methods text* changed nothing visible. In 1.67, the sentence saying that an analysis was planned or exploratory was missing from the methods text and the R script; the label under the result was right. From 1.64, the *📝 Methods* button was missing from the Analysis history. No calculated value was affected. **If you copied a methods paragraph from 1.66 or 1.67 and relied on one of these sentences, copy it again**; analyses kept in the history give the full text now. The tests had checked an internal field; they now read the dialog, the script and the history.
- The *Edit* and *Delete* buttons of the sample project did nothing.

**For the code and testing**
- `engine/1130-interoperability.js`, `engine/1131-project-workflow.js`, pages `1132`, `1133`; `tools/schema.mjs` writes `docs/schema/fieldclass-workspace.schema.json` (checked in CI).
- The exports are checked in CI by other people's software and the official schemas: frictionless, python-dwca-reader, the TDWG and GBIF EML schemas, the 1EdTech QTI 2.1 and content-packaging schemas, ro-crate-py, jsonschema and Pandoc (`tests/interop_external.py`).
- New checks `tests/interop.mjs`, `tests/project_workflow.mjs`, `tests/features/project-workflow.spec.mjs`, `methods-text.spec.mjs`; the source rules now also refuse a second top-level constant of the same name. 71 browser tests.
- A workspace of 10,000 references (16 MB) saves in about 0.15 seconds on the test machine.

**Not in this version** (planned for it, moved on): removing inline event handlers and `unsafe-eval` from the page, and one page layout for every analysis. Both mean rewriting nearly every page.

## 1.67 — 2026-12-22
**Locked analysis plans, a Wilson interval for proportions, simulation studies, review packets and a wider test guide.** Every frozen example result is unchanged; the R reference values rise from 2222 to **2264 (477 cases)**, all agreeing.

**For users**
- **Locked analysis plans** (Analysis history). Write down the analyses you plan, with the significance level and aim, and lock the plan before analysing the data. A locked version gets the date and a SHA-256 fingerprint (to copy into a protocol or registration); it cannot be edited, and a change needs a new, dated version with a reason. Every result on those data is marked **planned** or **exploratory**, its methods text says so, and the plan shows what was run, what was planned but not run, and what was exploratory. Editing a locked version afterwards is detected.
- **Wilson score interval for a proportion**, now the default for two categories in the goodness-of-fit card (as R's `prop.test(correct = FALSE)`), with Wilson with continuity correction and Clopper–Pearson exact available. The R script and the methods text follow the choice.
- **Wider test guide for models.** It asks what explains the outcome (one factor, factorial, factor and covariate, measured predictors), whether counts were made with the same effort, whether treatments were in blocks, and whether observations were close in space or time. The recommendation covers interactions, ANCOVA and equal slopes, offsets and blocks, and says plainly that FieldClass does not model spatial or temporal autocorrelation yet, with how to check for it and the R code to model it.
- **Simulation tables on the method cards** (Validation → method registry): how 12 methods behave over many simulated datasets.

**For validation**
- **Simulation studies** (`tests/simulations.mjs`, `validation/simulations.json`): 22 scenarios for 12 methods — t-tests, ANOVA and Welch ANOVA, Mann–Whitney, Kruskal–Wallis, Pearson correlation, chi-square, Poisson and negative binomial GLMs, random-effects and multilevel meta-analysis, Chapman's estimator and the proportion intervals — with Type I error, power, bias, coverage and convergence against bands from theory and the literature, run in CI. Known shortfalls are shown as such (Student's t and the classical ANOVA with unequal variances; DL and REML z intervals with five studies; the conservative Poisson interval for Chapman's estimator when much of the population is caught).
- **Review packets** for the ten most-used methods (`validation/review-packets/`, `tools/review_packet.py`) with a checklist and a review form carrying the packet's SHA-256. Signed reviews go in `validation/reviews/` and are the only way to level 5; none has been received yet, and none is invented.
- 21 R cases for the proportion intervals (including 0 of n, n of n and n = 1); 7 new design scenarios (30 in all); new checks `tests/analysis_plan.mjs`, `tests/test_reviews.py`, `tests/features/analysis-plan.spec.mjs`, `tests/features/proportions.spec.mjs`; the design-scenario test now reads the recommendation exactly as the page shows it. 62 browser tests.

## 1.66 — 2026-12-20
**How far each method is checked, hard cases complete, and safeguards against misleading results.** Every result now shows how far its method has been checked; every method has each kind of hard case checked against R or shown not to apply; and FieldClass warns when many tests are run on one dataset or when measurements from one unit are treated as independent. Every frozen example result is unchanged; the R reference values rise from 1705 to 2222 (456 cases), all agreeing.

**For users**
- **Status ladder on every result.** Under each result, a button for each method used shows its level: 1 *Implemented*, 2 *Benchmarked*, 3 *Hard cases complete*, 4 *Design checked*, 5 *Independently reviewed*. Only levels 4 and 5 are green; the button opens the method card. The level is also on the Validation page's method registry and on the method cards.
- **Multiple-testing warning.** When several tests have been run on the same dataset version, the result says how many and how likely at least one false positive is, shows Holm and Benjamini–Hochberg adjusted p-values (as R's `p.adjust()`), and adds the adjustment to the methods text in one click.
- **Experimental unit in the test guide.** The guide asks what was treated or sampled independently. If several values come from each pond, cage, plot or plant it warns of pseudoreplication and offers a mixed model; *Not sure* explains the experimental unit.
- **Laboratory calculators.** New: percentage solutions (w/v, v/v, w/w, with molarity), pH and buffers (Henderson–Hasselbalch recipe, buffer capacity, strong acids and bases) and dissolved-oxygen saturation (Benson & Krause, as APHA 4500-O; salinity and altitude; % saturation). Impossible inputs are refused: a final concentration above the stock, a stock volume above the final volume, a v/v or w/w solution above 100%, a temperature below absolute zero.
- **Fewer wrong answers on awkward data.** RDA with an environmental variable that is a combination of others gave a wrong constrained variance and F; the variable is now left out as *aliased*, as vegan does. Trim-and-fill no longer fails when one study is left after trimming. More than a dozen methods now refuse, with a message, data on which R gives no answer — among them a paired t-test whose differences are all equal, Kruskal–Wallis or Friedman on identical values, McNemar with no discordant pairs, a linear or mixed model of a constant response, similarity, Hutcheson's test or a Mantel test with an empty site or a single species, growth rates with a census of 0, occupancy without a detection, and CJS or POPAN without a recapture. Friedman, the screening-agreement kappa and the GLM page now leave out incomplete rows as R does (the GLM page also reads NA, N/A and NaN as blank). Zero-inflated and hurdle models warn when a zero-part coefficient runs to infinity; occupancy warns when ψ or p is estimated at 0 or 1.

**For the code and testing**
- All 151 open method–hard-case pairs closed: 121 new hard cases in `validation/fieldclass_reference_edge.R` (183 in all) and the rest recorded in `methods.json` with the reason they do not apply. Where vegan, circular, indicspecies or betapart cannot be installed locally, cases use the published formula in base R, checked first against the real package's value on a main-script case; CI regenerates them with the packages.
- All 20 plausibility rules run in the engine (`1100-plausibility.js`), each with trigger and pass examples; `fcPlausMsgs`; the dilution rule refuses the calculation.
- `tools/methods.py` computes the status ladder; `src/js/platform/engine/1126-multiple-testing.js` and `src/js/platform/1127-result-status.js`; the experimental-unit logic (`fcUnitApplies`, `fcUnitNote`) in the test guide's engine.
- New checks: `tests/multiple_testing.mjs`, `tests/design_prompts.mjs`, `tests/lab_calculators.mjs` (2,184 checks), `tests/features/result-status.spec.mjs` (3 tests) and `tests/features/lab-calculators.spec.mjs`. 59 browser tests (from 55).

## 1.65 — 2026-12-20
**Storage in parts, background calculations and a tamper-evident history.** Saving stays quick in a large workspace, long fits no longer freeze the page, and the Analysis history can now show whether anything in it was changed outside FieldClass. Results do not change: every frozen example result and all 1705 R reference values are identical.

**For users**
- **A history you can vouch for.** Every record added to, updated in or deleted from the Analysis history is sealed in a log with SHA-256 fingerprints, each entry linked to the one before. Deleting is still allowed, but it is logged. The history page shows **History intact** with the log's fingerprint, or **The history was changed outside FieldClass** with what does not match (for example after a backup file was edited by hand). **Check an earlier export…** confirms that a history exported earlier is still contained in today's, with every change since logged.
- **Long fits in the background.** Mixed models (fit, term tests, model selection, random-slope comparison), iNEXT bootstraps and the Many sites permutation tests run in a background worker with the same code and the same results. The page stays usable, and **Stop** ends a fit that takes too long. Where a browser cannot run the worker, the calculation runs on the page as before.
- **Quicker saving.** The workspace is kept in parts, one per kind of record, and a change saves only the part it touched. The first start after the update reorganises a workspace saved by an earlier version, after keeping a safety copy. *Settings & Backup* shows how many parts there are and what the last save wrote.
- **User guide:** a new opening for *What FieldClass can do* — **Why FieldClass** (nine reasons, as cards) and **How FieldClass helps keep results honest** (seven ways an analysis can mislead, what FieldClass does about each, and what stays the user's responsibility).

**For the code and testing**
- `src/js/platform/engine/1123-workspace-parts.js` and the storage file: one IndexedDB entry per kind (`ws:k:<kind>`) and an index (`ws:meta`), written in one transaction; migration from the single `state` entry; damaged parts reported and kept.
- `src/js/platform/engine/1124-analysis-log.js`: SHA-256 in JavaScript, the hash chain, verification and checkpoints; `state.analysisLog` is a new kind of record in `FC_WORKSPACE`.
- `src/js/platform/1125-engine-worker.js`: `fcRunAsync`, `fcRunStop`; the worker is built from the engine files, which now begin and end with `/*fc-engine:…*/` markers (a new source rule checks them).
- New checks: `tests/workspace_parts.mjs`, `tests/analysis_log.mjs` (SHA-256 against Node's on edge cases, and every kind of tampering), `tests/features/storage.spec.mjs` (3 tests), `tests/features/worker.spec.mjs` (2 tests) and a tamper-evidence test in `analysis-history.spec.mjs`. 55 browser tests (from 49).

## 1.64 — 2026-12-19
**Analysis records and dataset versions.** Every analysis is now kept with the methods it ran, the data and dataset version it used, its key results and its R script, in one **Analysis history**. And every statistical method — all 70 — now runs through the engine contract, so each record can be traced to validated methods. The results shown do not change: every frozen example result and all 1705 R reference values are identical.

**For users**
- **Analysis history** (Statistics Lab → *Analysis history*): every analysis from any module — Statistics Lab, models, mixed models, the test guide, group charts, the Meta-Analysis Studio, the Biology Toolkit, Many sites — with its time, the methods it ran, the data it used and its key results. **⤓ R script** and **📝 Methods** give the script and methods text again. Search, filter by analysis or by the state of the data, and download the history as CSV or JSON. It is kept in your backups.
- **Dataset versions.** An analysis on a Data Laboratory dataset — through a page's dataset setting or *Load from a Data Laboratory dataset* — records the dataset's version. A new version is made only when an analysis uses the dataset after its values have changed; the last 3 versions of each dataset keep a copy of the data.
- **Is the result still current?** Each record says whether its data are unchanged, have changed since, were edited in the page after loading, or were deleted. For changed data, **📂 Data as used** opens the data exactly as the analysis used them as a new dataset. Meta-analyses are checked against the effects in the Meta-Analysis Studio in the same way.
- **All methods on the engine contract.** The method registry marks all 70 methods as running through `fcRun` (11 in 1.63).

**For the code and testing**
- The other 59 methods are in `FC_ENGINES`. Methods made of several engine functions are reached as operations: `fcRun('<id>', {op: '<function>', …})`. Every page call and every validation router (`valCompute`, `tgValCompute`, `c40ValCompute`, `c42ValCompute`, `c43ValCompute`, `dvValCompute`) calls them through `fcRun`; the source rule (`tests/check_source.mjs`) now holds for all methods, including wrapper functions such as `mmFitAny`, `inxAnalyse`, `glmZiFitAll` and `popFit` that call validated functions.
- `fcRun` accepts results that are numbers or arrays, and tells `FC_RUN_OBSERVERS` of each finished call.
- `src/js/platform/engine/1121-analysis-records.js` (fingerprints, dataset versions, records, status; pure) and `src/js/platform/1122-analysis-history.js` (recording when a page reports a result, dataset links, the page). Two new kinds of record in `FC_WORKSPACE`: `analyses` and `datasetVersions`.
- New checks: `tests/analysis_records.mjs`; `tests/engine_contract.mjs` now also runs the 271 reference cases of methods with operations and checks that each reaches its method through `fcRun`; `tests/features/analysis-history.spec.mjs` (3 tests); the example test checks that every example run is in the history with the methods it ran and an R script. 49 browser tests (from 46).

## 1.63 — 2026-12-19
**One engine contract.** Every Statistics Lab calculation now runs through one entry point, `fcRun`, which the page, the R-script export and the R validation all call. What is checked against R is therefore exactly what users run. The results shown do not change: every frozen example result and all 1705 R reference values are identical.

**For users**
- **The 11 Statistics Lab methods run through the engine contract:** descriptive statistics, two-sample and paired t-tests, Wilcoxon signed-rank, Mann–Whitney, Kruskal–Wallis, Pearson and Spearman correlation, one-way ANOVA, the chi-square test of independence and Tukey HSD. This covers the Statistics Lab, the rank tests, the group comparison chart and the test guide.
- **The method registry shows it.** On the Statistical Validation page, each method says whether it is on the engine contract, and the validation report has an fcRun column. 11 of 70 methods are on the contract; the other modules follow in later releases.

**For the code and testing**
- `src/js/platform/engine/1120-engine-contract.js`: `fcRun(methodId, input, options)` returns a standard result — method, input sizes, `n`, `estimate`, `ci`, `test`, `effect`, `warnings`, the values compared with R, and the engine's own result as `raw`. Methods are registered in `FC_ENGINES` with the id they have in `validation/methods.json`.
- The R validation computes these methods through `fcRun`; their separate routes in `valCompute` are gone.
- A new source rule: code outside `engine/` may not call a contract method's engine functions directly (`tests/check_source.mjs`).
- `tools/methods.py` checks that each engine answers for exactly its method's reference cases, and the method cards and `validation/METHODS.md` show which methods are on the contract.
- New checks: `tests/engine_contract.mjs` runs every contract method on each of its 64 reference cases and checks the standard result; `tests/features/engine-contract.spec.mjs` checks in the browser that the page, its R script and the validation reach a method through the same call. 46 browser tests (from 44).

## 1.62 — 2026-12-19
**Review reproducibility**: a new page (Research Hub → *Review reproducibility*) that documents a systematic review so that others can check and repeat it, and exports it as one package. All 1705 validation values still agree with R.

**For users**
- **Search documentation (PRISMA-S).** Record the search of each database: date, interface, years covered, the full query exactly as run, limits and number of results.
- **Provenance of every reference.** Each imported file is recorded with its name, format, date, reviewer, counts and SHA-256 checksum (and kept, up to 5 MB). Each reference remembers the file and record number it came from, or that it was added by hand.
- **Likely duplicates.** Records that exact matching misses — titles that differ in spelling, punctuation or accents, with the same year and first author, or the same DOI — are grouped for a person to decide. *Keep this one* merges a group; *Not duplicates* hides it for good.
- **PRISMA counts corrected.** Duplicates skipped when files are imported, and duplicates merged on the new page, now count in the PRISMA 2020 diagram as identified records and duplicates removed. Before, duplicates skipped at import were left out of both boxes.
- **Reviewer-wise screening history.** Every screening decision and every change of decision is logged with the time and the reviewer, and the full history of any reference can be looked up.
- **Conflict resolution.** Disagreements between two reviewers are listed side by side and resolved with the final decision, who resolved it (discussion, a third reviewer or the review lead) and a rationale, all kept with the decision.
- **Versioned data extraction.** Each edit of an extraction record keeps the previous version with date and reviewer; versions can be compared and restored.
- **Risk of bias.** Templates for RoB 2 (randomised trials), ROBINS-I (non-randomised studies of interventions), SYRCLE (animal studies) and the CEE Critical Appraisal Tool (environmental studies): domain judgements with their support, an overall judgement suggested by each tool's rule, traffic-light and summary plots, a table and an R script for robvis.
- **Certainty of evidence (GRADE).** Rate each outcome over the five domains and the three reasons to rate up. For the current meta-analysis, FieldClass suggests the ratings from I², the prediction interval, the confidence interval, Egger's test and the risk-of-bias assessments weighted by study weight, with the reason for each. The result is a Summary of findings table.
- **PRISMA 2020 audit trail.** Every reference with its source, import file, duplicate status and decisions, and the box of the diagram it ends in.
- **Change log** of every change to references, screening decisions, extraction records, searches and assessments.
- **Review Reproducibility Package.** One ZIP file with: the original reference files and the library with provenance; search strategies; screening decisions and exclusion reasons; extracted data and its earlier versions, risk of bias and GRADE; effect sizes with the numbers they were calculated from; the meta-analysis as an R script with its data, and an R script for the risk-of-bias plots; the PRISMA counts, diagram and audit trail; software and package versions and the change log; a README and SHA-256 checksums of every file. Its `review_project.json` can be merged into another FieldClass workspace.

**For the code and testing**
- Calculations in `src/js/research/engine/1110-review-reproducibility.js` (likely duplicates, the four tools' rules, GRADE, the change log), checked in Node by `tests/review.mjs`. Four new browser tests (`tests/features/review.spec.mjs`), one of which checks that no text in review records is ever run as HTML.
- The R job in GitHub Actions also runs the R scripts of a reproducibility package (meta-analysis with metafor, risk-of-bias plots with robvis).
- Seven new kinds of record in the workspace description (`FC_WORKSPACE`), restored and merged like the others.

## 1.61 — 2026-12-19
A validation release. FieldClass is now validated in three layers — **numerical** (the same numbers as R), **methodological** (the right method for the design) and **scientific** (results that are biologically implausible are flagged) — and every method is documented in one registry. All 1705 validation values agree with R.

**For users**
- **Hard cases checked against R.** 62 new reference cases cover the situations where statistics software most often goes wrong: missing values, ties, zeros and constant data, the smallest possible samples, very unequal groups, singular fits, convergence failures, and confidence intervals and degrees of freedom at their limits (1705 values in 335 cases, from 1444 in 273).
- **Clear refusals instead of meaningless numbers.** A t-test on two groups with no variation, a Shapiro–Wilk test on constant data, Levene's and the Brown–Forsythe test with only two values per group (R returns an F of about 10³⁰), and a logistic model with complete separation now explain why no result is possible.
- **Plausibility warnings.** The length–weight relationship warns when the exponent b lies outside 2.5–3.5 or the lengths span less than 1.5-fold (Froese 2006); the meta-analysis warns when τ² is estimated at 0, when fewer than five studies are pooled without the Knapp–Hartung adjustment, and when a pooled ratio beyond 20 suggests effect sizes on the wrong scale. These join the checks already in the pages (doses outside the tested range, control mortality, few recaptures, estimates at 0 or 1, overdispersion, singular fits…), now listed with their rationale and references.
- **Method registry on the Statistical Validation page.** For each of the 70 methods: what it computes, its R reference, its assumptions and how FieldClass handles each, which hard cases are checked, which study designs should lead to it and which plausibility checks it has. The downloadable validation report includes the registry.

**For validation and the code** (see `validation/README.md`, `docs/DEVELOPING.md`)
- **Method cards.** `validation/methods.json` holds a mathematical specification, R reference implementation, functions, assumptions, cases, hard-case coverage, scenarios, plausibility checks and a review record for every method; `tools/methods.py` writes a card per method (`validation/methods/`) and an overview (`validation/METHODS.md`), and fails if anything is missing or a case belongs to no method. Gaps are declared, not hidden; each method awaits independent review, which the registry can record.
- **Methodological validation.** 23 design scenarios (normal, skewed, outliers, unequal spread, scores, paired, repeated, nested, yes/no, correlation versus prediction, sparse tables, goodness of fit, counts with many zeros, tiny groups) are run through *Which test should I use?*, which must recommend the expected method and give the expected warnings.
- **Exported R scripts run in R on every change.** A new GitHub Actions job saves the R script of every example and runs each in R with all packages installed (every value must match the app), regenerates both reference files in R and compares them with the committed ones, and reproduces the test datasets. Its first runs, under R 4.6, found that 7 reference cases depended on defaults that newer R and package versions changed (Wilcoxon tests with ties or zeros, the log ratio of means, the binomial GLMM R² and AGQ log-likelihood); the reference scripts now state the method explicitly, so they give the same values under any version.
- **Permanent regression tests.** The numbers of every example are frozen (`tests/golden/examples.json`) and compared on every change; every fixed calculation bug must get a case.
- **Test datasets** in `validation/datasets/`: the published datasets used by the reference cases, the data of every scenario and the inputs of every hard case, as CSV with source, citation and licence.
- 40 feature tests (from 35).

## 1.60 — 2026-12-18
A maintenance release that reorganises the code for the long run — modules, separate calculations, one workspace description, one set of messages, a design system and wider automatic testing. All 1444 validation values still agree with R, and every earlier test passes.

**For users**
- **Messages look and behave the same everywhere.** Every short note (saved, deleted, restored…) now appears in the same place, is read out by screen readers, and keeps its **Undo** button where there is one. Warning boxes are now amber everywhere (some were plain blue).
- **A safety net for unexpected errors.** If something fails, a note says so and that your saved work is not affected; **Details** gives text you can copy into a bug report (it contains no workspace data). Before, such an error could leave a button silently doing nothing.
- **Damaged workspaces are repaired, not refused.** When a stored workspace or a backup has records of the wrong shape, FieldClass replaces only those parts and names them in a note, instead of failing later on a page.
- Forms announce what is missing to screen readers. Dark mode uses the same colours as light mode for every status (ok, warning, error).

**For the code** (see `docs/DEVELOPING.md`)
- **Modules by topic.** The source is now in ten topic folders — platform, research, meta-analysis, statistics, biology, data, data visualisation, teaching, documents, validation — instead of folders by release (`src/js/README.md`).
- **Calculations separate from the interface.** 1,091 functions and constants that use neither the page nor the workspace moved, unchanged, into `engine/` files beside their pages (same script, so behaviour cannot change). A check keeps them separate, and the whole R validation now also runs in Node from the engine files alone, without a browser.
- **One definition per function, really.** 1.59 missed seven functions that were still being replaced by plain reassignment (`settings`, `metaPage`, `runMetaModel`, `bioMarkRecapPage`, `bioIVIPage`, `teachQuestions`, and a temporary swap of `glmCfgSave`); they are folded now, and the check reads the code itself instead of searching text, so this pattern is caught too.
- **One description of the workspace** (`FC_WORKSPACE`): every kind of record FieldClass keeps, with its shape, label and whether it is your own work. Loading, restoring and merging check against it; the restore preview labels and the backup status come from it; a test fails if the app writes a record that is not listed. New code can use `fcUpdate()`.
- **Shared helpers** for messages (`fcToast`), forms and dialogs (one frame, `fcModalShell`) and errors (`fcErr` and the safety net).
- **Design tokens**: colours (including ok, warning and error), spacing, radii and type sizes in one place, each with its dark-mode value. 191 colours typed into the interface code were replaced by tokens, and the dark-mode overrides they needed were removed; a check stops typed colours from increasing (the 58 left are in exported files and charts, which need fixed colours).
- **Third-party code recorded**: each embedded library is listed with version, licence and SHA-256 (`tools/vendor.json`, `src/vendor/README.md`), and a check fails if one changes without its record.
- **Testing**: GitHub Actions now runs three jobs — source checks and validation (in Node and in the browser), 35 feature tests in Chromium, and the portable tests in Firefox and Safari's WebKit. Six new tests cover the messages, the error safety net and the workspace description. `docs/DEVELOPING.md` shows how to make the three jobs a required gate for `main`.

## 1.59 — 2026-12-18
A maintenance release: **every function in FieldClass is now defined once.** Nothing changes for users, except that the app no longer draws a page before it has finished loading. All 1444 validation values still agree with R, and all feature tests pass — the same new test of every folded step passes on 1.58 and 1.59.
- **Layers folded.** Up to 1.58, a later release changed an earlier function by replacing it or wrapping it in a new version, so 35 functions had two to five versions in different files (`settings`, `fcLoadSample` and `fcRemoveSample` had five). Each now has one definition: what later releases added is written as a named step in that release's file (for example `pfSettingsCard` for the profile card in Settings) and called from the function with `fcStep()`, in the order the old layers ran. Nine older versions that a later release had replaced outright were removed.
- **Kept that way.** `python tools/where.py --check` fails if a function is defined or wrapped a second time; GitHub Actions runs it on every change. `docs/DEVELOPING.md` explains how to add to an existing function with a step.
- **Start-up.** The workspace is drawn only once every part of the file has loaded. On a slow computer Home could previously be drawn by an older, half-loaded version of the app (1.58 patched the Home page only; this fixes the cause, and the patch was removed).
- **Three new tests** (29 in all): every step that a feature adds to an earlier function still runs, and on a computer slowed eightfold Home is complete after opening, and an empty workspace shows the recovery card, with no errors.

## 1.58 — 2026-12-18
A testing release: the checks that were run by hand before each release now run automatically on GitHub for every change, and they found three small problems, fixed here. No calculation changed: all 1444 validation values still agree with R.
- **26 automated browser tests** (`tests/features/`, Playwright Test) cover backups and restore (replace, merge, safety copies, Recently deleted), password-protected backups, the backup status indicator and recovery of an empty workspace, the safeguards of 1.55.1, the profile, data visualisation, Teaching Studio, every page and tab on a desktop, a phone and in dark mode (pressing every *Use example* button), HTML injection through every field of a workspace, and WCAG 2.1 A/AA accessibility in light and dark mode. Every test also fails if the page shows an error or tries to reach the internet. GitHub Actions runs them next to the R validation on every push and pull request, and keeps a report with a screenshot and trace of any failure. `docs/DEVELOPING.md` explains how to run and add them.
- **Fixed: Home could miss your name after opening.** On a slow computer the workspace could finish loading before the last parts of the app, so Home was drawn without the profile greeting, the backup status or the recovery card until you moved to another page.
- **Fixed: unlabelled fields for screen readers.** The moderator cells and moderator-type menus in Meta-Analysis Studio and the source-type menus on the PRISMA page now have accessible names.
- **Fixed: low contrast.** "✓ no problems found" in the Data Laboratory list is now dark enough to read easily (WCAG AA), in light and dark mode.

## 1.57 — 2026-12-16
**Data safety**: backups that cannot be read by others, a clear sign of when you last backed up, and a quick way back when the workspace opens empty. No calculation changed: all 1444 validation values still agree with R.
- **Password-protected backups (optional).** Settings & Backup has a new *🔒 Backup protection* card. With a password set, every downloaded backup and every automatic backup — including the attachments file — is encrypted with AES-256-GCM; the key is derived from the password with PBKDF2-SHA-256 (600,000 iterations, random salt) by the browser's Web Crypto, and only a non-extractable key is kept in the browser, never the password. Protected files end in `_protected.json`, are compressed before encryption (often several times smaller), and any change to the file is detected. Restoring asks for the password and shows the optional hint (which must not contain the password); a wrong password or a damaged file is reported as such. Setting up requires confirming that the password is written down, because a forgotten password cannot be recovered. *Check the password*, *Change password* and *Turn off* are in the same card; *Erase everything* removes the key. Unprotected backups and older backup files restore as before.
- **Backup status in the top bar.** A small indicator shows when the workspace was last backed up (manual or automatic) — green, amber (over a day, about 50 or more items added since, or automatic backups paused) or red (never backed up, over a week, or paused for three days) — with 🔒 when backups are protected. Clicking it opens the backup settings. It is hidden while the workspace holds no work of your own, and on a phone it shows the coloured dot only.
- **Firmer reminders.** The yellow bar now also appears when about 100 items have been added and a day has passed since the last backup with automatic backups off, saying how much is unprotected.
- **Recovery when the workspace opens empty.** If FieldClass opens with no work (another folder, another browser, or cleared browser data), the Home Dashboard explains why and offers *Find the newest backup in a folder…* (Chrome and Edge: picks the most recent FieldClass backup in the folder you choose, restores it with the usual preview, then offers its attached-files backup) and *Restore a backup file…*.
- **Persistent storage asked for automatically.** In Chrome and Edge FieldClass now asks the browser, silently, to keep its storage once you have entered your own work, so it is less likely to be cleared when the disk is full.

## 1.56.1 — 2026-12-16
A maintenance release: the code is reorganised so that it can be read, changed and reviewed. **Nothing changes for users** — every calculation, page and file export works exactly as in 1.56 (all 1444 validation values still agree with R, and all earlier feature tests pass).
- **Source files instead of one 5 MB file.** The code now lives in `src/` as 135 readable files — one per feature, named after the release that added it (for example `src/js/core/064-v1-40-biology-toolkit-dose-response-lc50-ld50.js` or `src/js/later/08-v1-56-data-visualisation/`), plus the styles, page shell, R reference data and bundled engines. `python tools/build.py` joins them, byte for byte and in the order of `tools/manifest.txt`, into `fieldclass.html`, which is still the single file users download. The split was checked to rebuild version 1.56 exactly (identical SHA-256) before any change was made.
- **Superseded code removed.** 43 function definitions that could never run (40 replaced later in the same script, 3 replaced by a later script before anything could reach them) were removed after a parser-based analysis; the app ends up with exactly the same 2125 functions, each with identical source, as before.
- **Embedded R reference kept in step.** The R script that the Validation page offers for download now includes the data-visualisation cases added in 1.56 (the copy in `validation/` already did). The reference values and script live in `src/data/` and `python tools/build.py --sync` copies them from `validation/`; `--check` fails if they drift.
- **Developer tools and guide.** `tools/where.py NAME` shows where a function is defined and which later layer replaces or wraps it; `docs/DEVELOPING.md` explains the layout, the layering and how to add a feature. GitHub Actions now also checks that `fieldclass.html` is exactly what `src/` builds. `.gitattributes` keeps line endings stable on every platform.

## 1.56 — 2026-12-16
**Data visualisation**: a new Statistics Lab page for the charts biologists use most, each validated against R where it computes anything. Validation now covers 1444 values in 273 reference cases, all agreeing with R (20 new cases).
- **Eight chart types** from a Data Laboratory dataset, a pasted table (tab-, comma- or semicolon-separated, decimal commas accepted) or example damselfly field records:
  - **Histogram** — bins exactly as R's `hist()` chooses them (Sturges, Scott or Freedman–Diaconis rule, a number of bins or a bin width; right-closed bins), counts or density, optional normal or kernel-density curve, one panel per group.
  - **Violin & density** — Gaussian-kernel violins (bandwidth nrd0, equal-area scaling) with median and interquartile box, optionally every value; or overlaid density curves.
  - **Scatter plot** — colour by group; least-squares line overall or per group with a 95% confidence band, R² and p; log scales.
  - **Line graph** — means by time, sequence or category (dates recognised) for each group, with ± SE, ± SD or 95% CI error bars, groups slightly offset.
  - **Bar chart of counts** — side by side, stacked or stacked to 100%, counts or percentages, sortable.
  - **Normal Q–Q plot** — with the quartile line and Shapiro–Wilk test, one panel per group.
  - **Correlation matrix** — Pearson or Spearman, pairwise complete observations, colour from −1 to +1, significance stars after Holm or Benjamini–Hochberg adjustment.
  - **Heatmap** — numeric columns of a table, or count/mean/sum/median for two categories (e.g. species × site); z-scores by row or column or log₁₀(x + 1); rows and columns ordered by hierarchical clustering (average or complete linkage) with dendrograms.
- **For publication:** journal widths (85, 114, 174 mm or custom), font size in points, Okabe–Ito colour-blind-safe colours or greyscale; SVG, or PNG and TIFF at 300 or 600 dpi; a suggested **figure legend** to copy; **the numbers behind the chart** as a table and CSV; and an **R script** with the data that redraws the chart with ggplot2 (corrplot for the correlation matrix). Every script was run in R during testing.
- **Validated against R** (new module *Statistics Lab: data visualisation*): `hist()` breaks, counts and densities for all bin rules, including values exactly on bin edges; `bw.nrd0()` and kernel densities; `qqnorm()`/`ppoints()` and `qqline()`; `lm()` with `predict(interval = "confidence")`; `cor.test()` for Pearson and Spearman (with `exact = FALSE`) with pairwise missing values and `p.adjust()`; group means, SD, SE and t-based CIs; `scale()`; `hclust(dist())` leaf order and heights for average and complete linkage; and `pretty()` axis ticks.
- **📈 Chart** in an open Data Laboratory dataset opens it in Data visualisation; the page is also in the Statistics Lab, the sidebar and workspace search.
- The validation badge and citation abstract now show the current count (they still said 1223).

## 1.55.1 — 2026-12-16
A safeguards release, from a review against ten recommended safeguards for apps that hold academic and student data. No calculation changed: all 1391 validation checks still agree with R.
- **Attached files cannot run code inside FieldClass.** Resource-library attachments that can contain scripts — web pages (HTML), SVG and XML — are now always downloaded instead of opened in a tab. When FieldClass was served from a web address, such a file could previously read the workspace; opened from a file on disk, as usual, the browser already kept it apart. PDFs, pictures, plain text, audio and video still open in a tab.
- **"Local only" is enforced by the browser.** `fieldclass.html` now carries a Content Security Policy: the page may connect only to the npm registry (for the optional OCR engine and component updates, both started by you), and forms, remote images, embedded pages and plug-ins are blocked. Even a damaged or tampered page cannot send data anywhere else.
- **Erase everything.** Settings & Backup has a new *Erase everything…* beside *Reset workspace*. It removes all FieldClass data kept in this browser — workspace, attached files, safety copies, Recently deleted, your profile and photo, the backup folder link, installed engine updates and preferences — after one confirmation that lists what will be lost and offers to download a backup first. *Reset workspace* still keeps a safety copy so it can be undone.
- **Safety copies can be deleted**, one at a time or all at once. Attached files are kept while the workspace, Recently deleted or a safety copy refers to them, and removed once nothing does (after a reset they used to linger).
- **Warning over plain http.** If FieldClass is served over `http://` from another computer, a red bar explains that the page could be altered on the way and suggests `https://` or opening the downloaded file.

## 1.55 — 2026-12-16
FieldClass becomes your own workspace: a profile with your name and photo. No calculation changed: all 1391 validation checks still agree with R.
- **Your profile.** Click the avatar at the top right, or *Settings & Backup → Your profile*, to add your name, a title (Dr., Prof., Mr., Ms., Mrs., Mx.) and optionally a photo, designation, department and institution. The photo is cropped to a square and reduced to 256 × 256 pixels.
- **A personal greeting.** The Home Dashboard greets you by name with the time of day — *Good morning, Dr. Jana 👋* — and shows your designation and institution under it. *Greet me as* sets the name used; without a profile, Home offers a link to add one.
- **Your avatar** at the top right shows your photo or initials and opens the profile; it is now a button that works with the keyboard and screen readers.
- **On your teaching outputs** (optional, on by default): new presentation title slides list your name, designation and institution, and new exam papers and student quizzes start with your institution filled in.
- The profile stays in this browser with the rest of the workspace and is included in backup files; nothing is sent anywhere. *Clear* removes it.

## 1.54.1 — 2026-12-16
A polish release for the Teaching Studio, from a review of every page empty, with the sample, in dark mode, on a phone and with a large workload. No calculation changed: all 1391 validation checks still agree with R.
- **Four sections instead of thirteen tabs.** The Teaching Studio opens on *Overview*; the other pages are grouped under **Plan** (Syllabus, Lecture planner, Schedule & assignments), **Create** (Study materials, Presentations, Diagrams & infographics, Resource library) and **Assess** (Question bank, Question coverage, Exam builder, Saved papers, Student quizzes). Each section remembers the page last opened in it. On phones the sections fit one row and the pages scroll sideways, instead of the tabs filling the first screen.
- **Exam builder fits your question bank.** A new blueprint is made from the question types and marks in the bank, so *Generate paper* works at once instead of showing ⚠ on every section; an empty bank shows what to do first. New papers are titled after the course code instead of "Biology Examination".
- **Correct counts and names.** The Schedule & assignments count includes classes from the lecture planner (it showed 0 while classes were listed). The coverage page is headed *Question coverage* like its tab, and the Overview card *Syllabus progress*. Messages no longer refer to the old "Courses & syllabus" tab. *Export/Import teaching data* labels the resource library correctly (it was also called "Study materials").
- **Question bank** shows 100 questions per page with page buttons, like the literature library; the correct answer and "Not used yet" tags are easier to read (they were below the contrast minimum).
- **Tidier pages.** Dates read 15 Dec 2026 throughout the Teaching Studio and its printouts. Schedule buttons match the rest of the studio; *Student quiz* is no longer a second blue main button; the lecture planner's buttons fit on one row. The empty Lecture planner and Question coverage pages have a *Go to Syllabus* button. On phones, page headings sit above their buttons and the top buttons no longer overflow. Cards keep their buttons in line.
- **Sample workspace** lectures fall on Monday, Wednesday and Friday, and it now includes a student quiz, so every Teaching Studio page has an example.

## 1.54 — 2026-12-15
The third and last Teaching Studio upgrade: a diagram and infographic studio. It works entirely offline; as before, FieldClass can write a prompt for any AI chat and read the reply, but never connects to an AI itself. No calculation changed: all 1391 validation checks still agree with R.
- **Diagrams & infographics** (Teaching Studio → 🖼️ Diagrams & infographics). Ten templates, each filled with a worked example to replace: **biological process** (numbered steps with icons), **cycle**, **scientific flowchart** (steps and yes/no decisions from indented lines), **labelled illustration** (your own photograph or drawing with labels and leader lines), **experimental procedure** (materials, steps, precautions), **comparative chart** (comparison table, column, bar or pie chart), **concept map / classification** (tree or mind map), **educational poster** (A3), **practical class infographic** (A4: aim, requirements, procedure, observation table, result, precautions) and a blank canvas. Each template can also be filled from an AI chat reply.
- **Editor.** Boxes in seven shapes, text, arrows that stay attached to boxes (straight or right-angled, with labels), labels with leader lines, 27 scientific icons drawn for FieldClass, pictures, numbered badges, tables and charts. Move, resize, multi-select, align and spread, layers, a colour-blind-safe palette, snapping, zoom, undo/redo and keyboard shortcuts. Page sizes: slide 16 : 9, A4 portrait or landscape, A3 and square.
- **Exports:** PNG at 300 dpi, SVG (editable in Inkscape or Illustrator) and PDF at the page size; **Put on a slide** adds a graphic to a new or existing presentation, and picture slides have **Use a diagram**.
- Diagrams are listed in the **resource library** (type *Infographic*) under their course and topics and linked from each syllabus topic; pictures in them are included in backups, and *Export teaching data* includes them. The **sample workspace** has three: a damselfly life cycle, a Zygoptera–Anisoptera comparison and a practical procedure.

## 1.53 — 2026-12-15
The second Teaching Studio upgrade: a study material generator and a presentation builder. As before, FieldClass never connects to an AI: it writes a prompt for any AI chat and imports the reply, and it can also do everything without AI. No calculation changed: all 1391 validation checks still agree with R.
- **Study material generator** (Teaching Studio → Study materials). Choose the course and topics (subtopics and linked course outcomes are included), then the **academic depth** — *School* (basic explanations), *Undergraduate* (conceptual and examination-oriented), *Postgraduate* (advanced theoretical explanations) or *Research scholar* (critical, methodological and research-oriented) — and what to include: notes, an exam-oriented summary, a research-level discussion, definitions, comparison tables, examples from biology, short- and long-answer questions with answers, and references. References can be chosen from the literature library, and the prompt then forbids the AI to cite anything else. Write it **with an AI chat** (copy the prompt, paste the reply) or **draft it from the syllabus** without AI (an outline per subtopic, with questions and answers from the question bank). The editor has a live preview, formatting buttons (including sub- and superscripts and tables) and inserts questions or references; export to **Word** or **PDF**, or turn it into slides.
- **Presentation builder** (Teaching Studio → Presentations). Make a deck **from a study material** (no AI: sections become slides, tables stay tables, questions become discussion slides), **from the syllabus**, **with an AI chat**, or blank. Eight layouts — title, section, bullet points, two columns, table, **diagram**, picture and discussion question — and four themes. Diagrams are drawn from a few lines of text: **flowcharts**, **cycles** (life cycles), **hierarchies** (classifications) and **comparisons**. Add your own pictures with captions, and speaker notes. **Present** full screen from FieldClass (arrow keys, N for notes), or export to **PowerPoint** — every text box, shape, arrow, table and picture is an editable PowerPoint object, with the speaker notes — or **PDF**.
- Study materials and presentations are listed in the **resource library** under their course and topics, and each syllabus topic has **📝 Notes** and **🖥️ Slides** shortcuts. Pictures on slides are included in backups; *Export teaching data* includes study materials and presentations.
- The **sample workspace** includes a worked study material (diversity indices, with a worked example) and slides made from it.

## 1.52 — 2026-12-15
The first of three Teaching Studio upgrades: a syllabus manager, a lecture planner and a resource library. Everything works offline; where an AI can help, FieldClass writes a prompt for you to paste into any AI chat and reads its reply back — it never connects to an AI itself. No calculation changed: all 1391 validation checks still agree with R.
- **Syllabus manager.** The syllabus is kept as programme → semester → course → unit → topic → subtopic. Programmes have a level, semesters, department, scheme and programme outcomes (POs); courses a code, semester, type and credits. Topics and subtopics are ticked when taught, reordered within a unit, and linked to their lectures, resources and questions. Each course has **course outcomes** (with Bloom's level), a grid of which topics serve which outcome, and **CO–PO mapping** (levels 1–3), with CSV export. **Syllabus versions** keep a copy for each session or regulation, compare it with the current syllabus (added, removed, changed) and go back to it without losing lectures, resources or ticks; any version exports to Word.
- **Syllabus import** from **PDF, Word (.docx), Excel, CSV or text**, read on the computer. FieldClass guesses units, topics, subtopics and hours (from headings, numbered and bulleted lists, tables and "Topic: a, b, c" lines) and shows an editable outline with a live preview; outcome codes in [brackets] are linked. For messy files, it copies a prompt for any AI chat and imports the reply. Import adds to a course (skipping topics already there), replaces its syllabus (saving the old one as a version) or creates a new course.
- **Lecture planner.** Lecture-wise allocation of topics, with date, time, duration, teaching objectives, expected learning outcomes, course outcomes served, methodology, teaching aids, activities, status (planned, taught, postponed, cancelled) and remarks. **Plan automatically** spreads the topics over lectures by their hours on the days you teach, skipping holidays. Marking every lecture on a topic as taught ticks the topic and its subtopics in the syllabus. Cards show lectures and hours taught, the share of the syllabus taught and the pace (on schedule, ahead or behind, expected end date). Exports: **lesson plan** for one lecture, **teaching plan** for all (Word, print/PDF, CSV), and an automatic **progress report** (summary, chart of lectures planned and taught, progress by unit and by course outcome, topics still to teach) as Word, PDF or CSV. A prompt helps draft objectives with an AI chat. Dated lectures also appear in the class schedule and on the Overview.
- **Resource library.** Study materials, presentations, infographics, question papers, videos, websites, practical manuals, reference documents and worksheets, each **linked to its course and topics** (or the whole course). A resource is a web link, a file attached to FieldClass (up to 10 MB, kept in the browser) or the location of a file on the computer. Search, filter by course, topic and type, and view by course and topic. Saved exam papers and student quizzes are listed automatically; resources added before 1.52 are linked to their course and topic where the names match, and the rest are flagged.
- **Backups include attached files.** *Download backup* contains them; automatic folder backups write them once to `fieldclass_attachments.json` beside the backups, which can be restored like a backup. Settings shows the attached files and warns if any are missing. *Export teaching data* includes programmes, lectures and syllabus versions.
- The **sample workspace** now includes a programme with outcomes, subtopics, a lecture plan and resources. Teaching Studio tabs: Syllabus, Lecture planner, Resource library, Question coverage (formerly Syllabus coverage).

## 1.51 — 2026-12-15
A polish release, from a review of the whole app for look, wording, first use and speed. No calculation changed: all 1391 validation checks still agree with R.
- **New sidebar.** The modules are grouped in the order of a study — *Research & data*, *Analysis*, *Teaching & documents*, then *System* — and each group has its own colour. Line icons replace the emoji: a forest plot for Meta-Analysis Studio, a histogram for Statistics Lab, a DNA helix for Biology Toolkit. The current page is marked with a coloured bar, and the foot of the sidebar confirms that work is saved in this browser. Works folded to icons, on phones and in dark mode.
- **🧪 Sample workspace.** One click on the Home Dashboard (or in Settings & Backup) loads an invented review — 40 references with two reviewers' screening decisions, 29 effect sizes — plus a simulated dataset, a course with questions and two tasks, all marked "Sample", so every module can be tried before entering real data. *Remove sample data* takes out only the sample records.
- **Faster with large reviews.** The literature library, the screening list and the meta-analysis tables show 100 rows at a time with page buttons (searching and filtering still cover everything): a 5,000-reference library opens in about 0.1 s instead of 1.7 s. The multilevel model now works study by study instead of with one large matrix: 2,000 effect sizes fit in 0.3 s instead of 16.5 s, with identical results.
- **Backup reminder** appears as soon as there is work that has never been backed up, not only a week later.
- **Tidier pages.** Page buttons stay on one row; on phones the page heading is shorter (tap the description to read all of it). Every *Use example data* button looks the same and sits beside the main action. Numbered steps use one style; links use the app's blue; no text is smaller than 12 px; headings have one size per level; cards keep their own height. "See an example" on the Home Dashboard highlights the result it opens.
- **Plainer wording.** Engine names and version numbers (SheetJS, pdf.js, pdf-lib, npm, SHA-512, IndexedDB) are no longer shown on everyday pages, only in Settings → Component updates. "JSON" is called a backup file or a question file. Error messages say what happened and what to do, with the technical detail under *Details*. Counts read "1 record" and "3 records" instead of "record(s)". Storage sizes go up to GB. Data Quality & Excel now points to Settings & Backup instead of repeating the backup controls. The Meta-Analysis caution is one line with *More*, and the PDF tools show one line instead of a References card on every tab.

## 1.50 — 2026-12-14
- **Orchard plot for the multilevel model** (Meta-Analysis Studio → Multilevel model). Shows every effect size (point size by precision), the mean with its confidence interval (thick bar) and its prediction interval (thin bar), with *k* and the number of studies — overall, or for each group of one categorical moderator (Nakagawa et al. 2021). Table of the group means and intervals; download as SVG or PNG (300 dpi). The group means and prediction intervals match `metafor::predict()`: six new values on the Validation page (now 1391, all agreeing with R), and the exported R script checks them too. The Methods text mentions the plot and cites it.
- **Limitations chapter** in the user guide (chapter 14): what FieldClass does not do — storage and backups, no live collaboration, what the statistics and the validation can and cannot show, meta-analysis models not included, systematic-review steps that stay with people, Excel/PDF/OCR, and quizzes. Troubleshooting is now chapter 15.
- **Video tutorial 10** (systematic reviews: fast screening, two reviewers and kappa, multilevel meta-analysis) is linked from the ▶ Video button on the Research Hub and Meta-Analysis Studio pages, the guide and the README.
- **Import buttons** (literature CSV/RIS/BibTeX, datasets, the other reviewer's decisions) now look like buttons and can be reached with the keyboard (Tab, then Space). The two-reviewer agreement tables scroll with the keyboard; the kappa rating ("substantial agreement") is no longer cut off; the fast-screening form's button reads "Start screening".

## 1.49 — 2026-12-13
- **⚡ Fast screening** (Research Hub → Screening records). Screens one record at a time on a full screen — title, authors, journal, DOI link, keywords and abstract — with one key or tap per decision: I/1 include, E/2 exclude, M/3 maybe, S skip, B undo, N note, Esc close. Lists only the records you have not screened yet (or all of them, to review decisions). Highlights words you choose in green or red in the title, keywords and abstract. At full text it shows only records that passed title/abstract and asks for an exclusion reason (numbered common reasons, or your own), as PRISMA 2020 requires. Each decision is saved immediately; undo goes back one record at a time. In two-reviewer mode it records decisions for this computer's reviewer and hides the other reviewer's decisions. Works with keyboard only, on phones (large buttons kept on screen) and in dark mode; checked with axe-core.
- No calculation changed: all 1385 validation checks still agree with R.

## 1.48 — 2026-12-13
Two new analyses for systematic reviews, plus fixes and additions from a second review. The earlier calculations are unchanged; the Validation page now has 1385 checks in 253 cases, all agreeing with R.
- **Statements corrected.** The Meta-Analysis Studio notice and the Validation page still said that multilevel models and meta-regression were not implemented; they now name the validation cases that cover them.
- **Multilevel (three-level) meta-analysis.** When a study contributes several effect sizes (several species, outcomes, doses or time points), the new *Multilevel model* in the Meta-Analysis Studio nests the effects within studies, as `metafor::rma.mv(random = ~ 1 | study/effect)`. It reports the estimates (with moderators if chosen), the between-study and within-study variances with I² for each level, likelihood-ratio tests of whether each level is needed, a prediction interval, and cluster-robust results: CR2 standard errors with Satterthwaite degrees of freedom (as clubSandwich; recommended with few studies) and the CR1 version from metafor's `robust()`. Effects can be grouped by study name or by a categorical column. Validated on five datasets against metafor 4.4.0 and clubSandwich 0.5.10 (130 values); R script and methods paragraph included. The dependent-effects warning now points to it.
- **Two-reviewer screening with agreement statistics.** Research Hub can record each screening decision for one of two named reviewers, who can work on the same computer or on two (export and import of decisions, matched by DOI or title and year). It lists the disagreements with a *Resolve* button for the consensus decision and reports, for each stage, percentage agreement, Cohen's kappa with its 95% CI (as psych::cohen.kappa), PABAK and Gwet's AC1. The PRISMA diagram uses the consensus or shared decision; unresolved disagreements count as awaiting. Validated against psych 2.4.1 (four datasets, 32 values); R script and methods paragraph included. Turned off by default; existing screening records are unchanged.
- **Safe CSV exports.** A text cell that starts with =, +, - or @ (also after leading spaces, or as the full-width ＝ ＋ － ＠, or with a tab or line break) is now written with a leading apostrophe, so Excel or LibreOffice shows it as text instead of running it as a formula (a title or note imported from elsewhere could otherwise contain a harmful formula). Numbers such as -5 are not changed, and FieldClass removes the apostrophe again when it imports its own CSV. Applies to every CSV export: datasets, the literature library, the question bank, meta-analysis, quiz marks and all result tables.
- **Data cleaning asks before removing duplicates.** *Preview cleaning* now has two choices: removing extra spaces (on) and removing exact duplicate rows (off by default, because identical rows can be genuine replicates). A safety copy is kept before any cleaning, so it can be undone after FieldClass is closed (Settings & Backup → Safety copies). The separate duplicate-removal action also asks first.
- **Meta-analysis warns about dependent effect sizes.** When two or more effect sizes share a study name, the results say so and explain the options: combine them within each study, keep one per study, or or use the new multilevel model. The validation report no longer lists meta-regression as untested.
- **RIS and BibTeX.** The Literature Library imports RIS (Scopus, Web of Science, EndNote, Zotero, Mendeley, Rayyan) and BibTeX (Google Scholar, Zotero, JabRef) files, skipping references already in the library, and exports the library as RIS or BibTeX as well as CSV.
- **WebKit (the engine behind Safari) tested**: every page and tab opens, all 1385 validation checks pass, the Excel and PDF engines work, and the workspace survives a reload. Automatic folder backups remain Chrome and Edge only, as the Settings page says.

## 1.47 — 2026-12-13
Fixes from an audit of version 1.46. No calculation changed: all 1223 validation checks still agree with R.
- **Paired data stay paired.** In the paired t-test, Wilcoxon signed-rank test, correlation and linear regression, an entry that is not a number (NA, -, a typo) used to be dropped silently, which shifted every later value to the wrong partner. Now a pair with a missing entry is left out of both boxes and the result says how many pairs were dropped. If the two boxes have different numbers of entries and contain non-numbers, FieldClass explains that the pairs cannot be matched instead of running the test. The same applies to typed-in data in *Which test should I use?*.
- **Ignored entries are named.** Descriptive statistics, the t-test, Mann–Whitney, ANOVA and Kruskal–Wallis list any entries that were not numbers, and ANOVA names groups left out for having fewer than two values.
- **Decimal commas**: when a box contains semicolons and commas between digits (12,4; 13,1), a note explains that commas separate values and asks for decimal points.
- **CSV files with semicolons or tabs**: the Data Laboratory, literature, meta-analysis and question-bank imports recognise comma-, semicolon- and tab-separated files. In semicolon files, decimal commas (12,5) become decimal points; the import message says how the file was read.
- **Damaged backups can no longer lock you out.** Empty or invalid entries in a backup are left out (the restore preview says how many), and if a page cannot be drawn, FieldClass shows a recovery screen with *Download the workspace as a backup file* and *Go back to the latest safety copy* instead of a blank page.
- **Phones**: the top bar fits 360-pixel screens with the ▶ Video button (the page used to scroll sideways), and the McNemar table fits 320-pixel screens.
- **Accessibility**: secondary grey text is darker (contrast 5.4:1, was 4.42:1), the workspace search box tells screen readers whether its result list is open, wide tables in Help can be scrolled with the keyboard, heading levels and empty table-header cells are fixed, and a *Skip to content* link appears on the first Tab.
- **Statistical Validation** no longer starts the 1223 checks by itself on the first visit (up to a minute on an older phone): click **▶ Run all checks**; the result is kept as before.
- User guide: data-entry notes for missing values and decimals, two new FAQ entries, and the validation page.

## 1.46 — 2026-12-12
Video tutorials inside the app; no calculation changed (all 1223 validation checks still agree with R).
- **▶ Video button**: on pages that have a tutorial, a **▶ Video** button appears in the top bar next to **📖 Help** and opens that video on YouTube — Home (overview), Settings & Backup (getting started), Statistics Lab and *Which test should I use?*, Linear models & GLMs, the Biology Toolkit's Diversity indices, Compare communities, Mark–recapture and Dose–response (LC50) tabs, Statistical Validation and the Teaching Studio. In Help it opens the whole playlist. Watching needs an internet connection; nothing is loaded until the button is clicked, and FieldClass itself still works offline.
- **New user-guide chapter "Video tutorials"** (Help, the printed guide, `docs/USER_GUIDE.md` and the PDF): all nine videos with their length and where each topic is in FieldClass, and the playlist link.
- **Home**: the welcome line points to the video tutorials; new users also see a link to the 3-minute overview.
- **Statistical Validation**: the "Largest relative difference" figure no longer counts values whose R reference is practically zero (for example an eigenvalue of 2 × 10⁻¹⁶ that the app returns as 0). Those values are compared on the absolute scale, as before; the figure had shown 1.0e+0 although every check passed. It now shows the largest genuine relative difference (6.2 × 10⁻⁴, a GLMM R², within its tolerance of 2 × 10⁻³). Which checks pass is unchanged.

## 1.45 — 2026-12-07
Easier to use; no calculation changed (all 1223 validation checks still agree with R).
- **A welcome for new users**: "Where would you like to start?" with four starting points (analyse my data, ecology and field methods, teaching, see an example).
- **A clean start**: new users begin with an empty workspace — the sample projects and the demo dataset are no longer created. Every tool's *Use example data* button and the example workbook cover learning. Existing workspaces are not changed.
- **Empty boxes no longer look filled**: the grey sample text in input boxes starts with "For example:" in light italics.
- **Statistics Lab**: the everyday tests (t-tests, ANOVA, correlation, chi-square and more) come first; the guide, models, mixed models, power and group charts are compact tiles above them.
- **Plain-language results**: two-group, paired, multi-group and correlation tests end with one sentence saying what the result means; means and SDs are rounded sensibly; "p = < 0.0001" corrected to "p < 0.0001" throughout; the Tukey table fits its card; the ANOVA note points to Welch ANOVA under *Chart with letters*.
- **Biology Toolkit**: the 17 tools are grouped (species and communities; populations and animals; field, vegetation and laboratory) with a short introduction.
- **Consistency**: page titles match the sidebar (Statistics Lab, Data Laboratory, Research Hub, Group charts); one wording for example buttons ("Use example data"); no duplicate example buttons; no version tag on every page heading.
- **Readability**: the smallest text is larger; header buttons no longer wrap; on phones the backup bar and Home page are compact, with the summary figures two per row.

## 1.44 — 2026-12-07
- **Optional second backup folder** (Settings & Backup → Automatic backups): the same backup file is also written to a second folder — another drive, a USB stick or a folder synced by Google Drive for desktop or OneDrive — so a copy survives if one disk fails or is lost. The two folders are written independently; if the second drive is unplugged or needs permission, backups continue in the first folder and a note says so, with *Try again* / *Allow* buttons. FieldClass refuses the same folder, or a folder inside the first one; both folders keep the same number of recent files. Everything is still written only to the user's own computer.
- User guide: new "What FieldClass can do" chapter listing every module and analysis, and a note on second backup folders.
- No changes to any analysis: all 1223 validation checks agree with R.

## 1.43 — 2026-12-06
Four methods, each checked against R, with new example data (all invented):
- **Beta-diversity partitioning** (Biology Toolkit → Many sites, new *Beta diversity* tab): multiple-site Sørensen and Jaccard dissimilarity split into turnover and nestedness, and Bray–Curtis into balanced variation and abundance gradients (Baselga 2010, 2013); values within each group, resampled to equal numbers of sites, and the mean over pairs of sites. Formulas as the betapart package.
- **Goodness of fit for survival models** (Mark–recapture → Cormack–Jolly–Seber): the U-CARE tests 3.SR (transience), 3.SM, 2.CT (trap-dependence) and 2.CL, run for each group and summed, and the overdispersion factor ĉ; when ĉ > 1, models are ranked by QAICc and standard errors are inflated by √ĉ (can be switched off). Matches R2ucare's conventions; dipper data: χ² = 21.338 (21 df) by sex.
- **Population size of open populations: Jolly–Seber (POPAN)** (Mark–recapture, new card): superpopulation size N, animals present at each occasion and arrivals between occasions, with delta-method SEs; φ and p constant or time-varying, entry probabilities time-varying, compared by AICc; each group analysed separately (Schwarz & Arnason 1996).
- **Zero-inflated and hurdle count models** (Statistics Lab → Linear models & GLMs): zero-inflated and hurdle Poisson and negative binomial models, with a choice of variables for the zero part; all six count models compared by AIC with the zeros each one expects; count-part rate ratios, zero-part odds ratios and predicted counts for each group. Matches pscl::zeroinfl and hurdle.
- **New example data**: birds on 12 islands of different size (beta diversity), common toads at a breeding pond (POPAN), juvenile reef fish in quadrats with many zeros (zero-inflated models). The example workbook now has 59 sheets and 59 expected results.
- **Validation**: 19 new reference cases (75 values); the Validation page now has 1223 checks in 244 cases, all agreeing with R. Each new analysis has an R script export and a methods paragraph with references.
- User guide: new sections on beta diversity, goodness of fit and ĉ, Jolly–Seber population size and counts with many zeros, with “Try it” examples.

## 1.42 — 2026-12-06
Five ecological methods, each checked against R, with example data from several groups of organisms (all invented):
- **Indicator species (IndVal) and SIMPER** (Biology Toolkit → Many sites, new *Indicator species* tab): the group-equalised indicator value with specificity, fidelity and permutation p-values (Dufrêne & Legendre 1997; De Cáceres & Legendre 2009), and the species contributing most to the Bray–Curtis dissimilarity between groups. Matches indicspecies::multipatt(duleg = TRUE) and vegan::simper.
- **Constrained ordination: CCA and RDA** (Many sites, new *CCA / RDA* tab): variation explained by the environmental variables, permutation tests of the whole model and of each variable's marginal effect, variance inflation factors, biplot correlations and a triplot. Matches vegan::cca, rda, anova.cca (identical p-values with the same permutations) and vif.cca.
- **Random slopes in mixed models** (Statistics Lab → Mixed models): a correlated random intercept and slope, (1 + x | group), for Gaussian (REML/ML, Satterthwaite df), Poisson, negative binomial and binomial models; slope SD, intercept–slope correlation, plots of each level's slope, likelihood-ratio test against a random intercept only, singular-fit warning; diagnostics, term tests, model selection and R scripts include the slope. Matches lme4, lmerTest and glmmTMB.
- **Occupancy with imperfect detection** (Biology Toolkit, new tab *Occupancy & detection*): single-season occupancy ψ and detection probability p (MacKenzie et al. 2002) from repeated visits, with a site covariate for ψ and a visit covariate for p, AIC comparison of the candidate models, naive vs estimated occupancy, estimated number of occupied sites and cumulative detection probability.
- **Survival of marked animals: Cormack–Jolly–Seber** (Biology Toolkit → Mark–recapture, new card): apparent survival φ and recapture probability p with constant, time-varying and group-specific models compared by AICc. Reproduces the published estimates for the European dipper data (φ = 0.5602, p = 0.9026; Lebreton et al. 1992).
- **New example data**: plants in forest, grassland and wetland plots and fish in three coral-reef zones (Many sites), fish growth in 10 lakes (random slopes), frogs calling at ponds and woodpeckers at forest points (occupancy), wood mice live-trapped by sex (survival). The example workbook now has 55 sheets and 55 expected results.
- **Validation**: 17 new reference cases (83 values) for the five methods; the Validation page now has 1148 checks in 225 cases, all agreeing with R. Each new analysis has an R script export and a methods paragraph with references.
- User guide: new sections on indicator species and SIMPER, CCA/RDA, occupancy, Cormack–Jolly–Seber survival and random slopes, with “Try it” examples.

## 1.41 — 2026-12-06
- **Example data for every statistics tool.** Every test card in the Statistics Lab now has a **Use example data** button (with a note saying what the data are), as do the Biology Toolkit tools that had none (compare communities, Lincoln–Petersen, removal sampling, growth from two counts, logistic projection, Hardy–Weinberg). **Power & sample size** gets **Use example values** for all six designs, and the **Meta-Analysis Studio** gets **Load example studies**: eight invented studies on aquatic vegetation and damselfly larval density (Hedges’ g, habitat as moderator).
- **Example data workbook (Excel)**: **⤓ Example data (Excel)** in the Statistics Lab, Biology Toolkit, Meta-Analysis Studio and Help downloads one workbook with the same example data for every tool (43 sheets, one per tool), a *Read me* sheet saying which cells to paste where, and an *Expected results* sheet with the main result of each example — every value reproduced in R. The workbook is built from the same data as the in-app buttons, so the two always agree. Also in this repository: [`examples/FieldClass_example_data.xlsx`](examples/FieldClass_example_data.xlsx).
- **Paste tables from Excel**: the ANOVA/Kruskal–Wallis, chi-square and group-chart boxes now also accept a table copied from a spreadsheet (groups in columns with names in the first row, a group column and a value column, or a contingency table with labels) and convert it.
- **Sidebar**: stays in place while the page scrolls (with its own scroll on short screens); shows the sub-pages of the current section (Statistics Lab: Which test, Linear models & GLMs, Mixed models, Power, Group charts; Data Laboratory: Data-sheet designer; Research Hub: PRISMA); highlights the current page; can be collapsed to icons (remembered), with tooltips.
- Fixed: **Use example data** in Vegetation IVI did not fill the number of quadrats, so Calculate stopped with a message; example buttons now also fill the card's empty number boxes.
- User guide: new section *Practise with example data* (Statistics Lab chapter).

## 1.40 — 2026-12-03
- **Linear models & GLMs** (Statistics Lab): two-way and factorial ANOVA, ANCOVA (with a test of equal slopes), multiple regression, and GLMs for counts (Poisson, negative binomial, with an effort offset) and yes/no data (binomial: logit, probit, cloglog). Type II or III tests, coefficients with rate/odds ratios, estimated marginal means with Tukey comparisons, interaction plot, overdispersion check and residual plots. Matches R's lm, glm, MASS::glm.nb, car::Anova and emmeans.
- **Power & sample size**: two-sample, paired and one-sample t-tests, one-way ANOVA, two proportions and correlation — sample size, power or smallest detectable effect, with a power curve. Matches power.t.test, power.anova.test, power.prop.test and pwr::pwr.r.test.
- **Dose–response (LC50/LD50)** (Biology Toolkit): probit or logit on log dose, Abbott's correction, heterogeneity χ² with Finney's correction, fiducial (Fieller) limits for any LC level, per-group curves and the LC50 ratio test.
- **Survival & development time**: Kaplan–Meier curves with confidence bands, medians with confidence limits, survival at chosen times, log-rank or Peto–Peto tests with Holm-adjusted pairwise comparisons. Matches the survival package.
- **Activity times & directions**: circular mean and confidence interval, R̄, circular SD, κ, Rayleigh test, Watson–Williams test between groups, rose diagrams (times of day, degrees, months, days). Matches the circular package.
- **Distance decay (Mantel test)**: community dissimilarity (Bray–Curtis, Jaccard, Sørensen, Euclidean) against geographic distance (great-circle km or Euclidean), permutation test and distance-decay plot. Matches vegan::mantel.
- **McNemar's test** for paired yes/no data (continuity-corrected and exact), linked from the test-choice guide, which also gains a goal for these specialised analyses.
- **Analyse this design** in the data-sheet designer: suggests the analyses that fit the design and opens them with the dataset filled in; links to the power calculator.
- Every new analysis has an R script export (checks that R gives the same numbers) and a methods paragraph with references. The Validation page now has 1065 checks in 208 cases (185 new).
- Fixed: 17 validation labels showed garbled characters (e.g. Shapiro–Wilk) because the reference values had been generated in a non-UTF-8 locale.

- **Dark mode**: 🌙 button in the top bar, or Settings → Appearance (Light, Dark, Match this computer). Every page was checked for text contrast (WCAG AA); charts keep a white background so they look as exported, and printing is always light.
- **Recently deleted**: deleted datasets, rows, projects, literature, screening and extraction records, manuscripts, effect sizes, moderator columns, courses, topics, resources, classes, assignments, questions, saved papers, tasks, quizzes and quiz results are kept for 30 days and can be put back where they were; every deletion shows an **Undo** button. All browser confirmation boxes are replaced by the app's own dialogs; Cancel is the default for destructive actions.
- **Safer restore**: restoring a backup first shows what it contains (new and different items per module) and offers **Replace** or **Merge** (add new items, keep or replace items that differ). A **safety copy** of the workspace is kept automatically before every restore, merge or reset (last 3, in Settings), with Undo.
- **Large datasets**: the dataset editor shows 200 rows per page (50–500 or all), with row numbers, *Only rows with problems* and *Next problem*; filters and checks always cover every row. A 20,000-row dataset opens in about 30 ms instead of 0.6 s.
- **Dialogs keep the keyboard focus**: the page behind is inactive, Tab cycles inside the dialog, Escape closes it and focus returns to where you were.
- **Validation page**: results are stored for the exact program version and shown at once; *Run validation again* recomputes.

## 1.38 — 2026-12-02
- Data Laboratory (Scientific Data Manager): new **Data sheet designer**. Choose one of 16 study types (behaviour, oviposition, transect/point counts, quadrats, traps, mark–recapture, morphometrics, laboratory and field experiments, dose–response bioassay, water quality, phenology, life history, Darwin Core occurrences, questionnaire, custom), describe the study in a form, and get an **Excel workbook** with drop-down lists, allowed ranges, date/time and unique-ID checks, a help message on every column, frozen header and filters, README, Data_Dictionary, Lists and Metadata sheets, and — for experiments — a **randomised, pre-filled layout** (IDs, treatments, blocks, replicates, time points; seeded). Also a paper field sheet, CSV template, dataset in FieldClass, and reusable design files.
- **Optional AI help**: the form becomes a prompt (with FieldClass’s draft) for any AI assistant; its JSON reply is checked, cleaned and shown for review. Only the form text is in the prompt, never data.
- **Filled workbooks import back** with all variable rules (type, unit, lists, limits, required, unique IDs); problem cells are highlighted with the reason.
- Data Manager: units and descriptions for variables, whole-number and time types, unique-ID (duplicate) checks, Yes/No cells, dataset search/sort/duplicate, problem counts in the list, expanded metadata (creators/ORCID, keywords, coverage, methods, licence, publication, funding), **README for archiving**, Excel export with validation (also from Data Quality & Excel), and “seven rules for good data sheets”.
- User guide updated (Data Laboratory chapter with a worked example).
- Fixes: Help page and dataset search fit on phone screens; dates in new files use your local date (not UTC); file names now start with `fieldclass_` (backups, auto-backups, validation files; older auto-backups are still recognised; OCR packs save as `.fcocr`, `.brtdocr` still opens); screen-reader labels for 20 more controls; removed stale version text.

## 1.37 — 2026-12-02
- New **Help & user guide**: every module explained with worked examples that open in one click (“Try it”), a search box, and a **📖 Help** button in the top bar that opens the chapter for the current page. The whole guide prints or saves as PDF; it is also in this repository as [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md) and [`docs/FieldClass_user_guide.pdf`](docs/FieldClass_user_guide.pdf).
- The workspace search (Ctrl+K) now also finds the test-choice guide and the user guide.

## 1.36 — 2026-12-02
- Statistics Lab: new **“Which test should I use?”** guide. Questions about the study (goal, outcome type, number of groups, independent/paired/nested design) lead to a recommendation; pasted data or a dataset are then checked — Shapiro–Wilk normality per group, skewness, outliers (Tukey’s fences), Brown–Forsythe equal-variance test, Q–Q plots, expected counts — and the guide names the test with its reasons and alternatives, opens it with the data filled in, and exports an R script and methods paragraph. Also covers paired and repeated designs, correlation vs regression, chi-square vs Fisher, goodness of fit, mixed models (pseudoreplication), GLMs, diversity and meta-analysis.
- Statistics Lab: new **Fisher’s exact test** (2 × 2; conditional MLE odds ratio with exact CI), **chi-square goodness of fit** with **exact binomial test** (Clopper–Pearson CI), **Friedman test** (Kendall’s W) and **simple linear regression** (with residual check and plot), each with R script and methods text. “🧭 Which test?” buttons on the t-test, paired, ANOVA, correlation and chi-square cards open the guide with that card’s data.
- Validation: 28 new reference cases (Shapiro–Wilk n = 3–1000, Brown–Forsythe and Levene, Fisher, goodness of fit, binomial, Friedman, regression, skewness); 880 of 880 values agree.

## 1.35 — 2026-12-02
- Biology Toolkit: new **Rarefaction & extrapolation** tab (iNEXT method; Chao et al. 2014). Hill numbers q = 0, 1, 2 for one or more assemblages from abundance data, incidence frequencies or a presence/absence table: size-based, sample-completeness and coverage-based curves, asymptotic estimates (Chao1/Chao2, Chao–Wang–Jost Shannon, Simpson), comparison at equal size and at equal coverage, bootstrap confidence intervals, plain-language findings, SVG figures, CSV, R script and methods paragraph.
- Validation: 8 new reference cases, including iNEXT's published output for its spider, ant and ciliate examples; 780 of 780 values agree. The exported R script was also run with the iNEXT package itself (iNEXT 3.0.2, R 4.6.2, Windows): all 40 compared values match, including asymptotic estimates and iNEXT's `estimateD()` at equal size and equal coverage.
- Exported R scripts now name optional packages they used (e.g. iNEXT) and their versions in the software sentence.

## 1.34 — 2026-12-02
- Mixed models: **simulated-residual checks** (randomized quantile residuals, DHARMa approach) with uniformity (exact Kolmogorov–Smirnov), dispersion and zero-inflation tests and residual plots.
- Mixed models: **AICc model selection** over all combinations of the fixed effects (optionally Poisson vs negative binomial), with Akaike weights and relative importance; any candidate can be fitted with one click.
- Fixed: the classic residual plots of linear mixed models.
- Validation: 3 new reference cases (AIC/AICc against glmmTMB and lme4; Kolmogorov–Smirnov against ks.test); 713 of 713 values agree.

## 1.33 — 2026-12-02
- Citation uses the all-versions DOI [10.5281/zenodo.24728987](https://doi.org/10.5281/zenodo.24728987), which always resolves to the latest version. Each release also has its own version DOI on Zenodo.

## 1.32 — 2026-12-02
- DOI added to the README, CITATION.cff and the app's own citation in every Methods text.

## 1.31 — 2026-12-02
- Renamed to **FieldClass** (formerly Biology Research & Teaching Desktop). Workspaces, backups and question files from earlier versions keep working.
- Neutral starter examples on first start.
- Zenodo metadata: licence given as Zenodo's identifier `mit`.

## 1.30 — 2026-12-01
- First public release. "Create questions with AI" sends each syllabus topic together with its content.

## 1.29
- Syllabus topics have a *Topic content* field; the Question Bank filters by topic from a dropdown.

## 1.28
- **Methods text** for every analysis: a draft methods paragraph naming the tests, settings and R packages, with references.

## 1.27
- PERMDISP can use group spatial medians (vegan's default, now the default here) or centroids; spatial medians are solved exactly.
- REML meta-analysis and meta-regression refined to full precision (Fisher scoring, as metafor).
- Negative squared distances in PERMDISP set to zero, as in vegan.
- R scripts added for niche breadth/overlap, cohort life tables and the Importance Value Index.

## 1.26
- **R script export** for every statistical analysis: the script re-runs the analysis with standard R packages and checks that R gives the same numbers.

## 1.25
- Workspace-wide search (Ctrl+K or /) across questions, literature, dataset values, courses, papers, quizzes and more.

## 1.24
- Faster start-up: Excel engine unpacked on first use; packed engines moved after the main script; Bengali font set up in idle time.

## 1.23
- Syllabus coverage: question-bank coverage of each unit and topic, by Bloom's level and difficulty, with gap filling.

## 1.22
- Question usage history (where and when each question was used, and how students performed).

## 1.21
- Bengali and bilingual printing of papers and quizzes, with an embedded Bengali font.

## 1.20
- Pictures in questions; real Word (.docx) export of papers.

## 1.19
- Offline OCR (Tesseract) for scanned PDFs and images, installed once from the npm registry.

## 1.18
- Journal-ready group comparison charts with significance letters; SVG, PNG and TIFF export at 300/600 dpi.

## 1.17
- Generalised linear mixed models (Gaussian, Poisson, negative binomial, binomial), validated against lme4/lmerTest/glmmTMB.

## 1.16
- Multi-site community analysis: cluster analysis, NMDS, PCoA, PCA, PERMANOVA, ANOSIM, PERMDISP, envfit (vegan-equivalent).

## 1.0–1.15
- Earlier development: Statistics Lab, Meta-Analysis Studio, Research Hub (projects, literature, screening, extraction, manuscripts, PRISMA 2020), Data Laboratory, Data Quality & Excel, Teaching Studio (courses, question bank, exam builder, student quizzes), Biology Toolkit, Document Studio, statistical validation against R, backups and offline storage.
