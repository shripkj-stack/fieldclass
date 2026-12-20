/*fc-engine:begin*/
/* Computation from 059-v1-39-dialogs-keep-the-keyboard-focus.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.39: dialogs keep the keyboard focus ===================== */
/* While a dialog is open everything behind it is made inert (not focusable, not clickable, hidden from screen readers);
   Tab / Shift+Tab cycle inside the dialog; when a dialog closes, focus returns to the control that opened it. */
const FC_FOCUSABLE='a[href],area[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),iframe,[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';
const fcFocusHist=[];
/*fc-engine:end*/
