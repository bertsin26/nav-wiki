---
title: ONS2 One-Click Installer
description: Single-file graphical installer for Windows, macOS, and Linux, plus offline image package instructions.
---

# ONS2 One-Click Installer

> Run from your laptop (Windows / macOS / Linux) to deploy **ONS2 v0.3.0** onto any Linux onboard computer (`arm64` / `amd64`) over LAN SSH.

<Figure
  src="/images/ons2/installer-topology-en.svg?v=4"
  alt="ONS2 one-click installer online and offline deployment topology"
  caption="The operator PC deploys to the onboard computer over LAN SSH; online mode pulls the image on the target, while offline mode streams it directly from the host."
  :n="1"
  :priority="true"
/>

## Download One-Click Installer Wizard

<InstallerDownloads />

## Download Offline Navigation Stack Image (For Offline Onboard Computers)

When the wizard reaches **Install Source & Chassis**, the default online installation requires the Linux onboard computer to access the internet and pull the navigation stack image itself. If the onboard computer cannot access the internet, download the matching `.tar.zst` image onto your **operator PC** first, then select **Offline Image (No Internet Required on Target)** in the wizard.

| Target architecture | Typical devices | Offline image package |
| --- | --- | --- |
| `arm64` | Jetson Orin / RK3588 / RK3576 / Raspberry Pi | `odin-stack-0.3.0-arm64.tar.zst` |
| `amd64` | x86 NUC / Industrial PC | `odin-stack-0.3.0-amd64.tar.zst` |

::: tip Download portal
Open the [Manifold Tech version management and download portal](https://version.manifoldtech.cn/download/ons2?lang=en), then download the `.tar.zst` package for the matching architecture from the ONS2 navigation stack image area. Direct offline archive links will be updated on this page shortly.
:::

<Figure
  src="/images/ons2/installer-offline-source.webp"
  alt="Offline image option in Install Source and Chassis"
  caption="After selecting the offline image option, drag or choose the downloaded navigation stack archive."
  :n="2"
/>

1. In **Install Source & Chassis**, switch to **Offline Image (No Internet Required on Target)**;
2. Drag or select the downloaded `.tar.zst` file (or paste its full local path to skip copying and speed up transfer);
3. Click Start — the wizard streams the image over LAN SSH directly to the onboard computer and completes the deployment.

## How to Run

- **Windows**: Double-click the `.exe` and follow the browser wizard (if SmartScreen appears, click **More info → Run anyway**).
- **macOS / Linux**: Make executable and launch:

```bash
chmod +x ./odin-installer-*
./odin-installer-*
```

> Full 1:15 walkthrough video, post-install tuning, maps, and OTA updates: [ONS2 Deployment & Setup Guide](/en/tutorials/ons2-deploy-guide).
