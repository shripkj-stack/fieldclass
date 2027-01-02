<img src="logo.svg" alt="" width="72">

# FieldClass: Biology Research & Teaching — User guide (version 2.4)

*An offline workspace for biology research and teaching.* The same guide is built into the app (**📖 Help**) and available as a [PDF](FieldClass_user_guide.pdf).

**Cite:** Jana, P.K. (2026) FieldClass [software]. Zenodo. https://doi.org/10.5281/zenodo.24728987

## Contents

1. [Getting started](#1-getting-started) — What FieldClass is, opening it, where your work is kept, backups, privacy and removing your data.
2. [Video tutorials](#2-video-tutorials) — Twenty-one short narrated videos (2–5 minutes each) that show FieldClass step by step.
3. [What FieldClass can do](#3-what-fieldclass-can-do) — Why use FieldClass, how it helps keep results honest, and every module and analysis on one page.
4. [Home Dashboard](#4-home-dashboard) — Overview of your workspace, tasks and deadlines, and your profile.
5. [Data Laboratory (Scientific Data Manager)](#5-data-laboratory-scientific-data-manager) — Design data sheets for your study, enter and check data, export documented Excel and CSV files.
6. [Data Quality & Excel](#6-data-quality--excel) — Excel import/export, data dictionary, safe cleaning with undo, outliers and validation rules.
7. [Research Hub](#7-research-hub) — Projects, literature library, screening, extraction, manuscripts and PRISMA 2020.
8. [Statistics Lab](#8-statistics-lab) — Choosing a test, running it, reading and reporting the result.
9. [Meta-Analysis Studio](#9-meta-analysis-studio) — Effect sizes, random-effects models, forest plots, bias and moderators.
10. [Biology Toolkit](#10-biology-toolkit) — Diversity, rarefaction and extrapolation, community analysis, populations, field and lab methods.
11. [Reproducibility, R scripts and citing](#11-reproducibility-r-scripts-and-citing) — R scripts that re-run each analysis, methods paragraphs, validation and citation.
12. [Teaching Studio](#12-teaching-studio) — Syllabus manager, lecture planner, study materials, presentations, diagrams and infographics, resource library, schedule, question bank, exam papers and student quizzes.
13. [Document Studio](#13-document-studio) — Private PDF tools that never upload your files.
14. [Limitations](#14-limitations) — What FieldClass cannot do for you, and what you should check yourself.
15. [Troubleshooting & FAQ](#15-troubleshooting--faq) — Common problems and their solutions.


## 1. Getting started

*What FieldClass is, opening it, where your work is kept, backups, privacy and removing your data.* 

**FieldClass** is a workspace for biology research and teaching that runs entirely in your web browser from a single file, `fieldclass.html`. There is nothing to install, no account and no server: your data stay on your computer. 

### Opening FieldClass 

1. Download `fieldclass.html` (from the [latest release](https://github.com/shripkj-stack/fieldclass/releases/latest/download/fieldclass.html)). 
2. Move it to a permanent place, for example *Documents\FieldClass*, and always open it from there. 
3. Double-click it. It opens in your browser; Chrome or Edge are recommended, Firefox also works.


> **Important — where your work is stored.** FieldClass saves your work automatically in the browser’s storage *for that file location*. If you open a copy of the file from another folder, or in another browser, you will see an empty workspace — your data are not lost; open the file from its usual place again. Moving work between places is done with a backup (below).

From version 1.65 the workspace is kept in the browser's database in parts, one per kind of record, and a change saves only the part it touched, so saving stays quick in a large workspace. The first time 1.65 opens a workspace saved by an earlier version it reorganises it, after keeping a safety copy (Settings & Backup → Safety copies). Once a workspace has been opened in 1.65, open it in 1.65 or later; to go back to an earlier version, restore a backup there.


### Two windows at once

You can open FieldClass in two windows or tabs, for example to read a result beside your data. From version 1.77 each window takes over what the other one saves. In earlier versions the window that saved last could overwrite the datasets of the other, so keep one window open there.

A message tells you when something came from the other window. Click **Show on this page** to see it; a page is not redrawn by itself, because you may be filling in a form.

If the same record was changed in both windows, both versions are kept, whatever kind of record it is: a question, an evidence record, an effect size or a dataset. The window that saved last keeps its version in your work. The other version is kept beside your work, so it is never counted as one more study or question. Press **Compare the versions** in the message, on the Home page or in Settings & Backup. You see what differs, and choose **Keep the one in use**, **Use the other version** or, where it makes sense, **Keep both as separate records**. Each choice can be undone right after it.

**A form that was open** while the other window saved the same record takes over what was changed there in the fields you did not touch. If you both changed the same field, FieldClass shows you the other value before it saves.

**A table of data** is drawn again when the other window changed it. An entry you are typing goes to its own row; if that row can no longer be told for certain, nothing is written and your entry is shown, so that you can type it again.

This works for the same file in the same browser on one computer. It does not connect two computers or two browsers.

### Finding your way 

The sidebar on the left opens each module, grouped in the order of a study, each group with its own colour: **Research & data** (Research Hub, Data Laboratory, Data Quality & Excel), **Analysis** (Statistics Lab, Meta-Analysis Studio, Biology Toolkit) and **Teaching & documents** (Teaching Studio, Document Studio); Help, Validation and Settings are under **System**. A small arrow marks the modules that have a list of pages, such as Statistics Lab: click once to open the list, and once more to close it. The « button folds the sidebar to icons, and the line at its foot confirms that your work is saved in this browser. The search box at the top (shortcut `Ctrl`+`K`) searches all your projects, references, datasets, questions and tools at once. Type a tool, a test or part of a title.      

| Module | Use it for |
|---|---|
| Home Dashboard | Overview, tasks and deadlines, quick access |
| Research Hub | Projects, literature, screening, evidence extraction, manuscripts with linked results, project workflow, PRISMA 2020 diagram and checklist, review reproducibility |
| Data Laboratory | Design data sheets (Excel with drop-downs and checks), datasets: enter, validate, import, export, archive |
| Data Quality & Excel | Excel import/export, data dictionary, cleaning with undo, outliers, validation rules |
| Statistics Lab | Test-choice guide, tests, mixed models, publication-quality group charts |
| Meta-Analysis Studio | Effect sizes, random-effects models, forest plots, publication bias, meta-regression, multilevel models |
| Teaching Studio | Programmes and syllabus (units, topics, subtopics, outcomes, versions, import from PDF/Word/Excel), lecture planner with progress reports, study material generator (school to research level), presentations (PowerPoint and PDF), diagrams and infographics (PNG, SVG, PDF), resource library, schedule, question bank, exam papers, student quizzes |
| Biology Toolkit | Diversity, rarefaction (iNEXT), multivariate community analysis, population and field methods, lab calculators |
| Document Studio | Private PDF tools: merge, split, compress, convert, OCR |
| Statistical Validation | Re-run the comparison of FieldClass’s calculations with R |
| Give your opinion | A short form about what works and what is missing |
| Update & install | New versions, desktop shortcut, offline use, component updates |
| Settings & Backup | Backups, storage, appearance, profile |


### Pages for your work

On the first visit, Home asks how you will use FieldClass: as a **teacher**, a **researcher**, a **student**, or for teaching and research. Home then shows the first steps for that work, and the side menu shows its pages first. Nothing is removed: **More pages** in the menu and the search find all the others. Change your choice on Home or in Settings & Backup → *How you use FieldClass*.

### Clock and timer

The bar at the top shows the time on every page. Click it for a **timer** (1 to 60 minutes, or your own number up to 600) or a **stopwatch**. The time that is left stays in the bar while you work on other pages, and also after you load the file again. At the end the timer blinks and gives a sound, which you can switch off. The same timer is shown on the blackboard.

### Give your opinion

System → **Give your opinion** has a form of about five minutes for teachers, researchers and students. Your answers decide what is improved next. It asks for no name.

1. Say who you are, and tick only the parts that you have used.
2. For each of these parts, tell whether it worked, how useful it is and how easy it is.
3. Answer the ten statements about FieldClass as a whole, and write what was hardest and what is missing.
4. Send your answers. **Send online** opens a Google Form in your browser with your answers filled in: read them and click **Submit** there. No account is needed. **Without internet**, click **Save as Excel file** and give the file to the person who asked you.

FieldClass itself sends nothing. Your answers are kept in this browser, so you can stop and go on later, and you can clear them at any time. After five days of use FieldClass asks once whether you want to give your opinion, and never again.

**If you collect the answers** of a class or a workshop, open *For the person who collects the answers* at the end of the page, and choose the Excel files or the table of the online form. You see the number of people, the usability score with its 95% interval, the ratings of each part and all comments, and can save everything as one Excel file.

### Try the sample workspace

To see FieldClass with data in it before entering your own, click **Look around with sample data** on the Home Dashboard (or **Load sample workspace** in Settings & Backup). It adds a small invented review — 40 references with two reviewers’ screening decisions and 29 effect sizes — a simulated dataset, a course with questions, and two tasks, all marked “Sample”. Your own records are not touched, and **Remove sample data** takes out only the sample records.

### Back up your work 

From version 2.2.1 the page has six sections: **Back up and restore**, **Folders and files**, **Get something back**, **Profile and appearance**, **Practice and updates**, **Storage and removal**. The links to them stay at the top while you scroll, and the section that you are reading is marked.

Browsers can clear stored data (for example when you “clear browsing data”). Protect your work in **Settings & Backup**: 

- **Download backup** saves the whole workspace as one `.json` file. **Restore backup** first shows what the file contains (how many datasets, projects, questions… are new or different) and lets you **replace** the workspace with it or **merge** it in — useful for combining work from a laptop and a college computer. Before any restore, merge or reset, a **safety copy** of the current workspace is kept in the browser (the last 3, under Settings → Safety copies), and the message that appears has an **Undo** button. **Damaged backup files.** If a backup was cut off or damaged, for example because a USB drive was unplugged too early, FieldClass shows what can still be read and what is missing (from version 1.98). Choose **Merge** to add it to your work. A dataset of which only the first rows are left gets the mark “(incomplete)” in its name. FieldClass also says when the contents were changed after the file was saved, or when a newer version made it. 
- **Automatic backups to a folder** (Chrome and Edge): choose a folder, for example in OneDrive or Google Drive, and FieldClass writes a backup there every few minutes while you work, keeping the most recent files. The last file of each of the seven latest days stays as well. 
- **Second backup folder (optional)**: FieldClass can write the same backup to a second folder as well, so a copy survives if one disk fails or is lost. Choose a folder on a different drive, a USB stick, or a folder synced by Google Drive for desktop or OneDrive — the cloud program then keeps an off-site copy, while FieldClass itself only writes to your computer. If the second drive is unplugged, backups continue in the first folder and a note at the top of the window says so; click **Try again** when the drive is back. The browser does not reveal which drive a folder is on, so make sure the two folders really are on different drives. 
- **Ask the browser to keep this data** makes the browser treat your workspace as persistent storage. In Chrome and Edge FieldClass now asks for this by itself once you have entered your own work.
- **🔒 Backup protection** (optional): set a password and every backup file you download, and every automatic backup, is encrypted (AES-256), so a copy on a USB stick, shared drive or cloud folder cannot be read by anyone else. Restoring asks for the password, here or on another computer; an optional hint is shown then. **If the password is forgotten, protected backups cannot be opened by anyone** — write it down. **Check the password**, **Change password** and **Turn off** are in the same card. The workspace in the browser is not encrypted.

**Backup status.** A small indicator in the top bar shows when you last backed up — green (recent), amber (more than a day ago, many changes since, or automatic backups paused) or red (never, or more than a week ago); click it to go to the backup settings. A yellow bar at the top of the window also reminds you when the workspace has never been backed up or a lot of work has been added since the last backup.

**Opened FieldClass and found it empty?** Click **I used FieldClass before** on the Home Dashboard: **Find the newest backup in a folder…** (Chrome and Edge) looks through a backup folder you choose and restores the most recent backup, then its attached files; **Restore a backup file…** opens any backup file. 

### 📁 One folder for your files (from version 1.87)

From version 1.87 FieldClass can keep your files in one folder, on this computer or on a USB drive. Click **Settings & Backup → FieldClass folder → Choose a place…** once. FieldClass makes the folder “FieldClass” there with everything in it, and makes any folder again that is missing. This needs Chrome or Edge on a computer.

| Folder | What is in it |
|---|---|
| Projects | One folder for each project, with *1 Data*, *2 Literature PDFs*, *3 Manuscripts*, *4 Results and figures* and *5 Reproducibility* |
| Literature PDFs | Papers that belong to no project |
| Teaching | Blackboards, saved as PDF when you close them |
| Workspace | The latest copy of all your work, one file for each computer (from version 1.89) |
| Backups | Automatic backups, unless you chose another folder for them |

**Save a project.** Open it under **Research Hub → Project workflow** and click **💾 Save to its folders**. The datasets, the list of references, the manuscripts as Word files, every recorded result, the figures and the reproducibility files go to their folders. Save again whenever you like. **A file that you changed yourself, for example in Word, is not written over:** the new version is put beside it. **⤓ ZIP** makes the same folders in one file, in every browser, without the PDFs of papers.

**PDFs of papers.** On the **References** page click **＋ Add PDFs…** and choose many files at once. FieldClass reads the first two pages, finds the reference by its DOI, its title or the file name, and shows you the list to check. Each PDF is copied to the folder with a clear name, such as *Rahman 2021 Shade and the growth of tree seedlings.pdf*; your original file is not changed. **📄 PDF** opens the paper from the list and from Fast screening. If you put PDFs into the folders yourself, click **Look in the folder**.

**With a USB drive, on several computers (from version 1.89).** Your work itself stays in the browser. A copy of all of it goes to the folder *Workspace* a few seconds after each change; **📁 Copied** in the top bar shows the time. If a drive answers slowly or not at all, the top bar says **Drive is slow** (from version 2.0). Your work is safe in the browser. If the sign stays, close FieldClass, check the drive, and open FieldClass again.

1. **At the first computer:** choose the USB drive as the place for the FieldClass folder. In Settings, give the computer a name, for example *College*.
2. **Before you unplug the drive:** click **📁 Copied → Copy now**, wait for the message, and eject the drive in Windows.
3. **At the other computer:** open FieldClass and click **Open my FieldClass folder…** on Home (or **Settings & Backup → FieldClass folder → Choose a place…**). Click **Open…** beside the copy. You see what is in it and what would change.
4. **Choose Replace or Merge.** *Replace everything* makes the work here exactly the copy. *Merge* adds what is new and keeps what exists only here. A safety copy is kept first, and **Undo** goes back.
5. **When you come back,** a message tells you that newer work of the other computer is in the folder. Nothing is taken over before you click.

Each computer writes and deletes only its own files, so one cannot destroy the copy of another. Your work also stays in the browser of every computer where you opened it: on a shared computer, use **Erase everything…** in Settings when you finish. The browser asks for permission each time you open FieldClass: click **Allow folder** in the top bar. A USB drive can be lost or break, so keep a second copy elsewhere.

The folder holds ordinary files that anyone with the drive can read. Backup protection covers the backups and the copy of your work, not the project folders and PDFs. Before you share or archive a project folder, take out the PDFs that you may not share.

**Is a backup good?** From version 1.89 FieldClass reads every automatic backup back after writing it, and deletes older ones only when the new one is correct. To test any backup file yourself, choose it under **Settings & Backup → Check a backup file**: you see what is in it, and nothing is changed.

**Where are my backups? (from version 2.2.1)** **Backup location** in Settings & Backup shows the folder, for example *FieldClass › Backups*. A browser never tells a page the drive or the full path. Click **Add full path…** and paste it once, as copied from the address bar of File Explorer: from then on the whole path is shown, with **Copy path** beside it. The path is only a note for you. It stays in this browser, is not part of a backup, and is no longer shown when you choose another folder.

**Backups are made in the background (from version 2.2).** You can go on working while a backup or a copy of your work is being made, also with a large workspace and many attached files. A change that you make meanwhile goes into the next backup. The backup files are the same as before: versions 2.1 and 2.2 open each other’s files.

### 💾 Where should files be saved? (from version 2.0)

Tables, figures, reports, question papers and backups that you download can go to three places. Choose under **Settings & Backup → Where should files be saved?**

- **Downloads folder:** the browser saves them, as before.
- **Ask me each time:** the window “Save as” opens, and you choose the folder and the name.
- **My FieldClass folder:** they go to *Saved files*, in a folder for each part of FieldClass, for example *Saved files / Biology*. A file with the same name is not written over; the new one gets a number.

The last two need Chrome or Edge on a computer, and the choice is for this computer only. If the chosen way is not possible, for example when the USB drive is not connected or a long calculation has just ended, the file goes to Downloads and a message tells you. When you cancel “Save as” for a backup, FieldClass does not count it as a backup.

**Setting the password:** While you type a password you can press **Show** to read it, a line says whether the second typing is the same, and a sign appears when Caps Lock is on (from version 2.3). **Suggest a strong password** writes a random one, and **Print a note with the password…** prints a page to keep in a safe place. The password is tried out before it is used. Settings & Backup shows when you last checked that you still know it: do that now and then with **Check the password**.

**Protect the folder:** anyone who has the folder or the drive can read the copy of your work and the backups in it, unless you set a password under **Backup protection**. Nobody can open them if you forget the password. Tables, figures and documents are never encrypted, so that other programs can open them.

### Deleted something by mistake?

Deleted datasets, rows, projects, literature records, questions, courses, quizzes, effect sizes and other items go to **Recently deleted** (Settings & Backup) for 30 days. Click **Undo** in the message that appears, or **Restore** in the list; the item goes back where it was. Larger items (a dataset, project, course, quiz or manuscript) ask before deleting. Recently deleted is included in backups. 

### Dark mode

The 🌙 button in the top bar switches to dark mode; **Settings → Appearance** also offers “Match this computer”. The choice is saved in this browser. Charts keep a white background, so they look as they will when exported or printed, and printouts are always light. 

### Privacy 

All calculations, documents and data stay on your computer. FieldClass never uploads anything. The only optional internet actions are ones you start yourself: downloading the OCR engine once (Document Studio), checking for a new version of FieldClass or its components (Update & install), and copying a prompt to an AI assistant of your choice when creating questions, tidying an imported syllabus, drafting lecture objectives, or writing study materials and slides (Teaching Studio) — in that case you decide what to paste. 

This is enforced by the browser, not only by how FieldClass is written: the file carries a **Content Security Policy** that lets the page connect to nothing except the npm registry, used for the optional engine downloads and updates, and the FieldClass releases on GitHub, used for new versions. Pictures, forms and data cannot be sent anywhere else, even by a damaged or tampered page. Student quizzes return their results only as a code the student gives you.

### Removing your data

- **Reset workspace** (Settings & Backup) empties the workspace but keeps a **safety copy** first, so it can be undone.
- **Safety copies** can be deleted one by one or all at once (Settings & Backup → Safety copies). Attached files are removed when nothing — the workspace, Recently deleted or a safety copy — needs them any more.
- **Erase everything…** removes all FieldClass data kept in this browser for this copy of the file: the workspace, attached files, safety copies, Recently deleted, your profile and photo, the automatic backup folder link, installed engine updates and layout preferences. It asks once, listing what will be lost, and offers to download a backup first. Backup files already saved in folders, downloads or USB drives are not touched; delete them yourself if they should go too.

Erase everything also removes the backup password, so new backups are no longer protected. Unless backup protection is on, backup files are ordinary readable files: keep those that contain student names or marks somewhere private, or turn on 🔒 Backup protection.

### Using FieldClass from a web address

FieldClass is normally opened from the file on your computer. You can also open it at [shripkj-stack.github.io/fieldclass](https://shripkj-stack.github.io/fieldclass/), where nothing else is published, or put it on a web address of your own. From there it can be **installed as an app** on a computer, a phone or a tablet. It gets an icon and a window of its own, and it opens and works without internet after the first visit.

- **Chrome or Edge on a computer:** open the address, then **Update & install → Install FieldClass**, or the install icon in the address bar.
- **Android:** the menu **⋮** of Chrome → **Install app** or **Add to Home screen**. If you came from a link in WhatsApp or Gmail, choose **Open in Chrome** first. If no icon appears, allow **Home screen shortcuts** for Chrome in the settings of the phone (**Apps → Chrome → Permissions**); some phones, for example of Xiaomi, Vivo or Oppo, need this.
- **iPhone and iPad:** in Safari, **Share → Add to Home Screen**. Do this before you start working, because the installed app has a workspace of its own.

**The work of the file does not move by itself.** Each web address, browser and device has its own workspace. Download a backup in the copy that you used until now, and restore it in the installed app.

**New versions.** When you are online, the browser fetches a new version from the same address. FieldClass tells you, and you choose when to load it with **Update now**. It never changes while you work.

**To put it on a web address,** open **Update & install → Install & offline use → Put FieldClass on a web address** and make the web package. Put all its files in one folder of a web host. The address must begin with `https://`; served over plain `http://` from another computer, FieldClass shows a red warning, because the page could be altered on the way.

**Choose the address carefully.** The browser keeps saved work for a whole address (`college.edu`), not for one folder of it (`college.edu/fieldclass`). The work stays on the device of each person: nobody sees it by opening the same address, and the host does not receive it. But all pages of one address can reach what the browser keeps for it. So:

- **Use an address with nothing else on it,** for example `fieldclass.college.edu`. If another page of the same address is harmful or was hacked, it could read, change or delete the work of the people who open it.
- **Keep only one copy of FieldClass on an address.** Copies in two folders share one workspace, and **Erase everything** in one also empties the other.
- **For confidential work,** such as question papers before the exam or names with marks, use the FieldClass file on your own computer.

### Updating to a new version 

FieldClass is improved all the time, so look for a new version now and then. Open **Update & install** in the side menu, under System:

1. Click **Check for a new version**. If there is one, you see what is new.
2. Click **Download backup**, to be safe.
3. Click **Download**. FieldClass fetches the new version and checks that it is the released file, unchanged. If the check fails, the file is thrown away.
4. Click **Save over my file…**, choose the `fieldclass.html` that you use now (its folder is shown on the page) and answer **Yes** when it asks to replace it.
5. Click **Load version …**. Your work stays where it is.

Step 4 needs Chrome or Edge on a computer. In Firefox and on a phone the file goes to Downloads; move it to the folder of the old file with the same name. If the file that you open is still the old one, the page tells you so and shows where that file is.

FieldClass looks for new versions only when you click. Tick **Look for a new version once a week** to have it done by itself; the side menu then shows **New**. You can always download the file yourself from the [latest release](https://github.com/shripkj-stack/fieldclass/releases/latest) and replace the old file *in the same place* with the same name. If the name or folder changes, restore a backup.

### Pasting from Excel

You never have to type your data. Select the cells in Excel, LibreOffice or Google Sheets, copy them (**Ctrl+C**), click in the data box and paste (**Ctrl+V**). Headings can be copied too. The commas in the examples are only another way to write a table.

The line under each box says what was read, for example “Read: 21 rows and 5 columns, and the headings”, and names cells that are not numbers. Look at it before you run the calculation.

**Two boxes at once.** In tests with two boxes, such as Group 1 and Group 2, copy both columns and paste them into the first box; FieldClass fills both and takes the names from the headings. A column of groups beside a column of values also works.

**Three or more groups.** Paste one column for each group with the names in the first row, or a group column and a value column, or one row for each group with its name first.

**Tables with many columns.** If the table that you copied holds more than the test needs, such as plot numbers, dates or several measurements, FieldClass asks which columns you want. Choose the column with the values and the column with the groups, or the columns to compare.

**Codes for missing values.** Many field sheets use −99 or −999 for “not measured”. When such a number lies far from your other values, the line under the box points it out, and **Treat −999 as missing** writes NA in its place. FieldClass never does this by itself, because the number might be real.

**Numbers.** 1,234 and 1,23,456 are read as whole numbers when they are pasted from a spreadsheet, and decimal commas (12,5) are changed to points. If you type numbers yourself, a comma separates two values, so write 1234 and 12.5.

### Large calculations run in the background (from version 1.88)

Small calculations, such as a mean, a t-test or a correlation, are done at once. A large one, such as a model with many rows, an exact test with thousands of counts, a bootstrap or a permutation test, runs in the background. You can open other pages, enter data or start another calculation meanwhile.

- **🔄 1 running** appears in the top bar. Click it to see what is running and for how long, to stop it, or to go to its page.
- **Stop** beside a calculation stops only that one. Up to three run at the same time; more wait their turn.
- When you are on another page, a message says that the result is ready. Click **Show the result**.
- The numbers are the same, in the background or not.
- Keep the window open until the calculation is finished. Closing or reloading it ends the calculation. From version 1.89 the browser asks before it closes the window.
- With thousands of values a chart draws an even selection of the points, always with the smallest and the largest, and says so. The calculation always uses every value.

### Keyboard and screen reader

From version 1.90 all of FieldClass outside the drawing tools can be used without a mouse.

| Key | What it does |
|---|---|
| Tab, Shift+Tab | Next or previous button or box |
| Enter or Space | Press the button, tick the box |
| Arrow keys | Choose in a list |
| Esc | Close a window or menu |
| Ctrl+K | Search tools and records |

- The first press of Tab offers **Skip to content**, past the menu.
- After you open a page, the focus is on its heading. After a choice, the focus stays on it.
- A screen reader hears the name of the page, that a calculation runs, and the first sentence of the result. In lists it hears what a button acts on, for example "Delete: Lake 2".
- Drawing on the blackboard and in the Diagram Studio needs a mouse, a pen or a finger.

### Something does not work?

Open **Give your opinion → Report a problem…**, or **Details** in an error message. Write what you did. FieldClass adds the version, the browser, the number of entries and the error messages. It leaves out research data, file names and personal details, and you see the whole report before you save or copy it. Nothing is sent by itself: attach the report to an e-mail or to an issue on GitHub.

### Going back, and starting again

**Back.** The ← button at the top, the Back button of the browser and the back gesture of a phone all show the previous page of FieldClass. Inner pages also have a link to the page above them, such as **← Statistics Lab**.

**Reset.** Every calculation has a **Reset** button beside **Use example data**. It empties the boxes, puts the options back to their first values and removes the result. **Undo** brings everything back for ten seconds. Your datasets, manuscripts, analysis history and the other calculations are not touched.

### On Windows: a shortcut on the desktop

FieldClass does not need to be installed. If you want it on the desktop and in the Start menu, in a window of its own, open **Update & install → Install & offline use** and click **Create desktop app shortcut…**. Then:

1. Open your **Downloads** folder and find **Create FieldClass shortcut.cmd**.
2. Right-click it, choose **Properties**, tick **Unblock** at the bottom and click **OK**. Without this step Windows may say “These files can’t be opened”, because it blocks scripts that were downloaded.
3. Double-click the file. If Windows shows “Windows protected your PC”, click **More info → Run anyway**.
4. Open **FieldClass** from the desktop or the Start menu. 
5. To have it on the taskbar, close it, type **FieldClass** in the Start menu, right-click the result and choose **Pin to taskbar**. Do not pin it while it is open, because the taskbar then shows the logo of the browser.

If Windows still blocks the file, the same box shows how to make the shortcut by hand, with the line to paste. The shortcut always opens the same file. A copy of FieldClass in another folder opens in an ordinary browser tab and has its own saved work, so keep one `fieldclass.html` and save each new version over it with the same name.

### On a phone 

Download the file to the phone and open it from the Files app in Chrome. To install it as an app instead, see **Using FieldClass from a web address**.

The menu opens from the ☰ button at the top left, so the page has the whole width of the screen. When you press a Run button, the page moves to the result. Swipe a wide chart or table sideways to see all of it.

## 2. Video tutorials

*Twenty-one short narrated videos (2–5 minutes each) that show FieldClass step by step.* 

The videos are on YouTube, so watching them needs an internet connection; FieldClass itself keeps working offline. On pages that have a video, a **▶ Video** button appears in the top bar next to **📖 Help**. On Home and in this guide it opens the list of all videos; on a tool page it opens the video about that tool.

| # | Video | Length |
|---|---|---|
| 1 | [FieldClass in 3 minutes](https://youtu.be/Lvbu7LDZWoA) — A tour of the whole app<br>*In FieldClass: Home Dashboard* | 2:40 |
| 2 | [Getting started: download, back up and open from your desktop](https://youtu.be/VmqKOH0DvGo) — Where to keep the file, backups, and an icon on the desktop<br>*In FieldClass: Settings & Backup* | 2:41 |
| 5 | [Mark–recapture: population size and survival](https://youtu.be/XBDlxNWAxBw) — Lincoln–Petersen, Schnabel, Cormack–Jolly–Seber and POPAN<br>*In FieldClass: Biology Toolkit → Mark–recapture & removal* | 3:22 |
| 6 | [LC50 from a dose–response bioassay](https://youtu.be/MmTU1iuHHrU) — Probit analysis, Abbott’s correction and fiducial limits<br>*In FieldClass: Biology Toolkit → Dose–response (LC50)* | 2:26 |
| 7 | [GLMs and zero-inflated counts](https://youtu.be/0Ca5d099gpc) — Poisson, negative binomial, zero-inflated and hurdle models<br>*In FieldClass: Statistics Lab → Linear models & GLMs* | 3:02 |
| 8 | [From result to paper](https://youtu.be/EellQ23JNqk) — R script, Methods text and validation against R<br>*In FieldClass: Statistical Validation; R script and Methods text buttons* | 2:13 |
| 9 | [Exam papers and offline student quizzes](https://youtu.be/HABzwpMZ6tY) — Question bank, bilingual (English / বাংলা) papers, phone quizzes and item analysis<br>*In FieldClass: Teaching Studio* | 3:38 |
| 10 | [Systematic reviews: fast screening, two reviewers and multilevel meta-analysis](https://youtu.be/IlUYxs-_WKI) — One-key screening, Cohen’s kappa between two reviewers, and three-level models for several effect sizes per study<br>*In FieldClass: Research Hub; Meta-Analysis Studio* | 3:30 |
| 11 | [Paste data from Excel into FieldClass](https://youtu.be/l0cS7jkQxyY) — A t-test, an ANOVA and a chi-square test without typing the data<br>*In FieldClass: Data Laboratory; Statistics Lab* | 2:28 |
| 12 | [Digital blackboard and presentations for teachers](https://youtu.be/AQta8DUGECc) — Write on a PDF or a picture, zoom, point, save the board, import slides and present them<br>*In FieldClass: Teaching Studio: Blackboard and Presentations* | 3:22 |
| 13 | [Literature review step by step: import, screening, PRISMA, meta-analysis and citations](https://youtu.be/ALt5p8HqV_A) — Import references, screen them, collect the data, make a forest plot, and write with citations<br>*In FieldClass: Research Hub* | 3:04 |
| 14 | [Repeat your statistics on new data: Excel import, Analysis history and recipes](https://youtu.be/qrxpQk45o3c) — Import an Excel file, run the tests once, save a recipe, and run it again on next year’s data<br>*In FieldClass: Statistics Lab → Analysis history* | 4:40 |
| 15 | [Cox regression step by step: hazard ratios from an Excel file](https://youtu.be/eTP5w-HtfT4) — Import an Excel file, add several factors, read the hazard ratios in plain words, and check them<br>*In FieldClass: Biology Toolkit → Cox regression* | 3:59 |
| 16 | [Home range from GPS positions: kernel, MCP and overlap](https://youtu.be/fInlnHVYZyQ) — Import positions, find a typing mistake with the warnings and the map, and measure areas and overlap<br>*In FieldClass: Biology Toolkit → Home range* | 3:55 |
| 17 | [Point pattern analysis: Ripley’s K and Clark–Evans, step by step](https://youtu.be/YgoNv9p208k) — Import mapped positions, describe the plot, test each group against random patterns, and read the chart<br>*In FieldClass: Biology Toolkit → Point pattern* | 3:41 |
| 18 | [Spatial autocorrelation and Moran’s I, step by step](https://youtu.be/4jOmSedlOGY) — Import places with a value, choose the neighbours, read the map, and see how far the similarity reaches<br>*In FieldClass: Biology Toolkit → Spatial autocorrelation* | 3:41 |
| 19 | [Black out names in a PDF or screenshot, and lock it with a password, step by step](https://youtu.be/V2xbA92kYYo) — Remove names and numbers from a PDF or a screenshot, check that they are really gone, and set or remove a password<br>*In FieldClass: Document Studio → Black out text, and Password* | 3:18 |
| 20 | [Never lose your work: settings and backup in FieldClass, step by step](https://youtu.be/w-a8KRmV8RA) — Make a first backup, let FieldClass write backups to a folder, keep a locked second copy, check a backup, and get your work back<br>*In FieldClass: Settings & Backup* | 3:29 |
| 21 | [How to review a statistical method in FieldClass, step by step (for statisticians and ecologists)](https://youtu.be/LDOJWQqeKME) — Open the review form, read the packet, try a case in FieldClass and in R, answer ten questions and give a verdict<br>*In FieldClass: Statistical Validation → Method registry* | 3:28 |
| 22 | [Which statistical test should I use? t-test, ANOVA, paired test and chi-square](https://youtu.be/1DhdgjKRP5o) — Three questions, four examples from an Excel file, and the most common mistake (pseudoreplication)<br>*In FieldClass: Statistics Lab → Which test should I use?* | 4:14 |
| 23 | [Species diversity of two sites: Shannon index, evenness, comparison and rarefaction](https://youtu.be/xjyPqA4q-mI) — Paste a species list from Excel, read the indices in plain words, compare two sites, and compare samples of different size fairly<br>*In FieldClass: Biology Toolkit → Diversity indices, Compare communities, Rarefaction & extrapolation* | 4:01 |

Videos 1, 2 and 11 show version 1.76, video 12 shows version 1.84, video 13 shows version 1.85, video 14 shows version 1.91.1, videos 15 and 16 show version 1.93, videos 17 and 18 show version 1.94, video 19 shows version 1.95.1, videos 20 and 21 show version 2.3, and videos 22 and 23 show version 2.4. Videos 5 to 10 were recorded before version 1.69, so the colours, icons and the position of some buttons differ from what you see now; the steps are the same.

All twenty-one: [FieldClass tutorials playlist](https://www.youtube.com/playlist?list=PLO2b0mnKBkYE).

### News of new versions

FieldClass works offline, so it cannot tell you that a new version is out. The [FieldClass channel on WhatsApp](https://whatsapp.com/channel/0029Vb9TvfGGehEPOzVdm31r) announces each version and gives short tips.

The videos are screen recordings of FieldClass with its example data (video 9 uses a demo course, question bank and simulated class results). The narration uses an AI-generated voice.

## 3. What FieldClass can do

*Why use FieldClass, how it helps keep results honest, and every module and analysis on one page.* 

### Why FieldClass

FieldClass brings what a biologist needs, from data sheet to published result, into one private file, and shows how every number was computed.

| | |
|---|---|
| 🔒 **Private by design** | Runs offline from one file, with no account and no upload. Unpublished data, student records and drafts never leave your computer. |
| ✅ **Checked against R** | 3116 of 3116 reference values agree with R, including 303 hard cases. Re-run the whole check yourself on the Statistical Validation page. |
| 🔁 **Repeatable in R** | Every analysis exports an R script that re-runs it and prints MATCH or DIFFERS for each value, so a reviewer can check your numbers. |
| 📝 **Writes your methods** | Each result comes with a methods paragraph that names the test, its settings and the references to cite. |
| 🧭 **Helps you choose** | The test guide asks about your design, checks the assumptions and explains why it recommends a test. |
| 🕘 **Remembers every analysis** | The Analysis history keeps the methods, data version and results of each run in a tamper-evident log, and flags results whose data have changed since. |
| 🌿 **Made for biology** | Field methods, community ecology, bioassays, survival, meta-analysis and systematic reviews in one place, with example data for every tool. |
| 🎓 **From classroom to thesis** | Students learn on the tool they later use for research; the Teaching Studio adds syllabi, question banks and exams in English and Bengali. |
| 💸 **Free for everyone** | Open source (MIT licence). No installation, licence keys or administrator rights: it runs on old laptops, shared lab computers and phones. |

### How FieldClass helps keep results honest

Correct arithmetic is only part of a trustworthy result. FieldClass also guards against the common ways an analysis can mislead:

| What can mislead | What FieldClass does |
|---|---|
| A test that does not suit the data | The test guide checks normality, equal variances, outliers and expected counts, and recommends a test with its reasons. |
| A wrong number from the software | Every method is validated against R, and each analysis carries its own R cross-check. |
| A result that cannot be true | 57 plausibility checks flag results that are computed correctly but unlikely to be true: a length–weight exponent outside the usual range, an LC50 extrapolated beyond the tested doses, a survival estimate stuck at its boundary, or a pooled ratio on the wrong scale. |
| A methods section that leaves things out | The methods text records the test, its options, the software and the references. |
| A result computed on data that later changed | The Analysis history marks it “changed since”, and 📂 Data as used opens the data exactly as analysed. |
| Many tests, one of them “significant” | When several tests have been run on the same dataset version, the result says how many and what that does to the chance of a false positive, and offers Holm or Benjamini–Hochberg adjusted p-values for the methods text. |
| Measurements from one pond treated as independent | The test guide asks what was treated or sampled independently and warns of pseudoreplication, pointing to a mixed model or to averaging per unit. |
| A method trusted further than it has been checked | Every result shows how far its method has been checked (level 1–5, from implemented to independently reviewed) and links to the method card. |
| A history quietly edited to hide an analysis | Every record and deletion is sealed in a tamper-evident log; changes made outside FieldClass are shown, and an earlier export can be checked against today’s history. |
| A review that cannot be checked | Two-reviewer screening, PRISMA 2020 counts that include duplicates, risk of bias, GRADE and one exportable review package. |

> **What stays your responsibility.** FieldClass cannot see how your data were collected. Check that your observations are independent and that you analyse the true experimental unit (the plant, pond or cage, not each measurement on it). Decide your tests before you look at the results, and report every test you ran, not only the significant ones: the Analysis history helps you list them.

### Everything in FieldClass

A summary of everything in FieldClass. Each area is explained in the chapter named in the last column. Analyses marked **✓** are checked against R: their values are compared with R’s on the **Statistical Validation** page (all agree), and each has an **⤓ R script** that re-runs it in R and a **📝 Methods text** with references. 

### Statistics        

| Area | What it does | Chapter |
|---|---|---|
| Basic tests ✓ | Descriptive statistics; Student’s and Welch’s t-tests, Mann–Whitney, paired t-test, Wilcoxon signed-rank; one-way ANOVA with Tukey HSD, Welch ANOVA with Games–Howell, Kruskal–Wallis with Dunn (Holm), Friedman; Pearson and Spearman correlation, simple linear regression; chi-square, Fisher’s exact test, goodness of fit, exact binomial test, McNemar’s test | Statistics Lab |
| Which test? | A guide that asks about the design, checks normality (Shapiro–Wilk), equal variances (Brown–Forsythe), outliers and expected counts, recommends a test with reasons and opens it with the data | Statistics Lab |
| Group charts | Bar and box charts with significance letters (Tukey, Games–Howell, Dunn), exported as SVG, PNG or TIFF at 300–600 dpi | Statistics Lab |
| Data visualisation | Histograms, violin and density plots, scatter plots with fitted lines, line graphs with error bars, bar charts of counts, Q–Q plots, correlation matrices and clustered heatmaps; journal sizes, SVG, PNG or TIFF at 300–600 dpi, with an R script for each | Statistics Lab |
| Linear models & GLMs ✓ | Two-way and factorial ANOVA, ANCOVA, multiple regression; Poisson, negative binomial (with an effort offset) and binomial GLMs; Type II/III tests, rate and odds ratios, estimated marginal means with Tukey comparisons, interaction and residual plots, overdispersion check; zero-inflated and hurdle Poisson and negative binomial models compared by AIC with the zeros each expects | Statistics Lab |
| Mixed models ✓ | Linear and generalised linear mixed models (Gaussian, Poisson, negative binomial, binomial): crossed or nested random intercepts, random slopes, offsets, interactions; REML/ML with Satterthwaite df, Nakagawa R², likelihood-ratio tests, simulated-residual checks, AICc model selection | Statistics Lab |
| Power & sample size ✓ | t-tests, one-way ANOVA, two proportions and correlation: sample size, power or smallest detectable effect, with a power curve | Statistics Lab |
| Meta-analysis ✓ | Effect sizes (log odds and risk ratios, mean difference, Hedges’ g, log response ratio, log choice ratio); fixed-effect, DerSimonian–Laird and REML models with Knapp–Hartung; heterogeneity, subgroups, meta-regression, three-level models for several effects per study (with CR2 cluster-robust tests), leave-one-out, Egger’s test, trim-and-fill, forest and funnel plots | Meta-Analysis Studio |


### Ecology and field biology (Biology Toolkit)  

| Tab | What it does | Chapter |
|---|---|---|
| Diversity indices ✓ | Shannon, Simpson, evenness and other indices; Chao1 and ACE; rarefaction; Hutcheson’s t-test | Biology Toolkit |
| Compare communities ✓ | Similarity of two communities (Jaccard, Sørensen, Bray–Curtis and others) | Biology Toolkit |
| Rarefaction & extrapolation ✓ | Rarefaction and extrapolation with Hill numbers (q = 0, 1, 2) by sample size and by coverage, with bootstrap confidence intervals (iNEXT method) | Biology Toolkit |
| Many sites: cluster & ordination ✓ | Sites × species tables: cluster analysis, NMDS, PCoA, PCA, PERMANOVA, ANOSIM, PERMDISP, envfit, indicator species (IndVal) and SIMPER, CCA and RDA with permutation tests, beta diversity split into turnover and nestedness | Biology Toolkit |
| Richness & accumulation ✓ | Incidence-based richness (Chao2, jackknife, bootstrap) and species-accumulation curves | Biology Toolkit |
| Mark–recapture & removal ✓ | Lincoln–Petersen/Chapman, Schnabel, Schumacher–Eschmeyer, removal sampling (Carle & Strub, Zippin); Cormack–Jolly–Seber survival with U-CARE goodness-of-fit tests and ĉ; Jolly–Seber (POPAN) population size, numbers present and arrivals | Biology Toolkit |
| Distance sampling ✓ | Density of animals from line or point transects when some are missed; three detection functions, 95% interval, total number | Biology Toolkit |
| Repeated counts ✓ | Number of animals from repeated counts at the same sites (N-mixture models), allowing for those missed; number at each site; check of the fit | Biology Toolkit |
| Matrix population model ✓ | Growth rate of a population with stages or ages; generation time; which survival or reproduction matters most; good and bad years; risk of falling below a number | Biology Toolkit |
| Functional response ✓ | How the food eaten rises with the food offered: attack rate, handling time and the most an animal can eat; types I, II and III; comparison of groups | Biology Toolkit |
| Water quality (invertebrates) ✓ | How clean a stream, river or pond is, from the families of invertebrates in it: scores for India (CPCB), Britain (BMWP, ASPT) and North America (family biotic index), and the share of mayflies, stoneflies and caddisflies | Biology Toolkit |
| Enzyme kinetics ✓ | Vmax and Km by nonlinear least squares, Hill coefficient, inhibition by the substrate, and the kind and constant of an inhibitor | Biology Toolkit |
| Growth curves ✓ | von Bertalanffy, Gompertz and logistic curves of length, weight or numbers against age or time, with a test of differences between groups | Biology Toolkit |
| Interaction networks ✓ | How specialised and how nested the links between two groups of species are (pollinators, seed dispersers, parasites, predators), compared with chance | Biology Toolkit |
| Occupancy & detection ✓ | Occupancy ψ and detection probability p from repeated visits, with site and visit covariates | Biology Toolkit |
| Functional diversity ✓ | Functional richness, evenness, divergence and dispersion, Rao’s Q and average traits of communities; comparison with chance | Biology Toolkit |
| Behaviour ✓ | Field recorder for focal observations; time budgets, bouts and comparison of groups; sequences of behaviour | Biology Toolkit |
| Population dynamics ✓ | Growth rates, logistic projection, cohort life tables, length–weight relationships | Biology Toolkit |
| Resource selection & niche ✓ | Resource selection (Neu, Manly, Ivlev), niche breadth and overlap | Biology Toolkit |
| Dispersion pattern ✓ | Random, clumped or regular pattern from quadrat counts | Biology Toolkit |
| Vegetation: IVI & PCQ ✓ | Importance value index and point-centred quarter method | Biology Toolkit |
| Dose–response (LC50) ✓ | LC50/LD50 by probit or logit, Abbott’s correction, heterogeneity, fiducial limits, comparison of groups | Biology Toolkit |
| Point pattern ✓ | Clustered, evenly spaced or random: Ripley’s K and L and the Clark–Evans index from mapped positions, in a plot of any shape | Biology Toolkit |
| Spatial autocorrelation ✓ | Moran’s I for places with a value, with a permutation test, a map and a correlogram that shows how far the similarity reaches | Biology Toolkit |
| Home range ✓ | Minimum convex polygons and kernel areas (95% and core) from GPS or radio-tracking positions, map, overlap of animals, check of the number and independence of positions, GeoJSON and KML | Biology Toolkit |
| Survival & development ✓ | Kaplan–Meier curves, log-rank and Peto–Peto tests, median times | Biology Toolkit |
| Cox regression ✓ | Which factors make an event come sooner or later: hazard ratios with intervals, strata, repeated individuals, test of proportional hazards, expected curves | Biology Toolkit |
| Activity times & directions ✓ | Activity times and directions: circular mean and mean resultant length, Rayleigh and Watson–Williams tests, rose diagrams | Biology Toolkit |
| Distance decay (Mantel) ✓ | Distance decay: Mantel test with community and geographic distances | Biology Toolkit |
| Lab & genetics ✓ | Hardy–Weinberg, laboratory calculators, growing degree-days | Biology Toolkit |
| Units & coordinates ✓ | Scientific unit converter and coordinates | Biology Toolkit |


### Research, data and teaching      

| Area | What it does | Chapter |
|---|---|---|
| Research Hub | Research projects and tasks, literature library, title/abstract screening (one or two reviewers, with Cohen’s kappa ✓), data extraction, manuscripts, PRISMA 2020 flow diagrams; review reproducibility (search documentation, provenance, likely duplicates, screening history and conflict resolution, versioned extraction, RoB 2 / ROBINS-I / SYRCLE / CEE risk of bias, GRADE, audit trail, reproducibility package) | Research Hub |
| Data Laboratory | Datasets with CSV and Excel import/export; data-sheet designer for 16 study types (Excel sheets with drop-downs, range checks, data dictionary, randomised layouts) that suggests the analyses for the design | Data Laboratory |
| Data Quality | Validation rules, quality reports, Excel round-trip | Data Quality & Excel |
| Teaching Studio | Programmes and syllabus (units, topics, subtopics, course and programme outcomes, versions, import from PDF/Word/Excel), lecture planner with lesson plans and progress reports, study materials at four academic levels (Word, PDF), lecture presentations with diagrams (import from PowerPoint, PDF, Word; presenter view; export to PowerPoint and PDF), diagram and infographic studio with templates (PNG 300 dpi, SVG, PDF), resource library linked to topics, schedule, question bank with Bloom’s levels and AI-assisted questions, exam papers (Bengali/bilingual, Word export), offline student quizzes with item analysis | Teaching Studio |
| Document Studio | Merge, split, reorder, rotate and compress PDFs; images ↔ PDF; watermarks and page numbers; offline OCR | Document Studio |


### Working with FieldClass     

| Feature | What it does | Chapter |
|---|---|---|
| Reproducibility | ⤓ R script and 📝 Methods text for every analysis; Statistical Validation page with R reference values | Reproducibility, R scripts and citing |
| Example data | **Use example data** in every tool (plants, birds, fish, insects, amphibians and mammals; land, fresh water and sea; all invented); **⤓ Example data (Excel)**: every example in one workbook with the results you should get | Statistics Lab |
| Privacy and safety | Runs offline from one file; data stay on your computer; Recently deleted (30 days) with Undo; backups with preview and merge, optional password-protected (AES-256) backups, a backup status indicator, recovery of an empty workspace from the newest backup, automatic safety copies and automatic backups to one or two folders (for example a second drive, USB stick or cloud-synced folder) | Getting started |
| Convenience | Workspace search (Ctrl+K), Help with “Try it” examples, dark mode, collapsible sidebar, phone-friendly layout | Getting started |

## 4. Home Dashboard

*Overview of your workspace, tasks and deadlines, and your profile.* 

![The Home Dashboard with the sample workspace](screenshot.png)

**On your first visit** you see a short start page: three examples that open ready made (a question paper, a comparison of two groups, a diversity index), the pages for a teacher, a researcher or a student, and **I used FieldClass before**, which brings back earlier work. It goes away when you have work of your own, or when you click **Go to the normal Home**.

The page starts with the project you are working on: its five steps (question, data or evidence, analysis, result, report), what each holds and what to do next; **Open project** opens its workflow page. **What would you like to do?** leads to the test guide, the field methods and the teaching tools. Below are your own **Tasks** (**Add task**) and what is **Coming up**: manuscript and assignment deadlines in the next 14 days, classes and planned lectures in the next 7. **Recent work** takes you straight back to your datasets and analyses.

### Your profile

Click the round avatar at the top right (or **Settings & Backup → Your profile**) to add your **name**, a **title** such as Dr. or Prof., and optionally a **photo**, your **designation**, **department** and **institution**. The Home Dashboard then greets you by name with the time of day (*Good morning, Dr. Jana*), shows your designation and institution under the greeting, and the avatar shows your photo or initials. **Greet me as** changes the name used in the greeting. With **Put my name and institution on new title slides, exam papers and student quizzes** ticked, new presentation title slides list your name and institution, and new exam papers and quizzes start with your institution filled in.

The profile is kept in this browser with the rest of your workspace and is included in backup files; nothing is sent anywhere. The photo is cropped to a square and reduced to 256 × 256 pixels. **Clear** removes the whole profile.

## 5. Data Laboratory (Scientific Data Manager)

*Design data sheets for your study, enter and check data, export documented Excel and CSV files.* 

![The Data Laboratory with a dataset](images/data-laboratory.png)

A **dataset** is a table: one row per observation unit (an individual, plot, visit, specimen) and one column per **variable**. Datasets are used by the Statistics Lab, Mixed models, Group charts, Meta-Analysis and the Biology Toolkit (look for *Load from a Data Laboratory dataset*). 

### Design a data sheet for your study 

**🧪 Design a data sheet** builds a ready-to-use Excel workbook from a short description of your study. 

1. **Choose the study type** — behavioural observation, oviposition, transect or point counts, quadrats, trap catches, mark–recapture, morphometrics, laboratory or field experiment, dose–response bioassay, water quality, phenology, development/life history, species occurrences (Darwin Core, ready for GBIF), questionnaire, or custom. Sensible variables and category lists are filled in. 
2. **Describe the study** — the aim, what *one row* is (the most important decision), factors and their levels (`Treatment: Control, Low, High` or `Concentration (mg/L): 0, 1, 5`), replicates and blocks for experiments, repeated time points, the measured variables (`Body_length, mm, 10, 60`; unit `count` gives whole numbers), category lists, species and sites, and what else to record (date, time, GPS, observer, weather, temperature, notes). 
3. **⚙️ Build the data sheet** — the design appears for review: rename variables, change types, units, allowed values and limits, mark required and unique-ID columns, reorder, add a linked sheet (e.g. Sites). A check lists anything that breaks the tidy-data rules. 
4. **Get the workbook** — **📥 Download Excel workbook**, **➕ Create dataset in FieldClass**, **🖨️ Print paper field sheet**, a CSV template, or save the design as a file to reuse next season.


The Excel workbook contains a **README** (how to fill it in), the **data sheet** with drop-down lists, allowed ranges, date and time checks, a help message on every column, unique-ID checking, a frozen header and filters (required columns have yellow headers), a **Data_Dictionary**, the **Lists** used by the drop-downs, and **Metadata**. For experiments, the rows can be **pre-filled from the design** — IDs, treatments, blocks and replicates in a **randomised order** (with a seed so the layout can be reproduced). 

> **Optional: let an AI refine the design.** **🤖 Get help from an AI** writes a prompt from your form (including FieldClass’s draft) that you copy into an AI assistant of your choice; paste its JSON reply back with **Use the AI’s design**. Only the text of the form is in the prompt — never your data — and the AI’s design is checked and shown for review before anything is created.


### Bring filled sheets back 

**📥 Import Excel / CSV**: a workbook made by FieldClass is recognised from its Data_Dictionary — every variable comes back with its type, unit, allowed values, limits and required/unique settings, and invalid entries are highlighted at once. Any other Excel sheet or CSV file is imported too. FieldClass then shows what it recognised in each column (number, date or text), the cells that do not fit, and codes that probably mean “not measured”. Correct a type there, or later with **⚙ Variable**. A cell is changed only when you tick the box beside it. 

### Work with a dataset

- **Open** a dataset to edit it like a spreadsheet; cells save when you leave them. Invalid values, missing required values and duplicate IDs are highlighted — hover over a cell for the reason. Large datasets are shown a page at a time (200 rows by default; change it under the table); the filter, **Only rows with problems** and **Next problem ▸** search every row, and the row number in the first column always refers to the whole dataset.
- **⚙ Variable** sets type (text, number, whole number, category, date, time, yes/no), unit, description, allowed choices, limits, required and unique ID.
- **📋 Dataset metadata** records title, abstract, creators with ORCID, keywords, study area, coordinates, dates, methods, licence and related publication.
- **Export Excel** writes the same validated workbook (data, dictionary, lists, metadata); **📄 README for archiving** writes a Markdown file describing the data and every variable, ready for Zenodo, Dryad or a journal’s data repository; **🖨️ Paper field sheet** prints blank sheets with the same columns and category codes.
- In the list of datasets you can search, sort, see which datasets have cells to check, and **Duplicate** a dataset (with or without its records — handy for a new season).


> **Seven rules for good data sheets** are shown on the Data Laboratory page: one row per observation unit, a unique ID in every row, clean names, fixed lists for categories, dates as YYYY-MM-DD, empty means not recorded (0 means counted and none found), and no colours or merged cells as data.


### From design to analysis

When the design is ready, **📈 Analyse this design** (step 4 of the designer) lists the analyses that fit it — for example LC50 analysis for a bioassay, a two-way ANOVA or count GLM for a factorial experiment, a mixed model when there are blocks or repeated measurements, survival analysis for development time — and opens the chosen one with your dataset filled in. **How many replicates do I need?** opens the power calculator with your number of treatment groups.

## 6. Data Quality & Excel

*Excel import/export, data dictionary, safe cleaning with undo, outliers and validation rules.* 

![Data Quality: a dataset is checked and cleaned](images/data-quality.png)

- **📥 Import Excel workbook** — choose a `.xlsx` file and the sheet; it becomes a dataset.
- **📤 Export dataset to Excel** — writes a formatted `.xlsx`.
- **📚 Data dictionary** — a table of every variable with type, units and rules; export it as CSV for a data paper or repository.


### Cleaning a dataset safely

1. Choose the dataset (and a variable where needed).
2. **Run quality report** to see problems.
3. **Preview cleaning** shows what would change and lets you choose: removing extra spaces (on by default) and removing exact duplicate rows (off by default, because identical rows can be genuine replicates). A safety copy is kept before cleaning, so it can be undone even after closing FieldClass.
4. **Convert selected column to numeric** turns number-like text into numbers and reports values it could not convert (write decimals with a point, e.g. 12.5).
5. **Flag IQR outliers** marks values beyond 1.5 × the interquartile range for you to check — nothing is deleted.
6. **Add validation rule** / **Run validation** check conditions such as “Temperature between 5 and 45”.


Every change can be reversed with **Undo**/**Redo** and is recorded in the **audit log**, which you can export to document data handling.

## 7. Research Hub

*Projects, literature library, screening, extraction, manuscripts and PRISMA 2020.* 

![The Research Hub: references of a review with their status](images/research-hub.png)

From version 1.70 the hub shows one section at a time: **Overview** (counts, projects and links to the workflow, PRISMA and review pages), **References**, **Screening**, **Evidence** and **Manuscripts**.

- **Projects** — title, description, type and status; references can be assigned to a project. 
- **Literature Library** — the references of the open review. **Import references** reads several files at once: RIS, BibTeX, CSV (Scopus, PubMed, Zotero or your own table), PubMed (.nbib), Web of Science (.ciw, .txt), EndNote (.enw) and CSL-JSON. A window first shows what was found in each file, which references are duplicates (same DOI, or same title and year) and what is missing; nothing is saved until you click **Import**. Volume, issue, pages, publisher and links are kept. Each reference shows its status (To screen, Maybe, Excluded, Full text to read, Included), and the list can be filtered by status, source and project. **Export as…** saves RIS, BibTeX, CSL-JSON or CSV. Long libraries are shown 100 references at a time, with page buttons above and below the list; searching and filtering always cover the whole library. CSV exports put an apostrophe before text that starts with =, +, - or @ (also after leading spaces), so a spreadsheet does not run it as a formula.
- **Screening** — record a decision for each record and stage (title/abstract, full text): include, exclude (with a reason) or maybe. 
- **⚡ Fast screening** — screens one record at a time on a full screen: title, authors, journal, DOI link, keywords and abstract, with one key per decision — **I** (or 1) include, **E** (or 2) exclude, **M** (or 3) maybe, **S** skip, **B** back (undo), **N** type a note, **Esc** close. Choose the stage and whether to see only records you have not screened yet. Words you list are highlighted in green (suggesting inclusion) or red (suggesting exclusion); “larva” also marks “larvae”. At full text, only records that passed title/abstract are shown, and **Exclude** asks for a reason (press its number or type one), as PRISMA 2020 requires. Every decision is saved at once, so you can stop at any time and continue later. With two-reviewer screening on, decisions are saved for the reviewer set for this computer, and the other reviewer’s decisions are not shown, so screening stays independent. 
- **Two-reviewer screening** — **Set up two-reviewer screening** names the two reviewers. Each decision is then recorded for a reviewer, so both can screen the same records independently, on one computer or on two: each imports the same literature file, screens, and one reviewer **exports** their decisions for the other to **import** (references are matched by DOI, or by title and year). The panel lists the disagreements, each with a **Resolve** button for the consensus decision, and reports the agreement at each stage: percentage agreement, Cohen’s kappa with its 95% CI, PABAK and Gwet’s AC1 (kappa is low when nearly all records are excluded; PABAK and AC1 are less affected). The PRISMA diagram uses the consensus decision, or the decision both reviewers share; disagreements count as awaiting until resolved. The ⤓ R script repeats the agreement statistics with psych::cohen.kappa, and 📝 Methods text writes the screening paragraph. 
- **Evidence extraction** — lists the included studies that still need a record, with your progress. **⚙ Fields** sets what is asked for each study: use a ready set (general, two groups with means and SD, studies on people, field survey) or make your own fields. **→ Meta-analysis** opens the effect-size calculator with the numbers of that study filled in; you check them and choose the effect measure. **⤓ CSV** saves the table.
- **Manuscripts** — write the text, cite your references and get the reference list (see below); track stage, target journal and deadlines.
- **PRISMA 2020 diagram** — built automatically from your library and screening decisions; numbers can be adjusted (databases, registers, duplicates, other methods) and the diagram checks that each box equals the previous box minus its exclusions. Export SVG or PNG (300 dpi), the counts as CSV, or a ready-written Results sentence.
- **Review reproducibility** (Research Hub → *Review reproducibility*) documents a systematic review so that others can check and repeat it:
  - **Searches** — the search of each database: date, interface, years covered, the full query exactly as run, limits and number of results (PRISMA-S). Every imported file is recorded with its name, format, date, reviewer, counts and SHA-256 checksum, and each reference keeps the file and record number it came from. Exact duplicates skipped at import are counted in the PRISMA diagram as identified records and duplicates removed.
  - **Duplicates** — likely duplicates that exact matching misses (titles that differ in spelling, punctuation or accents, with the same year and first author, or the same DOI). **Keep this one** merges a group: the others go to Recently deleted, their screening decisions move to the kept record, and they count as duplicates removed. **Not duplicates** hides a group for good.
  - **Screening & conflicts** — every screening decision and every change of decision is logged with the time and the reviewer. Conflicts between two reviewers are listed side by side and resolved with the final decision, who resolved it (discussion, a third reviewer or the review lead) and a rationale. The full history of any reference can be looked up.
  - **Extraction versions** — each edit of an extraction record keeps the previous version with date and reviewer; versions can be compared and restored.
  - **Risk of bias** — RoB 2 (randomised trials), ROBINS-I (non-randomised studies of interventions), SYRCLE (animal studies) and the CEE Critical Appraisal Tool (environmental studies): a judgement and its support for each domain, an overall judgement suggested by the tool’s rule, traffic-light and summary plots (SVG), a table (CSV) and an R script for the same plots with robvis.
  - **Certainty (GRADE)** — rate each outcome high, moderate, low or very low over the five domains and the three reasons to rate up. **Rate the current meta-analysis** suggests ratings from I², the prediction interval, the confidence interval, Egger’s test and the risk-of-bias assessments, with the reason for each; you decide. The result is a Summary of findings table.
  - **PRISMA audit trail** — every reference with its source, import file, duplicate status, decisions and the box of the PRISMA 2020 diagram it ends in.
  - **Change log** — every change to references, screening decisions, extraction records, searches and assessments, with the time and the reviewer.
  - **⤓ Reproducibility package** — one ZIP file with the original reference files, the library with provenance, search strategies, screening decisions and exclusion reasons, extracted data and its earlier versions, risk of bias and GRADE, effect sizes with their inputs, the meta-analysis as an R script with its data, the PRISMA counts, diagram and audit trail, software versions, the change log, a README and SHA-256 checksums. Its `review_project.json` can be merged into another FieldClass workspace (Settings & Backup → Restore → Merge).



### From search to manuscript (from version 1.85)

Each section starts with a **Next** line that says what to do now. The usual way is:

1. **References:** import the files saved from Scopus, Web of Science, PubMed, Google Scholar, Zotero or EndNote.
2. **Screening:** decide on title and abstract, then on the full text, with ⚡ Fast screening.
3. **Evidence:** write down what each included study did and found.
4. **Meta-analysis**, if the studies have numbers that can be combined.
5. **Manuscripts:** insert the methods text, the PRISMA numbers and diagram and the table of studies with **＋ From the review**, and cite the references.

To try it without your own files, open the **References** section when it is empty and click **Open the example review**. It opens as a separate review about shade and the growth of tree seedlings. All its references and numbers are invented; delete it with **Delete** beside its name.

### More than one review (from version 1.85)

The line **Review:** at the top of the Research Hub shows the open review. **＋ New review** starts another one. Each review keeps its own references, screening decisions, PRISMA diagram, evidence, risk of bias and effect sizes; projects, manuscripts and datasets are shared. **Move to another review** moves the references that the search and the filters show, with their decisions and evidence. A deleted review stays in Recently deleted for 30 days. If you mixed two reviews in an earlier version, filter by project or source and move one of them out.

### Citations and the reference list (from version 1.85)

In a manuscript, place the cursor in the text and click **＋ Cite**. Choose one or more references, in brackets or as part of the sentence. The text shows a short key such as `[@roy2018]`; add a page with `[@roy2018, p. 5]`. **👁 Preview** shows the finished text. Choose **APA (7th edition)**, **Harvard** or **Vancouver** at the top; the citations and the reference list change together, also in the Word and Markdown files. A key that is not among your references is reported. Journals change details of these styles, so check the list against the author guidelines before you submit.

### 🧭 Project workflow (from version 1.68)

**Research Hub → Project workflow** has one page for each study, in five steps: **Question** (aim, hypotheses, design, experimental unit, registered protocol, analysis plan), **Data or evidence**, **Analysis**, **Result** and **Report**. Each step shows what it holds, whether it is in place, and what to do next. It also says when something needs a look, for example an analysis run on data that have changed since.

Link the datasets, and analyses of those datasets appear by themselves. With **Make active**, every analysis you run is added to the project. Mark the analyses that answer your question with ☆; they are listed under *Result*. A review project (tick the box in **Edit**) also shows the searches, screening, extraction and effect sizes of its review. Linked courses show their path from syllabus to question bank, papers, quizzes and quiz results.

### 🔗 Manuscripts with linked results (from version 1.68)

Under every analysis, **Add to manuscript** inserts the result into a manuscript as a sentence, a table or the figure shown with it. The inserted result stays linked to its analysis. The manuscript tells you when:

- the analysis was run again and gave **different numbers**: see both and choose **Take the new numbers**, or **Keep these** if the later run was a different analysis (another variable, say);
- the **dataset has changed** since the analysis;
- the analysis was **deleted**, so its numbers can no longer be checked.

Write the text parts on the same page, and save the manuscript as Word or Markdown. FieldClass asks first if a linked result needs a look. Figures are placed in the Word file; the Markdown file has them beside it as SVG. For analyses on data typed into a page, a new run is not compared with the old one, because FieldClass cannot tell whether it is the same analysis.

### 📄 Quarto report (from version 1.68)

**⤓ Quarto report** on the project page saves a folder with `report.qmd`, the data with their dictionary, the references and the figures. Rendered with [Quarto](https://quarto.org) and R, it repeats every analysis of the project in R, prints MATCH or DIFFERS for each value, and gives one HTML or Word report with the question, the data, the analyses, the methods and your manuscript text. An analysis whose inputs were too large to keep is listed without its script.

## 8. Statistics Lab

*Choosing a test, running it, reading and reporting the result.* 

![One page for each test: data, options, result and report](images/statistics-lab.png)

### Practise with example data 

The page of each test has a **Use example data** button that fills in a small biology dataset; a note under the button says what the data are. Click it, then the test button, to see what the result looks like before using your own data. 

**⤓ Example data (Excel)** at the top of this page (also in the Biology Toolkit, the Meta-Analysis Studio and this guide) downloads one workbook with the same example data for every tool, one sheet per tool. The *Read me* sheet says which cells to copy into which box, and the *Expected results* sheet gives the main numbers you should get — each one reproduced in R. It is a convenient set of practice exercises for a class: students copy the data from Excel, run the test in FieldClass and check their answer. 

> **Pasting from Excel.** Select the cells in Excel, copy, and paste into the box. The ANOVA, chi-square and group-chart boxes also accept a table straight from a spreadsheet — groups in columns with their names in the first row (or a group column and a value column), or a contingency table with row and column labels — and convert it for you.


### One page for each test (from version 1.69)

The Statistics Lab opens on a list of what you may want to do: compare two groups, compare paired measurements, relate two categories and so on. Choose one to open its page. The page follows the same order for every test:

1. **Data** — paste or type the values, or use the example data. Under **Names for the report (optional)** you can say what was measured and what the groups are. The result, the chart and the table then use your names; without them the result says “Group 1” and “Group 2”.
2. **Options** — the choices of the test, if it has any, and its **Run** buttons.
3. **Result** — the finding in one sentence, a chart that shows every value, and a table with the test statistic, the p-value, the effect size and the 95% intervals.
4. **Report** — **Add to manuscript**, **Methods text** and **R script**.

A result that is not statistically significant is worded as “did not differ clearly”: it does not show that the groups are equal. What you typed stays on the page while you look at another test.

From version 1.91 every test can take its values from a dataset. Open **📊 Load from a Data Laboratory dataset** at the top of the page, choose the dataset and its columns by name, and press **Load into the boxes**. You can use only some of the rows, such as those of one site. Cells that are empty or are not numbers are left out, and FieldClass says how many. The Analysis history then knows the dataset and its version.

### Rank tests with tied values (from version 1.70)

When values are repeated (ties), the Mann–Whitney and Wilcoxon signed-rank tests give the p-value of the **normal approximation**, as R did before version 4.6. Under **Options** you can choose **Exact**, which counts every way of giving out the observed ranks, as `wilcox.test()` does in R 4.6 and later. The exact value is the better one for small samples. The methods text and the R script say which was used. Decide before you look at the results, and use the same choice for all your tests.

### Not sure which test? Use the guide 

The **Which test should I use?** button at the top of the Statistics Lab asks what you want to find out and about your design, then checks your data and recommends a test. 

For species diversity, the number of animals and meta-analysis it asks how you sampled, names the method, says what to make sure of, and opens its page (from version 1.96). For example: animals that were marked and caught again lead to Chapman’s estimate, to Schnabel, or to a model for an open population, depending on how often you caught them and whether animals could come and go.

1. **What do you want to find out?** — compare groups, a relationship between two measurements, an association in a table, observed counts vs an expected ratio, several predictors, diversity, the number of animals, or combining studies. 
2. **About your data** — the type of outcome (measurement, score, count, yes/no), the number of groups, and whether the groups contain *different individuals*, *the same individuals* (paired/repeated), or *several measurements per individual or site*. The last case is pseudoreplication; the guide sends you to mixed models.  Then it asks **what was given the treatment, or sampled independently** (from version 1.66): each individual, or a larger unit such as a pond, cage, plot or plant. If several values come from each unit, it warns of **likely pseudoreplication** and offers **Use a mixed model instead**; **Not sure** explains the experimental unit. For a **model**, it asks what explains the outcome (one factor, two or more factors, a factor and a covariate, measured predictors), whether counts were made with the same effort, whether treatments were laid out in blocks, and whether observations were close together in space or time; the recommendation then covers interactions, ANCOVA and equal slopes, offsets, blocks and — said plainly, because FieldClass does not model it yet — spatial or temporal autocorrelation, with how to check it and the R code to model it (from version 1.67).
3. **Check your data** — paste values or choose a dataset, then **Check data & recommend**. You get Shapiro–Wilk normality tests per group, skewness, outliers, the Brown–Forsythe test of equal spread, normal Q–Q plots, or expected counts for tables. 
4. The **Recommended** box names the test with its reasons and alternatives. **▶ Run** opens the test with your data filled in.


> **How the guide decides.** Two groups: Welch’s t-test by default (it does not assume equal variances). Three or more: ANOVA + Tukey when spread is similar, Welch’s ANOVA + Games–Howell when it differs. A rank test (Mann–Whitney, Kruskal–Wallis + Dunn, Wilcoxon, Friedman) when a group is clearly non-normal in a small sample or has extreme outliers. With 30 or more values and only mild skew, mean-based tests are robust and are kept. Tables: chi-square when all expected counts are ≥ 5, otherwise Fisher’s exact test.


The page of a test also has a button **Is this the right test?** that sends its data to the guide. 

> **Under every result (from version 1.66).** A row of buttons shows **how far each method used has been checked**: level 1 *Implemented*, 2 *Benchmarked* (agrees with R), 3 *Hard cases complete* (missing values, ties, tiny samples and other hard cases checked or shown not to apply), 4 *Design checked* (the test guide recommends it for the right designs and its plausibility checks are tested) and 5 *Independently reviewed*. Only levels 4 and 5 are shown in green; click a button for the method card. When **several tests have been run on the same dataset version**, a note says how many and how likely at least one false positive is (with 8 tests at α = 0.05, up to 34%), and **Show adjusted p-values** gives Holm and Benjamini–Hochberg values, as R’s `p.adjust()`, which one click adds to the methods text.

### The tests         

| Card | Tests | Data entry |
|---|---|---|
| Descriptive statistics | n, mean, SD, SE, 95% CI, median, quartiles | values separated by commas, spaces or lines |
| Independent samples t-test | Welch or Student t-test; Mann–Whitney U | two boxes of values |
| Paired comparison | paired t-test; Wilcoxon signed-rank | two boxes in the same order; NA for a missing value |
| Correlation | Pearson, Spearman; simple linear regression | X and Y in the same order; NA for a missing value |
| One-way ANOVA | ANOVA + Tukey HSD; Kruskal–Wallis | one group per line: `Pond: 31.2, 30.8, …` |
| Chi-square | test of independence; Fisher’s exact (2 × 2) | `20, 15; 10, 25` (rows separated by ;) |
| Goodness of fit | chi-square goodness of fit; exact binomial for two categories, with a Wilson score interval for the proportion (or Clopper–Pearson, chosen under the box) | `Yellow round, 315, 9` (category, observed, expected ratio) |
| Friedman test | three or more conditions on the same subjects | one row per subject, one column per condition |

Entries that are not numbers are left out, and the result says which. In the paired boxes and in X and Y, give every pair one entry in each box and write **NA** where a value is missing: that pair is then left out of both boxes. Write decimals with a point (12.4); a comma always separates two values.


### Reading and reporting a result 

- The **p-value** is the probability of a difference at least this large if there were no real difference. p < 0.05 is conventionally called significant, but report the exact value.
- Always report an **effect size** with its **confidence interval** (mean difference, Cohen’s d, η², r, odds ratio) — it shows how big the effect is, which matters more biologically than the p-value.
- A non-significant result is not proof of no difference, especially with small samples.


Example: *“Females at ponds were larger than those in paddy fields (31.1 vs 29.2 mm; Welch’s t = 5.14, df = 18.0, p < 0.001; mean difference 1.93 mm, 95% CI 1.14–2.72).”* 

### Group comparison chart 

**📊 Group comparison chart** draws box, bar or dot plots with significance letters (compact letter display) or brackets from Tukey, Games–Howell or Dunn tests, sized for journal columns (85, 114 or 174 mm), in Arial or Times, with print-safe greys or colour-blind-safe colours. Export as SVG, PNG or TIFF at 300 or 600 dpi. From the ANOVA card, **📊 Chart with letters** sends your groups to the chart. 

### Data visualisation

**📈 Data visualisation** (Statistics Lab, or **📈 Chart** in an open Data Laboratory dataset) draws eight kinds of chart from a dataset, a pasted table or the example damselfly field records. Pick the chart at the top, then the columns:

- **Histogram** — bins chosen as R does (Sturges’ rule by default, or Scott, Freedman–Diaconis, a number of bins or a bin width; each bin includes its upper edge), as counts or density, with an optional normal or kernel-density curve, and one panel per group.
- **Violin & density** — the shape of a distribution by group: violins (Gaussian kernel, bandwidth nrd0, all to the same area scale) with the median, interquartile box and optionally every value, or overlaid density curves.
- **Scatter plot** — two numeric variables, coloured by group, with a least-squares line (one overall or one per group), its 95% confidence band, R² and p, and optional log scales.
- **Line graph** — means over time, a sequence or categories (dates are recognised), for each group, with ± SE, ± SD or 95% confidence-interval error bars; groups are offset slightly so error bars do not overlap.
- **Bar chart of counts** — how often each category occurs, side by side, stacked or stacked to 100% by a second category, as counts or percentages, sorted as you choose.
- **Normal Q–Q plot** — sample against normal quantiles with the quartile line and the Shapiro–Wilk test, one panel per group: a visual check of normality before a t-test or ANOVA.
- **Correlation matrix** — Pearson or Spearman coefficients for every pair of variables (pairwise complete observations) as a coloured grid from −1 (red) to +1 (blue), with significance stars after Holm or Benjamini–Hochberg adjustment.
- **Heatmap** — a table of values as colours: the numeric columns of a table, or a summary (count, mean, sum, median) for two categories such as species × site; optional z-scores by row or column or log₁₀(x + 1), and rows and columns ordered by hierarchical clustering with dendrograms.

**Scientific names.** FieldClass writes species names in italics in every chart, on the page and in the exported file. It recognises them by their form (*Shorea robusta*, *C. cerinorubellum*, *Quercus* sp.), so a genus alone is not recognised. In **Settings & Backup → Profile and appearance → Scientific names in charts** you can add words, such as a genus, name words that must stay upright, or turn the italics off. In the R scripts the names are upright.

**One chart style (from version 1.70).** The charts under a result use the Okabe–Ito colours, which readers with colour-blindness can tell apart. Each series also has its own dash pattern and mark, so a chart still works when it is printed in grey.

Charts are sized for journal columns (85, 114 or 174 mm, or your own width and height) with a font size in points, in colour-blind-safe Okabe–Ito colours or greyscale, and export as SVG, or PNG or TIFF at 300 or 600 dpi. Each chart comes with a suggested **figure legend** (**Copy legend**), **the numbers behind the chart** (bins and counts, group summaries, fitted lines, correlations; **⤓ Numbers (CSV)**), and **⤓ R script**, which contains the data and redraws the chart with ggplot2 (corrplot for the correlation matrix). Histogram bins, kernel densities, Q–Q quantiles, fitted lines and their bands, correlations and adjusted p-values, summaries, scaling and clustering order are part of the validation against R. Box and bar plots of group means with significance letters are drawn by the Group comparison chart.

### Mixed models 

Use a mixed model when observations are grouped — several females per pond, repeated bouts per female, plots in blocks. The grouping is a **random effect**; the factors you are interested in are **fixed effects**. 

1. **Data:** choose a dataset in long format, or **Use example data: damselfly oviposition** (or **fish growth in 10 lakes** for random slopes).
2. **Model:** the response; the distribution (Gaussian for measurements, Poisson or negative binomial for counts, binomial for yes/no or successes out of trials); an optional **offset** for observation effort (e.g. minutes watched); one or two random-intercept groupings (tick *nested* if, for example, female codes are reused in each pond); the fixed effects and an optional interaction.
3. **Fit model**. The tabs show fixed effects, random effects (variances, ICC), effect plots, diagnostics, tests, model selection and a report.

> **Long fits run in the background (from version 1.65).** Fitting, term tests, model selection and random-slope comparisons run in the background, with the same code and the same results, so you can go on working while a large model is fitted; **Stop** ends a fit that takes too long. The iNEXT bootstraps and the permutation tests of *Many sites* run in the background too.


**Random slopes.** With one grouping variable you can also let the effect of a numeric predictor vary among its levels — for example the effect of temperature among sites, or the growth rate (length on age) among lakes: choose it under **Random slope**. The model becomes `(1 + x | group)`, with a correlated random intercept and slope as in lme4. The Random effects tab gives the SD of the slopes and the intercept–slope correlation, plots each level’s slope deviation, and **Compare with random intercept only** gives a likelihood-ratio test. A *singular* fit (correlation ±1 or a variance of 0) means the data cannot support the random slope. 

**Diagnostics** include simulated (DHARMa-style) residuals with tests for uniformity, dispersion and zero-inflation — if a Poisson model is overdispersed, refit with the negative binomial. **Model selection** compares all combinations of the fixed effects by AICc with Akaike weights. 

### Linear models & GLMs (no random effects)

For two or more factors, covariates, or count and yes/no responses when the units are independent (no blocks, no repeated measurements): **Statistics Lab → Linear models & GLMs**. 

1. Paste the table (one row per unit, header row) or load a dataset, then choose the **response**. FieldClass suggests the model: Normal for measurements, Poisson or negative binomial for counts, binomial for 0/1 or “successes out of trials”. For counts collected with different effort (trap-hours, transect length), choose the effort column as **offset** to analyse rates. 
2. Give each other column a role: **factor** (groups) or **covariate** (numeric). Tick interactions if the effect of one factor may depend on another. 
3. **Fit model**. You get Type II tests (or Type III), the coefficients (as rate or odds ratios for counts and yes/no data), **estimated marginal means** for each factor with Tukey-adjusted pairwise comparisons, an interaction plot, and residual plots.


Checks built in: for ANCOVA the page tests whether the slopes differ between groups; for Poisson and binomial models it measures **overdispersion** and offers the negative binomial in one click. Results agree with R’s lm, glm, MASS::glm.nb, car::Anova and emmeans (Statistical Validation page). 

**Counts with many zeros.** Field counts often have more zeros than a Poisson or negative binomial model expects — quadrats of unsuitable habitat, sites the species never reached, surveys missed by chance (Martin et al. 2005). Choose a **zero-inflated** model (zeros from two sources: structural and chance) or a **hurdle** model (one process decides zero or not, another how many), each with a Poisson or negative binomial count part. Under the variable roles, tick which variables enter the zero part. The results compare all six count models by AIC with the number of zeros each expects, then give the count-part coefficients (rate ratios), the zero-part coefficients (odds ratios) and predicted counts for each group. Results agree with the pscl package (zeroinfl, hurdle). Try **Use example data: many zeros (reef fish)**. 

### Bayesian analyses: how strong is the evidence? (from version 2.1)

An ordinary test asks how surprising the data would be if there were no effect. A **Bayesian** analysis starts from what was believed before the study (the **prior**), adds the data, and shows what is known now. Two things follow: it can say that the data speak **for** “no difference”, not only that none was found, and an interval can be read in the natural way: with 95% probability the value lies inside.

- **Compare two groups, Compare paired measurements, Relate two measurements:** press the **Bayesian** button below the ordinary tests. It uses the same data. Under **Options of the Bayesian test** you can choose the prior, and ask about one direction only.
- **Estimate a proportion:** how common is something, such as germination, infection or survival, in one group or in two? Type how many had it, and of how many. Earlier data of the same kind can be taken into account.
- **Meta-Analysis Studio → 6. Bayesian:** a random-effects model for the studies you entered. It is most useful with few studies, where the ordinary methods can hardly say how much the studies differ. You also see what to expect in a new study.

**The Bayes factor** (BF₁₀) says how many times more likely the data are with an effect than without one. FieldClass uses these words: 1 to 3 weak, 3 to 10 moderate, 10 to 30 strong, 30 to 100 very strong, above 100 extremely strong evidence. Below 1/3 the data speak for “no effect” in the same steps. From 1/3 to 3 the data do not decide: collect more. A Bayes factor is **not a p value**, and it does not say how large an effect is; read the interval for that.

**Choosing the prior.** The first choice in each list is a common one for biology. Choose before you look at the result, and name it in your paper; the methods text does this for you. The table **Does the answer depend on the prior?** repeats the analysis with other priors. When the conclusion changes, the data are too few to decide by themselves: say so. For mean differences in a meta-analysis (in cm, grams and so on) you must give the scale of the prior in that unit.

**What it cannot do.** It does not repair dependent observations, outliers or a poor design. FieldClass calculates everything directly, without simulation, so the same data always give the same numbers. For Bayesian models with several factors, random effects or moderators use R (brms or rstanarm).

### Power & sample size

**Statistics Lab → Power & sample size** answers “how many replicates do I need?” for two-group, paired and one-sample t-tests, one-way ANOVA, two proportions and correlation. Enter the smallest difference that matters biologically and the variability you expect (from a pilot study or the literature); choose whether to find the sample size, the power, or the smallest detectable effect. The power curve shows how power grows with sample size. The data-sheet designer links here with your number of treatment groups. 

### McNemar’s test

For yes/no data measured twice on the same individuals (before/after, or two methods on the same samples), open **Compare paired yes/no answers** in the Statistics Lab: enter the 2 × 2 table of first × second classification, or paste the two columns. With fewer than 25 individuals that changed, the exact (binomial) version is reported.

## 9. Meta-Analysis Studio

*Effect sizes, random-effects models, forest plots, bias and moderators.* 

![The Meta-Analysis Studio: forest plot](images/meta-analysis.png)

From version 1.70 the studio shows one section at a time: **Studies**, **Model and forest plot**, **Publication bias**, **Moderators**, **Several effects per study** and **Reporting guidance**. The result starts with the pooled effect in one sentence, how much the studies differ, and where the effect of a new study may lie.

1. **Effect-size calculator** — choose the measure: log odds ratio or log risk ratio (events/totals), mean difference, Hedges’ g, log response ratio (ratio of means) or log choice ratio (counts). Enter each study’s summary data and click **Calculate and add study**. A moderator (e.g. habitat, region) can be recorded for subgroup analysis. You can also import effect sizes from CSV, or create mean-difference effects from a Data Laboratory dataset. To practise, **Load example studies** (above the effect-size dataset) adds eight invented studies on aquatic vegetation and damselfly larval density. 
2. **Meta-analysis model** — fixed-effect, or random-effects with DerSimonian–Laird or REML. The **Knapp–Hartung** adjustment (recommended with random effects) gives more honest confidence intervals when there are few studies. Biological studies usually differ in species, place and method, so random-effects is the usual choice; decide before you see the result. **Run meta-analysis** reports the pooled effect, its CI, the prediction interval and heterogeneity (Q, τ², I²). 
3. **Forest plot** — options for order, subgroups, labels, axis and size; export as SVG. 
4. **Sensitivity** — leave-one-out, DL vs REML comparison, subgroup analysis. 
5. **Publication bias** — funnel plot, Egger’s regression test and Duval & Tweedie trim-and-fill. 
6. **Meta-regression** — moderators (numeric or categorical) explaining heterogeneity. 
7. **Multilevel model** — when a study gives several effect sizes (several species, outcomes, doses or time points), **Run multilevel model** fits a three-level model (effects nested in studies, as `metafor::rma.mv`) with a between-study and a within-study variance. It reports the estimates, the variance at each level with I², likelihood-ratio tests of whether each level is needed and cluster-robust results (CR2 with Satterthwaite degrees of freedom, as clubSandwich), which stay valid when effects from the same study are correlated. Effects can be grouped by study name or by a categorical column (for example a paper or a research group), and the moderators chosen for meta-regression can be added. An **orchard plot** shows every effect size (larger points are more precise), the mean with its confidence interval and the prediction interval, overall or for each group of one categorical moderator; download it as SVG or PNG (300 dpi). 
8. **Reporting** — **Generate Results paragraph**, HTML report, model summary CSV; the **analysis history** records every model run.


> Check that every effect points in the same direction (record it in *Effect direction note*), that effects are independent (one per study, or handle dependence), and report τ² and the prediction interval, not only the pooled mean. If several effect sizes share a study name, the results show a warning: the models here treat every effect as independent, so use the **Multilevel model** (or combine them within each study).

## 10. Biology Toolkit

*Diversity, rarefaction and extrapolation, community analysis, populations, field and lab methods.* 

![The Biology Toolkit](images/biology-toolkit.png)

Most tools accept pasted data (**Use example data** fills in an example and shows the format) or **Load from a Data Laboratory dataset**, and give an R script and methods text. **⤓ Example data (Excel)** downloads all the examples as one workbook, with the results you should get (see the Statistics Lab chapter).              

| Tab | What it does |
|---|---|
| Diversity indices | Shannon, Simpson, evenness, Hill numbers, Chao1, ACE, Fisher’s α, Berger–Parker, Margalef, Menhinick, rarefied richness, dominance classes and frequency of occurrence for one sample |
| Compare communities | two samples: Hutcheson’s t-test of Shannon diversity, Jaccard, Sørensen, Bray–Curtis, Morisita–Horn |
| Rarefaction & extrapolation | Hill numbers (q = 0, 1, 2) compared at equal sample size and equal coverage, with bootstrap confidence intervals — the iNEXT method |
| Multivariate | sites × species tables: cluster analysis, NMDS, PCoA, PCA, PERMANOVA, ANOSIM, PERMDISP, environmental fitting (envfit), indicator species (IndVal) and SIMPER, constrained ordination (CCA, RDA) with permutation tests, beta-diversity partitioning (turnover and nestedness) |
| Richness & accumulation | repeated surveys: Chao2, jackknife, bootstrap richness and species-accumulation curves |
| Mark–recapture | Lincoln–Petersen/Chapman, Schnabel, Schumacher–Eschmeyer, removal (Carle & Strub, Zippin); open-population survival (Cormack–Jolly–Seber) with goodness-of-fit tests (U-CARE) and ĉ; open-population size and arrivals (Jolly–Seber, POPAN) |
| Distance sampling | sightings with their distances from a line or a point: density, detection probability, effective width, total number |
| Behaviour | a recorder for the field; time budgets with the animal as the unit; bouts per hour; what follows what |
| Repeated counts | counts of animals at each site and visit: total number, number at each site, chance of being counted |
| Functional diversity | traits of each species and abundances at each site: how different the species of a site are in what they do |
| Matrix population model | survival, growth and reproduction of each stage (a square matrix; one for each year if you have several) |
| Functional response | for each trial: food offered, food eaten and, if wanted, a group |
| Water quality (invertebrates) | the families found and how many animals of each at every site (or 1 and 0) |
| Enzyme kinetics | the concentration of the substrate and the rate; optional: concentration of an inhibitor, or a group |
| Growth curves | age or time, and size; optional: a group |
| Interaction networks | how often each species of one group was seen with each species of the other |
| Occupancy & detection | presence/absence from repeated visits: occupancy ψ and detection probability p, with site and visit covariates |
| Population | growth rates, logistic projection, length–weight relationship, cohort life tables, growing degree-days |
| Resource selection & niche | use vs availability (Neu, Manly, Ivlev), niche breadth and overlap |
| Spatial dispersion | random, clumped or regular pattern from quadrat counts |
| IVI & plotless | Importance Value Index (quadrats); point-centred quarter method |
| Lab calculators | molarity, dilution, serial dilution, percentage solutions (w/v, v/v, w/w), pH and buffers (Henderson–Hasselbalch), dissolved-oxygen saturation, centrifuge RPM ⇄ RCF, Hardy–Weinberg test; impossible inputs (a final concentration above the stock, a v/v solution above 100%, a temperature below absolute zero) are refused |
| Units & coordinates | unit conversion (also whole columns), molar ⇄ mass concentration, coordinates and distances between sites |


### How the tools are laid out (from version 1.70)

The Biology Toolkit opens on a list of tools in three groups. Each tool has its own page in the same order as the Statistics Lab: **data**, **options**, **result**, **report**. The result starts with the finding in one sentence, then the numbers and a chart. Where a tool has several methods, such as the five for mark–recapture, choose one from the row at the top; what you typed in the others is kept. **Go to** at the top right opens another tool, and **← Biology Toolkit** goes back to the list.

The sentence never says more than the method shows. A test that is not significant is worded as “no clear difference”, and a population estimate is given with its interval and its main assumption.

### Worked example: comparing diversity fairly 

Two habitats sampled with different effort cannot be compared by their raw species counts. In **Rarefaction & extrapolation**, enter one column of counts per habitat (or click **Use example data** for iNEXT’s spider data) and click **Run analysis**. 

- **Key findings** summarises sample coverage (completeness), species probably missed and which habitat is richer at equal coverage.
- The **curves** show diversity against sample size (solid: rarefaction; dashed: extrapolation), sample completeness, and diversity against coverage. Download them as SVG figures.
- The **standardized comparison** gives estimates at a common sample size and a common coverage with 95% confidence intervals. Non-overlapping intervals indicate a significant difference.


> Report: *“Species richness was compared at equal sample coverage (96.4%) using Hill numbers (Chao et al. 2014): Logged 45.4 (95% CI …) vs Girdled 34.7 (…).”* The **Methods text** button writes the full paragraph with references.


### Dose–response (LC50 / LD50)

For toxicity and insecticide bioassays: one row per container or dose with the dose, number exposed and number dead (dose 0 = controls). The tab fits a probit (or logit) line on log dose, corrects for control mortality with **Abbott’s formula**, tests goodness of fit (heterogeneity χ²) and gives LC10, LC50, LC90 (any levels you choose) with **fiducial limits**; if the data are heterogeneous, the heterogeneity factor and t-values are used (Finney 1971). With a group column (population, strain, compound) each group gets its own line and the LC50s are compared with the ratio test. Control mortality above 20% is flagged as invalid. 

### Spatial statistics: clustered points and similar neighbours (from version 1.94)

Two tools answer two different questions. **Point pattern** looks at *where* things are: are nests, trees, burrows or colonies clustered, evenly spaced, or spread at random? **Spatial autocorrelation** looks at *values* measured at places: do places close together have similar soil, cover or density?

**Point pattern**

1. Map **every** individual in a plot, and paste or load one row for each position.
2. Choose the columns for X and Y, and give the **size of the plot**. For a plot of another shape, type its corners in order.
3. Press **Calculate**.

The curve **L(r) − r** (Ripley) shows the number of neighbours at every distance. Above the grey band: more neighbours than at random, so the points are clustered at that distance. Below it: fewer, so they keep apart. The test compares your points with 199 random patterns in the same plot, over all distances at once. **R** of Clark and Evans looks only at the nearest neighbour: below 1 closer than at random, above 1 farther apart.

**The plot matters.** Empty ground is part of the pattern, so do not draw the limits round the points. A result also belongs to its distance: territories can be evenly spaced within a wood that is itself a cluster. And clusters can come from the animals or plants, or from better ground; the test cannot tell them apart.

**Spatial autocorrelation**

1. Paste or load one row for each place: its position and the value measured there.
2. Choose the columns. You can leave the choice of the neighbours to FieldClass, or give a distance or a number of nearest places.
3. Press **Calculate**.

**Moran’s I** is near 0 when neighbours are no more alike than other places. Above 0, places close together have similar values; below 0, they differ more than at random. The **correlogram** repeats this for classes of distance and shows how far the similarity reaches.

**Why it matters for other tests:** when places close together are alike, twenty samples from one corner do not count as twenty independent samples, and t-tests, ANOVA and regression give p values that are too small. Take samples farther apart than the similarity reaches, or use a model that allows for it. To check a model, paste its **residuals** with their positions; the p value is then approximate.

A trend over the whole area, such as a slope from wet to dry, also gives a high Moran’s I. Look at the map before you interpret it.

**How many do you need?** About 30 points or places, better 50 or more. FieldClass warns when there are fewer, when points share the same position, and when a place has no neighbour.

**Not included:** maps of interpolated values (kriging), patterns of two species against each other, clusters on uneven ground (inhomogeneous K), local Moran’s I, and spatial regression. Use the R packages *spatstat*, *spdep* and *gstat* for these.

### Home range: the area an animal uses (from version 1.93)

From positions of known animals, taken with a GPS collar, by radio tracking or from sightings, FieldClass calculates how large the area of each animal is, where its core is, and how much of it is shared with others.

1. Paste or load one row for each position: the **animal**, the **position**, and if possible the **date and time**.
2. Say whether the positions are in **latitude and longitude** or in **metres** (UTM or a local grid). Degrees are converted to metres in the UTM zone of the positions.
3. Press **Calculate**.

**Kernel 95%** is the smallest area in which the animal is expected 95% of the time; **kernel 50%** is its core. **MCP** (minimum convex polygon) is the polygon round all positions, or round the 95% or 50% closest to their centre. Polygons are easy to compare with older studies, but they include places that the animal never visited.

**The bandwidth h** decides how smooth the kernel is. FieldClass uses the reference bandwidth, unless you choose 80% or 60% of it, or enter your own h. The reference bandwidth suits an animal with one centre. When the positions lie in several separate places, or along a narrow strip such as a river, it smooths too much, and the kernel area can be many times too large. FieldClass warns about this and offers 60%. Use the same rule for all animals, look at the map, and say in your report what you used. For places that lie very far apart even 60% is too much: enter a smaller h, or analyse each place separately.

**Are there enough positions?** Kernel areas need at least 30 positions for each animal, better 50 or more. The curve under the map shows whether the polygon still grows with every new position. FieldClass warns when it does.

**Are the positions independent?** Positions every few minutes say little new. With dates, FieldClass gives Schoener’s ratio, which is near 2 for independent positions, and warns below 1.6. Write the date as `2025-11-30`, `30/11/2025` or `30 Nov 2025`, and the time as `14:30` or `2:30 PM`. (Before version 2.0, AM and PM were ignored. If your times had them, calculate again: the areas stay the same, but the ratio, the interval and the curve can change.)

**Overlap:** the share of each home range that another animal used too, and Bhattacharyya’s affinity (0 = nothing shared, 1 = the same use of the area). Animals that share an area need not be there at the same time.

**Take the areas with you:** with latitude and longitude, save them as **GeoJSON** for QGIS and other GIS programs, or as **KML** for Google Earth. Do not publish exact positions or maps of threatened or hunted species.

**Not included:** a background map (FieldClass works offline), movement paths, and kernels for autocorrelated positions (use the R package *ctmm*).

### Survival & development time

For time to death, germination, hatching or recovery when some individuals had not reached the event when observation stopped (censored): one row per individual with the time, whether the event happened, and an optional group. You get Kaplan–Meier curves with confidence bands, the median time with its confidence limits, survival at chosen times, and the log-rank test (or Peto–Peto) with pairwise comparisons. 

### Cox regression: several factors at the same time (from version 1.92)

The log-rank test compares groups by one factor. **Cox regression** weighs several factors together and also uses numbers: does birth mass matter for the survival of fawns when the habitat is taken into account?

1. Paste or load one row for each individual: the **time**, **whether the event happened**, and the factors. Those that had not had the event when observation stopped stay in the table.
2. Choose the columns for the time and the event, and the value that means “event happened”.
3. Choose the **factors**. Each is used as a number or as groups; a group is compared with the one you choose under **Compared with**.
4. Press **Calculate**.

**The hazard ratio** is the main result. The hazard is the risk of the event at any moment, for those that have not had it yet. A ratio of 2 means twice the risk, so the event comes sooner; 0.5 means half the risk. For a number the ratio is for 1 more: 1 kg, 1 °C, 1 cm. If that step is too small or too large to be useful, use another unit in your table.

**Do the effects stay the same over time?** Cox regression assumes that each hazard ratio is the same early and late. FieldClass tests this for each factor and warns when it does not hold. Then choose a grouping factor under **More choices → Separate baseline (strata)**: its groups get curves of their own and no hazard ratio.

**How many events do you need?** The deaths count, not the individuals. Below about 10 events for each effect FieldClass warns, because the ratios can be too large. Decide on the factors before you look at the results.

**Several rows of one individual**, such as two nests of the same female, are not independent. Name the column of the individual under **More choices**; the standard errors then allow for it.

**When a ratio cannot be estimated:** if nobody had the event in one group, its hazard ratio would be 0 or without limit. FieldClass says so and gives no number.

**Not included:** factors that change during the study, individuals that enter late, competing causes of death, and random effects. Use the R package *survival* for these. The factors describe what goes together with an earlier or later event; without an experiment they do not prove the cause.

### Activity times & directions

Times of day (hh:mm), compass directions, months or days of the year are circular: 23:30 is next to 00:30. The tab gives the mean time with its confidence interval, the concentration (R̄), the **Rayleigh test** of whether activity has a preferred time, the **Watson–Williams test** between groups (e.g. males vs females), and rose diagrams. 

### Distance decay (Mantel test)

Paste a site × species table and a table of site coordinates (or environmental variables). The Mantel test correlates the community dissimilarity (Bray–Curtis, Jaccard, Sørensen…) with the geographic distance (great-circle km from latitude/longitude) and tests it by permutation; the distance-decay plot shows similarity against distance. 

### Indicator species and SIMPER

In **Many sites**, choose **Group sites by** (e.g. Habitat or Zone) and run. The **Indicator species** tab lists, for each species, the group it characterises: its **IndVal** (0–1) combines *specificity* A (how concentrated its abundance is in that group) and *fidelity* B (the share of the group’s sites where it occurs), with a permutation p-value (Dufrêne & Legendre 1997; De Cáceres & Legendre 2009). **SIMPER** shows which species contribute most to the Bray–Curtis dissimilarity between each pair of groups. Try the plant example (forest, grassland and wetland plots) or the reef-fish example. 

### Constrained ordination: CCA and RDA

When the Site information table has numeric environmental variables (soil pH, moisture, depth, canopy or coral cover…), the **CCA / RDA** tab shows how much of the community variation they explain together, tests the whole model and each variable’s *marginal* (unique) effect by permutation, gives variance inflation factors (above 10 = variables too correlated: drop one), and draws a triplot. **CCA** (unimodal responses, raw abundances) suits long gradients; **RDA** (linear) is used with Hellinger-transformed counts or with measurements. Results reproduce vegan’s cca(), rda() and anova(). 

### Counting animals that are partly missed: distance sampling (from version 1.71)

When you walk a line or stand at a point, you see most animals nearby and miss more of them farther away. **Distance sampling** uses the distances of the animals you did see to work out how many you missed (Buckland et al. 2001). It suits deer, primates, birds, nests, dung or plants that are easy to overlook.

Choose **Lines** or **Points** and give one row for each sighting: the transect or point, its length (or number of visits), and the distance in metres. For a line, measure at a right angle to it. If animals live in groups, enter one row for each group with its size. **A transect on which nothing was seen also needs a row, with the distance left empty**; without it the density is too high.

The result gives the density with its 95% interval, the chance of being seen, the effective width, and a chart of the sightings with the fitted curve. Three detection functions are fitted and the one with the lowest AIC is used, unless its best value lies at a limit. Give the size of the study area to get the total number of animals. About 60 to 80 sightings and at least 10 to 20 transects are advised; FieldClass warns below that.

The method assumes that every animal on the line itself is seen, that distances are taken before the animal moves away, and that transects were not placed where animals were expected.

### Recording behaviour in the field (from version 1.71)

Open **Behaviour → Record in the field**. Name the animal, list the behaviours that last (feeding, resting …) and the short events you want to count (a call, a scratch), and choose **Start observation**. Tap a behaviour when it begins; the one before it ends at the same moment. Tap an event each time it happens. On a computer, keys 1–9 choose a behaviour.

The recorder needs no internet. Each tap is saved with the clock time, so nothing is lost if the screen turns off or the page is closed: open the page again and the observation goes on. **Undo last tap** removes a mistake. After **End observation**, start the next animal, or choose **Analyse these records**, **Add to the Data Laboratory** or **Download CSV**.

Use “Out of sight” when you cannot see the animal: that time is left out of the analysis. To use the recorder on a phone or tablet, copy the FieldClass file to it and open it in its browser. Some phones do not let a page opened from a file keep its records, so test yours first: start an observation, close the page and open it again. Download the records at the end of each day; until then they are only on that phone.

### Time budgets and sequences of behaviour (from version 1.71)

**Behaviour → Analyse records** takes one row for each bout, with its start and end, or one row for each scan without times. A row without an end is a short event.

**The animal is the unit.** Percentages are worked out for each animal, and the mean, interval and test use one value per animal. A hundred bouts of one langur are still one langur (Machlis et al. 1985). Two groups are compared with an exact Mann–Whitney test, more with Kruskal–Wallis, and the p-values are adjusted for the number of behaviours (Holm).

**What follows what?** counts how often one behaviour is followed by another and compares it with the number expected if the order were random. Because a behaviour cannot follow itself, those cells are left out of the model (quasi-independence). The diagram shows the common transitions, with the unusual ones in orange. Transitions of the same animal are pooled here, so read this p-value as a guide.

### Number of animals from repeated counts (from version 1.72)

Count the animals at the same sites two or more times within a period in which none come, go, are born or die. At every visit some are missed. **Repeated counts** uses the differences between the visits to work out how many are missed, and so how many there are (N-mixture model, Royle 2004). No animal has to be marked.

Give one row for each site and one column for each visit, with whole numbers. Leave a cell empty for a visit that did not take place. You can add conditions of the sites (such as area) for abundance, and conditions of the visits (such as temperature) for detection.

The result gives the total number with its 95% interval, the chance of being counted, the models compared, and the estimated number at each site. **Check the fit** simulates 100 surveys from the model and compares them with yours. It runs in the background, so you can work on.

**Read this estimate with care.** If the chance of being counted is low, the counts cannot tell many hidden animals from few visible ones. FieldClass repeats the calculation with much larger numbers allowed and warns you not to report the abundance if the result changes. Distance sampling or marking animals rests on fewer assumptions where they are possible.

### Functional diversity (from version 1.72)

Two sites with ten species each can be very different: in one all species may be small seed eaters, in the other there may be hunters, grazers and fruit eaters. **Functional diversity** measures this from the traits of the species.

Paste two tables: the traits (one row for each species; numbers or words; unknown values empty) and the abundances (one row for each site, one column for each species). Species are matched by name.

**Richness** is the share of the trait space of all species that a site fills, **evenness** how regularly the individuals are spread over it, **divergence** whether the common species are the extreme ones, and **dispersion** and **Rao’s Q** how different the individuals are on average. The chart shows the species in trait space, for all sites or for one.

A site with more species fills more of the space by chance alone. **Compare with chance** deals the traits out at random among the species, 999 or 9999 times, and shows how far each site is from that. Report this value, not the richness alone, when the numbers of species differ.

### Enzyme kinetics (from version 1.78)

Paste one row for each measurement: the concentration of the substrate and the initial rate. Write units in brackets in the headings, for example “Substrate (mM)”; the result uses them. FieldClass fits the curve itself and gives the highest rate **Vmax** and the Michaelis constant **Km** with 95% intervals.

**With an inhibitor.** Add a column with its concentration (0 where there was none). Competitive, non-competitive, uncompetitive and mixed inhibition are compared by AICc, and the inhibition constant Ki is given. Use at least two concentrations besides 0 if you can, because the kinds are hard to tell apart with one.

**Without an inhibitor** the Michaelis–Menten curve is compared with the S-shaped Hill curve and with a curve that falls again at high concentrations. A simpler curve is used when it is about as good. A column of groups, such as treated and untreated cells, is tested for differences in Vmax and in Km.

The double-reciprocal (Lineweaver–Burk) plot is shown for teaching. Do not take Vmax and Km from it: it gives the smallest and least exact rates the greatest weight. Choose concentrations on both sides of Km, from about a fifth to five times its value.

### Growth curves (from version 1.78)

Paste age or time and size, and choose what was measured. Lengths are fitted with the **von Bertalanffy**, **Gompertz** and **logistic** curves, weights with the von Bertalanffy curve for weight, and numbers or biomass of a culture with the logistic and Gompertz curves. The best curve by AICc is shown with the final size, the growth constant, and the age or time at which growth is fastest.

**Groups**, such as sexes or sites, are compared as whole curves and then for each quantity. The quantities depend on each other, so look at the picture as well as at the table.

**The final size is an estimate.** When the oldest animals are far from it, FieldClass warns, or refuses when nothing levels off yet. Weights and numbers usually scatter more where they are larger; choose that under Options. Each animal or plant should be measured once: repeated measurements of the same individuals are not independent, and the intervals are then too narrow.

### Water quality from invertebrates (from version 1.75)

Mayflies and stoneflies need clean, well-aerated water; red midge larvae and tubifex worms live where few others can. The families that live in a stream, river or pond therefore tell how polluted it has been in the past weeks. Paste one row for each family and one column for each site, with the numbers of animals (or 1 and 0), and choose a list of scores.

**India: CPCB 2021.** The saprobic score is the mean of the family scores adopted by the Central Pollution Control Board, from 10 (needs clean water) to 1. Class I is clean (7 or more), II lightly, III moderately, IV heavily and V severely polluted. **Britain: BMWP and ASPT** uses the original British scores. **North America: family biotic index** (Hilsenhoff 1988) is the mean tolerance of the animals; here a low value means clean water, and it needs the numbers of animals.

FieldClass knows common spelling variants and older family names, and lists every name without a score. You can add your own scores, or replace those of the list. The column **Without any one family** shows how far the result would move if one family had been missed; when it crosses the border of a class, the result says that the class is uncertain.

Compare sites only when they were sampled in the same way, for the same time, in the same season and kind of habitat. A list made for another region can mislead, and slow or still waters hold fewer mayflies and stoneflies even when they are clean.

### Matrix population models (from version 1.73)

Young and old animals, or seedlings and trees, do not survive and reproduce equally. A **matrix population model** (Caswell 2001) puts this into a square table: the stages of this year in the columns, those of next year in the rows. Each cell says how many individuals of the row one individual of the column gives after a year, by surviving, growing or reproducing.

Paste the table and press **Analyse the population**. The result gives the growth rate λ (above 1 the population grows, below 1 it falls), the generation time, the proportions of the stages that the population approaches, and a projection from the numbers you have now.

**What would change the growth rate most?** shows λ if each survival or reproduction were 10% higher. This helps to choose where protection would do most. For the loggerhead turtles of the example (Crouse and others 1987) it is the survival of the larger animals, not that of eggs and hatchlings.

If you have a table for each of several years, paste them one below the other with an empty line between them, and start each with # and its name (# 2021). FieldClass then draws years at random, gives the growth rate in the long run, and the risk of falling below a number you choose. If you give the number of individuals followed in each stage, it adds a 95% interval for λ. The model has no limit from food or space, so read a projection as what the table implies, not as a forecast.

### Functional response: how much does an animal eat? (from version 1.73)

Offer an animal different amounts of food and count what it has eaten after a fixed time. The curve of food eaten against food offered is its **functional response** (Holling 1959). Paste one row for each trial, choose the columns, and give the length of a trial.

Three curves are compared: **type I** has no limit, **type II** levels off because each item takes time to handle, and **type III** is S-shaped, because little is eaten when food is scarce. The result gives the attack rate, the handling time and the most that can be eaten, with 95% intervals.

**Say whether food was replaced.** If it was not, the food runs down during the trial and Rogers’ equation is used; using the other equation would give a wrong attack rate. With a column of groups (temperature, sex, species) FieldClass tests whether they differ. It warns you if the largest amounts offered were too small to show a limit.

### Interaction networks (from version 1.73)

Which birds eat the fruit of which trees, which parasites live on which fish, which bats visit which flowers? **Interaction networks** takes a table with one group of species in the rows, the other in the columns, and in each cell how often the two were seen together (or 0 and 1).

**Specialisation** (H2′, and d′ for each species; Blüthgen and others 2006) runs from 0, no choice, to 1, each species with its own partners. **Nestedness** (NODF; Almeida-Neto and others 2008) says whether the partners of species with few links are also partners of species with many links.

Both depend on the size of the table, so the values alone say little. FieldClass compares them with random networks and tells you whether they differ from chance. Species seen only a few times look like specialists; do not interpret their d′.

### Occupancy with imperfect detection

When each site was surveyed two or more times in a season (bird point counts, frog call surveys, camera traps, plant or insect searches), a species that was not recorded may still be present. **Occupancy & detection** estimates the true occupancy ψ and the detection probability p per visit (MacKenzie et al. 2002). Paste one row per site with 1/0 for each visit (leave a cell empty if that visit was not made); optionally a site covariate (habitat, measured once) for ψ and a visit covariate (temperature, time of day) for p. The tool fits all combinations, ranks them by AIC, and reports ψ, p, the naive occupancy and the chance of detecting the species at least once with your number of visits — if it is below about 85%, plan more visits. 

### Survival of marked animals (Cormack–Jolly–Seber)

For animals marked and then recaptured or resighted on three or more occasions (ringed birds, tagged fish, marked insects, photo-identified mammals), the **Open population** card in Mark–recapture estimates apparent survival φ between occasions and recapture probability p. Paste one capture history per animal (e.g. `1011001`), optionally with a group such as sex. Models with constant, time-varying and group-specific φ and p are compared by AICc. “Apparent” survival includes permanent emigration. The method was checked against the classic European dipper data (Lebreton et al. 1992): φ = 0.560, p = 0.903. 

### Beta diversity: turnover or nestedness?

The **Beta diversity** tab in Many sites splits the difference in species composition among all sites into **turnover** (species replacing one another from site to site) and **nestedness** (poorer sites holding subsets of the species of richer ones) — Baselga (2010, 2013). It gives the multiple-site Sørensen (βSOR = βSIM + βSNE) and Jaccard values, the Bray–Curtis split into balanced variation and abundance gradients, the values within each group, and the mean over pairs of sites. When groups have different numbers of sites, they are also compared after resampling to the same number. Mostly turnover: conserve many sites, not only the richest; mostly nestedness: the richest sites hold most species. Try the example “Birds on 12 islands of different size”. The formulas are those of the betapart R package. 

### Does the survival model fit? Goodness of fit and ĉ

After fitting survival models (Cormack–Jolly–Seber), the **Goodness of fit (U-CARE tests)** card checks the assumptions behind them: TEST 3.SR (transients: newly marked animals less likely to be seen again), TEST 3.SM, TEST 2.CT (trap-dependence: being caught changes the chance of being caught next time) and TEST 2.CL (Pradel et al. 2005; Choquet et al. 2009). The tests are run for each group and summed, as in the R2ucare package (Gimenez et al. 2018). Their total χ²/df is the overdispersion factor **ĉ**. If ĉ is above 1, models are ranked by QAICc and standard errors are multiplied by √ĉ (Burnham & Anderson 2002); you can switch this off. If ĉ is above 3, look at which test is large (transients, trap-dependence): the model structure itself needs changing. 

### How many animals used the site? Jolly–Seber (POPAN)

The **Open population: size and arrivals** card in Mark–recapture uses the same capture histories (one per animal, optional group) to estimate the **superpopulation N** — all animals present at some time during the study, caught or not — together with the number present at each occasion, N(t), and the number arriving (births and immigrants) between occasions (Schwarz & Arnason 1996). Models with constant or time-varying survival φ and capture probability p, and time-varying entry pent, are compared by AICc; each group (such as sex) is analysed separately. Typical uses: amphibians at a breeding pond, butterflies or dragonflies over a flight season, turtles on a nesting beach, bats at a roost. Click **Use the histories from the survival box** to analyse the same animals. Try the common toad example.

## 11. Reproducibility, R scripts and citing

*R scripts that re-run each analysis, methods paragraphs, validation and citation.* 

![Statistical Validation: the comparison with R](images/validation.png)

### ⤓ R script 

After an analysis, the **⤓ R script** button saves a script containing your data and settings. Open it in RStudio and click **Source**: it repeats the analysis with standard R packages and ends by comparing each key value with FieldClass, printing `MATCH` or `DIFFERS`, followed by a software sentence with the versions on your computer. Attach the script to a paper’s supplementary material so that reviewers can reproduce your numbers. 

If R reports that a package is missing, install it once, e.g. `install.packages("vegan")`. On slow connections first run `options(timeout = 600)` and choose a nearby mirror with `chooseCRANmirror()`. 

### 📝 Methods text

Writes a methods paragraph describing the analysis, its settings and the references to cite. Edit it to fit your paper; check the R and package versions printed by the script. 

### 🕘 Analysis history

Every analysis you run is kept in **Statistics Lab → Analysis history**: when it ran, the methods it ran (the names of the validated methods, as on the Statistical Validation page), the data it used and its key results. **R script** and **Methods text** give the script and methods text again, as the page gave them when you ran it. Running the same analysis again on the same data only updates its record.

When the data came from a Data Laboratory dataset — through the dataset setting of a page, or **📊 Load from a Data Laboratory dataset** — the record names the dataset and its **version**. A dataset gets a new version when an analysis uses it after its values have changed. Each record says where its data stand now: **✅ unchanged**, **⚠️ changed since** (the numbers would differ if you ran it again), **✏️ edited in the page** after loading, or deleted. For changed data, **📂 Data as used** opens the data exactly as the analysis used them as a new dataset (the last 3 versions of each dataset keep a copy). Meta-analyses are linked to the effects in the Meta-Analysis Studio in the same way. The history can be searched, filtered and downloaded as CSV or JSON, and it is part of your backups.

**🔒 Locked analysis plans (from version 1.67).** Below the history, **+ New plan** lets you write down the analyses you plan for a dataset (or for any data): the question, the method, the outcome and explanatory variables, the significance level and your aim. **Lock** it *before* you analyse the data: the version gets the date and a SHA-256 fingerprint, which you can copy into a protocol or a registration such as OSF. A locked version cannot be edited; to change the plan, **Start a new version** and say why — both versions stay, chained by their fingerprints, and any later edit of a locked version shows as *changed after locking*. From then on every result on those data says whether it was **Planned** or **Exploratory**, its methods text says so, and the plan shows what was run, what was planned but not run, and what was exploratory. **⤓ Plan and report (JSON)** exports all of it.

**Interval for a proportion (from version 1.67).** With two categories, **Compare counts with an expected ratio** gives the exact binomial test and a 95% interval for the proportion: the **Wilson score interval** by default, which stays close to 95% coverage even in small samples (Newcombe 1998); **Clopper–Pearson exact**, which never covers less than 95% and so is wider; or Wilson with continuity correction. The R script and the methods text follow your choice.

**🔗 A history you can vouch for (from version 1.65).** Beside the history, FieldClass keeps a log: an entry for every record added, updated, deleted or brought in from a backup, each sealed with a SHA-256 fingerprint of the record and of the entry before it. Deleting a record is allowed, but it is logged. If a record or the log is changed outside FieldClass — for example in a backup file edited by hand — the history page says **The history was changed outside FieldClass** and lists what does not match; otherwise it shows **History intact** with the log's fingerprint. An exported history (JSON) carries that fingerprint: **Check an earlier export…** confirms that everything recorded then is still here and every change since is logged — useful for a supervisor who keeps the export a student sent earlier.

### Recipes: the same analyses on new data (from version 1.91)

A **recipe** repeats analyses that you have already made, with the same options, on another dataset: next month’s counts, the second site, or the corrected table.

1. **Run the analyses once** on a dataset. Load the data with **📊 Load from a Data Laboratory dataset**, or choose the dataset in Mixed models or Group charts.
2. In **Statistics Lab → Analysis history**, press **New recipe**, tick the analyses and save.
3. Press **Run on a dataset** and choose the new data. If a column or a group has another name there, FieldClass asks which one it is.
4. The results stand beside those of the first run, number by number, with the difference. Under **Compared with** you can choose an earlier run instead.

Each step is run by the tool itself, as if you had pressed the button, so its result is also in the history with its R script and methods text. What you had typed in the tools is still there afterwards. When a step cannot be run, it says why, and the other steps go on.

**What can be a step:** the tests of the Statistics Lab, Linear models & GLMs, Mixed models, Group charts, and the tools of the Biology Toolkit that load a dataset. The analysis must have been made with version 1.91 or later. Typed data, data edited after loading, analyses that use two datasets, and meta-analyses cannot be steps.

**Two records side by side.** Press **Compare** at one analysis in the history and then **Compare with the chosen one** at another of the same kind. **Open in the tool** opens an analysis again with its data and options. If the data have changed since, the result is that of the data as they are now.

**Share a recipe.** **Export** makes a file with the steps, the names of columns and groups, and the options. The data are not in it. A colleague or a class opens it with **Open a recipe file**.

**A difference between two runs is not a test.** If you want to know whether two years or two sites differ, put their data in one dataset and test them together. Check the assumptions again for new data: a recipe repeats your choices, but does not judge whether they still fit.

### 🔄 Files for other programs (from version 1.68)

All of these are made and read on your computer; nothing is uploaded.

| For | Where | What it is |
|---|---|---|
| Sharing a dataset | Data Laboratory → open the dataset → **📦 Data Package**; **📦 Import Data Package** reads one back | CSV and `datapackage.json` with the data dictionary, units and allowed values (Frictionless Data Package) |
| Species records for GBIF | open the dataset → **🌍 Darwin Core (GBIF)** | Darwin Core Archive with EML metadata. Match your variables to the terms; the dialog lists what GBIF would not accept. Publishing needs a registered GBIF publisher |
| Zotero, Pandoc, Quarto | Research Hub → Literature Library → **Export CSL-JSON**, and Import | references as CSL-JSON |
| Moodle | Teaching Studio → Question bank → **Moodle XML** | the selected questions, or all, with key, marks, picture, tags and categories |
| Canvas, Blackboard, TAO | Question bank → **QTI 2.1** | the same questions as an IMS QTI 2.1 package |
| A journal's PRISMA form | Review reproducibility → PRISMA audit trail → **PRISMA 2020 checklist** | the 27 items with what your records already say; add the page of each, save as Word or CSV |
| Repositories | **⤓ Reproducibility package** | now also has `ro-crate-metadata.json` (RO-Crate 1.1), the checklist and CSL-JSON references |
| Your own scripts | Settings & Backup → **JSON Schema of a backup** | what every kind of record in a backup file holds |

In the question exports, questions without a recorded answer are left out, and you are told which.

### Statistical validation

The **Statistical Validation** page compares FieldClass with values computed in R for 650 reference cases (3116 values, all modules, including 303 hard cases such as missing values, ties, tiny samples, unbalanced groups and singular fits). Every method has each of the eight kinds of hard case either checked against R or shown, with the reason, not to apply. Below the results, the **Method registry** lists the 88 statistical methods: open one to see what it computes, its assumptions and how FieldClass handles them, which hard cases are checked, which study designs should lead to it, which plausibility checks it has and its **level** on the status ladder (1 implemented → 5 independently reviewed). Methods marked **fcRun** run through the engine contract: the page, the R script and this validation compute them through one and the same call, so what is checked against R is exactly what you run. Click **▶ Run all checks** the first time; the result is kept for next time and **▶ Run validation again** repeats the checks. They run on your own computer; the reference R script and results are also on GitHub. 

### Citing FieldClass

Jana, P.K. (2026) *FieldClass: an offline workspace for biology research and teaching* [software]. Zenodo. [https://doi.org/10.5281/zenodo.24728987](https://doi.org/10.5281/zenodo.24728987). Add the version you used (shown at the bottom of the sidebar) and cite the methods and R packages named in the methods text.

## 12. Teaching Studio

*Syllabus manager, lecture planner, study materials, presentations, diagrams and infographics, resource library, schedule, question bank, exam papers and student quizzes.* 

![The Teaching Studio](images/teaching-studio.png)

The Teaching Studio has four sections: **Overview** (next classes, deadlines, syllabus progress and the question bank at a glance), **Plan** (Syllabus, Lecture planner, Schedule & assignments), **Create** (Study materials, Presentations, Diagrams & infographics, Blackboard, Resource library) and **Assess** (Question bank, Question coverage, Exam builder, Saved papers, Student quizzes). Each section remembers the page you last opened in it.

### Syllabus manager

The syllabus is kept as **Programme → Semester → Course → Unit → Topic → Subtopic**.

- **＋ Programme** — for example *B.Sc. (Hons) Zoology*: level, number of semesters, department, scheme (CBCS, NEP) and, optionally, the programme outcomes (PO1, PO2, …).
- **＋ Course** — title, code, programme, semester number, type (theory, practical…) and credits. Courses are listed under their programme, semester by semester, each with a bar showing how much of it has been taught.
- Open a course with ▸. **Units & topics** lists every unit with its topics and subtopics; tick a topic or a subtopic when it has been taught (or let the Lecture planner tick it). ↑ ↓ change the order within a unit, **Rename** renames a unit. Each topic shows its lectures, resources and questions.
- **Outcomes** — the course outcomes (CO1, CO2, …, with Bloom’s level), a grid to tick which topics serve which outcome, and the **CO–PO mapping** (3 = strong, 2 = moderate, 1 = slight). The table shows how much of each outcome has been taught; **⤓ Mapping (CSV)** exports the grids, for example for an OBE or accreditation file.
- **Versions** — **💾 Save current syllabus as a version** keeps a copy of the units, topics, subtopics and outcomes, for example for each academic session or regulation. **Compare** lists what was added, removed or changed since; **Go back to this** restores it (the current syllabus is saved first, and topics with the same title keep their lectures, resources and ticks); **Word** exports that version.

#### Importing a syllabus

**⤓ Import syllabus** reads a **PDF**, **Word (.docx)**, **Excel**, CSV or text file on your computer — nothing is uploaded — or pasted text. FieldClass turns it into an outline that you can correct before importing: a line starting with `#` is a unit, every other line a topic, lines starting with `-` are subtopics; hours go in brackets, `(4 h)`, and outcome codes in square brackets, `[CO1, CO2]`. The preview updates as you type. If the file is messy, **🤖 Copy a prompt for an AI chat** copies the text with instructions for any AI chat (ChatGPT, Gemini, Claude…); paste its reply with **📥 Paste the AI’s outline**. FieldClass itself never connects to an AI or the internet. Import into an existing course (topics already there are skipped, new subtopics added) or replace its syllabus (the old one is saved as a version first), or create a new course. Scanned PDFs have no text: run OCR on them in Document Studio first.

### Lecture planner

- Choose a course. **⚡ Plan automatically** spreads the topics over lectures in syllabus order: each topic gets as many lectures as its hours need (at least one). Give the first date, the days you teach, the length of a lecture, lectures per day and the holidays to skip; optionally the total number of lectures. It can plan only the topics without a lecture, or re-plan everything not yet taught.
- Each lecture records its number, date and time, duration, topics, **teaching objectives**, **expected learning outcomes** and the course outcomes served, **teaching methodology**, **teaching aids**, activities or homework, status (planned, taught, postponed, cancelled) and remarks.
- Set the status in the table. When every lecture on a topic is **Taught**, the topic and its subtopics are ticked in the syllabus; if a lecture goes back to planned, the tick is removed again.
- The cards at the top show lectures and contact hours taught, the share of the syllabus taught and the **pace** — on schedule, or ahead or behind by how many lectures, with the expected end date. Dated lectures also appear in *Schedule & assignments* and on the Overview.
- **Plan** opens the **lesson plan** of one lecture (with up to three questions from the question bank on its topics) to print or save as Word. **⤓ Teaching plan (Word)**, **🖨️ Print / PDF** and **CSV** export all lectures.
- **📊 Progress report** — lectures and hours taught, pace, syllabus and subtopics taught, progress by unit, each course outcome, the topics still to teach and postponed lectures, with a chart of lectures planned and taught over time. Print, save as PDF or Word, or export as CSV.
- **🤖 Draft objectives with AI** copies a prompt listing the lectures; paste the AI chat’s reply to fill in objectives, outcomes, method and aids, then check them.

### Study materials

**＋ New study material** writes topic-wise notes in four steps: choose the course and topics (their subtopics and linked course outcomes are included); choose the **academic depth**; tick what to include; then write it.

| Level | Content style |
| --- | --- |
| School | Basic explanations — simple language, everyday examples, every term explained |
| Undergraduate | Conceptual and examination-oriented — definitions, mechanisms step by step, diagrams to draw, points examiners expect |
| Postgraduate | Advanced theoretical explanations — mechanisms in depth, models, experimental evidence, debates |
| Research scholar | Critical, methodological and research-oriented — methods and their limits, conflicting evidence, open questions and research gaps |

What to include: notes and explanations, a concise exam-oriented summary, a detailed research-level discussion, key definitions, comparison tables, examples from biology, short-answer questions with answers, long-answer questions with outlines, and references. Choose the length and add your own instructions. References can be picked from your **literature library**; the prompt then tells the AI to cite only those.

- **🤖 With an AI chat** — **Copy the prompt**, paste it into any AI chat (ChatGPT, Gemini, Claude…), paste the whole reply back and click **Create study material**. FieldClass never connects to an AI itself. Check every fact and reference: AI chats can be wrong and can invent references.
- **📝 Draft from the syllabus (no AI)** — an outline to write in: an introduction, a section for each subtopic, key terms, questions with answers from your question bank on these topics, and the chosen references.

The editor shows the text on the left and a live preview on the right. Formatting buttons add bold, italic, headings, bullets, numbered points, sub- and superscripts (CO~2~, 10^3^), tables and question–answer pairs; **＋ Questions from the bank** and **＋ References from the library** add those at the end. Export to **Word** or **PDF**, or **🖥️ Make slides**. Study materials appear in the resource library under their topics, and each topic in the syllabus has **📝 Notes** and **🖥️ Slides** links.

### Presentations

**📥 Import slides** brings in the lectures you already have (see below). **＋ New presentation** makes one: **from a study material** (each section becomes slides, tables stay tables, questions become discussion slides — no AI needed), **from the syllabus** (title, objectives from the course outcomes, a slide per subtopic to fill in, questions from your bank), **with an AI chat** (copy the prompt, paste the reply: bullets, flowcharts, tables and discussion questions are recognised), **blank**, or **from a file**.

- Slide layouts: title, section divider, bullet points (two levels), two columns or comparison, table, **diagram**, picture with caption, discussion question, **question with hidden answer**, **several pictures** (up to 6, with captions), **big number**, **quotation**, **timeline**, **equation** (with buttons for symbols), **references** (from your library), and **free slide**, on which you place things yourself. Diagrams are drawn from a few lines of text: a **flowchart** (steps in order, or "A -> B -> C"), a **cycle** (e.g. a life cycle), a **hierarchy** (indented lines, e.g. a classification) or a **comparison** (A vs B).
- Pictures: add your own photographs or drawings (or pictures you may reuse, with credit in the caption) to picture or bullet slides. They are kept in the browser and included in backup files.
- **🎨 Design** chooses the look (see below). Speaker notes, duplicate and delete slides; the preview updates as you type.
- **Order:** drag a slide in the list, or press Alt + ↑ or ↓ on it.
- **↩ Undo** and **↪ Redo** (Ctrl+Z, Ctrl+Y) go back up to 60 changes while the presentation is open.
- **⤓ PowerPoint** saves a .pptx file in which every text box, shape, arrow, table and picture is a normal PowerPoint object you can edit, with the speaker notes. **🖨️ PDF** prints one slide per page. In both, a slide with a hidden answer comes twice: first without the answer, then with it. **🖨 Handouts** prints several slides on a page (see below).

#### Design (from version 1.80)

**🎨 Design** has 13 themes, light and dark, and **Your own colours**: choose the colour of the page, a main and a second colour, and a decoration (a line at the top or left, a coloured title, a short line under the title, or a frame). The colour of the text is chosen for you, so that it can be read. You can also change the font.

**Name and logo of your college** puts both on the slides. Add the logo once; it is kept with your profile and used in every presentation where you switch it on. Free and imported slides keep their own colours; the logo can be shown on them too.

#### Questions, charts and diagrams on slides

- **Question with hidden answer:** write the question, an empty line, one option per line with `*` before the right one, an empty line, and `Answer:` with a short explanation. **＋ From the question bank** makes one slide for each question you choose, with its picture. While you present, the answer appears with the next click. In presenter view the answer stands in your notes.
- **Chart to slide** is under the result of an analysis that has a chart, under the charts of Data Visualisation and Group comparison chart, and in the small ⤓ menu of every other chart. The slide can show the numbers beside the chart. A chart under an analysis stays linked to it: if you run the analysis again and the numbers differ, the slide says so while you edit it.
- **🖼 Use a diagram** puts a drawing from Diagrams & infographics on the slide. If you change the drawing later, the slide offers **Take the current drawing**.

#### Import slides (from version 1.79)

**📥 Import slides** reads a file on your computer; nothing is uploaded. FieldClass shows all slides first: choose the ones you want, and read the note on what was left out.

| File | What you get |
|---|---|
| PowerPoint (.pptx) | Every text, picture, shape, table and chart at its place, with speaker notes. Google Slides: **File → Download → PowerPoint** first. |
| PDF | Each page as a picture. You can draw on it while presenting. |
| Word (.docx) or text | Headings become slides, lists become points, tables stay tables, and longer text goes to the speaker notes. |

- **Keep the look** leaves everything where it was. **Text only, in a FieldClass theme** takes the title, points, tables and the largest picture; this suits slides with much text.
- **What changes:** animations, videos and sounds are left out. Charts are redrawn from their numbers, SmartArt becomes ordinary shapes, and equations become plain text. Pictures are made as small as the slide needs, so a large file takes little space. A font that is not on your computer is replaced by a similar one.
- Old .ppt files and files with a password must first be saved as .pptx without a password.
- In an open presentation, **📥 From a file** and **From another presentation** add slides after the open one.

#### Free slides

Imported slides, and slides with the layout **Free slide**, can be changed on the slide itself. Click a text or a picture to select it. Drag it to move it, drag its corner to resize it, or use the arrow keys. Red lines show when its edges or its middle are level with the slide or with another thing; hold Alt to switch this off. Below the slide you change the text, size, colour and alignment, turn the thing, or add a text box, a picture, a diagram or one of 20 shapes. **Hidden until the last click** keeps something back while you present, such as an answer. In a text, the lines you do not change keep their colours and fonts. **✥ Move things on this slide** turns any other slide into a free slide, with everything at its place.

#### Present

- **▶ Present** shows the slides full screen on this screen.
- **🖥 Presenter view** is for a computer with a projector. Your screen shows the slide, the next slide, your notes, the clock and a timer (type the planned minutes to see the time left). A second window shows only the slide: move it to the projector and click its yellow button for full screen. If it does not open, allow pop-up windows for FieldClass in your browser.
- **Show points one by one** (under the slide) hides the points, or the rows of a table, until you go on. **Hide while presenting** skips a slide.
- **Pointer:** a trail that goes away by itself, a dot, or a spotlight, in four colours. Click the pointer button to choose. Press while you move and the trail stays about two seconds.
- **Zoom:** click the magnifying glass and draw a box round the part that the class must see, or use **+** and **−**. Drag the slide to move it, and press **0** for the whole slide. On a touch screen use two fingers. The projector window shows the same part. The next slide is shown whole again.
- **Pen:** hold it still at the end of a line or a circle and it becomes straight or round. The eraser takes whole lines. The drawings are not saved when you end; for writing that you want to keep, use the blackboard, where you can also open your slides as PDF.

| Key | What it does |
|---|---|
| → Space, ← | Next, back |
| Number and Enter; G | Go to that slide; show all slides |
| P, M, E, L | Pen, highlighter, eraser, pointer |
| + − 0, A | Larger, smaller, whole slide; enlarge a part |
| H, F | Hide or show the tools; full screen on or off (in the full-screen show) |
| ? | A list of all keys |
| Z, C | Remove the last line, clear the drawing |
| W, B | White page to write on, black screen |
| N | Speaker notes (in the full-screen show) |
| Esc | Puts the pen away, shows the whole slide, then ends |

Drawings last until you end the show; they are not saved on the slides.

#### Handouts

**🖨 Handouts** prints on A4 paper: **3 slides on a page** with lines for notes beside them, **2 slides** with lines below, **6 slides**, or **your own notes** (one slide on a page with your speaker notes). You can choose a white background to save ink, a place for the name of the student, and whether the answers of questions are shown. In the print window choose **Save as PDF** to send the handout.

### Diagrams and infographics

Teaching Studio → Create → **🖼 Diagrams & infographics** draws teaching graphics on a page that you can change freely. **＋ New diagram or infographic** opens a gallery of 22 templates. Each is filled with a worked example that you replace with your own words.

#### Biology templates

| Template | What you write | What FieldClass works out |
|---|---|---|
| **Drawing to label** | Choose animal cell, plant cell, bacterial cell, nerve cell, leaf, flower, heart or eye | The labels at their places; also with numbers or empty lines for a test, and in black lines for photocopies |
| **Food web or food chain** | `Grass -> Rabbit, Grasshopper` | The rows, with producers at the bottom |
| **Ecological pyramid** | `Producers \| 20000` from the bottom | The share that passes to the next level; steps, triangle or widths to scale |
| **Pedigree** | One line per person (`II-3 female carrier`), one per family (`I-1 x I-2 = II-1, II-2`) | The places and symbols; a double line if the partners are related |
| **Punnett square** | The parents: `Aa`, `AaBb`, `X^A X^a` and `X^A Y`, or `I^A i` | Offspring and ratios of phenotypes and genotypes |
| **Phylogenetic tree** | Newick text from MEGA, IQ-TREE and others, or indented names | Cladogram, or branch lengths to scale with a scale bar; support values |
| **Pathway** | `Glucose -> Glucose 6-phosphate : Hexokinase`, and `ATP -\| Phosphofructokinase` for inhibition | The arrangement with branches |
| **Identification key** | `1a Leaves like needles -> 2` | The branching chart; missing or repeated numbers are reported |
| **Layout of a field experiment** | Treatments and the number of blocks | The draw by lot: randomised blocks, completely randomised, or Latin square. The same draw number gives the same plan. |

Also for biology: **cycle**, **labelled illustration** (your own photograph), **experimental procedure** and **practical class infographic**.

#### General templates

**Process**, **flowchart** with yes/no decisions, **comparison** (table or chart), **concept map or classification**, **Venn diagram** for two or three groups, **timeline** (even or to scale), **graphical abstract**, **poster** (A3) and **blank canvas**. Most templates have **Copy a prompt for this topic** for an AI chat: paste the reply back and the fields are filled in. FieldClass itself never connects to an AI. Check what an AI wrote.

The drawings are schematic and not to scale.

#### The editor

- **Tools on the left:** boxes (12 shapes), text, arrows, labels with leader lines, 172 icons in groups with a search box, drawings to label, pictures, number badges, tables, charts and scale bars. Click two boxes with the arrow tool to connect them; the arrow follows when a box moves.
- **Move and resize:** drag things; use the handles to resize. When several things are selected, the blue handle at the lower right resizes them together, with their text.
- **⛓ Group** (Ctrl+G) keeps things together; double-click selects one part of a group. **🔒 Lock** protects a thing from being moved or deleted; select it in the list of layers to unlock it.
- **Pictures:** choose **Crop** and move the four sliders. Under **Scale bar** write how wide the whole picture is in reality; the bar gets the right length and keeps it when you resize or crop the picture.
- **The whole page** (when nothing is selected): show the labels as names, numbers or lines to fill in, with the answers listed beside it; use the colours of a slide theme; and set the steps.
- **Keys:** Delete, arrow keys (Shift ×10), Ctrl+Z / Ctrl+Y, Ctrl+D duplicates, Ctrl+C / Ctrl+V.

#### Step by step on a slide

Choose **One after another** to let the parts appear in their order: a pedigree by generation, a Punnett square by cell, a process by step. Or select a part and set **Appears at step**. **🖥 Put on a slide** takes the steps along: each click shows the next part. The diagram can also take the colours of the presentation. In PowerPoint and PDF the complete diagram is shown.

#### Save and open

**PNG at 300 dpi** (for print, Word or a slide), **PDF** at the page size, and **SVG**. An SVG saved by FieldClass can be opened again with **📂 Open an SVG file** and changed in every part, so you can send a diagram to a colleague. An SVG from another program opens as one picture that you can crop and label. Page sizes: slide (16 : 9), A4 portrait or landscape, A3 poster and square.

Diagrams are listed in the resource library as *Infographic* under their course and topics, each syllabus topic links to them, pictures used in them are included in backups, and *Export teaching data* includes them.

### Blackboard

Teaching Studio → **🖍 Blackboard** (the button at the top, or Create → Blackboard) opens a board over the whole screen. It is made for a classroom touch screen, a pen tablet and online classes, and works with a mouse too. Everything is saved while you write. Close the board with **✕** and open it again next week.

- **Write:** pen, highlighter, eight chalk colours and any other colour, four thicknesses. A pen that measures pressure gives thicker and thinner lines. When you use a pen, your hand on the screen does not write; *More → Fingers write too* changes this.
- **Graph lines:** a new board has the lines of graph paper. Under the board button you can choose lines, squares, dots, axes or a plain board, and the colour: green, black, blue, whiteboard or cream. The chalk colours change with the board, so your writing stays readable.
- **Shapes:** line, arrow, double arrow, rectangle, circle, triangle, axes of a graph and table; filled or dashed. **Snap to the lines** makes corners meet the graph paper. Hold Shift for level lines, squares and circles.
- **Text:** tap and type. `H~2~O` gives H₂O and `x^2^` gives x². Tap the text again with the text tool to change it. Drag the arrows above the text to move it, the right edge to change its width and the round corner to change its size; **A−** and **A＋** change the letters. With **Select** you can do the same later. A long line is broken at the edge of the paper.
- **Eraser:** rubs out like a duster, or takes whole lines (tap the eraser again to choose, also its size). It does not touch pictures.
- **Select:** tap a thing, or draw a box around several; then move, resize, recolour, copy or delete.
- **Pointer:** a **trail** that follows your movement and goes away by itself, a **dot**, or a **spotlight** that darkens the rest of the page. Press while you move and the trail stays about two seconds: underline or circle something, and nothing has to be rubbed out. Tap the pointer again to choose the kind and its colour.
- **Curtain** (*More → Curtain*): pull it down to show the page little by little.
- **Neat lines:** hold the pen still for a moment at the end of a line or a circle, and it becomes straight or round. Letters are not changed. You can switch this off under *More*.
- **Pages:** ‹ and › turn the page, **＋** adds one, and the page number opens all pages, where you copy, move or delete them.
- **Reset** clears this page or resets the whole board. Both can be taken back with **Undo**.
- **Clock and timer** are in the tools; a running timer is shown on the board.
- **More room:** press **H** to hide or show the tools and **F** for full screen on or off, or use the two buttons at the end of the zoom bar. While the tools are hidden, a small button at the lower right brings them back. **Auto-hide:** the button beside the three dots lets the tools go away by themselves when you write, or after four seconds. Move the pointer to the lower edge, tap the button at the lower right or press **H** to bring them back. FieldClass remembers your choice.

**Write on your pictures and PDF files.** *＋ Write on a PDF or pictures* on the Blackboard page, or the picture button on the board, opens them as pages to write on: a figure, a photograph, a question paper or your lecture slides. You can also put a picture, one of the drawings without labels (cell, heart, flower…) or one of your own diagrams on the page and label it with the class. Paste with Ctrl+V or drop files on the board.

From version 1.85 FieldClass asks how to open a PDF:

- **Whole PDF, to scroll:** all pages under each other, as in a PDF reader. Scroll with the mouse wheel, two fingers or the bar at the right, and write anywhere.
- **Page by page:** one page fills the screen, and the arrows turn the page.
- **As pages of the board:** the pages come between the pages of your board. A PDF is never put inside another PDF.

For the first two, each PDF gets its own **tab** at the top, beside the tab of the board. Change between them with a click; every tab stays where you left it. **＋ PDF** opens another file, and **Scroll** and **Page by page** at the right change the way you read. Closing a tab takes its pages and your writing on them off the board; **Undo** brings them back. Undo takes back your writing, but never a PDF or picture that you opened: that goes only when you close its tab or delete its page. You can also open only some pages, for example 1-5, 8. The first page appears at once, also with a long PDF, because a page is drawn only when you come to it. When you save, choose **Only this tab** or **Only the pages that I wrote on**.

**Zoom.** The bar at the lower right shows the zoom. **−** and **＋** change it, and a click on the number shows the whole page again.

- **Enlarge a part:** tap the magnifying glass and draw a box round the part that the class must see.
- **Page as wide as the screen:** for a PDF or picture in portrait form. The next pages open the same way, and Page Down goes through the page and then to the next one.
- **Move the page:** tap the four arrows and drag, or hold the space bar while you drag.
- **On a touch screen** use two fingers. **With a mouse** turn the wheel; when the page is enlarged, the wheel moves it, and Ctrl + wheel zooms.

Zooming changes only what you see. The PDF always holds the whole page.

**Save as PDF.** The **PDF** button saves all pages or only this one; on white paper with dark lines to save ink, and with or without the graph lines. A page with your picture or PDF keeps the size of the original. *More → Save this page as a picture* gives a PNG file.

**A folder on this computer.** *📁 Also save boards in a folder on this computer…* (Chrome and Edge on a computer) lets you choose a folder. Each board that you changed is then saved there as PDF when you close it. Your original files are never changed. The board itself, with everything still changeable, is kept in this browser and in your full backups; *Export teaching data* does not hold boards.

**Online classes.** *More → Window to share in an online class* opens a second window with the board only. Share that window in Google Meet, Zoom or Teams: your students see the writing, and your tools stay out of sight.

Keys: P pen, M highlighter, E eraser, S shapes, T text, V select, L pointer, Z or A enlarge a part, space bar + drag to move, 1–8 colours, N new page, arrows to turn the page, G all pages, H hide or show the tools, F full screen, + − 0 zoom, Ctrl+Z undo, Ctrl+Y redo, **?** a list of all keys.

### Resource library

Study materials, presentations, infographics, question papers, videos, websites, practical manuals, reference documents and worksheets — **each linked to its course and to one or more topics** (or to the whole course). A resource can be a **web link**, a **file attached** to FieldClass (up to 10 MB; kept in this browser and included in backup files), or the **location** of a file on your computer or a drive. PDFs, pictures, plain text, audio and video open in a new tab; web pages (HTML), SVG and XML files are always downloaded instead, because they can contain code that would otherwise run inside FieldClass. Search by title, topic, notes or tags; filter by course, topic and type; view by course and topic or as one list. Saved exam papers and student quizzes appear automatically as question papers. Each topic in the syllabus links to its resources.

**Attached files and backups.** *Download backup* includes attached files. Automatic folder backups write them once to a separate file, `fieldclass_attachments_….json` (one for each computer), in the backup folder; restore that file (Settings & Backup → Restore) to bring the attachments back on another computer. From version 2.3, large collections are divided into several files by themselves, for example *fieldclass_attachments_….json* and *…_2.json*: keep them together. When you open your work or the newest backup from a folder, all of them are read. Only a file that changed is written again. If this browser has lost an attached file, the older backup that still holds it is kept beside the new one, with “before” and the date in its name. A single file of more than 380 MB cannot be in a backup; FieldClass names it, so that you can keep a copy yourself.

### Schedule & assignments

Classes and deadlines; upcoming ones also appear on the Home Dashboard. Planned lectures with a date are listed too. Export as CSV.

### Question bank

Add questions — MCQ, true/false, fill in the blank, short answer, long answer, diagram, practical and case-based — with course, topic, marks, difficulty (easy, moderate, difficult), Bloom’s level and an answer or key. Filter by course, topic (drop-down) or type. Write many at once in Excel: download the **Excel template**, fill it in, and click **Import Excel / CSV**. Options have a column each (Option A to D); the column *Correct* takes the letter or the text of the option. FieldClass lists the questions whose correct answer is not clear. Or exchange questions with colleagues as a FieldClass question file.

**🤖 Create questions with AI** builds a prompt from the course’s syllabus topics and their content, which you copy into an AI assistant of your choice; paste its reply (JSON) back with **📥 Import JSON**. Imported questions are selected for review — check every question before using it. The **usage report** shows when and where each question was used.

### Exam papers

1. **Paper details** — title, course, institution, time, full marks, instructions and language: English, Bengali or bilingual.
2. **Blueprint** — one row per section (question type, number of questions, *answer any*, marks each, difficulty, words the topic should contain). **🎲 Generate paper from blueprint** draws matching questions from the bank. A new blueprint starts from the question types and marks already in your bank, so it can be generated straight away. For a choice such as *any five of eight*, write 8 questions and 5 under **Answer any**: the instruction and the marks follow.
3. **Draft** — swap, reorder or shuffle questions, and change *any … of …* of a section.
4. **Output** — save to *Saved papers*, print or save as PDF (question paper and answer key separately), or export to Word or text.

### Student quizzes

In the question bank select MCQ or true/false questions and click **📱 Student quiz**. The quiz is one HTML file that works offline on students’ phones; share it by any messenger. Students’ results come back as small files or codes that you import in **Student quizzes** to see scores and averages.

## 13. Document Studio

*Private PDF tools that never upload your files.* 

![The Document Studio: names are blacked out in an invented report](images/document-studio.png)

### The tools

Merge PDFs (and images as pages), organise pages (reorder, rotate, delete), split or extract pages, images → PDF (e.g. photographed field sheets), PDF → images, compress, make handouts and booklets, add watermarks and page numbers, inspect and remove metadata, and extract text. The PDF engines are built into the app; files are held in memory only and nothing is uploaded. The original file is never changed; every tool saves a new copy. Merge, organise and split keep the bookmarks, links and fillable fields that belong to the pages you use, and tell you what could not be kept. A PDF that is protected against changes can be turned into images, read, blacked out, or compressed with the strong method. For the other tools, first take off the password under **Password**. 

### Preview, and a practice file

**👁 Preview first** shows the result page by page before anything is saved. After saving, **Go on with this new file** takes the result straight into another tool, or opens it on the blackboard. No PDF at hand? **Try it with a practice PDF** makes an invented lesson of 8 slides.

### Compress a file

**🗜 Compress** has three methods. **Smaller pictures** makes only the pictures smaller: the text stays text and can still be searched. It suits slides and reports with photos. **Clean-up only** changes nothing in the look and saves little. **Strong** turns every page into a picture; it suits scans, but the text can no longer be searched.

### Handouts and booklets

**🖨 Handouts & booklet** puts 2, 4, 6 or 9 pages or slides on one sheet of paper, or 1 to 3 with lines for notes, with a heading in any language. To print PowerPoint slides this way, save them as a PDF first. **Booklet** puts the pages in the right order for folding: print on both sides, choose “flip on short edge”, and fold the pile in the middle.

### Black out names and other text (from version 1.95)

**🔲 Black out text** takes names, roll numbers, addresses, signatures or faces out of a copy.

1. Write the words, one on each line, and press **Find and cover**. **Cover e-mail addresses** and **Cover long numbers** look for these by themselves.
2. Go through **every page**. Draw a box over anything else: words inside pictures, handwriting and scans are found only with OCR, and not always. **Same box on all pages** helps with a name in the header.
3. Press **Black out and save copy**, open the new file and look at it once more.

A page with a black box becomes a picture that was painted black before it was stored, so nothing is left under the box. The other pages stay text, but only what is shown on them is copied. Author, title, bookmarks, comments, attached files, scripts and form fields are left out. The finished file is opened again and searched before you get it, and you are told when a covered word still stands on another page. To make the pages searchable again, use **Read scanned pages (OCR)** on the new file.

### Black out a screenshot or photo (from version 1.95)

**Screenshots and photos.** **Black out text** also opens PNG, JPG and WebP pictures, for example a WhatsApp chat or a mark list. Paste a screenshot with **Ctrl+V**, or choose several at once. The result is a picture of the same size, or one PDF; the place, the camera and other hidden data of a photo are left out. When OCR has been set up once (**Read scanned pages (OCR)**), **Find and cover** reads the words in pictures and scans by itself, also when one letter was misread. OCR still misses some words, so check every line. Profile photos and faces must be covered by hand.

### What blacking out cannot do

**What it cannot do for you.** It does not know who can be recognised from the rest of the text, such as “the only woman in the class of 1998”. The length of a box can give away a short word. A black box drawn in a word processor or with a highlighter in a PDF reader only covers the text, and it can be copied from under it: use this tool instead. Send the new file, not the original.

### Set or remove a password (from version 1.95)

**🔒 Password** saves a copy that is encrypted with AES-256 and opens only with the password. **A forgotten password cannot be recovered by anyone**, so keep the original, and send the password separately from the file. You can also ask reader programs not to allow printing, copying or changes. This is only a request that some programs ignore. For a file that already has a password, the same tool saves a copy without it, when you know the password. After that, all tools can use the file.

### Can screenshots be stopped?

**Can screenshots of a PDF be stopped?** No. The PDF standard has a request against printing and copying, but none against screenshots, and a phone can always photograph the screen. Black out what the reader must not see. To find out where a copy came from, open **What about screenshots?** in the tool **Password** and write the reader’s name on every page, one copy for each reader.

### Metadata and privacy

**🛡 Metadata & privacy** shows what a PDF carries besides its pages: author, software and dates, attached files, scripts, form data and comments. Tick what you want to remove and save a cleaned copy; from version 1.85.1 the finished copy is searched before you get it. Copies that were cleaned with an earlier version can still store removed attachments and comments: clean the original again. **Hidden pages** are pages that are stored in the file but not shown. Versions before 1.86 could leave them in a PDF made with Split / extract, Organise pages or Merge, when a link or a form field led to a page that was not taken. If you shared such a file, make it again. Names in the text or pictures of the pages are not removed.

### Read scanned pages (OCR)

**🔎 Read scanned pages (OCR)** turns scans and photos of pages into searchable text with the Tesseract engine. It needs a one-time download of the engine and language models (English and Bengali); after that it works offline, and during recognition the engine has no network access.

## 14. Limitations

*What FieldClass cannot do for you, and what you should check yourself.* 

FieldClass is a single file that runs offline in your browser. That keeps your work private and the app free, but it also sets limits. Knowing them helps you use the results with confidence.

### Your data and storage

- **Large data (from version 1.98, measured with Chrome).** With 10,000 references and a dataset of 100,000 rows, every page opened in less than a second on a computer that was slowed down six times. PDFs with 1,000 pages, and scans of 113 MB, were opened, split and compressed; PDFs of up to 470 MB were opened on the blackboard. More memory helps with large scans.
- **The largest amount.** A browser can save about 130 MB for one kind of record, such as all your datasets together, and half of that when the text is in Bengali or another non-Latin script. If a change cannot be saved, a red bar says so on every page until it is solved.
- Your work is kept in this browser on this computer. Another browser, another computer or a copy of the file in another folder opens with an empty workspace; move work with a backup file, or with the FieldClass folder on a USB drive (**Settings & Backup**).
- Clearing the browser's data (history, cookies and site data) can delete the workspace. Keep backups: download a backup file regularly, or use automatic folder backups (Chrome and Edge only).
- There is no cloud copy and no automatic sync between computers. The workspace in the browser is not encrypted. Backups, and the copy of your work in the FieldClass folder, are encrypted only when you set a password under 🔒 Backup protection; project folders and PDFs never are. Protect the computer and these files as you would any research data.

### Working together

- There are no shared accounts or live editing. Two people can work on the same review by exchanging files (for example two-reviewer screening, or a backup file), but not on the same dataset at the same time.

### Statistics

- FieldClass calculates what you ask for. It cannot check how the data were collected: the study design, whether observations are independent, what the experimental unit is, or whether the test you chose answers your question. The test guide helps with the choice, but the decision is yours.
- Assumption checks (normality, equal variances, residual plots, overdispersion) are guides, not proof that a model is right. A significant result is not necessarily a biologically important one; report effect sizes and confidence intervals.
- The Statistical Validation page shows that FieldClass agrees with R on published benchmark datasets. That is strong evidence the calculations are implemented correctly, but it is not a guarantee for every possible dataset. Plots and the simple lab calculators are not part of the numerical benchmarks.
- Methods text is a draft. Check that it describes what you actually did before using it in a paper.

### Meta-analysis

- The standard fixed- and random-effects models assume that every effect size is independent. When a study gives several effect sizes, use the **multilevel model**, and choose the grouping (study, paper or research group) that matches how the effects are related.
- The multilevel model needs at least two groups and more effect sizes than coefficients. Cluster-robust tests become unreliable with few studies; FieldClass warns when their degrees of freedom fall below 4.
- Funnel plots, Egger's test and trim-and-fill can suggest publication bias but cannot prove that it is absent. Making all effects point in the same direction, and choosing the right effect size for each study, are your decisions.
- Not included: phylogenetic meta-analysis, network meta-analysis, Bayesian models with moderators or several levels, and multivariate models for several correlated outcomes with known covariances. For these, export the R script and continue in R (metafor, brms).

### Systematic reviews

- FieldClass does not search databases. Run your searches in Scopus, Web of Science, PubMed or Google Scholar and import the results as RIS, BibTeX or CSV.
- PDFs of papers are kept in your FieldClass folder (Chrome and Edge on a computer), not in the workspace or its backups. Duplicate detection uses the DOI and the title and year; check the suggested duplicates before removing them.
- Screening decisions, exclusion reasons and data extraction are made by people. The PRISMA diagram is only as accurate as the records and decisions entered.

### Excel, PDF and OCR

- Excel import reads the data in a sheet, not its formulas, charts, macros or formatting. Check dates and decimal commas after importing.
- PDF tools work in the browser's memory, so very large files can be slow. OCR needs a one-time download of the engine (or an OCR pack from another computer), and its accuracy depends on the scan: proofread the text before using it, especially for tables, symbols and handwriting.

### Teaching

- Student quizzes are offline files, not supervised exams: they cannot stop students from looking things up or sharing answers. Only multiple-choice and true/false questions are marked automatically.
- Questions written with an AI assistant must be checked for accuracy, ambiguity and the answer key before use.

## 15. Troubleshooting & FAQ

*Common problems and their solutions.* 

**My workspace is empty.**
You probably opened the file from a different folder or browser (each keeps its own storage), or the file has a different name. Open it from its usual place, or **Restore backup** in Settings. 

**Clicking the file on GitHub shows code instead of the app.**
Use the download link of the latest release, or the file listed under **Assets** on the Releases page. 

**I deleted a dataset (or a question, a row…) by mistake.**
Open **Settings & Backup → Recently deleted** and click **Restore**. Items are kept for 30 days. 

**A restore replaced work I wanted to keep.**
Open **Settings & Backup → Safety copies** and restore the copy made “Before restoring …”. Next time choose **Merge**, which keeps your current work. 

**A note says “Something went wrong on this page”.**
Something in FieldClass failed while you worked. Your saved work is not affected: try the action again, or reload the page. To report it, click **Details** in the note and copy the text into an e-mail or a GitHub issue — it contains no workspace data. 

**A note says parts of the workspace were repaired.**
A workspace or backup had records of the wrong shape (for example after a damaged file or a very old version). FieldClass replaced only those parts with empty ones and kept everything else; the note names them. If something you expected is missing, restore an earlier backup or a safety copy. 

**Automatic backups are not available.**
They need Chrome or Edge (folder access). In Firefox use **Download backup** regularly. 

**The R script says DIFFERS.**
Small differences can come from different package versions or from random resampling (bootstrap, permutations); the script notes where this is expected. Otherwise report it as an issue on GitHub with the script attached. 

**Installing an R package times out.**
Run `options(timeout = 600)`, choose a nearby mirror, and install with `type = "binary"` on Windows. 

**A test result looks wrong.**
Check that values are in the right boxes and order (paired tests), that decimal commas were converted, and look at the data checks in the test-choice guide. 

**A page says “This page could not be shown”.**
Part of the saved workspace is damaged. Your work is not deleted: click **Download the workspace as a backup file** first, then **Go back to the latest safety copy**. If the problem stays, send the downloaded file with a GitHub issue. 

**A CSV file came in as a single column.**
FieldClass recognises files separated by commas, semicolons or tabs. If a file still arrives as one column, open it in Excel and save it again as “CSV UTF-8 (comma delimited)”, or import the Excel file itself. 

**Where do I report a problem or suggest a feature?**
On the [GitHub Issues page](https://github.com/shripkj-stack/fieldclass/issues).
