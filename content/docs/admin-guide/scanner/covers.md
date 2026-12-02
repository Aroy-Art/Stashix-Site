---
title: Covers
seo_title: "How StashiX finds covers: sidecar images, variants and series covers"
description: Which images StashiX uses as book and series covers, how file names are matched, which cover is main, and when changes show up.
weight: 30
---

StashiX shows a cover for every book and series. It takes them from images you put next to your files, and falls back to the cover inside the file. A book or series can have several covers; one of them is the **main cover** that is shown everywhere.

---

## Where covers come from

| Source | What it is | Shown in the lightbox as |
|---|---|---|
| **Sidecar image** | An image next to the book file, named like it | Cover N of M |
| **Calibre cover** | `cover.jpg` in a Calibre book folder (one with a `metadata.opf`) | Cover N of M |
| **From the file** | The first page of a comic archive, PDF or EPUB, or the cover picture a Kindle or FictionBook book carries | Cover N of M · from the file |
| **Series folder image** | `cover.*`, `folder.*` or `poster.*` in a series folder | Cover N of M |

Sidecar, Calibre and series folder images are read where they are; StashiX never copies or changes them. Only the cover taken from inside a file is saved, as a JPEG in the [thumbnail directory](/docs/reference/configuration/).

### Image formats

`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif` and `.gif`, in any letter case (`Cover.JPG` counts). A GIF shows its first frame. Other files in the folder are ignored. The Docker image reads AVIF out of the box; on your own install, libvips needs its HEIF module (on Alpine the `vips-heif` package).

---

## How book covers are matched

A sidecar image belongs to the book whose file name it shares, without the extension:

```
Saga 001.cbz
Saga 001.jpg          ← cover of Saga 001
Saga 001.png          ← also a cover of Saga 001
```

### Numbered covers

Add a separator and a number to give a book more covers, such as variant covers or a back cover:

| Separator | Example | Number |
|---|---|---|
| `-N` | `Saga 001-1.jpg` | 1 |
| `_N` | `Saga 001_2.png` | 2 |
| ` (N)` | `Saga 001 (3).webp` | 3 |
| `.N` | `Saga 001.4.jpg` | 4 |

These are **not** covers of `Saga 001`:

| File | Why |
|---|---|
| `Saga 001 2.jpg` | A plain space is not a separator: book names often end in a number already |
| `Saga 001-a.jpg`, `Saga 001-.jpg` | No number after the separator |
| `Saga 0012.jpg` | No separator |
| `Saga 001-1.jpg` when `Saga 001-1.cbz` exists | An image named exactly like another book belongs to that book |

The last rule also keeps `Saga 1.jpg` and `Saga 10.jpg` apart: each goes to the book with that exact name.

### Calibre book folders

A folder with a `metadata.opf` is a Calibre book folder: its `cover.jpg` is the cover of the book in it, not a series cover. It ranks just after an image named like the book. See [Calibre libraries](/docs/admin-guide/calibre/).

---

## How series covers are matched

In a series folder, images named `cover`, `folder` or `poster` (the names Kodi and Plex use) are series covers, with the same separators and numbers as book covers:

```
Saga (2012)/
├── cover.jpg          ← series cover
├── cover-2.jpg        ← second series cover
├── poster.png         ← third series cover
├── Saga 001.cbz
└── Saga 001.jpg       ← book cover, not a series cover
```

Names are matched in any letter case: `Folder.JPG` counts. A folder that holds a `metadata.opf` has no series covers (see above).

**Who sees them.** A series folder image is not rated, so it is shown only to people who may see every book in the series. Someone with an age limit that hides one of its books sees the cover of the first issue they may see instead, on the series page and on series cards alike, and the series covers list is empty for them.

Without any series folder image, a series uses the main cover of its first issue.

---

## Which cover is main

The main cover is the one on cards, on the book or series page, in [reading apps](/docs/user-guide/reading-apps/) and on a Kobo. StashiX picks it in this order:

1. The cover an admin chose (see [Choosing the main cover](#choosing-the-main-cover)).
2. An unnumbered image: for a book, `Saga 001.jpg` before Calibre's `cover.jpg`; for a series, `cover` before `folder` before `poster`. Two with the same name (`Saga 001.jpg`, `Saga 001.png`) go by file name.
3. The lowest numbered image (`-2` comes before `-10`). For a series, the name counts first: `cover-2` before `folder-1`.
4. The cover from inside the file. It is used only when there is no image at all.

The other covers are listed after the main one, in the same order, with the cover from the file last.

---

## Seeing every cover

On a book or series page with more than one cover, the cover shows a small **1/N** badge. Click it to open the lightbox, then move between covers with the arrow buttons, the ← → keys or a swipe. Each cover is captioned "Cover 2 of 4"; the one taken from the file says so.

### Choosing the main cover

In the lightbox, an admin gets a **⋯** menu next to the caption:

- **Use as main cover** makes that cover main. The choice survives rescans as long as the image exists.
- **Reset main cover** (on the chosen cover) goes back to the order above.

Deleting the chosen image also goes back to the order above. A choice made for a series only changes the series cover, not its books' covers.

---

## When changes show up

| You… | Picked up by |
|---|---|
| add, replace, rename or delete an image | [Folder watching](/docs/admin-guide/scanner/how-it-works/#folder-watching), about five seconds later |
| run **Scan** on a library | Series folder images, for every series. Book covers only for books whose own file changed |
| run **Rescan** on a book | That book's covers |
| run **Rescan** on a series | The series folder images, and the covers of books whose file changed |
| run a forced scan of a library or series | Everything |

Without folder watching, a new image next to an unchanged book waits for a rescan of that book or a forced scan.

A replaced image appears straight away: cover addresses carry a version that changes with the file, so browsers don't keep showing the old one. Kobo devices keep their own copy of a cover and may not notice a change.

---

## Cleaning up

Covers taken from inside files stay in the thumbnail directory as long as their book exists. Pictures there that no cover uses any more, such as copies of sidecar images made by older StashiX versions or covers of purged books, are listed under **Admin → Cleanup → Unused cover thumbnails**, where **Remove** deletes them. Files changed in the last ten minutes are left alone in case a scan is still saving them. Your library folders are never touched.

---

## For API clients

- `GET /api/books/{id}/cover` and `GET /api/series/{id}/cover` serve the main cover.
- `GET /api/books/{id}/covers` and `GET /api/series/{id}/covers` list every cover (`id`, `source`, `variant`, `main`, `pinned`, `blurhash`, `url`), main first.
- `GET …/covers/{cover_id}` serves one cover. Both image routes take `s=` (`sx`, `s`, `m`, `l`, `lg`, `xl`) or `w=` (a width in pixels).
- Admins can `PUT` or `DELETE …/covers/{cover_id}/pin` to choose or reset the main cover.

The full reference is at `/api/schema/ui` on your server.
