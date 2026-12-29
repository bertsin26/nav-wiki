---
title: Quick Install & Start
description: A beginner-friendly ONS2 quick-start page covering installer download, graphical installation, and opening the Web Console.
---

# Quick Install & Start

> This page keeps only the essential steps. No robotics, ROS, or Linux background is required — download, run, and follow the video in order.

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

For wiring diagrams, preflight checks, offline details, or troubleshooting, see the [Detailed Installation Guide](/en/tutorials/ons2-deploy-guide).

## Step 4: Open the Web Console After Installation (Video Coming Soon)

<div class="quickstart-video-placeholder">
  <div class="quickstart-video-placeholder__badge">Video coming soon</div>
  <div class="quickstart-video-placeholder__title">Walkthrough video coming soon: how to open the Web Console and start navigating after installation</div>
  <p>After the installer verification passes, open <code>http://&lt;onboard-computer-ip&gt;:18090</code> from any computer on the same LAN to enter the Web Console.</p>
</div>

Continue with the [Navigation Usage Guide](/en/tutorials/ons2-web-console) to learn patrol waypoints, voice commands, teleop takeover, and Emergency Stop.
