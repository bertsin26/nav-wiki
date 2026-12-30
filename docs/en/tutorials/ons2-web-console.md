---
title: Navigation Usage Guide
description: Visual guide to the :18090 browser console with a walkthrough video, covering 3D point-cloud viewing, patrol, voice commands, teleop takeover, theme switching, and embedded tuning.
---

# Navigation Usage Guide

> Open `http://<robot-ip>:18090` from any LAN browser — supports zh/en switching and global Light/Dark themes.

## Walkthrough Video

<WikiVideo
  src="/videos/ons2/ons2-web-console-walkthrough-en.mp4"
  poster="/videos/ons2/ons2-web-console-walkthrough-en-poster.webp"
  title="ONS2 Web Console walkthrough"
  caption="3D point-cloud inspection, patrol execution, natural-language commands, teleop takeover, light theme, and embedded robot tuning."
  duration="1:56"
/>

## Usage Example

<WikiVideo
  src="/videos/ons2/ons2-web-console-usage-example.mp4"
  subtitleSrc="/videos/ons2/ons2-web-console-usage-example-en.vtt"
  subtitleLang="en"
  subtitleLabel="English"
  poster="/videos/ons2/ons2-web-console-usage-example-poster.webp"
  title="ONS2 Web Console usage example"
  caption="Loading the office map and route points on the Patrol tab, the robot driving along the planned path, camera view with virtual joystick takeover on the Teleop tab, and topics plus recording on the More tab."
  duration="1:29"
/>

## Main Viewport (:18090)

<HotspotImage
  src="/images/ons2/console-inspection-en.webp"
  alt="ONS2 Web Console layout"
  caption="The red Emergency Stop stays pinned in the top-right corner on every tab."
  :hotspots="[
    { id: 1, x: 24, y: 4, title: 'Version & Health', body: 'Displays v0.3.0 and robot connection health; click for details.' },
    { id: 2, x: 81, y: 4, title: 'Theme & Fullscreen', body: 'Global Light/Dark switch (syncs with Robot Tuner) plus fullscreen toggle.' },
    { id: 3, x: 94, y: 4, title: 'Emergency Stop', body: 'Top-priority safety latch: zeroes velocity immediately until manually released.' },
    { id: 4, x: 38, y: 50, title: '3D Point Cloud Viewport', body: 'Drag to orbit, scroll to zoom, right-drag to pan; click to add waypoints.' },
    { id: 5, x: 36, y: 95, title: 'Quick Dock', body: 'Switch Follow Robot, Top-Down View, or Go-To point in one tap.' },
    { id: 6, x: 85, y: 12, title: '4-Tab Workspace', body: 'Switch between Patrol, Teleop, Command, and More.' }
  ]"
/>

## Other Views Preview

<StepCarousel
  :steps="[
    {
      tag: 'Command',
      title: 'Natural Language & Voice Tasks',
      summary: 'Send voice or text commands to navigate named places with live progress feedback.',
      image: '/images/ons2/console-command-en.webp',
      alt: 'Command tab'
    },
    {
      tag: 'Teleop',
      title: 'Virtual Joystick & Manual Takeover',
      summary: 'Low-speed manual control for tight passages or mapping runs.',
      image: '/images/ons2/console-teleop-en.webp',
      alt: 'Teleop tab'
    },
    {
      tag: 'More & Light Mode',
      title: 'Tools & Outdoor Light Theme',
      summary: 'Robot Tuner, map tools, rosbag recording, logs, diagnostics, and bright-light Light theme.',
      image: '/images/ons2/console-more-light-en.webp',
      alt: 'More tab in Light theme'
    },
    {
      tag: 'Robot Tuner',
      title: 'Embedded Robot Tuner Modal',
      summary: 'Follows console language and theme automatically; drag Odin1 to tune and save.',
      image: '/images/ons2/robot-tuner-en.webp',
      alt: 'Embedded Robot Tuner'
    }
  ]"
/>

## Diagnostics & Patrol Troubleshooting

- **Explicit pause reasons**: When the planner or safety gate automatically pauses a patrol, the console status directly shows the concrete reason and remediation hint — for example, area unscanned, target occupied, too close to target, target/body height mismatch, or localization/odometry loss — so the root cause can be checked immediately.
- **Health Check profile verification**: A persistent Chassis Profile card at the top of **Diagnostics → Node Health** shows the active chassis type and dimensions, with amber/red warnings when default SW01 parameters are still in use, `robot_profile.yaml` changed without restarting the navigation stack, or no external node subscribes to `/cmd_vel` on a generic chassis.

## Quick Reference

| Task | Where |
| --- | --- |
| Upload map & start nav | Patrol → upload `.pcd` and `.bin` → select site → **Start Navigation** |
| Create looping patrol | Patrol → **Edit Route** → click 3D points → enable Loop & Save |
| Switch Light or Dark | Top bar **Light or Dark** button |
| Emergency stop | Top-right red **E-Stop** (clear hazards before releasing) |
| Logs & recording | **More → Logs, Diagnostics, or Recording** |

## Related Docs

- First-time install: [Detailed Navigation Installation](/en/tutorials/ons2-deploy-guide)
- Custom and third-party chassis integration: [New Chassis Adaptation Guide](/en/tutorials/ons2-chassis-adaptation)
- Next step — create `.pcd` & `.bin` maps for Mapped 3D Patrol: [Map Capture & Export Guide](/en/tutorials/ons2-map-guide)
- 5-OS graphical wizard: [Installer & Image Downloads](/en/downloads/odin-installer)
- Stack architecture: [Odin-Nav-Stack2 (v0.2)](/en/entries/odin-nav-stack2)
