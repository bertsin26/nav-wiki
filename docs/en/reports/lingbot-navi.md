---
title: LingBot-Navi partial evaluation with real robot
---

# LingBot-Navi partial evaluation with real robot

## TL;DR

**Overall reproduction assessment**
1. **This work demands high-quality scanning and mapping.** We asked a professional to scan the office with a Q9000. The resulting map (yu machine office fresh map.pcd, 4.1 GB, generated 2026-12-07 15:58:58, Q9000 project yhwoffice-20261207-144129, device q9000, device ID 0778) is still not good enough. The geometric accuracy of walls, furniture and object surfaces is insufficient, which directly affects the semantics and position accuracy of later language grounding.
2. **Object semantic recognition is not always right; human review is necessary.** After the second round of human review, the 15 language grounding queries came out as 6 correct, 4 wrong target, 3 missed, 1 off-position, 1 truly absent. The model returned 51 candidate instances in total, 29 of which passed the geometric self-check, but geometric plausibility does not mean semantic correctness. The paper itself also keeps a multi-view human review step.
3. **Image relocalization has half-meter-level error.** On the fixed memory, 40-frame single-block localization has position error median 0.766 m, p90 1.296 m, rotation error median 3.37°, p90 7.21°; 18-block multi-block memory has position error median 1.23 m, p90 5.03 m, rotation error median 9.84°, p90 78.19°. Two consecutive real-camera shots with the robot stationary also differ by about 0.40 m and 3.69°. Relocalization error directly drags routes and map markers off.
4. **When the map and relocalization are accurate enough, downstream navigation and exploration perform well.** On the fixed 30,856-point memory, 3 single-block exploration scenes have frontier direction cosine 0.91 to 0.99; the full 5-round exploration loop finally hits the reception desk with center error 0.156 m; all 6 route predictions pass the protocol check and hit the endpoint exactly, and the local planner in the 3DGS closed loop also executes to near the endpoint. These two parts are relatively easy once the inputs are reliable.
5. **The local planner** consists of a frozen Qwen3.5 vision encoder plus a lightweight planning head: its input is the current RGB image, current pose, local route window and historical keyframes; its output is the next 10 body-frame trajectory positions, 3-class action probabilities and arrival probability. The controller picks stop, forward, turn_left or turn_right from it and gives the forward distance and target heading; the official default is a short step of about 0.2 m per inference.

**Conclusion**: According to the four official core capabilities, language grounding and image localization are most affected by mapping quality; route prediction and frontier exploration are fairly stable when memory and localization are accurate. The main reproduction bottleneck is automatic mapping quality and single-frame image relocalization. Direct output speed.

## Main text

**Core reproduction and evaluation conclusions**

- **Positioning**: a spatial-memory-driven navigation system from Ant Lingbo Technology (Robbyant). Historical observations are encoded into 3D point-cloud memory blocks with language-aligned visual features; a single navigation large model handles image relocalization, fine-grained object finding, global route planning and frontier exploration together, then hands off to a lightweight local planner.
- **Scenes and benchmark**: the team scanned 1,550 real indoor places with a handheld multi-sensor device; 511 scenes are public (over 103,500 m² of traversable area). Cloud LiDAR-visual joint adjustment reconstructs a 3DGS color model, a triangle mesh and a 2D occupancy grid. The exact handheld capture hardware and the cloud mapping pipeline are not public.
- **Real-robot deployment**: the official website shows a 1× speed fully autonomous demo on the self-developed wheeled dual-arm humanoid Robbyant R2 (the chassis has a spherical 3D LiDAR and forward depth cameras); the on-device compute baseline is the 128 GB unified-memory NVIDIA Jetson Thor. All quantitative comparison tables in the paper are based on offline simulation evaluation; no real-robot statistical success rate is public.
- **Inference memory bar**: without 3DGS rendering, the original global model has about 15.03 GiB of resident weights; official TensorRT BF16 peak memory is 16.6 to 18.2 GiB (FP8 is 14.28 GiB), and the local planner only needs 0.66 to 0.93 GiB. On a 16 GB RTX 5080 we use lossless staged memory scheduling and run all 6 official demos reliably, with about 10.7 GiB net inference memory.

## 1. Project overview and overall architecture

LingBot-Navi is a scene-aware navigation system open-sourced by Ant Lingbo Technology in November 2026 (tech report arXiv 2611.35914), together with inference code, pretrained weights and 511 real indoor 3D scene datasets. It targets "repeated navigation tasks in the same building": the robot remembers the visual details and 3D positions seen along the way, and later tasks retrieve the memory and plan a route instead of exploring from scratch.

The system has two layers: a slow-thinking global navigation large model and a fast-executing local planner. The global model is built on Qwen3.5-4B, using routing-isolated LoRA adapters and a flow-matching trajectory head to combine spatial memory encoding, vision-language understanding and 3D path generation in one parameter framework; the local planner reuses the frozen vision encoder plus a lightweight self-attention planning head, and follows the global route from the current camera image and odometry pose.

<Figure
  src="/images/lingbot-navi/arch.webp"
  alt="LingBot-Navi scene-aware navigation Transformer architecture"
  caption="Scene-aware navigation Transformer architecture: spatial memory encoder, vision-language decoder and trajectory decoder."
/>

**Global navigation large model (Navigation Transformer)**

- Base Qwen3.5-4B (32 layers of hybrid linear attention and full attention), plus a spatial memory encoder and an 80-point flow-matching trajectory head.
- Input: locally reconstructed 3D visual memory blocks (4 cm voxel sampling, each point bound to 2560-dim visual features), the current camera image and natural language instructions.
- Output: target 3D center, recommended viewing pose, current-camera 6-DoF relocalization pose, 80 global 3D waypoints or exploration frontier coordinates.
- Multi-block memory: each trajectory segment keeps its own local frame; cross-block attention links them implicitly, with no prior global loop closure needed.

**Local planner and geometry reconstruction backbone**

- Lightweight local planner: a 32.7 MB planning head plus the frozen Qwen3.5 vision encoder; reads the real-time image, historical keyframes and a 4 m local route window, and outputs the next 10 body-frame trajectory steps and discrete actions.
- Streaming reconstruction model LingBot-Map: reconstructs monocular RGB video without depth into local geometry blocks with camera poses and depth; now at 2.0 (online context re-alignment suppresses long-sequence drift).
- On a real robot with a depth camera or stereo plus onboard odometry, metric depth and pose can come directly from those sensors instead of relying on monocular reconstruction.

## 2. Benchmark composition, scanning and 3D scene pipeline

### 2.1 Real scene scale

The team scanned 1,550 real indoor places on site and publicly released 511 (475 for training, 36 independent sites for evaluation), covering 103,522.67 m² of traversable indoor floor; median area per site is 167.02 m² and the largest is 1,242.99 m². The scenes come from commercial venues, public facilities, research exhibition halls, offices, industrial workshops and fitness/entertainment venues.

The 36 evaluation sites yielded 210,456 registered high-resolution color photos (median 5,785 per site, range 970 to 9,910), of which 199,917 fit 3DGS and 10,539 are held out to check novel-view rendering fidelity. The median evaluation site area is 196 m²; 13 exceed 250 m², and the largest mall floor is 853 m².

<Figure
  src="/images/lingbot-navi/fig02-dataset.webp"
  alt="LingBot-Navi dataset overview"
  caption="Figure 2: LingBot-Navi dataset overview — 511 real indoor scenes, traversable-area histogram, LiDAR trajectories and 3DGS renders."
/>

### 2.2 Field scanning and cloud reconstruction (disclosure check)

- **Capture**: a handheld multi-sensor rig walks the site and records LiDAR, IMU and high-resolution fisheye panoramas at the same time, then uploads them for cloud batch reconstruction. For example, the gym case in paper Figure 1 goes from the treadmill area to the training room in 41 minutes, all part of one global scan.
- **Cloud pipeline**: LiDAR + IMU SLAM gives a metric-scale initial trajectory and LiDAR point cloud; a segmentation model masks out the operator and passers-by; visual-LiDAR joint bundle adjustment optimizes globally consistent poses and point cloud; then a surface triangle mesh and a 0.15 m resolution 2D occupancy grid are extracted; finally a third-order spherical-harmonic 3DGS is trained with the geometric point cloud as prior.
- **3DGS details**: at training time points are sorted by radial distance from Gaussian center to camera optical center (different from gsplat's default camera-space Z sort), and the projection Jacobian at wide-angle pinhole edges is tightly constrained to reduce edge streaking and haze. The example demo.ply contains 24.629 million Gaussians in a single file (5.41 GiB).

**Disclosure boundary**: the paper, appendix, website and Hugging Face docs do not disclose the brand or model of the handheld capture device, and the cloud joint bundle adjustment, dynamic-object segmentation and 3DGS training pipeline are not open-sourced. The open repository only provides the offline renderer and navigation inference code.

<Figure
  src="/images/lingbot-navi/3dgs-pipeline.webp"
  alt="3DGS reconstruction data flow published on Hugging Face"
  caption="3DGS reconstruction data flow published in the Hugging Face data repo: LiDAR, IMU and high-res fisheye images go through SLAM, segmentation and visual-LiDAR joint BA into geometry-guided 3DGS training, producing Mesh, 2D OCC and 3DGS."
/>

Each reconstructed scene ships three assets, so pure 3DGS geometry does not stay too soft:

| Scene asset | Purpose | Key points |
| --- | --- | --- |
| splat.ply (3DGS) | high-fidelity color view rendering | keeps third-order spherical-harmonic view-dependent lighting; about 12M to 29M Gaussians per scene; simulates real camera input |
| mesh.ply (triangle mesh) | accurate depth rendering | covers 3DGS's drifting depth edges; gives offline memory training and simulated depth sensors accurate geometry |
| occupancy.npz (2D grid) | traversability and path scoring | 0.15 m resolution; marks free space and obstacles; used for collision constraints, SPL and target visibility mask alignment |

### 2.3 Benchmark tasks and annotation construction

Following paper appendix A.2 and Figure 6, the pipeline is "automatic proposals plus multi-view human review":

1. **Automatic instance segmentation and 3D back-projection**: render multi-view color images and mesh depth maps, use a VLM to recognize visible object categories, run SAM 3 to predict 2D instance masks, back-project masks into a 3D surface point cloud with poses and calibrated depth, merge the same object across views by geometric overlap and filter background noise.
2. **Multi-view human review and attribute disambiguation**: annotators check 3D positions and descriptions across views, remove view-dependent wording, and craft reference descriptions that uniquely distinguish similar objects (for example "the cyan bar stool next to the pink vase"); signage text is fitted onto its plane, rendered close-up and transcribed by hand.
3. **Static tasks and visibility masks**: the test set has 360 static continuous task sequences, 1,497 navigation instructions and 385 in-scene targets (Chinese and English); valid stop regions are precomputed on the 2D occupancy grid (visibility.npz); stopping inside the region counts as success.
4. **Relocation (dynamic carrying) tasks**: 150 dynamic task chains and 1,105 instructions (225 request a previously seen target again); 45 open glb models from Sketchfab, with two sets of plausible placements before and after the move set by hand (193 placement pairs, 386 state annotations), switching mid-chain to test realizing old memory is stale and searching again.

<Figure
  src="/images/lingbot-navi/fig03-benchmark-pipeline.webp"
  alt="From 3DGS scenes to benchmark tasks"
  caption="Figure 3: full pipeline from 3DGS reconstructed scenes to object annotation, training supervision and static and dynamic relocation evaluation tasks (paper Figure 6)."
/>

## 3. Real-robot deployment and navigation hardware

### 3.1 Official real-robot demo and hardware

The Ant Lingbo website has a 2 min 40 s, 1× speed fully autonomous real-robot demo on the self-developed wheeled dual-arm humanoid Robbyant R2:

- **Platform**: compact omnidirectional wheeled chassis, under 120 kg, with a lifting torso, dual dexterous arms (6 kg rated load per arm, working height from floor to 2 m) and hot-swappable dual batteries (about 4 h runtime, self-docking).
- **Navigation sensors**: a spherical 3D LiDAR above the front of the chassis, several forward depth vision obstacle-avoidance sensors above and below the front, and stereo plus color cameras in the head.
- **Demo tasks**: a continuous multi-task run on the ground-floor lobby of the office building — crossing zones to find an astronaut statue in the lounge, inspecting the elevator next to the restroom (the UI shows spatial memory blocks Part A/B/C), multi-turn spoken clarification to find a green handbag, live local replanning around a cleaning cart, and finally grabbing the handbag and bringing it to reception.

<Figure
  src="/images/lingbot-navi/fig04-r2-real-robot.webp"
  alt="Robbyant R2 1x real-robot screenshots"
  caption="Figure 4: official Robbyant R2 real-robot screenshots — left is elevator inspection with the block memory UI, right is a close-up of the chassis LiDAR, depth camera and detour around a cleaning cart."
/>

### 3.2 On-device compute platform and engineering boundary

The on-device baseline is NVIDIA Jetson Thor (T5000, 128 GB unified LPDDR5X, about 258.5 TFLOPs dense FP16 in MAXN mode), compared with a desktop RTX A6000 (48 GB).

**Verification note**: the website has a complete R2 real-robot demo video, but every quantitative metric in the paper body and appendix comes from simulation (GOAT-Bench and the in-house 3DGS benchmark). The paper does not report real-robot long-run statistical success rate, mapping/localization accuracy or end-to-end loop time. Also, the open local planner only outputs discrete actions from color images and has no low-level collision safety shell; a community reproduction (GitHub Issue 3, Unitree G1-D real-robot test) reports repeated identical actions when blocked by obstacles, so real deployment still needs a traditional depth or LiDAR safety layer.

## 4. Inference memory needs, on-device latency and large-scene scaling

Real-robot inference does not load the tens-of-millions-of-Gaussians 3DGS renderer; memory use depends on the spatial memory size and how the navigation large model and local planner are deployed. The table below collects the official TensorRT measurements from paper Table 8 and Table 9, plus our local PyTorch measurements on a 16 GB GPU:

| Setup and module | Hardware | Peak memory | Single inference | Notes |
| --- | --- | --- | --- | --- |
| Global model TensorRT BF16 | RTX A6000 (48 GB) | 16.56–16.63 GiB | 218–383 ms | first encoding 1.86 s, zero offset vs PyTorch |
| Global model TensorRT BF16 | Jetson Thor (128 GB) | 18.07–18.16 GiB | 378–629 ms | first encoding 3.00 s, zero offset vs PyTorch |
| Global model TensorRT FP8 | Jetson Thor (128 GB) | 14.28 GiB | 361 ms | waypoint mean offset 10.86 cm (P95 28.19 cm) |
| Local planner TensorRT BF16 | Jetson Thor | 0.93 GiB | 95.0 ms (about 10.5 Hz) | mean offset 0.40 cm, very light |
| Local planner TensorRT FP8 | Jetson Thor | 0.66 GiB | 66.6 ms (about 15.0 Hz) | mean offset 1.61 cm |
| Original PyTorch global model | RTX 5080 (16 GB) | about 17–18 GiB (OOM) | cannot load | resident weights 15.03 GiB (including 6.41 GiB FP32 encoder) |
| Lossless staged-offload PyTorch | RTX 5080 (16 GB) | about 10.7 GiB net | seconds (with CPU switching) | zero accuracy loss; runs solidly with 32 GB+ RAM |

<Figure
  src="/images/lingbot-navi/fig05-tensorrt-benchmark.webp"
  alt="Official TensorRT latency and process peak memory benchmark"
  caption="Figure 5: official TensorRT inference latency and process peak memory benchmark (paper Table 8 and Table 9, on 18,846-point three-block spatial memory)."
/>

**Large-scene scaling bottleneck**: paper Table 10 notes that when three-block memory grows 3× from 18,846 to 56,538 points, first memory encoding on Jetson Thor jumps 5.2× from 3.002 s to 15.708 s; even with cached encodings, a single language-finding request rises 47% from 593 ms to 874 ms. The authors acknowledge that long-term deployment in large malls or across floors needs a scene-graph-like index to load local memory blocks on demand.

**Three hardware tiers**: running the full stack with unmodified weights needs at least a 24 GB GPU or a high-compute edge module with 32 to 64 GB+ unified memory (e.g. Jetson AGX Orin 64GB or Thor); a 16 GB platform needs FP8 quantization or staged memory offload; an 8 GB-class embedded board can only run the local planner or handle capture and low-level tracking.

## 5. Core experiment data and limitations

The paper evaluates on the public residential benchmark GOAT-Bench (HM3D) and the in-house real-venue benchmark LingBot-Navi, in two groups: target-prediction mode (the model only picks the destination; the simulator finds the path) and end-to-end action-generation mode (the model controls every step itself).

### 5.1 Main experiment findings (Table 3)

<Figure
  src="/images/lingbot-navi/fig06-main-experiments.webp"
  alt="GOAT-Bench and LingBot-Navi main experiment comparison"
  caption="Figure 6: main experiment comparison on GOAT-Bench and LingBot-Navi continuous navigation tasks (paper Table 3)."
/>

- **Clear lead in target finding**: when only picking the destination, success rate is 68.6% in residential scenes (10 percentage points above second place) and 47.8% in large commercial scenes, far above zero-shot methods (9% to 17%).
- **Walking the path itself is cheaper and faster**: with full self-control, residential success is 56.1%, above cloud GPT-6 Astra (52.0%), and runs fully on-device; GPT-6 Astra costs about $0.8 per task and waits 16.7 s per arrival confirmation.
- **Camera-only mapping is enough; local avoidance is the main weak spot**: removing ground-truth depth and mapping from monocular camera (LingBot-Map 2.0) drops target-finding success by only about 2 percentage points; switching to a purely visual local planner drops success clearly (residential 40.8%, large scenes 26.3%), mostly from local walking and avoidance.
- **Large commercial scenes are much harder**: every method's success rate in malls and offices is 16 to 41 percentage points lower than in residential scenes.

### 5.2 Dynamic relocation and typical failure modes

<Figure
  src="/images/lingbot-navi/fig07-relocation-table.webp"
  alt="Arrival re-check strategy comparison on relocation tasks"
  caption="Figure 7: comparison of arrival re-check strategies on 1,105 dynamic object relocation tasks (paper Table 4)."
/>

Among the 150 dynamic task chains where object positions change, adding post-arrival re-check and local memory pruning raises success on moved targets from 3.33% to 15.33% (33.87% if told in advance whether the target is movable). Practically, ~15% absolute success is still early-stage. The paper lists 5 typical failure modes: block seam distortion in huge malls, heading flip in visual relocalization under dim light or repeated columns, missed/mismatched shelf and sign text, global routes hugging furniture without chassis-width checks, and wrong frontier direction.

## 6. Local RTX 5080 reproduction and overall assessment

### 6.1 Full reproduction on a local 16 GB GPU

On a single RTX 5080 (16 GB VRAM, 62 GB RAM, uv-managed Python 3.10 with PyTorch 2.8 CUDA 12.8) we downloaded the official model weights, LingBot-Map weights and a single-scene 3DGS asset (about 24.8 GiB in total) and ran all 6 official feature demos (including building spatial memory from scratch and using it for downstream finding).

The original code hits three memory bottlenecks on a 16 GB GPU: the 1.72B-parameter spatial memory encoder stays in FP32 VRAM (15.03 GiB of weights alone); 3DGS projects all 24.63M Gaussians without chunking (peak about 20 GB); and LingBot-Map overflows attention cache on long sequences. Three lossless local memory-scheduling patches (staged offload of encoder and language layers, 2M-point chunked frustum-culled projection, inactive-layer cache parked in RAM) make all demos pass 100% reliably, matching official numbers:

| Local test | Total peak VRAM | RTX 5080 result | Official baseline |
| --- | --- | --- | --- |
| Build spatial memory from scratch (387 frames) | 14.22 GiB | 6 memory blocks, 11,375 points | 6 blocks, 11,394 points |
| Fine-grained language finding (official and self-built memory) | 12.79–12.91 GiB | pink-vase target off by 1.4 cm; self-built-memory striped-vase target off by 2.2 cm | official ~1 cm; full 136 scenes precision 46.7%–47.7%, recall 37.7%–38.8% |
| Single-image 6-DoF relocalization | 12.91 GiB | position error 0.370 m, heading error 4.47° | 0.374 m, 4.42° (paper full set 0.51–0.60 m, 5.5–6.1°) |
| Global coordinate route planning | 12.94 GiB | 80 waypoints, path 10.65 m, endpoint on target (<0.1 mm), smoothly around bar and sofa | 80 waypoints, 10.65 m (paper ADE 0.55–0.61 m, HM3D 0.29–0.36 m) |
| 3DGS local planner closed-loop execution | 7.24 GiB | 48 steps auto-docking, endpoint error 0.027 m | endpoint error 0.03 m |
| Local-memory frontier exploration | 11.56 GiB | target declared not in seen blocks; predicted frontier 0.76 m from nearest open boundary | 0.75 m |

**What "building spatial memory from scratch" does**: it packs a batch of photos taken during a patrol into a lightweight map (memory.npz) that remembers both appearance semantics and 3D positions. The input is 387 color photos shot along 6 routes (in offline demos they are simulated from 3DGS along trajectories; on a real robot they are patrol video frames). Three steps: LingBot-Map recovers a 3D coordinate for every pixel from the 6 photo sequences; the frozen Qwen3.5 vision encoder extracts 2560-dim vision-language features per photo (covering fine-grained semantics like "pink vase" and "cyan bar stool"); 4 cm voxel sampling keeps one representative point per cell, compressing into 6 memory blocks and about 11,400 points in a tens-of-MB memory.npz.

**Why this step is needed**: 3DGS scenes are often 5 GB+ with tens of millions of Gaussians, too big for the model to read; hundreds of raw images lack 3D coordinates and cost too much context. Compressed into ~11,000 "coordinate plus semantic feature" points, the navigation model can load a whole room's memory at once, directly enabling finding, relocalization, route planning and frontier exploration.

<Figure
  src="/images/lingbot-navi/fig08-rtx5080-results.webp"
  alt="Local RTX 5080 reproduction results"
  caption="Figure 8: local RTX 5080 reproduction — left is fine-grained language finding (cyan bar stool by the pink vase), right is a top view of the 80-point global 3D route."
/>

### 6.2 Overall assessment and engineering takeaways

1. **High-quality 3D scenes and evaluation assets**: LiDAR and panorama data are decoupled into "3DGS appearance, triangle-mesh depth truth and 2D occupancy grid", and instructions are produced by "VLM proposal, SAM 3 segmentation and back-projection, multi-view human review"; both visual realism and evaluation rigor stand out.
2. **The "local memory blocks plus cross-block attention" design is practical**: each trajectory segment keeps its own local frame and the model links blocks implicitly, reducing the hard dependence on zero-drift global SLAM.
3. **On-device compute and local avoidance remain real-robot barriers**: the official on-device baseline targets a 128 GB Jetson Thor, and the purely visual local planner lacks a hard collision safety layer. On a 16 GB GPU or mid-range platform, use the navigation model as a low-frequency high-level semantic brain that outputs 3D targets and global routes, then hand them to a mature high-frequency depth/LiDAR local controller.
4. **Dynamic updates and very large scenes still have clear gaps**: re-finding success after object movement is about 15%, and encoding time rises to 15.7 s beyond 50k memory points; long-running large commercial venues still need scene-graph indexing and online observation consistency checks.

### 6.3 Office spatial memory: 15 language grounding queries and second-round human review

**Core result**: on the fixed 30,856-point office spatial memory, among 15 Chinese queries the model automatically returned 11 found and 4 not found, with 51 candidate instances in total; 29 passed the geometric self-check and 8 queries hit at least 1 instance. The second-round human review is complete: 6 correct, 4 wrong target, 3 missed, 1 off-position, 1 truly absent (compared with the old 33,502-point review, 10 verdicts unchanged and 5 changed).

Final verdicts: 6 correct (fridge, reception desk, desk, door, computer monitor, trash can); 4 wrong target (printer, meeting table, chair, whiteboard); 3 missed (water dispenser, 12-person meeting room, meeting room); 1 off-position (green plant); 1 truly absent (sofa). The 5 changed: 12-person meeting room truly absent → missed; meeting table off-position → wrong target; desk blank → correct; chair blank → wrong target; trash can blank → correct. Water dispenser and printer verdicts unchanged, old notes cleared.

**Automatic metric definitions**: automatic metrics only check whether the coordinates are geometrically plausible, not whether the semantics are right. Structural hit means finish_reason=eos, center and viewpoint inside the PGM map, viewpoint in free space, viewpoint within 2.0 m of the center; support points are memory points within 0.5 m XY radius of the predicted center.

**Automatic metrics vs human judgment**: structural hit only checks coordinates and viewpoint geometry, not semantics. The reception-desk target was judged correct by the human, but its viewpoint fell in an occupied cell, so automatic structural hit is no; desk and computer monitor each had 10 candidates and trash can had 4, all judged correct as a whole; some chair candidates passed the geometric check but were judged wrong target. Semantic correctness follows the human review.

**Where the map semantics come from**: semantics live in the 2560-dim visual feature of each memory point. At mapping time LingBot-Map estimates depth and camera pose from 827 RGB frames and back-projects pixels into 3D points; the frozen Qwen3.5-4B vision encoder ViT extracts 2560-dim features for every image patch from the same frames, which are attached to the points and fused by voxel to give 30,856 memory points stored in memory.npz. The map itself only stores coordinates and numeric features; text labels, boxes and segmentation classes all come from later queries. At query time the Chinese question and the whole memory go into LingBot-Navi (Qwen3.5-4B plus the spatial memory adapter), which retrieves in memory and outputs the 3D target center and viewing pose.

<Figure
  src="/images/lingbot-navi/memory-semantics.webp"
  alt="Where the spatial memory semantics come from"
  caption="Where spatial memory semantics come from: at mapping time LingBot-Map supplies depth and pose and the Qwen3.5-4B vision encoder ViT supplies 2560-dim visual features, fused into 3D memory points; at query time LingBot-Navi reads the text question and outputs a 3D target position."
/>

Summary finding: computer monitors, trash cans and doors are fairly accurate even when the 3D map quality is mediocre and blurry.

### 6.4 Office spatial memory: image localization evaluation

**Core result**: on the 30,856-point memory the image localization evaluation is expanded from 8 to 40 frames. All 40 frames return a valid pose, 0 failures. With single-block global memory, position error median is 0.766 m, p90 1.296 m; full rotation error LRot median 3.37°, p90 7.21°. On the same batch of 20 frames with 18-block local memory, errors are clearly larger: position error median 1.23 m, LRot median 9.84°.

**Method**: 40 frames are sampled uniformly from the 827-frame sequence. Single-block evaluation uses office_new_global (30,856 points, unified into block 1's frame). The multi-block comparison uses the 18-block office_new after dropping Block 07, each block keeping its own local frame. Memory is encoded once and reused across frames; about 2.0 s per frame. Position error is the distance between predicted and true camera positions; LRot is the full rotation error (rotation-matrix angle); yaw looks only at horizontal turn and is for reference.

**Single block, 40 frames**:

| Metric | mean | median | p90 | max |
| --- | --- | --- | --- | --- |
| Position error (m) | 0.832 | 0.766 | 1.296 | 1.70 |
| LRot (°) | 4.26 | 3.37 | 7.21 | 14.6 |
| yaw (°) | — | 2.41 | 6.32 | — |

40/40 valid, about 1.9 s per frame on average. Position error below 0.5 m: 6 frames; below 1 m: 28 frames; below 2 m: 40 frames. LRot below 5°: 29 frames; below 10°: 38 frames; below 20°: 40 frames. Worst position frame 741 at 1.70 m; worst rotation frame 275 at 14.6°.

**18-block comparison (same 20 frames)**: single-block and 18-block are both 20/0 valid; position error median 0.90 / 1.23 m, p90 1.37 / 5.03 m; LRot median 3.31 / 9.84°, p90 7.00 / 78.19°. Position error below 1 m: 11/20 vs 2/20; LRot below 5°: 14/20 vs 3/20.

**Blocking**: the 827-frame trajectory is sampled at 0.5 m intervals; after quality filtering 832 frames remain; segments are cut by path continuity with max 80 frames each, giving 827 frames in 19 blocks. Block 07 has position RMSE 3.38 m and rotation median 25.9°, exceeding the 1.0 m and 10° quality gate, so it is dropped; the other 18 blocks hold 30,856 points. Transforming by the known inter-block poses into block 1's frame gives the single-block global memory, with about 1.4e-14 m geometric error before and after.

<Figure
  src="/images/lingbot-navi/memory-blocks.webp"
  alt="Overview of the fixed spatial memory blocks"
  caption="Overview of the fixed spatial memory blocks: the 827-frame capture trajectory colored by block, Block 07 dropped for exceeding reconstruction alignment error, 18 valid local memory blocks keeping 30,856 points in total."
/>

**Why single block is the default**: in the single-block setup coordinates are pre-unified, so the model only answers where and how the image sits in the map; multi-block also requires predicting relative block poses, whose error adds to localization error. On the same 20 frames multi-block gives 1.23 m / 9.84° vs single-block 0.90 m / 3.31°.

<Figure
  src="/images/lingbot-navi/fig01-memory-layout.webp"
  alt="Two ways to organise spatial memory"
  caption="Figure 1: two ways to organise spatial memory. Left: the original 19 local blocks, with the failed Block 07 dropped to keep 18 valid blocks; top right: 1 common-frame memory block office_new_global merged by known inter-block transforms; bottom right: the 18-block local-frame comparison."
/>

**Versus the paper**: paper Table 6 one block in a common frame has means GPos 0.538 m, LPos 0.538 m, LRot 5.666° over 136 scenes (HM3D 0.259 m / 4.805°); our single office 40-frame mean is 0.832 m / 4.26°, the same order of magnitude, but scene count, frame sampling and implementation differ, so it is not a direct leaderboard comparison.

<Figure
  src="/images/lingbot-navi/fig02-localization-results.webp"
  alt="Image localization evaluation results"
  caption="Figure 2: image localization results. Top left: 40-frame position error and full rotation error LRot scatter for single-block common frame; top right and bottom left: the same 20 frames under single-block and 18-block local frames; bottom right: median and p90 summary, log scale on the Y axis."
/>

<Figure
  src="/images/lingbot-navi/fig03-localization-frames.webp"
  alt="Typical localization frames"
  caption="Figure 3: typical frames. Each row shows the query image, the view rendered from the predicted pose with 3DGS, and a top-view comparison. Green is the ground-truth pose and red the predicted pose; the closer the render is to the query image, the better the localization usually is."
/>

### 6.5 Goal-driven exploration

**Core result**: exploration answers "where to look next when the target is not in the current memory". The three scenes in 6.5 keep only one memory block: after a text target arrives, the model first grounds, says not found 3 times and gives one frontier point each (where to observe next, not the target position). This only validates the next observation point after failing to find the target; no movement is executed and no target is reached. 6.5.1 completes the full 5-round loop from Block 10 to find the reception desk.

**Task definition**: this is the search phase of ObjectNav. With partial memory the model first grounds: if found, return target center and viewing pose for coordinate route planning; if not, predict a frontier. The robot moves near the frontier, takes new images to extend memory, relocalizes and grounds again, looping until found or a step limit is hit. The text target is fed directly; the current camera image is only used to localize the robot in memory.

**Reproduction procedure**: keep only one of the 18 blocks, and take the last RGB frame of that block's capture sequence as the current view (its true capture pose is known). Image localization gives the in-block pose; combining with the true capture pose yields the transform from block-local coordinates to the scene map; call the official explore function to ground, predict a frontier if not found, and finally transform the frontier into the scene map and draw the top-view coverage map.

| Kept block | Language target | Grounding | Frontier to open boundary | Direction cosine | Frontier to true target |
| --- | --- | --- | --- | --- | --- |
| Block 10 | reception desk | not found, frontier predicted | 0.22 m | 0.99 | 16.13 m |
| Block 14 | green plant | not found, frontier predicted | 0.97 m | 0.96 | 7.44 m |
| Block 08 | reception desk | not found, frontier predicted | 0.39 m | 0.91 | 10.83 m |

All 3 frontiers point toward the target, but are still 16.13 m, 7.44 m and 10.83 m from the true target; they are only the next observation point, and more observations and grounding are needed after arriving.

<Figure
  src="/images/lingbot-navi/fig04-block10-frontier.webp"
  alt="Frontier prediction for finding the reception desk from Block 10"
  caption="Figure 4: frontier prediction for finding the reception desk from Block 10. The model finds no reception desk in the current block; the white cross is the frontier, 0.22 m from the nearest open boundary."
/>

<Figure
  src="/images/lingbot-navi/fig05-block14-frontier.webp"
  alt="Frontier prediction for finding the green plant from Block 14"
  caption="Figure 5: frontier prediction for finding the green plant from Block 14. The model finds no green plant in the current block; the white cross is the frontier, 0.97 m from the nearest open boundary."
/>

<Figure
  src="/images/lingbot-navi/fig06-block08-frontier.webp"
  alt="Frontier prediction for finding the reception desk from Block 08"
  caption="Figure 6: frontier prediction for finding the reception desk from Block 08. The model finds no reception desk in the current block; the white cross is the frontier, 0.39 m from the nearest open boundary."
/>

**Grounding and exploration**: the model grounds first and only predicts a frontier when it says not found. A wrong-target grounding ends exploration early instead of predicting a frontier; a miss triggers a frontier. Single-block memory also has false positives: for example Block 06, 08, 09 and 15 asked for the fridge return points 10-20+ m away, which the model takes as found, ending exploration early.

#### 6.5.1 Full exploration loop

**Core result**: starting from Block 10 to find the reception desk, the first 4 grounding rounds all say not found and give a frontier; the program moves near the frontier, adds the corresponding memory block, relocalizes and grounds again. On round 5 the active memory reaches 5 blocks, 8,762 points and finds the reception desk, with target center 0.156 m from the full-memory reference center.

**Evaluation scheme**: active memory is kept in the starting Block 10 local frame. Each round first localizes the current frame, then calls the official explore to ground; if not found, take the predicted frontier in the scene map, pick the nearest capture frame from blocks not yet added, simulate moving there and add that block to active memory, then relocalize with that frame and enter the next round. Movement is offline kinematic frame switching, with no collision physics.

5-round result: active blocks grow from 1 to 5; points are 908, 3,645, 4,385, 6,708, 8,762; localization error is 0.24, 0.88, 1.02, 0.66, 1.49 m; the first 4 rounds say not found and predict a frontier, round 5 finds the reception desk (center 0.156 m from reference). Total movement 21.84 m, time 113.3 s, rotation errors 7.67°, 5.95°, 3.30°, 3.75°, 0.84°.

<Figure
  src="/images/lingbot-navi/fig08-exploration-loop.webp"
  alt="Full 5-round exploration loop from Block 10 to find the reception desk"
  caption="Figure 8: full 5-round exploration loop from Block 10 to find the reception desk. Colored trails are the 5 memory blocks activated in order, yellow stars the predicted frontier per round, blue arrows the movement to add a block, the red cross the full-memory reception reference center and the red circle the round-5 hit center."
/>

### 6.6 Office spatial memory: coordinate route prediction

**Core result**: 6 coordinate route prediction routes are tested on the memory after dropping Block 07. All 6 pass the protocol check, each outputs 80 waypoints, and endpoint error is 0 for all. Free-space ratio is 71% to 89%, detour factor 1.05 to 2.20. Before the fix, start 413 to reception was only 4% free space, now 88%; start 413 to fridge goes from 41% to 71%. The minimum obstacle distance is still 0 and 0 routes pass a strict all-free check; a local planner and safety control are still needed before real deployment.

**Evaluation procedure**: README Demo 4. The start uses image localization on the same memory; the goal uses the viewing pose predicted by grounding; both are in the first_block frame. 2 start frames (1, 413) times 3 targets (fridge, printer, reception desk) give 6 routes.

| Start | Target | Route length (m) | Detour factor | Free-space ratio | Before fix | Endpoint error (m) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | fridge | 16.76 | 1.11 | 88% | 84% | 0.00 |
| 1 | printer | 23.91 | 1.05 | 82% | 85% | 0.00 |
| 1 | reception desk | 8.92 | 1.56 | 89% | 88% | 0.00 |
| 413 | fridge | 24.65 | 1.68 | 71% | 41% | 0.00 |
| 413 | printer | 19.61 | 1.50 | 86% | 82% | 0.00 |
| 413 | reception desk | 19.88 | 2.20 | 88% | 4% | 0.00 |

After fixing Block 07 the routes are clearly more reasonable. Start frame 1 localization error is about 0.62 m and frame 413 about 0.89 m, which offsets the route start from the true pose; the printer target was judged wrong target in human review (it is actually a cabinet), so its two routes have wrong goal semantics. Per the README flow, route prediction only outputs a scene-level route; actual execution still needs the local planner to decide actions frame by frame from new images.

<Figure
  src="/images/lingbot-navi/fig07-routes-fixed.webp"
  alt="Six coordinate route prediction routes after the fix"
  caption="Figure 7: six coordinate route prediction routes after the fix. Green is a free-space waypoint, red an obstacle waypoint, orange an unknown-area waypoint; the white circle is the start and the diamond the goal."
/>

#### 6.6.1 Controlled variable experiment on non-free route factors

**Core result**: to separate start localization error, goal viewpoint position and the route model itself, 24 coordinate routes are rerun over a 2×2 cross of start pose source (model localization / ground truth) and goal pose source (grounding original viewpoint / nearest free capture frame). Among the 6 routes with ground-truth start plus free goal, only start 1 to reception reaches 90% free space (98.75%); the other 5 still have 13.75% to 42.50% occupied or unknown waypoints, mostly mid-route. The remaining non-free waypoints mainly come from the route model itself lacking occupancy-grid constraints.

- **Start localization error**: start frame 1's model pose is 0.62 m from the true pose and the route start lands in an occupied cell; with the ground-truth start, the reception route rises from 88.75% to 95.00% free space. Start frame 413 has 0.89 m error and its predicted start is still in a free cell; switching to the ground-truth start drops the fridge route from 71.25% to 45.00%, showing the route model is sensitive to start coordinates.
- **Goal viewpoint position**: the reception original viewpoint lands in an occupied cell, making the last 2 to 3 waypoints non-free; with a free goal, the original-start route rises from 88.75% to 93.75% and the ground-truth-start route from 95.00% to 98.75%. Fridge and printer original viewpoints are already in free space; switching to a free goal gives no stable gain.
- **Route model itself**: among the 6 ground-truth-start plus free-goal routes, apart from start 1 to reception, the other 5 have 57.50% to 86.25% free space, with non-free points mostly mid-route; start 413 to fridge has 31 consecutive unknown-cell waypoints, showing the model does not use the occupancy grid to avoid unknown areas; the 1 occupied waypoint on start 1 to reception is only 0.03 m from the nearest free-cell center, at a grid edge.

<Figure
  src="/images/lingbot-navi/fig09-control-routes.webp"
  alt="Six control routes with ground-truth start and free goal"
  caption="Figure 9: six control routes with ground-truth start and free goal. Green is a free-space waypoint, red an occupied-cell waypoint, orange an unknown-cell waypoint; the white circle is the start and the diamond the goal."
/>

#### 6.6.2 Local planner closed-loop execution

**Core result**: the route predicted on the fixed memory is handed to LingBot-Navi's own local planner, which reads rendered images frame by frame in the office 3DGS scene and outputs actions. Both reception routes stop via planner_stop within 37 to 39 steps, ending near the route endpoint: the ground-truth-start plus free-goal route ends 0.005 m off, the localized-start plus original-viewpoint route 0.083 m off. The process is kinematic update with no collision physics.

**Execution procedure**: the planner takes the current first-person RGB image, current pose and 80 route waypoints, and each step outputs forward, turn_left, turn_right or stop, plus forward distance and target heading. Evaluation starts from the true pose of capture frame 1, using 640×480 3DGS renders; single-step planning takes about 0.22 s on average, p95 about 0.26 s.

| Route | Route free space | Steps | Stop reason | Endpoint error (m) | Executed path free space | Occupied-cell steps | Max deviation (m) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ground-truth start + free goal | 98.75% | 37 | planner_stop | 0.005 | 97.3% | 1 | 0.55 |
| Localized start + original viewpoint | 88.75% | 39 | planner_stop | 0.083 | 92.3% | 3 | 0.56 |

Both routes execute reliably to near the endpoint; executed paths have 97.3% and 92.3% free space, and deviate from the predicted route by about 0.55 to 0.56 m at most, showing the planner adjusts forward and turn from its own visual observations. The local planner uses only RGB, pose and route; it does not read the PGM occupancy grid and has no collision physics, so this is not a real-robot no-collision guarantee; real execution still needs low-speed supervision, an external emergency stop and independent safety checks.

The local planner is a checkpoint.pt: it takes the current RGB image, current pose, local route window and historical keyframes; it outputs the next 10 body-frame trajectory positions, 3-class action probabilities and arrival probability; the controller picks stop, forward, turn_left or turn_right and gives forward distance and target heading. Another terminal log of a remote call planning a "fridge" task shows task planning taking 49.7 s.

<Figure
  src="/images/lingbot-navi/terminal-log.webp"
  alt="Instruction execution terminal log screenshot"
  caption="Instruction execution terminal log from the Lingbot-nav evaluation: a remote ssh call to the robot asks to plan a move to the 'fridge'; task planning takes 49.7 s and shows the anchored memory pose and odometry pose."
/>

<Figure
  src="/images/lingbot-navi/fig10-planner-closed-loop.webp"
  alt="Local planner closed-loop execution in the office 3DGS scene"
  caption="Figure 10: local planner closed-loop execution in the office 3DGS scene. Top row: top-view trajectories of the two routes, white is the predicted route, blue the executed path, red crosses steps landing in occupied cells; bottom row: first-person renders at stop time."
/>

## 7. Related links and online demos

- Technical report: [arXiv 2611.35914](https://arxiv.org/abs/2611.35914)
- Official project page (real-robot video and capability demos): [technology.robbyant.com/lingbot-navi](https://technology.robbyant.com/lingbot-navi)
- LingBot-Navi 3DGS building scene browser (Hugging Face Space): [huggingface.co/spaces/cfahlgren1/lingbot-buildings](https://huggingface.co/spaces/cfahlgren1/lingbot-buildings)
