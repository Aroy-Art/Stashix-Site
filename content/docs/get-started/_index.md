---
title: Get Started
seo_title: Get started with Stashix, a self-hosted comic server
description: What Stashix does, what it needs to run, and how to install it.
weight: 20
icon: fa-solid fa-rocket
menus:
  main:
    identifier: docs-get-started
    parent: docs
    weight: 20
    params:
      icon: fa-solid fa-rocket
---

Stashix is a self-hosted library for comics and ebooks. You point it at the
folders where your files already live, and it builds a browsable, searchable
shelf you can read from any browser on your network.

## What you get {#features}

- **Readers in the browser.** A page reader for comics and manga, and a text
  reader for ebooks with highlights, notes, bookmarks and read aloud. Your
  place is saved per user, so you can pick up on another device. See the
  [User Guide](/docs/user-guide/).
- **Reading apps and e-readers.** OPDS 1.2 and 2.0 catalogs, a KOReader sync
  server, and Kobo sync with books, progress and shelves. See
  [reading apps and sync](/docs/user-guide/reading-apps/).
- **Calibre libraries.** Point a library at a Calibre folder and it follows
  `metadata.db`. See [Calibre libraries](/docs/admin-guide/calibre/).
- **Collections** of books and whole series, in your own order, shared or
  private. See [Collections](/docs/user-guide/collections/).
- **A library that keeps itself up to date.** Stashix
  [watches your folders](/docs/admin-guide/scanner/how-it-works/#folder-watching)
  and imports new files a few seconds after they land.
- **Metadata from your files.** Series, issue numbers, creators and publishers
  come from `ComicInfo.xml`, `MetronInfo.xml`, sidecar files and filenames.
  See [how to organise your folders](/docs/admin-guide/scanner/file-structure/).
- **Search** across titles, series, publishers and collections that
  tolerates typos, finds books by ISBN, and looks inside EPUB and PDF books.
- **Accounts for the household.** Admin and user roles, per-library
  permissions and age-gates for younger readers.
- **Installable on your phone** as a progressive web app on Android.

Stashix reads `.cbz`, `.cbr`, `.cb7`, `.epub`, `.pdf`, `.mobi`, `.azw3`,
`.azw`, `.fb2` and `.fbz` files. Anything else in a library folder is ignored.
See [supported formats](/docs/admin-guide/scanner/how-it-works/#supported-formats).

## How it fits together {#overview}

Stashix runs as two containers: the Stashix server and a PostgreSQL database.
The default Compose file mounts your library folder read-write, so metadata
you edit can be saved back into your files. Covers, thumbnails and caches go
into a separate data volume.

```text
your library folder ◀─(read-write)─▶ stashix ◀──▶ postgres
                                        │
                                        ▼
                              browser · :4000
```

## Before you install {#requirements}

| You need | Details |
|---|---|
| Docker with Compose | Any host that runs Linux containers: a home server, a NAS or a VPS. |
| Your library on disk | One folder (or a parent of several) that holds your comics and ebooks. |
| A user ID that can use it | Stashix runs as `PUID`/`PGID` (default `1000`) and must be able to read the library folder, and write to it to save metadata. |
| Three random secrets | Generated with `openssl` during setup. See [Installation](/docs/get-started/installation/#secrets). |
| A modern browser | Any current desktop or mobile browser. |

PostgreSQL ships in the Compose file, so you don't need to install a database
yourself.

## Choose how to install {#install}

{{< cards >}}
{{< card title="Docker Compose" link="/docs/get-started/installation/" icon="fa-brands fa-docker" badge="Recommended" >}}
Copy `.env.example`, set your secrets and library path, then run
`docker compose up -d`. A setup wizard opens on first launch.
{{< /card >}}
{{< card title="From source" link="https://github.com/aroy-art/stashix#development" icon="fa-solid fa-code" >}}
For development. Needs Elixir 1.18+, Erlang/OTP 27+, PostgreSQL and a few
system tools (`vips`, `p7zip`, `unrar`, `pdfinfo`, `pdftoppm`).
{{< /card >}}
{{< /cards >}}

Once Stashix is running, open `http://<your-server>:4000`, create the admin
account, and add your first library.
