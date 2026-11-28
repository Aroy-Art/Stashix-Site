---
title: Calibre Libraries
seo_title: Use a Calibre library with StashiX
description: Point a StashiX library at a Calibre library folder. Books, formats, covers, series, custom columns and notes follow Calibre on every change.
weight: 15
---

Keep managing your ebooks in [Calibre](https://calibre-ebook.com) and read
them with StashiX. A Calibre library in StashiX is filled from Calibre's
`metadata.db` instead of a folder scan, and it follows every change you make
in Calibre.

## Add a Calibre library {#add}

1. Make sure the Calibre library folder, the one that holds `metadata.db`,
   is inside the folder Compose mounts as `/libraries` (`LIBRARIES_PATH`; see
   [Configuration](/docs/reference/configuration/#required)).
2. In the setup wizard or under **Admin → Libraries**, add a library and pick
   that folder.
3. StashiX sees the `metadata.db` and ticks **Calibre library**. Leave it
   ticked and save.

The first sync imports every book with its metadata and cover. **Admin →
Libraries** shows its sync status, with **Sync now** and **Full resync**
(rewrite every book from Calibre, changed or not).

## What comes from Calibre {#fields}

| In Calibre | In StashiX |
|---|---|
| Books and their formats | One book with every format. It opens in the best one, and readers switch formats from the **View** menu. |
| Title, sort title, authors, publisher, tags, languages, rating, comments | The same fields on the book page |
| Series and series index | Series, in Calibre's order. Books without a series are standalone. |
| Identifiers (ISBN, Google, Amazon …) | Book ids, linked on the book page and found by search |
| Cover | The cover |
| Date added | Sort books by Calibre's added date |
| Custom columns | Shown on the book page and searchable |
| Author and series notes | Author bio and links, series summary |

Calibre owns these fields. They are read-only in StashiX's edit dialogs, and
every sync brings Calibre's value back. Change them in Calibre.

## Read status from Calibre {#read-status}

A Calibre library can feed one user's reading progress. Under **Admin →
Libraries**, open the library's settings and pick the **User**. StashiX then
takes how far Calibre's own viewer got, and optionally a **Column**:

- a **yes/no** column marks books as read;
- a **number** column sets how far, in percent.

Calibre only ever moves that user's progress forward, so reading further in
StashiX is never undone by a sync.

## How syncing works {#sync}

- **StashiX never writes into a Calibre library folder.** No metadata is
  written to its files, folder scans skip it, and automatic metadata matching
  leaves it alone.
- **It reads a copy.** On each change StashiX copies `metadata.db` into
  `CALIBRE_CACHE_DIR` (`DATA_DIR/cache/calibre`), checks the copy is
  complete, and reads that. Calibre (or rsync) can write the database at the
  same time without harm.
- **It follows changes.** StashiX watches `metadata.db` and syncs shortly
  after it changes, with a regular check as a fallback where file watching
  doesn't work, such as some network shares.
- **Only changes are written.** Each sync compares every book with what it
  had and updates only those that changed.

Files that Calibre lists but that aren't on disk, for example halfway through
an rsync, show up as missing on the **Health** page and come back on their
own once they arrive.

> [!NOTE]
> Writing edits from StashiX back into Calibre is planned, but not in this
> release. Until then, Calibre is where metadata is edited.

## Calibre folders in a normal library {#folder-libraries}

A plain books library, not marked as a Calibre library, still makes use of
Calibre's files:

- `metadata.opf` next to a book is read for its metadata, like a
  `ComicInfo.xml` sidecar.
- A Calibre `<Author>/<Title> (<id>)/` folder with an OPF becomes one book
  with all its formats, in the OPF's series, instead of the author folder
  becoming a series.
- EPUBs have their built-in metadata read too.

Use a Calibre library where you can: it also gets custom columns, notes and
read status, and follows Calibre without rescanning.
