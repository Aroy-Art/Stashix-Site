---
title: How the Scanner Works
seo_title: "How the StashiX scanner works: formats, metadata and scans"
description: File discovery, metadata parsing, thumbnail generation, and folder watching.
weight: 10
---

## Supported formats

StashiX reads the following file types:

| Format | Extension | Notes |
|--------|-----------|-------|
| Comic Book ZIP | `.cbz` | Most common; ZIP archive of images |
| Comic Book RAR | `.cbr` | RAR archive of images |
| Comic Book 7-Zip | `.cb7` | 7-Zip archive of images |
| EPUB | `.epub` | Text ebooks and image-based EPUBs such as manga |
| PDF | `.pdf` | Text PDFs and scanned comics |
| Mobipocket / Kindle | `.mobi`, `.azw3`, `.azw` | Text ebooks (DRM-free) |
| FictionBook | `.fb2`, `.fbz`, `.fb2.zip` | Text ebooks |

All other extensions are silently ignored. Files are matched case-insensitively (`.CBZ` and `.cbz` are equivalent).

**Each file opens in the reader that suits it.** Comic archives and EPUBs or PDFs made of page images open in the page reader. Text EPUBs and PDFs, MOBI, AZW3, AZW and FB2 open in the text reader, which reflows the text and supports highlights, notes, bookmarks, search and read aloud. StashiX tells text PDFs from scanned ones on its own; to override its choice for one book, set **Reader** in the book's edit dialog. See [the User Guide](/docs/user-guide/#readers).

Libraries are either **comics** or **books** libraries, picked when you add them. The kind sets how a book opens when its file doesn't make that clear, the labels (issues or books), which libraries the Comics/Books switcher shows, and, for books libraries, that EPUB and OPF metadata is read. Any format works in either. To follow a Calibre library instead of scanning a folder, see [Calibre libraries](/docs/admin-guide/calibre/).

---

## Scan phases

A full library scan runs through four sequential phases. You can watch progress in **Admin → Libraries**.

### 1. Collecting

StashiX walks the library root recursively and lists every file whose extension is in the supported set. The walk is parallelised so even very large libraries (tens of thousands of files) collect quickly.

### 2. Parsing

Each new or modified file is parsed concurrently (up to 16 at a time). Parsing extracts:

- Embedded `MetronInfo.xml` or `ComicInfo.xml` from ZIP/RAR/7z archives
- Sidecars `<filename>.MetronInfo.xml` and `<filename>.ComicInfo.xml` placed next to the file (take highest precedence; an older single `<filename>.xml` is still read)
- PDF info-dict fields (title, author, creation date) for `.pdf` files
- In books libraries, the metadata inside each EPUB, and a Calibre `metadata.opf` next to the book (see [Calibre folders in a normal library](/docs/admin-guide/calibre/#folder-libraries))
- Filename heuristics for anything not covered by embedded metadata

Files whose path and modification time have not changed since the last scan are skipped entirely.

### 3. Importing

Parsed files are upserted into the database:

- A new file that shares a hash with an existing record is treated as a **move** — the book record is preserved and its path updated.
- A file at a known path whose modification time has advanced is **updated in place**.
- A file at an unknown path with an unknown hash creates a **new book**.

### 4. Thumbnails

After all books are imported, covers are gathered (up to 4 books at a time). The scanner records every cover image next to the book, and its numbered variants:

```
Batman 001.cbz
Batman 001.jpg     ← main cover if present
Batman 001-2.jpg   ← another cover
```

It also takes the cover from inside the file (the first image of an archive, or the cover an ebook carries) and stores it as JPEG in the configured thumbnail directory. That one is the main cover only when there is no image next to the book. Images next to the book are served from where they are, not copied. Each cover gets a [BlurHash](https://blurha.sh/) for smooth loading placeholders. After a library scan, every series folder is checked for `cover.*`, `folder.*` and `poster.*` images too.

See [Cover images](/docs/admin-guide/scanner/file-structure/#cover-images) for the naming rules.

---

## Orphan detection

After importing, StashiX compares the files found on disk with the database. Any book whose file no longer exists is **soft-deleted** (marked with a deletion timestamp). It is hidden from all library views but its metadata and reading progress are retained. Re-adding the file restores it.

Series with no remaining books are also soft-deleted.

---

## Folder watching

StashiX watches your library folders for filesystem events using the OS native API (inotify on Linux, FSEvents on macOS). When a supported file or one of its sidecars (cover image or metadata XML) is created, modified, or moved into a watched folder, the scanner queues a single-file scan after a **5-second debounce** — rapid saves (e.g. a download in progress) do not trigger repeated scans.

StashiX chooses which folders to watch when it starts. After you add a library, restart StashiX to watch it; until then, run **Scan** on the library to pick up new files.

Deleting a file, or moving it out of a library, is not picked up live. The next full scan finds it during [orphan detection](#orphan-detection).

Events for files StashiX itself just wrote (metadata write-back) are suppressed for 30 seconds to avoid re-importing its own output.

### If live watching is off

If the watcher can't start, StashiX keeps running without it and **Admin → Libraries** shows **Live file watching is off** with the reason. New and changed files then appear only after you run **Scan** on a library.

On Linux the watcher needs `inotify-tools`. The Docker image includes it; if you see this notice in Docker, you're on an old image, so [update StashiX](/docs/get-started/installation/#update).

---

## Forcing a rescan

A normal scan skips files whose path and modification time are unchanged. To re-parse everything regardless:

1. Go to **Admin → Libraries**
2. Click the **⋯** menu next to a library
3. Choose **Force rescan**

You can also trigger a rescan on a single series from the series detail page.
