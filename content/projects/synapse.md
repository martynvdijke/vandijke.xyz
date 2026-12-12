---
author: "Martyn van Dijke"
title: "Synapse"
date: 2026-12-12
tags: ["go", "uptime-kuma", "monitoring", "self-hosted"]
description: "Synchronises Docker Compose services and Nginx Proxy Manager hosts into Uptime Kuma."
showTableOfContents: false
---

Synapse keeps monitoring in sync with reality: it reads your Docker Compose files and Nginx Proxy Manager hosts, then creates and maintains the matching Uptime Kuma monitors.

**What it does**

- Parses docker-compose files to discover services and creates an HTTP monitor for each.
- Syncs Nginx Proxy Manager proxy hosts so every published domain is watched.
- Detects duplicates and shows which services are already monitored and their current status.
- Synchronises Authelia configuration for domain-level access control.

## Links

- [Source on GitHub](https://github.com/martynvdijke/synapse)
