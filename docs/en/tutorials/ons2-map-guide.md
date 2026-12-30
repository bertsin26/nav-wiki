---
title: Map Capture & Export Guide
description: How to capture mapping data with Q9000, Odin1, or Odin1 Lite and export .pcd and .bin maps via MindCloudX AI (XAI) (recommended) or MindCloud Studio.
---

# Map Capture & Export Guide

> Fresh ONS2 installs default to **Mapless 3D Mode**. Whenever you are ready for repeatable waypoint patrol on a fixed site, upload a matching **`.pcd` (3D point-cloud map)** and **`.bin` (Odin relocalization map)** to switch to mapped navigation.

<Figure src="/images/ons2/map-pipeline-en.svg" alt="ONS2 map capture devices and post-processing software workflow" caption="Both capture devices (Q9000, Odin1, or Odin1 Lite) feed into either MindCloudX AI (recommended) or MindCloud Studio to export .pcd + .bin." :priority="true" />

## Choosing Capture Hardware & Processing Software

Map creation consists of two independent choices — **capture hardware** and **post-processing software**. Data from either device can be processed by either tool:

<div class="map-choice-table">

| Stage | Option | Notes & Best Fit | Preview |
| --- | --- | --- | --- |
| **Capture Device (Choose One)** | **Q9000 Scanner** | Recommended for large indoor/outdoor sites and high precision; outputs `.lx` projects | <img src="/images/ons2/Q9000.webp" alt="Q9000 scanner" class="map-choice-img" /> |
| **Capture Device (Choose One)** | **Odin1 or Odin1 Lite** | Capture directly using the onboard Odin sensor *(note: a standalone web-based Odin mapping mode is currently in development and will be documented once merged)* | <div class="map-choice-pair"><figure><img src="/images/ons2/O1.webp" alt="Odin1 sensor" /><figcaption>Odin1</figcaption></figure><figure><img src="/images/ons2/O1l.webp" alt="Odin1 Lite sensor" /><figcaption>Odin1 Lite</figcaption></figure></div> |
| **Processing Software (Choose One)** | **MindCloudX AI (XAI) Cloud (Recommended)** | Browser-based (<https://mindcloudx.ai/>), no local GPU required, 300 free daily login credits, direct `.pcd` + `.bin` download (can also export 3DGS or Mesh for simulation) | <img src="/images/ons2/XAI.webp" alt="MindCloudX AI web interface" class="map-choice-img map-choice-img--ui" /> |
| **Processing Software (Choose One)** | **MindCloud Studio (Local Offline Option)** | Desktop application for air-gapped or local-only sites (discrete GPU recommended) | <img src="/images/ons2/Studio.webp" alt="MindCloud Studio desktop interface" class="map-choice-img map-choice-img--ui" /> |

</div>

<div class="map-github-callout">
  <strong>Want click-by-click screenshots of the XAI and MindCloud Studio UI? See the full illustrated GitHub guide: <a href="https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/map-tutorial/map-tutorial.md" target="_blank" rel="noopener">Map Building &amp; Processing Guide (Q9000 &amp; Odin1)</a>.</strong>
</div>

## Step 1: Capture Raw Mapping Data (Q9000, Odin1, or Odin1 Lite)

### Option 1A · Capture with a Q9000 Scanner (Recommended for large sites)

1. Power on **Q9000**, connect via the **MindCloud Go** mobile app, and start scanning.
2. Walk smoothly at a steady pace covering every area the robot will traverse: **in addition to closing the loop back at the starting point, walk every path once in the forward direction and once in the reverse direction to capture bidirectional road/corridor features**; turn smoothly without sudden jerks.
3. Connect Q9000's rear USB-C port to your computer. Once mounted as USB storage, **copy the entire project folder (including `.lx` and `image/`) to your local disk first** before uploading or processing.

::: warning Copy to local disk before uploading
Large scan folders uploaded directly from the Q9000 USB drive can stall or drop if the scanner disconnects or loses battery. Always copy the full folder to your local drive first.
:::

### Option 1B · Capture with Odin1 or Odin1 Lite

> **Coming soon**: Our team is adding an easier web-based workflow for capturing and building maps directly with Odin1 or Odin1 Lite. Full step-by-step instructions will be added here once the feature is released.

## Step 2: Process & Export on MindCloudX AI (Recommended)

Open **MindCloudX AI (XAI)** in your browser: <https://mindcloudx.ai/>

1. **Sign in or register**: Click **Sign in or register** in the top-right corner (daily login grants 300 free credits, enough for a typical single-site map).
2. **Upload your local project**: Click **Train Now** → **+ Upload Dataset** → select the local project folder copied in Step 1 and wait for the upload progress indicator to finish.
3. **Create a Point Cloud training job**: Open the uploaded project → switch to the **Point Cloud** tab → click **+ Create Training** → keep default settings (**Dynamic Object Filtering** is enabled by default) → click **Start Training**.
   - If you also want to run this site inside **MT-Real2Sim**, create **3DGS** and **Mesh** jobs in the same project and export in Z-up metric coordinates.
4. **Download `.pcd` and `.bin`**: Once training finishes, open the project download menu and download both **`pcd(.pcd)`** and **`map(.bin)`** with matching base names.

## Alternative Software: MindCloud Studio (Local Offline Export)

For air-gapped sites or local-only workflows, use desktop **MindCloud Studio** (contact ManifoldTech support for installer & license):

1. Launch the app, click **File → New Project → Single Point Cloud Project**, and open `.lx` (Q9000) or `.olx` (Odin) from your local copy.
2. Enable **Loop Closure** and **Dynamic Object Filtering** (bundle adjustment can be skipped for faster turnaround).
3. Export both files:
   - **`.pcd`**: Right-click the point cloud in the project tree → **Save** → choose `PCD cloud (*.pcd)`.
   - **`.bin`**: Click **Industry Features → Navigation Map** in the top menu; the `.bin` file is saved under `export_map/`.

## Step 3: Upload to ONS2 Console & Relocalization Tips

Once you have `<site>.pcd` and `<site>.bin`:

1. Open `http://<robot-ip>:18090` on the **Patrol** tab and upload both `.pcd` and `.bin` (ONS2 v0.3.0 automatically builds the navigation base map — no manual CLI conversion needed).
2. Select your uploaded site (switching from the default Mapless 3D Mode) and click **Start Navigation**:
   - **Recommended starting pose**: Park within **~1 m and ±10°** of the original scan trajectory facing distinctive structure (corners, desks, racks — avoid staring closely at a blank white wall).
   - **Continuous matching**: If relocalization takes a few seconds, slowly nudging forward or rotating gently helps it lock on automatically.

> If you need manual `pcd_to_pgm.py` 2D slicing or GIMP cleanup for legacy workflows, see [Section 4 of the GitHub Map Guide](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/map-tutorial/map-tutorial.md).

## Further Reading (GitHub Docs)

This wiki covers the primary product workflow; for deep technical steps and full UI screenshots, jump straight to our public GitHub docs:

- **Full Map Building & Processing Guide (XAI, MindCloud Studio, `pcd_to_pgm.py`, or GIMP)**: [Odin-Nav-Stack2 · map-tutorial.md](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/map-tutorial/map-tutorial.md)
- **Q9000 + MindCloudX AI to MT-Real2Sim Scene Conversion**: [MT-Real2Sim-Tutorial · q9000-scanning-guide.md](https://github.com/ManifoldTechLtd/MT-Real2Sim-Tutorial/blob/master/docs/guides/q9000-scanning-guide.md)
- **Custom Robot Chassis Integration**: [New Chassis Adaptation Guide](/en/tutorials/ons2-chassis-adaptation) (GitHub reference: [03_integrate_your_robot.md](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/03_integrate_your_robot.md))
- **Upload maps & launch daily operation**: [Navigation Usage Guide](/en/tutorials/ons2-web-console)
