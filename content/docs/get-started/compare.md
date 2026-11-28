---
title: StashiX compared with Komga and Kavita
linkTitle: Compared with others
seo_title: StashiX vs Komga vs Kavita – self-hosted comic servers compared
description: How StashiX differs from Komga and Kavita in formats, metadata, reading apps, database and licence, to help you pick a self-hosted comic server.
weight: 30
# DRAFT: not built in production. Before publishing, resolve every TODO below,
# recheck the Komga and Kavita columns against their current docs (checked
# 2026-11-10), and remove `draft: true`.
draft: true
---

StashiX, [Komga](https://komga.org) and [Kavita](https://www.kavitareader.com)
are all free, open-source servers that turn a folder of comics into a library
you read in the browser. This page lists where they differ, so you can choose
the one that fits your collection. If you already run one of the others, see
[switching to StashiX](#switching).

## At a glance

| | StashiX | Komga | Kavita |
|---|---|---|---|
| Licence | AGPL-3.0-or-later | MIT | GPL-3.0 |
| Comic archives | CBZ, CBR, CB7 | CBZ, CBR | CBZ, CBR, CB7, ZIP, RAR |
| PDF | Yes, text and scanned | Yes | Yes |
| EPUB | Yes, including text books | Yes | Yes, including text books |
| MOBI, AZW3, FB2 | Yes | TODO | TODO |
| Calibre library | Follows `metadata.db` | TODO | TODO |
| Embedded metadata | ComicInfo.xml, MetronInfo.xml | ComicInfo.xml | ComicInfo.xml |
| Online metadata matching | Metron, Comic Vine, GCD | No (TODO: confirm) | Through paid Kavita+ |
| OPDS feed | v1.2 and v2 | v1 and v2 | Yes |
| Users and age limits | Roles, per-library access, age ratings | Per-library access, age and label restrictions | Roles, age restrictions, OIDC |
| E-reader sync | KOReader, Kobo | KOReader, Kobo | TODO |
| Database | PostgreSQL | TODO: confirm (embedded) | SQLite |
| Install | Docker Compose | Docker, JAR | Docker, native |

## Where StashiX is different

**Metadata matching built in.** StashiX identifies each series and issue
against Metron, Comic Vine and GCD and fills in credits, summaries and story
arcs. Matches it is unsure of wait in a review queue. It reads ComicInfo.xml
and MetronInfo.xml, and by default saves what it matches back into your files
as MetronInfo.xml, so the metadata survives a database reset. See
[how the scanner works](/docs/admin-guide/scanner/how-it-works/).

**PostgreSQL instead of an embedded database.** StashiX runs with its own
PostgreSQL container. That is one more service to run, but it handles large
libraries and concurrent users well. TODO: replace with the actual reason you
chose PostgreSQL.

**Calibre libraries.** StashiX can follow a Calibre library directly,
reading `metadata.db` on every change, with custom columns, notes and read
status. See [Calibre libraries](/docs/admin-guide/calibre/).

**CB7 support** (also in Kavita, not listed for Komga). 7-Zip archives
(`.cb7`) are read like `.cbz` and `.cbr`.

## Where the others are ahead

**Maturity.** Komga and Kavita have years of releases and large user bases.
StashiX hasn't reached version 1.0, and until then its database schema can
change between releases.

## Switching to StashiX {#switching}

StashiX reads your existing folders and does not need them reorganised; see
[file structure](/docs/admin-guide/scanner/file-structure/). ComicInfo.xml
files already in your archives are read on the first scan.

TODO: state whether reading progress, read lists or users can be imported from
Komga or Kavita. If they can't, say so.
