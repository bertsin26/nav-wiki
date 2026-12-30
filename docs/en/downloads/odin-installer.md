---
title: Installer & Image Downloads
description: Single-file graphical installer for Windows, macOS, and Linux, plus offline image package instructions.
---

# Installer & Image Downloads

## Download Installer Wizard

<InstallerDownloads />

## Download Navigation Package (Offline)

When the wizard reaches **Install Source & Chassis**, the default online installation requires the Linux onboard computer to access the internet and pull the navigation stack image itself. If the onboard computer cannot access the internet, download the matching `.tar.zst` image onto your **operator PC** first, then select **Offline Image (No Internet Required on Target)** in the wizard.

| Target architecture | Typical devices | Offline image package |
| --- | --- | --- |
| `arm64` | Jetson Orin, RK3588, RK3576, or Raspberry Pi | `odin-stack-0.3.0-arm64.tar.zst` |
| `amd64` | x86 NUC or industrial PC | `odin-stack-0.3.0-amd64.tar.zst` |

::: tip Download portal
Open the [Manifold Tech version management and download portal](https://version.manifoldtech.cn/download/ons2?lang=en), then download the `.tar.zst` package for the matching architecture from the ONS2 navigation stack image area. Direct offline archive links will be updated on this page shortly.
:::

<Figure
  src="/images/ons2/installer-offline-source.webp"
  alt="Offline image option in Install Source and Chassis"
  caption="After selecting the offline image option, drag or choose the downloaded navigation stack archive."
  :n="1"
/>

1. In **Install Source & Chassis**, switch to **Offline Image (No Internet Required on Target)**;
2. Drag and drop or select the downloaded `.tar.zst` file;
3. Click Start — the wizard streams the image over LAN SSH directly to the onboard computer and completes the deployment.
