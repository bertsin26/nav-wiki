---
title: ONS2 One-Click Installer
---

# ONS2 One-Click Installer

Single-file cross-platform graphical deployment wizard for the Odin-Nav-Stack2 (ONS2) 3D navigation stack. Runs on the host computer with zero external dependencies, discovers the onboard computer, runs preflight diagnostics, deploys Docker with offline image or OTA support, and verifies hardware and services.

## Download Single-File Installers

Pick the binary that matches the host computer (laptop or workstation) you use to connect to the onboard computer:

<InstallerDownloads />

| Platform | Architecture | Filename | Size | Download |
| --- | --- | --- | --- | --- |
| Windows | x86_64 (`amd64`) | `odin-installer-windows-amd64.exe` | 6.8 MB | [Direct download](https://github.com/bertsin26/nav-wiki/releases/download/odin-installer-v1.0.0/odin-installer-windows-amd64.exe) |
| macOS (Apple Silicon) | `arm64` | `odin-installer-darwin-arm64` | 6.5 MB | [Direct download](https://github.com/bertsin26/nav-wiki/releases/download/odin-installer-v1.0.0/odin-installer-darwin-arm64) |
| macOS (Intel) | x86_64 (`amd64`) | `odin-installer-darwin-amd64` | 6.8 MB | [Direct download](https://github.com/bertsin26/nav-wiki/releases/download/odin-installer-v1.0.0/odin-installer-darwin-amd64) |
| Linux | x86_64 (`amd64`) | `odin-installer-linux-amd64` | 6.6 MB | [Direct download](https://github.com/bertsin26/nav-wiki/releases/download/odin-installer-v1.0.0/odin-installer-linux-amd64) |
| Linux | `arm64` | `odin-installer-linux-arm64` | 6.4 MB | [Direct download](https://github.com/bertsin26/nav-wiki/releases/download/odin-installer-v1.0.0/odin-installer-linux-arm64) |

## How to Launch

**Windows (x64)**

Double-click `odin-installer-windows-amd64.exe` (or run it from a terminal). It binds a free local port and opens the deployment wizard in your default browser automatically.

**macOS (Apple Silicon / Intel)**

Grant execute permission on first launch; if macOS Gatekeeper flags the unsigned binary, clear the quarantine attribute before running:

```bash
chmod +x ./odin-installer-darwin-arm64
xattr -d com.apple.quarantine ./odin-installer-darwin-arm64 2>/dev/null || true
./odin-installer-darwin-arm64
```

On Intel Macs, replace the filename with `odin-installer-darwin-amd64`.

**Linux (x64 / arm64)**

```bash
chmod +x ./odin-installer-linux-amd64
./odin-installer-linux-amd64
```

On ARM64 Linux hosts, replace the filename with `odin-installer-linux-arm64`. To pick a fixed port or skip auto-opening the browser, pass `--port 18088 --no-open`.

## Deployment Workflow & Capabilities

<div class="steps">

1. **Connect to the onboard computer**: Connect your host and onboard computer over Ethernet or the same LAN, then scan for SSH devices or enter the onboard IP and credentials.
2. **Preflight diagnostics & remediation**: Checks target architecture (RK3588 / RK3576 `arm64` and Intel NUC `amd64`), memory, disk space, kernel, networking, USB udev rules, and port conflicts, surfacing concrete remediation steps for any issue.
3. **One-click Docker deployment & image loading**: Installs base dependencies and Docker with multi-mirror failover (reusing a host-side reverse proxy automatically when the onboard computer lacks direct internet access), then loads an offline `.tar.zst` image archive or pulls from a signed OTA manifest.
4. **Post-install verification & Web Console**: Waits for both the Web Console (`:18090`) and Brain service (`:18091`) to come online, verifies Odin1 USB visibility and reboot persistence, and provides a direct button to open the onboard Web Console.

</div>

::: warning Do not power off during installation
While the wizard is installing dependencies, streaming images, and starting containers, **do not power off or reboot the onboard computer, disconnect the network cable, or close the browser tab**. Wait until Step 4 confirms all checks have passed.
:::

<Figure
  :n="1"
  src="/images/ons2/installer-connect.webp"
  alt="ONS2 One-Click Installer preflight diagnostics"
  caption="Preflight diagnostics view (UI shown in Chinese): detects target CPU architecture, recommends the matching archive, and validates hardware, USB 3.0 speed, and ports."
/>

<Figure
  :n="2"
  src="/images/ons2/installer-progress.webp"
  alt="ONS2 One-Click Installer live progress and power-off warning"
  caption="Installation progress view: keeps a prominent yellow 'Do not power off' banner on screen while tracking streaming transfer progress, 6 deployment steps, and live logs."
/>

## Verify Download Integrity

Download [SHA256SUMS.txt](https://github.com/bertsin26/nav-wiki/releases/download/odin-installer-v1.0.0/SHA256SUMS.txt) and verify the checksum locally:

```bash
# Linux
sha256sum -c SHA256SUMS.txt --ignore-missing

# macOS
shasum -a 256 -c SHA256SUMS.txt --ignore-missing
```

```powershell
# Windows (PowerShell)
Get-FileHash .\odin-installer-windows-amd64.exe -Algorithm SHA256
```

| Filename | SHA256 |
| --- | --- |
| `odin-installer-windows-amd64.exe` | `cd5757e12f5908456a9c57f5775db6bda5da57af1c25c30e4dd8eb0c7a33bb03` |
| `odin-installer-darwin-arm64` | `61a5d96655e6bdd1b223e7550440536d8dd2cd5f6598de009a1c8644f9f1f9d3` |
| `odin-installer-darwin-amd64` | `184164cb3beecd70859d2d034c83547941d4803a643237271a0bcc9305d21920` |
| `odin-installer-linux-amd64` | `186ace89e4c32cd7608e66f0af1c418f5c5cce5728077750133019415dd08a75` |
| `odin-installer-linux-arm64` | `90c062ca9f142a497795b1a18808a64f8e099ca22bafbd8f97590a9f98954cfc` |

## Related Pages

- [ONS2 Deployment & Setup Guide](../tutorials/ons2-deploy-guide.md)
- [ONS2 Web Console Guide](../tutorials/ons2-web-console.md)
- [Odin-Nav-Stack2 (ONS2) algorithm entry](../entries/odin-nav-stack2.md)
- [GitHub Release: odin-installer-v1.0.0](https://github.com/bertsin26/nav-wiki/releases/tag/odin-installer-v1.0.0)
