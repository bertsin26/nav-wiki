---
title: ONS2 One-Click Installer
description: Single-file graphical installer for Windows, macOS, and Linux with walkthrough video.
---

# ONS2 One-Click Installer

> Run from your laptop (Windows / macOS / Linux) to deploy **ONS2 v0.3.0** onto any onboard computer (RK3588 / Jetson / x86_64) over LAN SSH.

## Download for Your Platform

<InstallerDownloads />

## Walkthrough Video & Preview

<WikiVideo
  title="ONS2 One-Click Installer Walkthrough"
  duration="0:14"
  src="/videos/ons2/ons2-installer-walkthrough.mp4"
  webm="/videos/ons2/ons2-installer-walkthrough.webm"
  poster="/videos/ons2/ons2-installer-walkthrough-poster.webp"
  caption="LAN scan → ARM64/x64 preflight → 6-stage install → hardware verification PASS."
/>

<StepCarousel
  :steps="[
    {
      tag: 'Preflight',
      title: 'Auto-detects Architecture, Memory, Disk & Odin1 USB 3.0',
      summary: 'Clear blue arch banner distinguishes arm64 vs amd64 and auto-installs Docker if missing.',
      image: '/images/ons2/installer-connect.webp',
      alt: 'Installer preflight screen'
    },
    {
      tag: 'Install Progress',
      title: 'Live Stage Progress, Logs & Power-Off Guard',
      summary: 'Tracks all 6 stages and verifies :18090 Web Console and :18099 OTA Agent automatically.',
      image: '/images/ons2/installer-progress.webp',
      alt: 'Installer progress screen'
    }
  ]"
/>

## How to Run

- **Windows**: Double-click the `.exe` and follow the browser wizard (if SmartScreen appears, click **More info → Run anyway**).
- **macOS / Linux**: Make executable and launch:

```bash
chmod +x ./odin-installer-*
./odin-installer-*
```

> Next steps (visual tuning, maps & OTA): [ONS2 Deployment & Setup Guide](/en/tutorials/ons2-deploy-guide).
