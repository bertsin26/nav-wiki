---
entry: manifold4d
title: Manifold4D (ICLR 2027)
summary: "Monocular video re-shooting (ICLR 2027): denoise from a point-cloud-rendered manifold along arbitrary camera trajectories."
upstream_repo: https://github.com/ManifoldTechLtd/Manifold4D
upstream_branch: main
upstream_commit: 97ad319
upstream_commit_date: "2026-12-19"
license: Apache-2.0 (code) / Non-commercial research (weights)
status: verified
last_synced: "2026-12-23"
tags:
  - video re-shooting
  - 4D generation
  - point-cloud manifold
  - ICLR 2027
---

# Manifold4D (ICLR 2027)

<EntryMeta />

<SourceFiles
  :paths="[
    'README.md',
    'configs/manifold4d.yaml',
    'manifold4d/demo.py',
    'manifold4d/generate.py',
    'manifold4d/model14b/manifold4d_14b.py',
    'manifold4d/rendering/gpu_renderer.py',
    'scripts/download_weights.sh',
    'scripts/preprocess/run_vggt_caption_t5_sam3_traj.py'
  ]"
/>

## What it is / what problem it solves

In one sentence: **Manifold4D** (accepted to **ICLR 2027**) is a monocular video re-shooting inference framework that takes a single dynamic video and any target camera trajectory to re-render the 4D (3D space + time) scene from the new viewpoint.

It addresses a core failure mode in geometry-conditioned video re-shooting called the "trust dilemma":

- Existing methods feed both the point-cloud render and the source video as explicit conditions at every denoising step; when the two cues disagree, camera control drifts or dynamic subjects blur.
- Under large out-of-distribution camera motions, step-by-step conditioning degrades sharply.

Manifold4D exploits the fact that a point-cloud render is already pixel-aligned with the target view: it injects the render **once** into the initial noise of flow matching (the *point-cloud-rendered manifold*) and keeps the source video as the sole visual condition throughout denoising.

## Upstream source

| Item | Value |
| --- | --- |
| Repository | [ManifoldTechLtd/Manifold4D](https://github.com/ManifoldTechLtd/Manifold4D) |
| Branch | `main` |
| Reference commit | `97ad319` (2026-12-19, publicly visible) |
| Licence | Code `Apache-2.0`; released weights for non-commercial research use |
| Project page | [Manifold4D Project Page](https://yongxuqixiang.github.io/Manifold4D-Project-Page/) |
| Paper & weights | [arXiv:2608.28174](https://arxiv.org/abs/2608.28174) · [HuggingFace weights](https://huggingface.co/manifoldtech/Manifold4D) · [Eval scenes](https://huggingface.co/datasets/manifoldtech/Manifold4D-Eval) |

This repository releases the inference pipeline, model weights, and bundled demo scenes only (training code is not included).

## How it works, step by step

From a monocular clip to a re-shot video, inference runs through three stages: preprocessing, trajectory construction, and manifold-initialized generation.

<div class="steps">

1. **Geometry & semantic preprocessing**: reconstruct per-frame depth, camera poses, and intrinsics with VGGT-Omega; caption the scene with Qwen2.5-VL (Vision-Language Model, VLM), encode text via T5, and segment dynamic objects with SAM3 (Segment Anything Model 3).
2. **Novel camera trajectory**: generate coverage-filtered 6-DOF (six degrees of freedom) trajectories in the source reference frame, or supply custom TUM trajectory files.
3. **Point-cloud proxy & manifold denoising**: rasterize the 4D point cloud along the target trajectory, blend it once into the flow-matching initial noise weighted by coverage, and run the Wan2.1-T2V-14B-based Manifold4D diffusion model conditioned solely on the source video.

</div>

## Environment to reproduce

Running the bundled no-preprocessing demos needs only one high-VRAM CUDA GPU plus the Manifold4D and Wan2.1 weights; preprocessing custom videos requires the additional upstream models.

| Item | Requirement |
| --- | --- |
| Python & stack | Python ≥ 3.10 (verified with Python 3.10 · `torch 2.8.0+cu128` · `flash-attn 2.8.3.post1` · `diffusers 0.40`) |
| GPU | Single high-VRAM CUDA NVIDIA GPU (compiled `flash-attn` required for full-resolution runs) |
| Core inference deps | `Wan2.1` repo + `Wan2.1-T2V-14B` base weights + `manifoldtech/Manifold4D` modules |
| Preprocessing deps (custom clips) | `VGGT-Omega` (gated access), `SAM3.1`, `Qwen2.5-VL-7B-Instruct` (or a hand-written `caption.txt`) |

## How to run

Start with the three bundled pre-processed demo scenes (`snowboard`, `woman-phone`, `rabbit-basket`) — no VGGT-Omega, SAM3, or Qwen2.5-VL installation is required.

**1. Install inference dependencies and download weights**

```bash
git clone https://github.com/ManifoldTechLtd/Manifold4D.git && cd Manifold4D
pip install torch==2.8.0 torchvision==0.23.0 --index-url https://download.pytorch.org/whl/cu128
pip install -r requirements.txt  # install the matching prebuilt flash-attn wheel per README for full resolution
git clone https://github.com/Wan-Video/Wan2.1 external/Wan2.1
bash scripts/download_weights.sh --with-base
```

**2. Run a bundled demo (defaults: 49 frames, 384×672, CFG 5.0, 50 steps)**

```bash
python -m manifold4d.demo \
    --demo_dir    assets/demo/snowboard \
    --checkpoint  checkpoints/manifold4d \
    --output_dir  output/demo_snowboard \
    --num_steps 50
```

**3. Full pipeline on a custom video (preprocess → generate)**

```bash
ffmpeg -i my_videos/clip.mp4 -q:v 2 data/raw/clip/frame_%06d.png
python scripts/preprocess/run_vggt_caption_t5_sam3_traj.py --data_root data/raw --names clip
python -m manifold4d.generate \
    --scene_dir   data/raw/clip_vggt \
    --trajectory  data/val_traj/clip/f1/trajectory_new/trajectory.npz \
    --checkpoint  checkpoints/manifold4d \
    --output_dir  output/clip_f1 \
    --num_steps 50
```

## What we changed (our adaptations)

Manifold4D builds a manifold-initialized video re-shooting architecture and public inference release on top of Wan2.1-T2V-14B.

| What changed | Why | Where |
| --- | --- | --- |
| Inject point-cloud render once into initial flow-matching noise (weighted by rasterization coverage) | Removes the per-step trust conflict between point-cloud render and source video, reducing drift under large viewpoints | `manifold4d/model14b/manifold4d_14b.py`, `manifold4d/condition/render_cond.py` |
| GPU 4D point-cloud proxy renderer and foreground masking | Produces pixel-aligned target-view coarse geometry for arbitrary trajectories | `manifold4d/rendering/gpu_renderer.py`, `manifold4d/rendering/point_cloud.py` |
| End-to-end preprocessing and trajectory search script | Orchestrates VGGT-Omega, Qwen2.5-VL, T5, SAM3, and coverage-filtered 6-DOF trajectory generation | `scripts/preprocess/run_vggt_caption_t5_sam3_traj.py` |
| Lightweight no-preprocessing demo entry & unified defaults | Lets users verify generation immediately without installing the full preprocessing stack | `manifold4d/demo.py`, `configs/manifold4d.yaml`, `scripts/download_weights.sh` |

## Results (relative only)

Across standard benchmarks and out-of-distribution large-angle trajectories, Manifold4D outperforms conditioning-based re-shooting baselines on camera control and dynamic 3D consistency.

- **Camera control accuracy**: both rotation and translation errors drop substantially relative to the strongest baseline while preserving video fidelity (see the upstream project page and paper for full quantitative tables and synchronized comparisons).
- **Scaling beyond training yaw range**: as camera yaw grows far outside the training distribution, conditioning-based baselines drift and degrade markedly whereas Manifold4D stays aligned with the target trajectory and maintains visual quality.
- **Human preference**: in user studies, Manifold4D leads clearly on trajectory following and dynamic consistency while staying among the top methods in overall visual quality.

## Known limitations

The public repository is an inference-only research release with several practical constraints.

- **Inference only**: training code is not included in the public repository.
- **VRAM and `flash-attn` requirement**: full-resolution inference with the 14B backbone requires compiled `flash-attn` (PyTorch fallback easily runs out of memory), and `torch 2.8.0+cu128` is pinned to avoid Variational Autoencoder (VAE) conv3d errors on newer cuDNN bundles.
- **Heavy custom preprocessing stack**: running on new clips requires separate environments for VGGT-Omega (gated on HuggingFace), SAM3.1, and Qwen2.5-VL.
- **Licensing boundary**: code is `Apache-2.0`, while released weights are restricted to non-commercial research use and upstream base models follow their own licences.

## Related entries

- [MT-Real2Sim-Tutorial (v0.2.1)](./mt-real2sim-tutorial.md)
- Upstream project page & links: [Manifold4D Project Page](https://yongxuqixiang.github.io/Manifold4D-Project-Page/), [arXiv:2608.28174](https://arxiv.org/abs/2608.28174), [HuggingFace weights](https://huggingface.co/manifoldtech/Manifold4D), [HuggingFace eval scenes](https://huggingface.co/datasets/manifoldtech/Manifold4D-Eval)
