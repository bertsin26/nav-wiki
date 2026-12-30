---
title: Board OS Flashing Guide
description: Flashing guide for ONS2 onboard computers, covering image selection, entering flash mode, writing, and first-boot checks on NVIDIA Jetson Orin, Rockchip RK3588, x86 industrial PCs, and Raspberry Pi.
---

# Board OS Flashing Guide

> The goal is to bring the onboard computer to **Ubuntu 24.04**, then continue with the [Detailed Navigation Installation](/en/tutorials/ons2-deploy-guide).

## Before You Start

ONS2 requires an onboard computer running `Ubuntu 24.04` with at least 2 GB of memory and 15 GB of free storage, on either `arm64` (aarch64) or `amd64` (x86_64). Pick the target system and flashing method from the table below.

| Board | Target system | Flashing method | Host-side tool |
| --- | --- | --- | --- |
| NVIDIA Jetson Orin | JetPack 7.2 (Jetson Linux r39.2, Ubuntu 24.04 root file system) | Recovery mode plus host flashing | Jetson ISO, SDK Manager, or `flash.sh` |
| Rockchip RK3588 and RK3576 | Board-matched Ubuntu 24.04 image (`update-*.img` or Armbian `.img`) | USB OTG to eMMC or card reader to TF card | `RKDevTool` (Windows), `upgrade_tool` (Linux), or `balenaEtcher` |
| x86 industrial PCs and mini PCs | Official Ubuntu 24.04 LTS image | Bootable USB installer | Rufus, balenaEtcher, or `dd` |
| Raspberry Pi and other ARM boards | Ubuntu 24.04 arm64 image | Write to boot media | Raspberry Pi Imager |

General preparation:

- Flashing erases everything on the target medium. Back up any files you need to keep.
- Use images published by the board vendor or the official project, and verify the checksum (SHA-256) after downloading.
- Use a stable power supply. Do not power off or unplug cables while writing and verifying.
- Prepare a display and keyboard, or a USB-to-TTL serial cable, for first boot and troubleshooting.

::: warning The image must match the board
Images are not interchangeable across boards. On Rockchip and other ARM boards, the image and Loader file are tied to the board model and memory configuration; mixing them can leave the device unbootable.
:::

## NVIDIA Jetson Orin Series

### Choosing a JetPack release

The system version on Jetson is determined by JetPack, and the two generations ship different root file systems:

| JetPack | Jetson Linux | Kernel | Root file system | Meets ONS2 |
| --- | --- | --- | --- | --- |
| 7.2.x | r39.2.x | 6.8 | Ubuntu 24.04 | Yes |
| 6.2 | r36.4.x | 5.15 | Ubuntu 22.04 | No |

The authoritative version list is [NVIDIA JetPack SDK Downloads and Notes](https://developer.nvidia.com/embedded/jetpack/downloads).

### Three installation options

| Option | Host requirement | Best for |
| --- | --- | --- |
| Jetson ISO | Windows, macOS, or Linux to create the installation USB | First-time setup on JetPack 7.2 and later without an Ubuntu host |
| SDK Manager | Ubuntu 20.04 or 22.04 x86_64 host | Guided flashing, device recovery, or installing JetPack components |
| Flash script | Ubuntu x86_64 host | Automation and advanced flashing |

### Entering Force Recovery Mode

Flashing from a host requires Force Recovery Mode:

1. Power off the device.
2. Hold the Force Recovery button. On the Jetson Orin Nano Developer Kit you can instead short **pin 9 and pin 10** of the `J14` header with a jumper or a metal paper clip. Some carrier boards require holding **RECOVERY** and then pressing **RESET**.
3. Connect power, and release the button once the host detects the device.
4. Run `lsusb` on the Ubuntu host and confirm an NVIDIA USB device is present before flashing.

<Figure src="/images/ons2/wiring/flash-orin-nx-en.svg?v=2" alt="Jetson Orin NX carrier board PC flashing wiring diagram" caption="Jetson Orin NX carrier flashing wiring: connect the left Type-C port to the Ubuntu host and the right XT30 port to DC power." />

> **Flashing sequence**: 1) With power off, connect the left **USB-C flashing cable** → 2) Hold the middle-left **REC key** while connecting the right **XT30 power** → 3) Hold for ~3 s and release, then run `lsusb` on the host to verify the NVIDIA device before flashing.

### Using SDK Manager

Install and launch it on an Ubuntu 22.04 host:

```bash
wget https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2204/x86_64/cuda-keyring_1.1-1_all.deb
sudo dpkg -i cuda-keyring_1.1-1_all.deb
sudo apt-get update
sudo apt-get -y install sdkmanager
sdkmanager
```

Flashing flow:

1. Log in to SDK Manager with an NVIDIA Developer account.
2. Connect the device USB-C port to the host, power on in Force Recovery Mode, and select the device model.
3. Clear **Host Machine** so only the Jetson target remains selected.
4. Keep only **Jetson Linux** selected when flashing the BSP alone, accept the licence terms, and enter the host `sudo` password.
5. Wait for the download and image generation to finish.
6. Select **Runtime** for **OEM Configuration**, choose **NVMe** or **SD Card** as storage, and click **Flash**.
7. Remove the `J14` jumper after flashing, power cycle the device, and complete `oem-config`.

### Using the flash script

```bash
sudo tools/l4t_flash_prerequisites.sh
sudo ./flash.sh <board> mmcblk0p1
```

Valid `<board>` values are listed in the **Jetson Modules and Configurations** table of the Jetson Linux Developer Guide, for example `jetson-agx-orin-devkit`. A script that detects the carrier board automatically is also available:

```bash
sudo ./nvsdkmanager_flash.sh --storage nvme0n1p1
```

`--storage` accepts `nvme0n1p1`, `sda1`, `mmcblk0p1` and similar values, depending on the target storage.

::: warning Firmware prerequisite for JetPack 7.2
JetPack 7.2 and later installations on the Jetson Orin Nano Developer Kit require JetPack 6.x-generation Jetson UEFI/QSPI firmware. Kits that still carry older factory firmware must complete the JetPack 6.x update path before booting a JetPack 7.2 image.
:::

The default power mode on JetPack 6.2 and above is typically 25W. To enable maximum performance, open the power mode menu in the Ubuntu desktop top bar and choose **MAXN SUPER**.

## Rockchip RK3588 and RK3576 Series

Rockchip images are supplied by the board vendor, and the required tool depends on both your host OS (Windows vs. Linux) and the image format. Follow the 4 steps below in order to avoid the most common pitfalls.

### Step 1: Verify Board Model, Image Type, and TF Card

1. **Match the SoC and OS version**: An `RK3588` board only boots `rk3588` images, and an `RK3576` board only boots `rk3576` images — **never cross-flash across SoCs**. Confirm the target OS is **Ubuntu 24.04** (`ubuntu2404` or `noble`).
2. **Distinguish the two common image formats** (identifiable from the filename):

| Image format | Typical filename | Target medium & tool |
| --- | --- | --- |
| **Rockchip unified firmware** | `update-<soc>-<board>-ubuntu2404-*.img` | Flash to onboard **eMMC** over USB (`RKDevTool` Upgrade Firmware on Windows, or `upgrade_tool uf` on Linux) |
| **Raw disk image (e.g., Armbian)** | `Armbian-*-noble-*.img` (GPT partition table) | Write to a **TF boot card** via a PC card reader (`balenaEtcher` or `dd`), or write to eMMC at address `0x0` over USB (requires matching `MiniLoaderAll*.bin`) |

::: warning Put the TF card in the right place
- **When flashing onboard eMMC over USB**: **Remove any TF card from the board first** so it cannot hijack boot order after reboot.
- **When creating a TF boot card**: Insert the TF card into a **USB card reader on your computer** (not into the development board) so the host OS sees the block device.
:::

### Step 2: Download the Flashing Tool for Your Host OS

Vendor packages such as `RKDevTool_Win_X64` only run on Windows. **Linux (Ubuntu) hosts cannot run `.exe` tools, but need no driver installation** — use Rockchip's official Linux CLI tool `upgrade_tool` directly:

- **Linux (Ubuntu) host**: Download and extract `upgrade_tool` (no USB driver needed):

  ```bash
  wget https://dl.radxa.com/rock/tools/linux/upgrade_tool_v2.30_for_linux.zip
  unzip upgrade_tool_v2.30_for_linux.zip
  cd upgrade_tool_v2.30_for_linux
  chmod +x upgrade_tool
  ```

- **Windows host**: Download `DriverAssitant` and `RKDevTool` from your board vendor's resource page and extract both; on first use run `DriverInstall.exe` → click **Install Driver**, then open `RKDevTool.exe`.

### Step 3: Put the Board into Flash Mode (Buttons & Check)

Connect the board's **USB OTG Type-C port** directly to your PC with a data-capable USB cable (no hub, no charge-only cable), then enter flash mode using either method:

- **From power-off (recommended)**: Unplug DC 12V → hold the **RECOVERY** button (use **MASKROM** for unbricking) → plug in DC 12V → hold for ~3 s until detected, then release.
- **While powered on**: With USB OTG and DC 12V connected → hold **RECOVERY** (or **MASKROM**) continuously → briefly press **RESET** → hold for 2–3 s until detected, then release.

::: tip Cooling fan stopping or blank screen in flash mode is normal
In LOADER or MASKROM mode, the board only runs low-level boot code without Linux PWM fan control or HDMI output. **The cooling fan stopping and screen staying blank is completely expected** — verify detection with `lsusb` below.
:::

<StepCarousel
  :steps="[
    {
      tag: 'RK3588',
      title: 'RK3588 Board — PC Flashing Wiring',
      summary: 'Connect the right USB 2.0 OTG Type-C port directly to the PC with DC 12V power; hold the 3rd side RECOVERY key on power-up (or tap RESET while holding) for LOADER mode, or MASKROM on PCB for force recovery.',
      image: '/images/ons2/wiring/flash-rk3588-en.svg?v=2',
      alt: 'RK3588 board PC flashing wiring diagram'
    },
    {
      tag: 'RK3576',
      title: 'RK3576 Board — PC Flashing Wiring',
      summary: 'Connect the top USB 3.0 OTG Type-C port directly to the PC with DC 12V power; hold the 3rd side RECOVERY key on power-up (or tap RESET while holding) for LOADER mode (MASKROM key is on the back of the PCB).',
      image: '/images/ons2/wiring/flash-rk3576-en.svg?v=2',
      alt: 'RK3576 board PC flashing wiring diagram'
    }
  ]"
/>

> **Flashing sequence**: 1) Remove any TF card on the board (for eMMC flashing) and hold **RECOVERY** (use **MASKROM** if bricked) → 2) Connect the **OTG USB-C data cable** and apply **DC 12V power** (or briefly press **RESET** if already powered) → 3) Release once the host detects a **LOADER or MASKROM device**, then flash.

**How to verify flash mode succeeded:**

- **Linux host**: Run `lsusb` and `sudo ./upgrade_tool ld`:

  | `lsusb` ID | Meaning | Next action |
  | --- | --- | --- |
  | `2207:0006` | Board booted into **normal or ADB mode** (NOT flash mode) | Hold `RECOVERY` + briefly press `RESET` (or power-cycle while holding) |
  | `2207:350b` (RK3588) or `2207:350e` (RK3576) | **In LOADER or MASKROM flash mode** | Run `sudo ./upgrade_tool ld` and confirm `Mode=Loader` or `Mode=Maskrom` |
  | No `2207:*` device | Charge-only cable, wrong port, or missing DC 12V power | Swap to a data USB cable on the OTG port and verify DC 12V power |

- **Windows host**: Check the bottom status bar in `RKDevTool`:
  - **Found One LOADER Device**: Ready to upgrade full firmware or flash partitions;
  - **Found One MASKROM Device**: Ready to upgrade full firmware; load Boot (`LoaderToDDR`) first before erasing or writing individual partitions;
  - **No Devices Found**: Check `DriverInstall.exe`, USB cable, and button sequence.

### Step 4: Flash the Image (By Host OS & Image Format)

#### Option A · Linux Host Flashing to Onboard eMMC (`upgrade_tool`)

- **Unified `update-*.img` firmware (most common)**:

  ```bash
  # Optional: verify the file header is a valid Rockchip unified image (prints RKFW)
  head -c 4 /path/to/update-*.img; echo

  # 1. List devices (Ubuntu desktop users in plugdev usually need no sudo; add sudo if permission denied)
  ./upgrade_tool ld
  # Expected output: DevNo=1  Vid=0x2207,Pid=0x350b,...  Mode=Loader

  # 2. Flash to onboard eMMC (~2–3 min for a ~4 GB image; do not cut power or unplug USB)
  ./upgrade_tool uf /path/to/update-*.img
  ```

  Wait for `Download Image... (100%)`, **`Download Firmware Success`**, and **`Upgrade firmware ok.`**. **Do not cut power immediately** — give the board 1–2 minutes to auto-reboot and finish first-boot initialization (`lsusb` changes back from `2207:350b` to normal `2207:0006` and the fan/LEDs resume).

- **Raw disk image (e.g., Armbian `.img`) to eMMC** (requires matching `MiniLoaderAll*.bin` from the same image directory):

  ```bash
  sudo ./upgrade_tool db /path/to/MiniLoaderAll.bin   # Load Loader into RAM
  sudo ./upgrade_tool wl 0 /path/to/Armbian-*.img     # Write image from address 0x0
  sudo ./upgrade_tool rd                              # Reboot board
  ```

#### Option B · Windows Host Flashing to Onboard eMMC (`RKDevTool`)

- **Unified `update-*.img` firmware**: Open **Upgrade Firmware** → click **Firmware** to select the extracted `update-*.img` → verify chip/path → click **Upgrade** → wait for **Download Firmware Success**.
- **Raw disk image (e.g., Armbian `.img`)**: Open **Download Image** → right-click the table → **Load Config** and load the matching `.cfg` → assign `MiniLoaderAll*.bin` to `Loader` and `Armbian-*.img` to `Image` → **check `Write by Address`** → click **Run**.
- **Loading Boot in MASKROM mode** (before erasing or flashing single partitions): Clear all checkboxes on **Download Image** → double-click row 1 name and choose `LoaderToDDR` with the matching `MiniLoaderAll*.bin` → check only that row and click **Run** (RAM-only; reloads are needed after power cycling).

#### Option C · Creating a TF Boot Card (Raw `.img` such as Armbian only)

1. Insert a TF card (≥ 16 GB) into a **PC USB card reader** and write the extracted `.img` using **balenaEtcher** (Windows, macOS, or Linux) or `dd` on Linux.
2. **Important (clear conflicting eMMC U-Boot)**: If the onboard eMMC still contains factory Android or an older Linux image, its U-Boot may conflict with Armbian on the TF card and prevent booting. Enter flash mode and erase the eMMC first:
   - **Windows**: `RKDevTool → Advanced Function → EraseAll`;
   - **Linux**: `sudo ./upgrade_tool ef /path/to/MiniLoaderAll.bin`.
3. With power off, insert the TF card into the board slot and connect DC 12V power (first boot resizes the root filesystem and may take 3–5 minutes; do not cut power).

## x86 Industrial PCs and Mini PCs

### Creating a bootable USB stick

Download the Ubuntu 24.04 LTS image from the Ubuntu website and prepare a USB stick of 8 GB or larger. Creating the installer overwrites everything on the stick.

| Host system | Tool | Key steps |
| --- | --- | --- |
| Windows | Rufus | Set Partitioning scheme to GPT and Target system to UEFI (non CSM); confirm **Write in ISO Image mode** when the ISOHybrid dialog appears |
| macOS | balenaEtcher | Flash from file → Select target → Flash! |
| Linux | Disks or Startup Disk Creator | Select the USB stick in Disks → Drive Options → Restore Disk Image… |
| Linux command line | `dd` | Confirm the device name before writing |

Command-line example:

```bash
lsblk --scsi
sudo umount /dev/sdX*
sudo dd if=<image-path> of=/dev/sdX bs=4M conv=fsync status=progress
```

`of` must point at the USB device itself rather than a partition; a wrong device name can destroy the host system.

::: warning Avoid Ventoy 1.1.11
The Ubuntu documentation reports a known issue in Ventoy 1.1.11 that prevents Ubuntu from installing correctly. Use a different release or another tool.
:::

### Installing the system

1. Insert the bootable USB stick and reboot the machine.
2. Press the boot menu key at startup (usually `F12`) and choose the USB stick.
3. Follow the installer, preferring a minimal install with third-party drivers.

<Figure src="/images/ons2/wiring/flash-nuc-en.svg?v=2" alt="NUC mini PC Ubuntu 24.04 USB installation wiring diagram" caption="NUC mini PC USB installation wiring: connect rear DC power, HDMI display, Ethernet, and bootable USB stick, plus front keyboard/mouse." />

> **Installation sequence**: 1) Connect the **Ubuntu 24.04 boot USB**, **HDMI display**, keyboard/mouse, and **DC power** (Ethernet recommended) → 2) Press **F12** at boot to install from USB → 3) Remove the USB stick after installation, reboot, and enable SSH.

## Raspberry Pi and Other ARM Boards

### Choosing the system

ONS2 requires Ubuntu 24.04. Raspberry Pi OS is Debian-based and does not meet that prerequisite. Write an Ubuntu 24.04 arm64 image, either from the Imager operating system list or by downloading the image and using **使用自定义**.

### Using Raspberry Pi Imager

Imager walks through the **设备**, **操作系统**, **存储**, **自定义**, and **写入** tabs:

1. **设备**: select the Raspberry Pi model, which filters the operating system list.
2. **操作系统**: choose Ubuntu 24.04. To write an image already on your computer, pick **使用自定义** at the bottom of the list; `.img`, `.wic`, `.zip`, `.gz`, `.xz`, and `.zst` are accepted.
3. **存储**: select the target device. Keep **排除系统驱动器** enabled so the host disk cannot be erased by mistake.
4. **自定义**: preset the hostname, localisation, username and password, and Wi-Fi, and turn on **启用 SSH** under **远程访问**. Headless deployments must configure network and SSH here.
5. **写入**: review the summary, click **写入**, and confirm with **我已了解，擦除并写入** in the warning dialog.
6. Wait for writing and verification to finish. Verification confirms the image on the medium matches the original, and skipping it is not recommended.

### Batch writing from the command line

```bash
sudo rpi-imager --cli --sha256 <hash> <image> <device>
```

The command-line mode does not ask for confirmation before erasing the device, so check `<device>` before running it.

### Other ARM boards

The principle is the same: use the vendor-supplied Ubuntu 24.04 arm64 image and the matching flashing tool, and follow the board manual to enter flash mode. Do not deploy ONS2 on boards whose vendor provides no 24.04 image.

## Post-Flash Checks & Finding the Board IP

After first boot finishes, connect the board to your network, find its exact IP address, and verify system resources before launching the [Installer & Image Downloads](/en/downloads/odin-installer).

### 1. Connect to Network & Find the Exact IP (Headless Friendly)

On a busy LAN where the installer discovers many hosts, use one of the two methods below to identify your newly flashed board with zero guesswork:

- **Option A · Headless over USB via `adb` (Rockchip boards — fastest & exact)**:
  Keep the USB flashing cable plugged in after reboot (`lsusb` shows `2207:0006`) and use `adb` on your PC (Linux: `sudo apt install adb`) to connect Wi-Fi and read the IP without needing a monitor:

  ```bash
  # Confirm the newly flashed board is attached over USB
  adb devices

  # 1) If Ethernet is plugged into your router: read the assigned IPv4 directly
  adb shell "ip -br a"

  # 2) To connect Wi-Fi from the host PC: scan, connect, then read the IP
  adb shell "nmcli dev wifi list"
  adb shell "nmcli dev wifi connect '<SSID>' password '<Password>' ifname wlan0"
  adb shell "ip -br a"

  # 3) If Ethernet is wired directly to a PC NIC (no DHCP router): set a matching static IP
  # Add ipv4.never-default yes so Wi-Fi (wlan0) keeps internet routing if used together
  adb shell "nmcli con add type ethernet ifname end1 con-name direct ipv4.method manual ipv4.addresses <STATIC_IP>/24 ipv4.never-default yes"
  adb shell "nmcli con up direct"
  ```

- **Option B · With an HDMI display or serial console**:
  Open a terminal on the board and run:

  ```bash
  # Check wired or wireless IPv4 address (look for UP interfaces such as eth0 / end0 / end1 / wlan0)
  ip -br a

  # Connect to Wi-Fi via CLI if needed
  nmcli dev wifi list
  nmcli dev wifi connect "<SSID>" password "<Password>"
  ip -br a
  ```

- **Check username, default password & SSH port**:
  - **Find the username**: Run on the board (or over USB `adb`):

    ```bash
    # List login accounts on the board
    adb shell "grep -E ':/home/|:/root:' /etc/passwd"
    # Verify the account is in the sudo group
    adb shell "id <user>"
    ```

  - **Default password and resetting over USB**: Linux does not expose plaintext passwords; check the board manual for factory credentials (on many boards the default password matches the username, or uses what you set during first boot). If unknown on a Rockchip board, reset it directly over USB `adb`:

    ```bash
    adb shell "passwd <user>"
    ```

  - **Verify SSH port `22` is listening**: Run `ss -tlnp | grep :22` (or `adb shell "ss -tlnp | grep :22"`), test `ssh <user>@<board-ip>` from your PC, then enter the IP, username, and password in the [Installer & Image Downloads](/en/downloads/odin-installer).

### 2. Verify OS Release, Architecture & Resources

Log in (or run via `adb shell`) and verify:

1. Confirm OS release (**Ubuntu 24.04**) and architecture (`aarch64` or `x86_64`):

   ```bash
   cat /etc/os-release
   uname -m
   ```

2. On Jetson, confirm the Jetson Linux release:

   ```bash
   cat /etc/nv_tegra_release
   ```

3. Check available memory (≥ 2 GB) and free root storage (≥ 15 GB):

   ```bash
   df -h /
   free -h
   ```

4. Confirm the kernel supports Docker (`overlay` filesystem, `cgroup`, and cgroup v2 BPF) before running the installer:

   ```bash
   grep -E 'overlay|cgroup' /proc/filesystems || modprobe -n overlay
   zcat /proc/config.gz 2>/dev/null | grep -E 'CONFIG_(OVERLAY_FS|BPF_SYSCALL|CGROUP_BPF)='
   ```

   If `overlay` is absent, or `CONFIG_BPF_SYSCALL` or `CONFIG_CGROUP_BPF` is not `=y`, switch to a Docker+BPF-enabled image or flash a matching `boot.img` (see Troubleshooting below). If the vendor does not provide one, follow the [GitHub · AI-assisted kernel rebuild guide (copy-paste prompt + 5 guardrails)](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/04_arm_kernel_ai_rebuild.md) and let an AI assistant rebuild and verify the kernel.

5. Once these checks pass, continue with the [Detailed Navigation Installation](/en/tutorials/ons2-deploy-guide).

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Host does not detect the device | Swap the cable and USB port; confirm the device is in recovery, Loader, or Maskrom mode; confirm the driver is installed on Windows; check `lsusb` on Linux (`2207:0006` on Rockchip means normal boot mode — repeat `RECOVERY` + `RESET`) |
| Cooling fan stops or screen stays black in flash mode | Expected behavior: LOADER or MASKROM mode runs low-level boot code without fan or display output; confirm `2207:350b` (RK3588) or `2207:350e` (RK3576) in `lsusb` and proceed |
| `RKDevTool.exe` will not run on Linux | `RKDevTool` is Windows-only; on Linux no driver is needed — download and run Rockchip's `upgrade_tool` CLI instead |
| Board fails to boot from an Armbian TF card | Older factory U-Boot on onboard eMMC conflicts with Armbian; enter flash mode and erase eMMC (`EraseAll` or `upgrade_tool ef`) first |
| Installer fails: kernel missing `overlay` or cgroup BPF support | Run `sudo modprobe overlay`, then check `zcat /proc/config.gz \| grep -e OVERLAY_FS -e BPF_SYSCALL -e CGROUP_BPF`. If `CONFIG_OVERLAY_FS`, `CONFIG_BPF_SYSCALL`, or `CONFIG_CGROUP_BPF` is not `=y`, the vendor kernel stripped Docker or `BPF_CGROUP_DEVICE` support. **Do NOT run `apt install linux-generic` on Rockchip/ARM vendor-kernel boards** — switch to a Docker+BPF-enabled Ubuntu 24.04 image, or rebuild `boot.img` from the board SDK with `CONFIG_OVERLAY_FS=y`, `CONFIG_VETH=y`, `CONFIG_MEMCG=y`, `CONFIG_CGROUP_PIDS=y`, `CONFIG_IP_NF_FILTER=y`, `CONFIG_BPF_SYSCALL=y`, `CONFIG_CGROUP_BPF=y` and flash only the boot partition (`./upgrade_tool di -b boot.img && ./upgrade_tool rd`). If no ready-made image exists, follow the [AI-assisted kernel rebuild guide](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/04_arm_kernel_ai_rebuild.md) |
| Flashing interrupted by power loss | Re-enter flash mode and flash again; check power and cable stability |
| Device does not boot after flashing | Confirm the image matches the board and storage medium; on Rockchip boards check that boot switches are restored to normal; on x86 check the UEFI boot order |
| System is not Ubuntu 24.04 | JetPack 6.x was used on Jetson, or Raspberry Pi OS was used on Raspberry Pi; pick the correct image and flash again |
| Not enough storage | ONS2 needs at least 15 GB of free space; repartition or use a larger medium |
| Writing or verification keeps failing | Change the card reader, USB port, or medium; counterfeit cards fail verification repeatedly |

## References

- [Jetson Orin Nano Developer Kit User Guide — BSP Setup](https://docs.nvidia.com/jetson/orin-nano-devkit/user-guide/latest/setup_bsp.html)
- [NVIDIA Jetson Linux Developer Guide — Flashing Support](https://docs.nvidia.com/jetson/archives/r39.2.1/DeveloperGuide/SD/FlashingSupport.html)
- [NVIDIA JetPack SDK Downloads and Notes](https://developer.nvidia.com/embedded/jetpack/downloads)
- [Rockchip Open Source — Linux `upgrade_tool` documentation](https://opensource.rock-chips.com/wiki_Upgradetool)
- [Rockchip Linux flashing tools directory (`upgrade_tool` download)](https://dl.radxa.com/rock/tools/linux/)
- [ArmSoM — RKDevTool manual](https://docs.armsom.org/zh/getting-start/rkdevtool)
- [Ubuntu — Create a bootable USB stick](https://ubuntu.com/desktop/docs/en/latest/how-to/create-a-bootable-usb-stick/)
- [Raspberry Pi Documentation — Raspberry Pi Imager](https://www.raspberrypi.com/documentation/computers/imager.html)
