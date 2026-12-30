---
title: Install Navigation Program
description: A beginner-friendly ONS2 quick-start page covering installer download, graphical installation, and opening the Web Console.
---

# Install Navigation Program

> Run from your laptop (Windows, macOS, or Linux) to deploy **ONS2 v0.3.0** onto any Linux onboard computer (`arm64` or `amd64`) over LAN SSH.

<Figure
  src="/images/ons2/installer-topology-en.svg?v=4"
  alt="ONS2 one-click installer online and offline deployment topology"
  caption="The operator PC deploys to the onboard computer over LAN SSH; online mode pulls the image on the target, while offline mode streams it directly from the host."
  :n="1"
  :priority="true"
/>

## Step 1: Download Installer Wizard & Navigation Package

Open [Installer & Image Downloads](/en/downloads/odin-installer) first:

1. Download the **installer wizard** for your operator computer (Windows, macOS, or Linux).
2. If the robot onboard computer has internet access, the installer wizard alone is enough.
3. If the onboard computer cannot access the internet, also download the matching **Navigation Package (Offline)**.

## Step 2: Run the Installer Wizard

- **Windows**: Double-click the downloaded `.exe`; the installer wizard opens automatically in your browser (if SmartScreen appears, click **More info → Run anyway**).
- **macOS and Linux**: Make the file executable and run it in a terminal:

```bash
chmod +x ./odin-installer-*
./odin-installer-*
```

## Step 3: Follow the One-Click Graphical Install Video

<WikiVideo
  src="/videos/ons2/ons2-installer-walkthrough-en.mp4"
  poster="/videos/ons2/ons2-installer-walkthrough-en-poster.webp"
  title="One-click graphical install walkthrough"
  caption="Discover the device on LAN, run preflight checks, complete the 6-stage install, and verify hardware acceptance."
  duration="1:13"
/>

For wiring diagrams, preflight checks, offline details, or troubleshooting, see the [Detailed Navigation Installation](/en/tutorials/ons2-deploy-guide).
