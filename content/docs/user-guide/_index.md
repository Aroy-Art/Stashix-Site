---
title: User Guide
description: Read comics and ebooks in StashiX, gather them into collections, and sync your place with KOReader, Kobo and OPDS reading apps.
weight: 22
icon: fa-solid fa-book-open-reader
menus:
  main:
    identifier: docs-user-guide
    parent: docs
    weight: 22
    params:
      icon: fa-solid fa-book-open-reader
---

Everything a reader does once an admin has set StashiX up: reading in the
browser, keeping collections, and reading on other devices.

## Two readers {#readers}

StashiX opens each book in the reader that suits it.

- **The page reader** is for comics and manga: `.cbz`, `.cbr`, `.cb7`, and
  EPUBs and PDFs that are made of page images. It has a webtoon (long-strip)
  mode, and you can mark regions of a page as highlights.
- **The text reader** is for ebooks: EPUB, PDF, MOBI, AZW3, AZW, FB2 and FBZ.
  Text reflows to the screen, and you can change the font size (or zoom with
  <kbd>Ctrl</kbd> + mouse wheel), follow links inside the book, and listen to
  it with **read aloud**.

StashiX decides which reader a file needs when it imports it, and detects
PDFs that hold text rather than scanned pages. If it gets a book wrong, set
**Reader** in the book's edit dialog to *Comic reader (pages)* or *Text
reader*.

A book with several formats, such as a Calibre book with both an EPUB and a
PDF, opens in its best format. Switch to another from the reader's **View**
menu.

## Highlights, notes and bookmarks {#annotations}

In the text reader, select text to highlight it or add a note, and bookmark
any page. In the page reader, draw a box around part of a page to highlight
it. Everything you mark is listed on the book's page and on the **Notes**
page, and only you can see it. See
[highlights, notes and bookmarks](notes/).

## Your place, everywhere {#progress}

Your place is saved per user as you read. It is the same place in the browser
and in your reading apps: start a book on your phone, carry on on a Kobo or
in KOReader, and the browser picks up where you left off. See
[reading apps and sync](reading-apps/).

To read without moving your place, choose **Read incognito**: no progress is
saved. See [read incognito](notes/#incognito).

## Comics and books {#library-kinds}

Each library holds either comics or books. With libraries of both kinds, a
**Comics / Books** switcher at the top of the sidebar picks which ones you
browse; the **All** view shows both, with each card marked by its kind.
Choose whether you see the switcher under **Settings → UI**.

## Downloads {#downloads}

Download a single issue or book, a whole series, or a
[collection](collections/) as a ZIP file from its page. An admin decides who
may download from each library; if you don't see a download button, you
don't have the right for that library.

## Settings worth knowing {#settings}

Under **Settings → UI**:

- **Language.** *Automatic* follows your browser. The choice is saved to your
  account, so it follows you to other devices. Dates and numbers follow the
  language too.
- **Data saver.** Stops StashiX loading things ahead of time, such as the
  next pages in the reader, covers on hover and series cover fans. Useful on
  slow or metered connections.
- **Collections on the home page** and **Collections in the sidebar.** Show
  your [collections](collections/) as a shelf on the home page (on by
  default) or as a list in the sidebar.

- [Notes & bookmarks](notes/): mark, name, find and export what you read.
- [Collections](collections/): gather books and series, in your own order.
- [Reading apps and sync](reading-apps/): OPDS, KOReader and Kobo.
{.cards}
