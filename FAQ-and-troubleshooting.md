# FAQ and troubleshooting

**My workspace is empty.**
You probably opened the file from a different folder or browser, each of which keeps its own storage, or the file has a different name. Open it from its usual place, or use **Restore backup** in Settings & Backup.

**Clicking the file on GitHub shows code instead of the app.**
Use the [download link](https://github.com/shripkj-stack/fieldclass/releases/latest/download/fieldclass.html), or the file under **Assets** on the [Releases page](https://github.com/shripkj-stack/fieldclass/releases).

**I deleted something by mistake.**
Open **Settings & Backup → Recently deleted** and click **Restore**. Items are kept for 30 days.

**A restore replaced work I wanted to keep.**
Open **Settings & Backup → Safety copies** and restore the copy made "Before restoring …". Next time choose **Merge**.

**Automatic backups are not available.**
They need Chrome or Edge. In Firefox, use **Download backup** regularly.

**The R script says DIFFERS.**
Small differences can come from different package versions or from random resampling (bootstrap, permutations); the script notes where this is expected. Otherwise please report it with the **Result differs from R** [issue template](https://github.com/shripkj-stack/fieldclass/issues/new/choose) and attach the script.

**Installing an R package times out.**
Run `options(timeout = 600)`, choose a nearby mirror with `chooseCRANmirror()`, and on Windows install with `type = "binary"`.

**The Analysis history says the data have changed.**
The dataset's values changed after the analysis ran, so running it again would give different numbers. **Data as used** opens the data exactly as the analysis used them. See [[Reproducibility and Analysis history]].

**A test result looks wrong.**
Check that values are in the right boxes and order (paired tests), that decimal commas were converted, and look at the data checks in the *Which test should I use?* guide.

**The desktop icon still shows the old logo.**
Unpin the old icon from the taskbar, then make the shortcut again in **Update & install → Install & offline use** (before version 1.82: Settings & Backup).

**I updated, but the old version opens.**
The new file was saved in another folder or with another name, such as “fieldclass (1).html”. **Update & install** shows where the open file is. Put the new file there, with the same name.

**While I present slides, the pointer or the zoom stops when I press on a picture.**
This was a fault in version 1.84. Update to 1.84.1 or later (**Update & install**).

**My PubMed file gave only one reference.**
This was a fault before version 1.85. Update, and import the .nbib file again.

**A second PDF on the blackboard was mixed with the first one.**
This was a fault before version 1.85. After the update each PDF opens in its own tab. In boards that you made earlier the pages stay as they are; you can move or delete them under *All pages* (**G**).

**The tools of the blackboard have disappeared.**
Press **H**, or tap the small button at the lower right. **?** shows all keys.

**Some pages are missing in the side menu.**
You chose to see only the pages for your work. Click **More pages** in the menu, or change the choice in **Settings & Backup → How you use FieldClass**.

**“GitHub could not be reached” when I check for a new version.**
You are offline, or your college network blocks GitHub. Download the file on another connection and replace the old one by hand.

**A dataset has a copy “(from the other window)”.**
The same dataset was changed in two open windows, so FieldClass kept both versions. Compare them and delete the one you do not need.

**A curve or model is refused, or a warning appears.**
The data do not reach far enough for the answer, for example when growth has not begun to level off. The message says which data would help.

**A CSV file came in as a single column.**
FieldClass reads files separated by commas, semicolons or tabs. If a file still arrives as one column, save it from Excel as "CSV UTF-8 (comma delimited)", or import the Excel file itself.

**What can FieldClass not do?**
It cannot check how your data were collected (design, independence, the experimental unit), it does not search literature databases, and it has no shared accounts or live editing. Phylogenetic, network and Bayesian meta-analysis are not included: export the R script and continue in R. The full list is in the user guide, chapter 14 *Limitations*.

**Where do I report a problem or suggest a feature?**
On the [Issues page](https://github.com/shripkj-stack/fieldclass/issues/new/choose). Please give the version (bottom of the sidebar) and your browser.
