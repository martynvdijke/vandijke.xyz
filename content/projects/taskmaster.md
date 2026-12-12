---
author: "Martyn van Dijke"
title: "Taskmaster"
date: 2026-12-12
tags: ["go", "self-hosted"]
description: "Track Taskmaster episode scores for people and teams, with leaderboards and a cumulative series."
showTableOfContents: false
---

A small Go server for running your own Taskmaster scoreboard: competitors and teams, episode-by-episode points, and leaderboards that update as you watch.

**What it does**

- People and named teams, with individual and team leaderboards.
- Episode and task scoring, including negative points; a team score also counts for each member.
- A cumulative per-episode series for every player, including those on zero.
- Atomic score entry, CSV import with per-line skip reporting, and a single-password admin.

## Links

- [Source on GitHub](https://github.com/martynvdijke/taskmaster)
