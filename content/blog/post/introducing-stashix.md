---
title: Introducing StashiX
description: A self-hosted library for your comics and ebooks, now with a home on the web.
date: 2026-11-04
tags: [announcement]
categories: [news]
---

StashiX is a self-hosted library for comics and ebooks. You point it at the
folders where your files already live, and it turns them into a shelf you can
browse, search and read from any browser on your network.

This site is its new home: documentation, guides and release notes in one
place.

## Why StashiX

Most collections start as a folder of `.cbz` or `.epub` files and grow into
something nobody can find their way around. StashiX keeps your files where
they are and builds a library on top of them:

- **Read in the browser.** A page reader for comics and manga, with a
  long-strip mode for webtoons, and a text reader for ebooks with highlights,
  notes, bookmarks and read aloud. Your place is saved per user.
- **Read on your devices.** Kobo eReaders and KOReader sync your place both
  ways, and OPDS reading apps can browse and download your library.
- **Calibre libraries.** Point StashiX at a Calibre library and it follows
  every change you make in Calibre.
- **Collections.** Gather books and whole series into your own ordered,
  shareable lists.
- **Folder watching.** Drop a file into a watched folder and it appears in the
  library a few seconds later.
- **Metadata from your files.** Series, issue numbers, creators and publishers
  come from `ComicInfo.xml`, `MetronInfo.xml`, sidecar files and filenames.
- **Series and issue matching.** StashiX identifies each series and issue
  against Metron, Comic Vine and the Grand Comics Database, and fills in
  credits, summaries, story arcs and more. Confident matches are applied on
  their own; anything unclear waits for you in a review queue.
- **Search** across titles, series, publishers and collections, and inside
  EPUB and PDF books.
- **Accounts for the household.** Admin and user roles, per-library
  permissions and age-gates.
- **Installable on your phone** as a progressive web app.

StashiX reads comics in `.cbz`, `.cbr` and `.cb7`, and books in `.epub`,
`.pdf`, `.mobi`, `.azw3`, `.azw`, `.fb2` and `.fbz`. Metadata you edit is saved
back to your files, or kept only in the database if you'd rather StashiX never
touch them.

## Try it

StashiX runs with Docker Compose next to a PostgreSQL database:

```bash
cp .env.example .env   # set secrets and LIBRARIES_PATH
docker compose up -d   # then open http://localhost:4000
```

A setup wizard runs on first launch. The
[installation guide](/docs/get-started/installation/) walks through every
step, and the [file structure guide](/docs/admin-guide/scanner/file-structure/)
shows how to lay out your folders so series group correctly.

## What's next

StashiX is early software, and every release adds to it: the
[release notes](/blog/release/) say what changed, and the
[roadmap](https://github.com/aroy-art/stashix#todo) what's planned. Follow
along, report bugs or ask questions on
[GitHub](https://github.com/aroy-art/stashix), and if you'd like to lend a
hand, here's [how you can help](/blog/post/how-to-help/).
StashiX is free and open source under the AGPL-3.0-or-later.
