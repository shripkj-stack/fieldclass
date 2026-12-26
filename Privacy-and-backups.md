# Privacy and backups

## Your data stay on your computer
Everything runs in your browser. Your workspace is stored in the browser on your computer (IndexedDB) and is **never uploaded**. The app makes no network requests, except optional ones that you start yourself or switch on: looking for a new version of FieldClass in its GitHub releases (from version 1.82), and installing the OCR engine or component updates from the public npm registry. Downloads are checked for integrity. Nothing about you or your work is sent; like every website, GitHub and npm see your internet address. The AI question tool only builds instructions for you to copy into an assistant of your choice; FieldClass itself sends nothing.

The browser enforces this: `fieldclass.html` carries a Content Security Policy that allows network connections only to the npm registry and the FieldClass releases on GitHub, and blocks forms, remote images and embedded pages.

## What this means for you
- Your work belongs to **this browser on this computer and this file location**. Another browser, another computer, or a copy of the file in another folder opens with an empty workspace. Move work with a backup file.
- Clearing the browser's data (history, cookies and site data) can delete the workspace. **Keep backups.**
- FieldClass can be open in **two windows** of the same browser. From version 1.77 each window takes over what the other saves; if one record was changed in both, both versions are kept.
- There is no cloud copy and no sync between computers.

## Backups
- **Download backup** (Settings & Backup) saves the whole workspace as one file.
- **Automatic backups** write to a folder of your choice, and optionally to a second folder (another drive, a USB stick, a cloud-synced folder). They need Chrome or Edge; in Firefox, download backups regularly.
- **Backup protection** encrypts backup files with a password (AES-256-GCM; key derived with PBKDF2-SHA-256, 600,000 iterations). Keep the password safe: a protected backup cannot be opened without it.
- **Restore** shows a preview first, and can **Merge** a backup into your current work instead of replacing it.
- **Safety copies** are made automatically before risky actions, such as a restore.
- **Recently deleted** keeps deleted items for 30 days, with Undo.
- **Erase everything** removes every trace of FieldClass from the browser.
