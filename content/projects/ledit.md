---
author: "Martyn van Dijke"
title: "LEDit"
date: 2026-12-12
tags: ["go", "led-matrix", "self-hosted"]
description: "An LED matrix display server that cycles through datasources and streams them to your panels."
showTableOfContents: false
---

LEDit is a self-hosted display server for LED matrix panels: it cycles through content from many datasources and streams each frame to the devices over WebSocket.

**What it does**

- Datasources for Sonarr, Radarr, Formula 1, weather, crypto, calendars, RSS feeds and more.
- Cycles scenes on a schedule and pushes them to LED matrix devices over WebSocket.
- Web UI to compose, preview and manage what appears on the panel.
- Single Go binary with SQLite, Gin and a Docker image.

## Links

- [Source on GitHub](https://github.com/martynvdijke/LEDit)
