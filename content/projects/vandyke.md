---
author: "Martyn van Dijke"
title: "vanDyke"
date: 2026-12-12
tags: ["go", "htmx", "sqlite", "self-hosted"]
description: "The LANCo misspelling ledger — a modern, self-hosted rebuild of vandyke.thor.edu."
showTableOfContents: false
---

A modern, self-hosted rebuild of [vandyke.thor.edu](https://vandyke.thor.edu/): one self-contained Go binary with SQLite storage, a server-rendered HTMX interface, a JSON API and an admin ledger with local or OIDC login.

**What it does**

- Editorial paper-and-ink interface with light/dark themes, animated rows and keyboard/screen-reader support.
- Seeds all 78 unique entries from the original site (2017–2026) into SQLite on first start.
- Duplicate submissions collapse to their earliest entry; per-IP rate limiting keeps the ledger clean.
- Optional self-hosted Umami analytics. No JavaScript build step, no external services.

## Links

- [Source on GitHub](https://github.com/martynvdijke/vandyke)
