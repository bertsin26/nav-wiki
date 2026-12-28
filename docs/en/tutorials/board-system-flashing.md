---
title: Board OS Flashing Guide
description: Flashing guide for ONS2 onboard computers, covering image selection, entering flash mode, writing, and first-boot checks on NVIDIA Jetson Orin, Rockchip RK3588, x86 industrial PCs, and Raspberry Pi.
---

# Board OS Flashing Guide

> The goal is to bring the onboard computer to **Ubuntu 24.04**, then continue with the [ONS2 Deployment & Setup Guide](/en/tutorials/ons2-deploy-guide).

## Before You Start

ONS2 requires an onboard computer running `Ubuntu 24.04` with at least 2 GB of memory and 15 GB of free storage, on either `arm64` (aarch64) or `amd64` (x86_64). Pick the target system and flashing method from the table below.

| Board | Target system | Flashing method | Host-side tool |
| --- | --- | --- | --- |
| NVIDIA Jetson Orin | JetPack 7.2 (Jetson Linux r39.2, Ubuntu 24.04 root file system) | Recovery mode plus host flashing | Jetson ISO / SDK Manager / `flash.sh` |
| Rockchip RK3588 | Vendor-supplied Ubuntu image | Loader or Maskrom mode | RKDevTool (Windows) / `upgrade_tool` (Linux) |
| x86 industrial PCs and mini PCs | Official Ubuntu 24.04 LTS image | Bootable USB installer | Rufus / balenaEtcher / `dd` |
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

<Figure src="/images/ons2/wiring/flash-orin-nx-en.svg" alt="Jetson Orin NX carrier board PC flashing wiring diagram" caption="Jetson Orin NX carrier flashing wiring: connect the left Type-C port to the Ubuntu host and the right XT30 port to DC power." />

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

## Rockchip RK3588 / RK3576 Series

Rockchip images are supplied by the board vendor, and whether an Ubuntu 24.04 image exists depends on the board model. Do not deploy ONS2 on boards without a 24.04 image.

### Installing the driver and tool

1. Download RKDevTool, the driver assistant (DriverAssistant), and the system image from the vendor resource page, and extract each archive.
2. On first use, run `DriverInstall.exe` from the driver assistant, click **驱动安装**, and open `RKDevTool.exe` afterwards.

### Entering flash mode

1. Disconnect the board from power.
2. Connect the **OTG** port directly to the computer with a USB cable, without a hub.
3. Hold the **Recovery** or **Maskrom** button and then power on.
4. Release the button once the tool shows a device at the bottom of the window.

<StepCarousel
  :steps="[
    {
      tag: 'RK3588',
      title: 'RK3588 Board — PC Flashing Wiring',
      summary: 'Connect the right USB 2.0 OTG Type-C port directly to the PC with DC 12V power; hold the 3rd side RECOVERY key on power-up for LOADER mode (or on-board MASKROM for force recovery).',
      image: '/images/ons2/wiring/flash-rk3588-en.svg',
      alt: 'RK3588 board PC flashing wiring diagram'
    },
    {
      tag: 'RK3576',
      title: 'RK3576 Board — PC Flashing Wiring',
      summary: 'Connect the top USB 3.0 OTG Type-C port directly to the PC with DC 12V power; hold the 3rd side RECOVERY key on power-up for LOADER mode (MASKROM key is on the back of the PCB).',
      image: '/images/ons2/wiring/flash-rk3576-en.svg',
      alt: 'RK3576 board PC flashing wiring diagram'
    }
  ]"
/>

> **Flashing sequence**: 1) With power off, hold the **RECOVERY key** (use **MASKROM** if the system is bricked) → 2) Connect the **USB-C data cable** directly to the PC (no hub, no charge-only cable) and plug in **DC 12V power** → 3) Release once the tool reports a **LOADER / MASKROM device**, then flash the image.

What the status line means:

| Status line | Available operations |
| --- | --- |
| 发现一个 LOADER 设备 | Flash partition images or upgrade firmware directly |
| 发现一个 MASKROM 设备 | Upgrade firmware directly; load Boot first before writing single partitions, erasing, or switching storage |
| 发现多个设备 | Select the target board in the device list at the bottom right |
| 没有发现设备 | Check the driver, cabling, and power-on sequence |

### Full firmware upgrade

A first-time install uses the vendor `update.img`:

1. Open the **升级固件** tab, click **固件**, and select the extracted `update.img`.
2. Wait for the tool to read the firmware, then check the file path, chip information, and board model.
3. Confirm the device is in MASKROM or LOADER mode.
4. Click **升级** and wait for the log to report **下载固件成功**. Keep power and USB connected throughout.

### Loading Boot

In MASKROM mode, the board must run the upgrade code in memory before you can write single partitions, erase, or switch storage:

1. Open the **下载镜像** tab and clear every row.
2. Double-click the **名字** cell of the first row and choose `LoaderToDDR` from the drop-down list.
3. Click **…** on that row and select the matching Loader file, for example `MiniLoaderAll.bin`.
4. Select only the `LoaderToDDR` row and click **执行**. Once the log reports a successful Boot download, clear the row before continuing.

Boot is loaded into memory only and is not written to storage, so it must be reloaded after a power cycle.

### Linux hosts

On a Linux host you can use the vendor `upgrade_tool` command-line tool. The command-line mode cannot select a Maskrom device, and the parameters and full-image workflow follow the board vendor documentation.

## x86 Industrial PCs and Mini PCs

### Creating a bootable USB stick

Download the Ubuntu 24.04 LTS image from the Ubuntu website and prepare a USB stick of 8 GB or larger. Creating the installer overwrites everything on the stick.

| Host system | Tool | Key steps |
| --- | --- | --- |
| Windows | Rufus | Set Partitioning scheme to GPT and Target system to UEFI (non CSM); confirm **Write in ISO Image mode** when the ISOHybrid dialog appears |
| macOS | balenaEtcher | Flash from file → Select target → Flash! |
| Linux | Disks / Startup Disk Creator | Select the USB stick in Disks → Drive Options → Restore Disk Image… |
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

<Figure src="/images/ons2/wiring/flash-nuc-en.svg" alt="NUC mini PC Ubuntu 24.04 USB installation wiring diagram" caption="NUC mini PC USB installation wiring: connect rear DC power, HDMI display, Ethernet, and bootable USB stick, plus front keyboard/mouse." />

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

## Post-Flash Checks

1. Log in and confirm the distribution and architecture:

   ```bash
   cat /etc/os-release
   uname -m
   ```

   The distribution should be 24.04 and the architecture `aarch64` or `x86_64`.

2. On Jetson, confirm the Jetson Linux release:

   ```bash
   cat /etc/nv_tegra_release
   ```

3. Confirm that networking and remote access work by logging in over SSH from your operating computer, and note the IP address.
4. Check that free storage and memory meet the ONS2 requirements:

   ```bash
   df -h
   free -h
   ```

5. Once these checks pass, continue with the [ONS2 Deployment & Setup Guide](/en/tutorials/ons2-deploy-guide).

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Host does not detect the device | Swap the cable and USB port; confirm the device is in recovery, Loader, or Maskrom mode; confirm the driver is installed on Windows; run `lsusb` on Jetson |
| Flashing interrupted by power loss | Re-enter flash mode and flash again; check power and cable stability |
| Device does not boot after flashing | Confirm the image matches the board and storage medium; on Rockchip boards check that boot switches are restored to normal; on x86 check the UEFI boot order |
| System is not Ubuntu 24.04 | JetPack 6.x was used on Jetson, or Raspberry Pi OS was used on Raspberry Pi; pick the correct image and flash again |
| Not enough storage | ONS2 needs at least 15 GB of free space; repartition or use a larger medium |
| Writing or verification keeps failing | Change the card reader, USB port, or medium; counterfeit cards fail verification repeatedly |

## References

- [Jetson Orin Nano Developer Kit User Guide — BSP Setup](https://docs.nvidia.com/jetson/orin-nano-devkit/user-guide/latest/setup_bsp.html)
- [NVIDIA Jetson Linux Developer Guide — Flashing Support](https://docs.nvidia.com/jetson/archives/r39.2.1/DeveloperGuide/SD/FlashingSupport.html)
- [NVIDIA JetPack SDK Downloads and Notes](https://developer.nvidia.com/embedded/jetpack/downloads)
- [ArmSoM — RKDevTool manual](https://docs.armsom.org/zh/getting-start/rkdevtool)
- [Ubuntu — Create a bootable USB stick](https://ubuntu.com/desktop/docs/en/latest/how-to/create-a-bootable-usb-stick/)
- [Raspberry Pi Documentation — Raspberry Pi Imager](https://www.raspberrypi.com/documentation/computers/imager.html)
