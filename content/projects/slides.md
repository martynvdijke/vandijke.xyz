---
author: "Martyn van Dijke"
title: "Slides"
date: 2026-12-12
tags: ["go", "slidev", "typescript", "self-hosted"]
description: "A monorepo of Slidev decks with a Go backend for live audience questions and polls."
showTableOfContents: false
---

Slides hosts multiple [Slidev](https://sli.dev) decks from one monorepo, plus the Go server that powers live audience interaction inside those decks.

**What it does**

- Each deck lives in `decks/<name>/` as an npm workspace and builds independently.
- One Go binary serves the built decks, the audience app, the admin panel and a WebSocket API.
- Live audience Q&A, polls and feedback during a talk.
- Can also keep static decks on GitHub Pages and point them at a hosted backend.

## Links

- [Source on GitHub](https://github.com/martynvdijke/slides)
