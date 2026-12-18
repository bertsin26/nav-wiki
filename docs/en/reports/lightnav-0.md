---
title: LightNav-0 reproduction notes (Go2 language navigation + target tracking)
---

# LightNav-0 reproduction notes (Go2 language navigation + target tracking)

**Conclusion**: LightNav-0 is built on Qwen3-VL-4B. It takes camera images and natural language instructions and outputs the next 10 planar waypoints, which the robot-side controller converts into velocities. We ran both language navigation and target tracking on Go2: navigation is reliable in English when the target is visible; Chinese instructions, pure rotation and exact-distance instructions are unreliable; target tracking only follows the target and has no obstacle avoidance or local planning, so following a person through a door fails. The model uses about 10.7 GB of VRAM and must run on an external GPU host; Go2's onboard 8 GB cannot run it locally. The same model switches task mode for navigation and tracking.

## Overall reproduction assessment (TL;DR)

1. **Model input-output chain works.** Each step feeds the current camera image (keeping up to the most recent 64 historical frames) and a natural language instruction; the model outputs the next 10 planar waypoints (each with forward distance, lateral offset (positive left), heading change (positive counter-clockwise)). The robot-side controller then turns waypoints into velocity commands for Go2; the model itself does not output velocity directly.
2. **Language navigation works well with "English + visible target".** All 4 English find-object instructions emitted a stop signal and stopped; target visible ratio in view is 97.6%–100%, time 24–30 s; the white-trash-can video finds the target and stops in the first 34 s. Chinese, pure rotation, exact distance (1.5m/2m) and follow instructions in navigation mode all fail; a model stop signal does not mean task success (e.g. "turn around in place" turned only about 100° and stopped).
3. **Target tracking only follows; no obstacle avoidance or local planning.** Two rounds of tracking tests ran 2052 inferences; target visible ratio for "person" is 43.7% (95.7% while actually controlling motion), for "robot dog" only 10.2% (35.9%); max forward speed 0.8 m/s, turning about 69°/s. In the video, following Han to the door cannot enter; the model still outputs a stop signal, but tracking mode does not interrupt because of it.
4. **Compute and VRAM limit onboard deployment.** Model weights about 9.7 GB, runtime VRAM about 10.7 GB; Go2 onboard has only 8 GB unified memory and cannot run it locally, so an external GPU host over the network is required; even a 16 GB GPU needs reduced batch size, trimmed visual cache and CUDA graphs off or it runs out of VRAM. Go2 real-robot single-step latency about 0.25–0.65 s, actually about 2–4 decisions per second (the model samples at 4 Hz).
5. **Deployment works, but quantitative evaluation is missing.** Robot-side bridge, web control panel, pause/e-stop and remote-control conflict fixes all work; but there is no step-by-step trajectory log, complete real-robot recording (only 2 clips) or quantitative metrics on paper-standard datasets.

**Conclusion**: language navigation is usable in English with a visible target, but Chinese, exact distance and pure rotation show clear capability boundaries; target tracking is currently a pure follower and needs an extra local planning or avoidance module for cases like "entering a door"; the main bottlenecks are on-device compute, missing local planning capability and instruction distribution, not the communication and control chain itself.

## 1. Model inputs and outputs

**In one sentence**: each step inputs the current camera frame (keeping up to the most recent 64 historical frames) and a natural language instruction; the model outputs 10 future planar waypoints; the robot-side controller generates velocity from these waypoints, and the model does not drive motors directly.

| Stage | Content |
| --- | --- |
| Input image | Current RGB camera frame (Go2 onboard Odin camera 1600×1296, about 10 Hz); the model also keeps up to the most recent 64 frames of history (sampled at 4 fps; older frames are sampled sparser and compressed coarser), not just a single frame. |
| Input instruction | English natural language, e.g. `Walk forward toward the white trash can, then stop.` |
| Output waypoints | One inference outputs 10 future planar waypoints, each [forward distance m, lateral offset m (positive left), heading change rad (positive counter-clockwise)]; this is a cumulative trajectory relative to the robot's current pose. |
| Output visualization points | Pixel coordinates of a traversable point (APOS, a suitable place to move forward in the image) and an object point (OPOS, where the target is), for debugging and visualization only, not directly used for control. |
| Output stop signal | The model considers the target reached or the task over (stop); the robot side stops accordingly. |
| How it executes | The robot-side path-tracking controller (MPC) combines the current odometry to turn waypoints into velocity commands (solved at 10 Hz, sent at 20 Hz), passed to the Go2 chassis control program. |

```text
[forward 0.15m, lateral 0.00m, heading 0.00rad]
[forward 0.30m, lateral -0.00m, heading -0.07rad]
[forward 0.45m, lateral -0.02m, heading -0.15rad]
```

## 2. Test platform and deployment

| Item | Configuration and conclusion |
| --- | --- |
| Inference platform | RTX 5080 16GB workstation; model weights about 9.7 GB, runtime VRAM about 10.7 GB. The default config runs out of VRAM; reduce batch size to 1, trim visual cache and disable CUDA graph acceleration. |
| Go2 onboard | 8 GB unified memory, cannot host the model locally; onboard Odin camera about 10 Hz, odometry about 8–9 Hz; connects to the external GPU host over 4G and an SSH tunnel; single-step round trip about 0.25–0.65 s. |
| Control chain | Camera image + instruction → external GPU model returns waypoints → Go2 node path-tracking controller (MPC, 10 Hz) → velocity commands (20 Hz) → Go2 chassis. The model outputs waypoints, not velocity. |
| Speed limits | Early navigation 0.28 m/s; after speed-up navigation 0.5 m/s, tracking 0.8 m/s, turning 1.2 rad/s (about 69°/s). |
| Operator UI | Web control panel on Go2 (:8088): live camera view, waypoint display, instruction input, start/pause/e-stop, start/stop chassis, allow motion output and status telemetry. |

## 3. Language navigation (VLN) real-robot results

**Core result**: 16 real-robot test rounds. In English with the target in view, all 4 find-object instructions stop successfully (target visible ratio 97.6%–100%, time 23.9–30.1 s); video 11-08-45 finds the white trash can in the first 34 s and stops. Chinese instructions, pure rotation, exact distance (1.5m/2m) and follow instructions in navigation mode are all unreliable; a model stop signal does not mean the task must have succeeded.

Metric definitions: **inference count** is the number of model results received; **target visible ratio** is the fraction of results where the model judged the target in view; **velocity commands** is the number of commands actually sent to the Go2 chassis (counted only while motion is allowed).

| Test instruction | Inferences | Stop signal | Target visible ratio | Velocity commands | Result |
| --- | --- | --- | --- | --- | --- |
| move forward, then go to the green trashcan on the right (inference only) | 134 | none | 0% | 0 | inference only, no motion, no valid result |
| Walk to the robot dog and stop 1.5 m from it (Chinese instruction; 3 inference-only runs) | 47/69/69 | none | 0% | 0 | no target visible / no stop |
| Walk to the robot dog and stop 1.5 m from it (Chinese instruction; motion allowed) | 42 | yes (42nd) | 45.2% | 12 | stopped after 13.2 s; 1.5 m distance could not be verified |
| Walk to the robot dog (Chinese instruction) | 329 | none | 1.2% | 181 | 187.4 s without stop, replaced by a new test |
| Turn around in place (Chinese instruction) | 47 | yes | 8.5% | 14 | actually turned right only about 100°, not 180° |
| Turn 90° right (Chinese instruction) | 43 | yes | 25.6% | 13 | model output all-zero waypoints to stop, no turn |
| Turn 90° left (Chinese instruction) | 65 | none | 20.0% | 21 | paused manually, no stop |
| Walk forward, walk to the white trash can, and stop. | 150 | none | 52.7% | 68 | 69.8 s without stop, paused manually; incomplete |
| Walk forward, walk to the blue trash can, and stop. | 84 | yes | 97.6% | 29 | success, stopped at 30.1 s |
| Walk forward toward the warm-lit wooden display cabinet ... Stop directly in front of it, facing the cabinet, at about 0.5–1 m. | 81 | yes | 100% | 28 | success, stopped at 29.7 s |
| Walk forward toward the white trash can, then stop. | 81 | yes | 100% | 29 | success, stopped at 30.0 s (video 11-08-45) |
| Walk forward toward the robot dog, then stop. | 68 | yes | 100% | 10 | success, stopped at 23.9 s |
| ...following the robot dog... keep about 1 m behind it. | 235 | none | 13.6% | 120 | interrupted by process restart, no stop |
| ...following the robot dog... keep about 2 m behind it. | 55 | yes | 61.8% | 18 | stopped early at 18.3 s, fail |

- **Effective scenarios**: English, visible target, navigation instruction (blue trash can / white trash can / display cabinet / robot dog + "and stop"): 4/4 emit stop, target visible ratio 97.6%–100%, time about 24–30 s.
- **Failure causes**: Chinese is outside the model's training distribution; the model does not measure distance, so 1.5m/2m cannot be guaranteed; pure rotation is not a training task; in navigation mode the model has no "keep following" concept and outputs a stop signal mid-way.
- **Latency and alignment**: robot end-to-end single-step latency about 0.24–0.57 s (median); image-timestamp to odometry alignment error median about 6–21 ms.

## 4. Target-following real-robot results

**Core result**: target tracking completed 2 test rounds and 2052 inferences. Target visible ratio for "person" is 43.7% (95.7% while actually controlling motion), for "robot dog" 10.2% (35.9% during motion). The robot can follow toward the target, but only follows, with no obstacle avoidance or local planning: in the video it follows Han to the door and cannot enter. Max forward 0.8 m/s, turning about 69°/s.

The model samples/infers at 4 Hz; in real-robot logs one inference takes about 0.5 s (server about 0.50 s, end-to-end about 0.58 s). Tracking mode ignores the model's stop signal.

| Test target and instruction | Inferences | Target visible ratio | Actual motion control | Result |
| --- | --- | --- | --- | --- |
| Robot dog: Walk forward, following the robot dog as it walks, and keep about 2 m behind it. | 1655 | 10.2% (35.9% during motion) | 87.1 s / 86 velocity commands; max 0.8 m/s | long tracking test; the model itself emitted stop 90 times (ignored in tracking mode); no avoidance/local planning |
| Person (white shirt, black pants): Follow the person wearing a white shirt and black pants as they walk. | 364 | 43.7% (95.7% during motion) | 53.6 s / 48 velocity commands; max 0.8 m/s | video 11-44-56; follows Han to the door and cannot enter |

- **Follow test** (video 11-44-56): follows Han to the door and cannot enter; LightNav only follows, with no simple avoidance and no local planner; VRAM use about 10 GB.
- **Limits**: the model only outputs follow waypoints and the controller only tracks the trajectory; doors, obstacles or detours cannot be handled; target visibility for the robot dog is clearly lower than for a person; no ground-truth target distance, so no strict tracking success rate.

## 5. Main conclusions and fixed issues

- **Capability boundary**: language navigation relies on "English + visible target"; Chinese, pure rotation and exact distance are unreliable; target tracking is a pure follower with no avoidance or local planning, and fails to follow a person through a door.
- **Compute boundary**: model runtime VRAM about 10.7 GB; Go2 onboard 8 GB cannot run it locally; an external GPU host + network is required; Go2 end-to-end latency about 0.25–0.65 s.
- **Fixed**: velocity commands auto-release after stop/pause (solves jitter from remote-control conflict); the last location point is no longer shown after stop; new real-robot web control panel; speed limit raised from 0.28 to 0.5/0.8 m/s.
- **Not done yet**: quantitative evaluation on paper-standard datasets (e.g. R2R/RxR, ObjectNav, EVT) is not done; still need step-by-step trajectory logs, complete real-robot recordings and manual arrival annotations.

## 6. Real-robot videos

Attachment 1: target-following test — following Han to the door, unable to enter; probably missing a local planner.

<WikiVideo
  src="/videos/lightnav-0/follow_han_door_114456.mp4"
  webm="/videos/lightnav-0/follow_han_door_114456.webm"
  poster="/videos/lightnav-0/follow_han_door_114456-poster.webp"
  caption="Attachment 1: target-following test — following Han to the door, unable to enter; probably missing a local planner."
/>

Attachment 2: language navigation test — finds the white trash can in the first 34 s and stops; result OK.

<WikiVideo
  src="/videos/lightnav-0/vln_white_trashcan_110845_34s.mp4"
  webm="/videos/lightnav-0/vln_white_trashcan_110845_34s.webm"
  poster="/videos/lightnav-0/vln_white_trashcan_110845_34s-poster.webp"
  caption="Attachment 2: language navigation test — finds the white trash can in the first 34 s and stops; result OK."
/>
