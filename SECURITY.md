# Security policy

## Which version is supported

Only the [latest release](https://github.com/shripkj-stack/fieldclass/releases/latest) gets repairs. FieldClass is under continuous development, so please update before you report: **Update & install** in the menu.

## Security contact

Pathik Kr Jana ([@shripkj-stack](https://github.com/shripkj-stack)), who maintains FieldClass. Please write through the private form below, which reaches him directly.

## Reporting a weakness

**Please do not open a public issue for a weakness that could harm users.** Report it privately:

1. Open **[Report a vulnerability](https://github.com/shripkj-stack/fieldclass/security/advisories/new)** (the *Security* tab of this repository). You need a free GitHub account.
2. Say which version and browser you use, what happens, and how to repeat it. A small invented file that shows the problem helps. Do not send real data of students or studies.

You get a first answer within **14 days**. When the weakness is confirmed, it is repaired in a new release, named in the [change log](CHANGELOG.md), and you are thanked by name if you wish. Please keep it private until the repaired version is out.

A wrong number in a result is not a security matter: please use the public [issue form](https://github.com/shripkj-stack/fieldclass/issues/new/choose) “Result differs from R”.

## What matters most

- a file (backup, dataset, reference list, slides, SVG, PDF, quiz result) that runs code when it is opened;
- a way to get data out of the browser without the user's action;
- a way around the password of a protected backup or PDF;
- text that can still be recovered from a PDF or picture after **Black out text**;
- an update that is accepted although it was changed.

## How FieldClass protects its users

- It runs on the user's computer and sends no data anywhere. A Content Security Policy in the file allows connections only to the npm registry and to this repository, for updates of the app and its libraries.
- Protected backups use AES-256-GCM with a key from PBKDF2-SHA-256 (600,000 rounds); protected PDFs use AES-256. Both come from the browser's Web Crypto. MD5 and RC4 exist only to open old PDF files whose password the user knows.
- Embedded libraries are recorded with version and SHA-256 (`tools/vendor.json`) and checked on every change.
- Tests open files with hostile content on every change (`html-injection.spec.mjs`).

**Known limit:** the workspace inside the browser is not encrypted. Anyone who can use the same account on the computer can read it. Protect the account with a password, and use protected backups on USB sticks and shared drives.

## Is my copy the real one?

From version 1.97 each release has a signature. GitHub builds `fieldclass.html` again from the source of the release and signs only if the released file is the same, byte for byte (`.github/workflows/sign-release.yml`).

- **With the GitHub command-line tool:** `gh attestation verify fieldclass.html --repo shripkj-stack/fieldclass`
- **Without it, on Windows:** `certutil -hashfile fieldclass.html SHA256`, and compare the result with the SHA-256 shown beside the file on the [release page](https://github.com/shripkj-stack/fieldclass/releases/latest).

The signature says where the file was built. It does not say that the software is free of errors. The libraries inside are listed in `fieldclass.cdx.json` (CycloneDX) of the release.
