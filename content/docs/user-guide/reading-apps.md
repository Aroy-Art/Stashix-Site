---
title: Reading Apps and Sync
linkTitle: Reading apps & sync
seo_title: Read Stashix on KOReader, Kobo and OPDS apps
description: Connect OPDS reading apps, KOReader and Kobo eReaders to Stashix, and keep your reading position in step across all of them.
weight: 20
---

Stashix is more than a browser reader. Reading apps and e-readers can browse
your library, download books and sync your place:

| App or device | Browse and download | Reading position | Shelves |
|---|---|---|---|
| OPDS apps (Panels, Chunky …) | OPDS 1.2 catalog | Apps that support it | Collections in the catalog |
| Readium apps (Thorium …) | OPDS 2.0 catalog | Yes | Collections in the catalog |
| KOReader | Through the OPDS catalog | Yes, both ways | — |
| Kobo eReader | Kobo sync | Yes, both ways | Collections as shelves, both ways |

Every app shares one reading position with the browser readers. Read a few
chapters on a Kobo, open the book in the browser, and it opens where the Kobo
left off.

## App passwords {#app-passwords}

Apps and devices never use your account password. Each signs in with your
**user name** and an **app password** of its own.

1. Open **Settings → Security** and find **App passwords**.
2. Under **New app password for**, give it a name, such as *KOReader on
   Kobo*, and choose **Create**.
3. **Copy the password now.** It is shown only once.

Make one per app or device. Each password shows when it was last used, and
**Revoke** signs out that app alone. The same panel lists the addresses you
need below, already filled in with your server's name.

> [!NOTE]
> Stashix builds these addresses from `PHX_HOST`. If they show the wrong
> host name, set `PHX_HOST` to the name your devices use to reach the server.
> See [Configuration](/docs/reference/configuration/#recommended).

## OPDS catalogs {#opds}

OPDS is the catalog format most reading apps understand. Stashix serves two
versions:

| Catalog | Address | For |
|---|---|---|
| OPDS 1.2 | `https://<your-server>/opds/v1.2/catalog` | Most apps, such as Panels, Chunky and KOReader |
| OPDS 2.0 | `https://<your-server>/opds/v2/catalog` | Apps built on Readium, such as Thorium |

Add the address as a catalog in your app and sign in with your user name and
an app password. The catalog has:

- **Libraries**, **series** and **all books**, limited to what you may read.
- **Collections**: your own and those shared with you.
- **Recently added** and **Continue reading** shelves.
- **Search**.
- **Page streaming**: comic apps can read pages one at a time without
  downloading the whole file.

A book with several formats lists its best one first. Apps that support OPDS
progression sync your reading position with Stashix.

## KOReader {#koreader}

KOReader syncs reading position with Stashix's built-in sync server.

1. In KOReader, open a book, then **Tools → Progress sync**.
2. Choose **Custom sync server** and enter
   `https://<your-server>/koreader`.
3. Choose **Login** and sign in with your user name and an app password.

Download books through the OPDS catalog (in KOReader's file browser, under
**OPDS catalog**) or copy them onto the device yourself; either way they sync.
Stashix recognises each book by KOReader's default **Binary** document
matching, so keep that setting.

> [!NOTE]
> App passwords made before KOReader sync was added don't work with
> KOReader. The App passwords panel marks them; make a new one.

## Kobo eReaders {#kobo}

A Kobo can sync with Stashix the way it syncs with the Kobo store: books,
reading position and shelves, over Wi-Fi.

1. [Make an app password](#app-passwords) for the Kobo. Under the new
   password, the panel shows a **For a Kobo** address, which looks like
   `https://<your-server>/kobo/<app password>`. Copy it.
2. Connect the Kobo to your computer by USB and open
   `.kobo/Kobo/Kobo eReader.conf` in a text editor. The `.kobo` folder is
   hidden on some systems.
3. Under `[OneStoreServices]`, change `api_endpoint` to the address you
   copied:

   ```ini
   [OneStoreServices]
   api_endpoint=https://<your-server>/kobo/<app password>
   ```

4. Eject the Kobo and choose **Sync** on it.

What the Kobo gets:

- **Every EPUB you may read and download.** Books go to the device as KEPUB,
  the Kobo's own flavour of EPUB; fixed-layout EPUBs go as they are. Each
  sync sends only what was added, changed or removed since the last one.
- **Your reading position**, both ways. Progress from the Kobo goes to
  Stashix, and progress from the browser or other apps goes to the Kobo on
  its next sync.
- **Your collections as shelves**, with the books the Kobo has. Making,
  renaming or filling a shelf on the Kobo changes the collection in Stashix.

Your Kobo account keeps working. Stashix passes the device's store calls on to
Kobo, so the shop, your wishlist and books you bought from Kobo still sync
alongside your Stashix books.

> [!WARNING]
> The app password is part of the Kobo address. Anyone who sees that address
> can sync your books, so treat it like a password. Revoking the app password
> cuts the Kobo off.

{{< details summary="Run Kobo sync without the Kobo store" >}}
An admin can stop Stashix passing calls on to Kobo by setting
`KOBO_PROXY=false`. The device then syncs only with Stashix: the Kobo shop
stays empty and books bought from Kobo don't sync. See
[Configuration](/docs/reference/configuration/#sync).
{{< /details >}}

To go back to the Kobo store, set `api_endpoint` back to
`https://storeapi.kobo.com`.
