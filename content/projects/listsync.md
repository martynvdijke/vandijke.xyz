---
author: "Martyn van Dijke"
title: "ListSync"
date: 2026-12-12
tags: ["python", "seerr", "automation", "self-hosted"]
description: "Bridges your watchlists from IMDb, Trakt, Letterboxd, MDBList and StevenLu into Seerr."
showTableOfContents: false
---

ListSync bridges your watchlists from IMDb, Trakt, Letterboxd, MDBList and StevenLu with your media server infrastructure, automatically turning the things you want to watch into Seerr requests.

**What it does**

- Pluggable providers fetch lists from each supported service, handling web scraping where no API exists.
- Syncs new entries into Seerr through its API, keeping track of what was already requested in SQLite.
- Stores credentials encrypted and runs headless in Docker with a CLI for interactive use.
- Runs on a schedule so your watchlists and your library stay in step.

## Links

- [Source on GitHub](https://github.com/martynvdijke/listsync)
- [Architecture and how it works](https://github.com/martynvdijke/listsync/blob/main/docs/how-it-works.md)
