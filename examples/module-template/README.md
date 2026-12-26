# A module for FieldClass: template

Three small files make a new page “Research Toolkit” with one calculation. No existing file of FieldClass has to change.

| File | What it is |
|---|---|
| `engine.js` | The calculation. No page, no workspace: it also runs in the background workers and in the tests. |
| `page.js` | The page, and the call `fcModule({…})` that describes the module. |
| `open.html` | Only for a module that waits: the tag that keeps the code as text until its page is opened for the first time. |

## Add it

1. Copy the folder to `src/js/modules/<your-id>/` and give the functions a prefix of their own (here `rtk`).
2. Put the engine file in `src/js/modules/<your-id>/engine/`.
3. Add the lines to `tools/manifest.txt`, before `src/page/19.html`:
   - **waits until it is opened:** `open.html`, the engine file, `page.js`. The tag in `open.html` closes the script before it; `src/page/19.html` closes yours.
   - **built in:** the engine file and `page.js` anywhere after `src/js/platform/1202-modules.js`, without `open.html`.
4. Run `python tools/build.py`, then `cd tests && npm run checks`.

A module that waits describes its pages in `open.html`, so that the menu and the search know them before its code runs.

## Small and large calculations

`fcAuto` runs small work on the page at once, and work above `limit` in a background worker with a message and a Stop button. The page stays free either way, and the numbers are the same.
