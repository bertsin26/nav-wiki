---
entry: manifold4d
title: Manifold4D（ICLR 2027）
summary: 单目视频重拍框架（ICLR 2027）：在点云渲染流形上起噪，沿任意新相机轨迹重绘动态场景。
upstream_repo: https://github.com/ManifoldTechLtd/Manifold4D
upstream_branch: main
upstream_commit: 97ad319
upstream_commit_date: "2026-12-19"
license: Apache-2.0（代码）/ 非商业研究（权重）
status: verified
last_synced: "2026-12-23"
tags:
  - 视频重拍
  - 4D生成
  - 点云流形
  - ICLR 2027
---

# Manifold4D（ICLR 2027）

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

## 这是什么 / 解决什么问题

一句话：Manifold4D（已被 **ICLR 2027** 接收）是一套单目视频重拍（Video Re-shooting）推理框架——输入一段普通单目动态视频和任意目标相机轨迹，就能沿新视角重新生成几何一致的 4D（三维空间加时间）动态视频。

它主要解决现有几何引导视频重拍里的“信任困境”：

- 常见方法在去噪的每一步都把点云渲染图和原视频同时当作条件喂给扩散模型，两者外观与几何存在冲突时，模型容易跑偏或糊掉动态主体。
- 在超出训练范围的大角度新视角下，持续条件化方案往往出现相机轨迹漂移和画质下降。

Manifold4D 的思路很直接：因为点云渲染图本身就与目标视角像素对齐，只需在流匹配（Flow Matching）的**初始噪声阶段一次性注入**（构造“点云渲染流形”），后续去噪全程只以原视频为视觉条件，兼顾高精度相机控制与动态一致性。

## 上游来源

| 项 | 内容 |
| --- | --- |
| 仓库 | [ManifoldTechLtd/Manifold4D](https://github.com/ManifoldTechLtd/Manifold4D) |
| 分支 | `main` |
| 参考 commit | `97ad319`（2026-12-19，公开可见） |
| 许可证 | 代码 `Apache-2.0`；开源权重仅限非商业研究使用 |
| 项目主页 | [Manifold4D Project Page](https://yongxuqixiang.github.io/Manifold4D-Project-Page/) |
| 论文与权重 | [arXiv:2608.28174](https://arxiv.org/abs/2608.28174) · [HuggingFace 模型](https://huggingface.co/manifoldtech/Manifold4D) · [评测数据集](https://huggingface.co/datasets/manifoldtech/Manifold4D-Eval) |

本仓库仅公开发布推理管线、模型权重与内置演示场景，不含训练代码。

## 算法与流程分解

从一段单目源视频到新视角成片，整条推理由“预处理 → 轨迹构造 → 流形起噪生成”三步组成。

<div class="steps">

1. **几何与语义预处理**：用 VGGT-Omega 重建源视频逐帧深度、相机位姿与内参，结合 Qwen2.5-VL 视觉语言模型（Vision-Language Model，VLM）生成文本描述、T5 编码文本特征，并用 SAM3（Segment Anything Model 3）分割动态前景。
2. **新视角轨迹生成**：在源视频参考系下通过覆盖率过滤的 6-DOF（六自由度）搜索生成新相机轨迹，也支持直接传入自定义 TUM 相机轨迹文件。
3. **点云代理渲染与流形起噪**：沿目标轨迹渲染 4D 点云粗代理，按光栅化覆盖率加权一次性注入流匹配初始噪声，再用基于 Wan2.1-T2V-14B 微调的 Manifold4D 模块仅以原视频为视觉条件完成去噪与视频解码。

</div>

## 复现环境

仅运行内置免预处理 Demo 只需单张高显存 CUDA 显卡、Manifold4D 模块权重与 Wan2.1 基础权重；跑完整自定义视频预处理另需额外上游模型。

| 项 | 要求 |
| --- | --- |
| Python 与框架 | Python ≥ 3.10（已验证 Python 3.10 + `torch 2.8.0+cu128` + `flash-attn 2.8.3.post1` + `diffusers 0.40`） |
| GPU | 单张支持 CUDA 的高显存 NVIDIA GPU（全分辨率推理需安装编译版 `flash-attn`） |
| 基础模型依赖 | 推理必选：`Wan2.1` 代码与 `Wan2.1-T2V-14B` 权重 + `manifoldtech/Manifold4D` 权重 |
| 预处理依赖（自定义视频） | `VGGT-Omega`（需申请门控权限）、`SAM3.1`、`Qwen2.5-VL-7B-Instruct`（或手写 `caption.txt`） |

## 怎么跑起来

推荐先跑仓库自带的三个免预处理 Demo 场景（`snowboard`、`woman-phone`、`rabbit-basket`），无需部署 VGGT-Omega、SAM3 或 Qwen2.5-VL。

**1. 安装依赖并下载推理权重**

```bash
git clone https://github.com/ManifoldTechLtd/Manifold4D.git && cd Manifold4D
pip install torch==2.8.0 torchvision==0.23.0 --index-url https://download.pytorch.org/whl/cu128
pip install -r requirements.txt  # 全分辨率需先按 README 安装对应版本的 flash-attn 预编译轮子
git clone https://github.com/Wan-Video/Wan2.1 external/Wan2.1
bash scripts/download_weights.sh --with-base
```

**2. 一行命令跑通内置 Demo（默认 49 帧、384×672、CFG 5.0、50 步）**

```bash
python -m manifold4d.demo \
    --demo_dir    assets/demo/snowboard \
    --checkpoint  checkpoints/manifold4d \
    --output_dir  output/demo_snowboard \
    --num_steps 50
```

**3. 自定义视频完整流程（预处理 → 生成）**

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

## 我们改了什么（适配点）

Manifold4D 围绕 Wan2.1-T2V-14B 基座构建了点云流形起噪架构与完整开源推理交付。

| 改了什么 | 为什么 | 在哪 |
| --- | --- | --- |
| 点云渲染一次性注入初始噪声（按光栅化覆盖率加权） | 消除去噪全程中点云条件与原视频之间的“信任困境”，避免大视角漂移 | `manifold4d/model14b/manifold4d_14b.py`、`manifold4d/condition/render_cond.py` |
| GPU 4D 点云代理渲染与前景掩码提取 | 为任意目标相机轨迹快速生成像素对齐的粗几何代理 | `manifold4d/rendering/gpu_renderer.py`、`manifold4d/rendering/point_cloud.py` |
| 端到端预处理与轨迹搜索脚本 | 一键串起 VGGT-Omega、Qwen2.5-VL、T5、SAM3 与覆盖率过滤 6-DOF 轨迹生成 | `scripts/preprocess/run_vggt_caption_t5_sam3_traj.py` |
| 轻量免预处理 Demo 入口与统一默认推理配置 | 降低试玩门槛，不装预处理大模型也能直接验证生成效果 | `manifold4d/demo.py`、`configs/manifold4d.yaml`、`scripts/download_weights.sh` |

## 效果（只写相对值）

在公开评测集与大角度越界轨迹测试上，Manifold4D 在相机轨迹控制与动态 3D 一致性上均领先于既有条件化重拍基线。

- **相机控制精度**：相比强基线，旋转误差与平移误差均明显下降，目标视角贴合度更高（原始定量表与对比视频见上游项目主页和论文）。
- **大角度泛化能力**：当偏航角幅度大幅超出训练轨迹范围时，持续条件化基线出现明显偏移与退化，而 Manifold4D 仍能紧跟目标轨迹并保持高画质。
- **主观评测表现**：在用户盲测中，Manifold4D 在轨迹跟随和动态一致性维度领先明显，整体视觉质量处于第一梯队。

## 已知限制

当前开源仓库定位为研究推理发布版，使用前需注意以下限制。

- **不含训练代码**：仓库只提供推理管线与预训练权重，未开放训练脚本。
- **显存与 `flash-attn` 强依赖**：14B 基座在全分辨率下必须安装编译版 `flash-attn`，回退到默认注意力实现时极易显存溢出；同时需固定 `torch 2.8.0+cu128` 避免部分驱动下变分自编码器（Variational Autoencoder，VAE）三维卷积报错。
- **完整预处理链路较重**：处理自定义视频需额外配置 VGGT-Omega（HuggingFace 门控权限）、SAM3.1 与 Qwen2.5-VL 多个子环境。
- **权重授权边界**：代码采用 `Apache-2.0`，但发布的模型权重仅限非商业研究使用，第三方基座模型各自遵循原有协议。

## 相关条目

- [MT-Real2Sim-Tutorial（v0.2.1）](./mt-real2sim-tutorial.md)
- 上游项目主页与论文：[Manifold4D Project Page](https://yongxuqixiang.github.io/Manifold4D-Project-Page/)、[arXiv:2608.28174](https://arxiv.org/abs/2608.28174)、[HuggingFace 权重](https://huggingface.co/manifoldtech/Manifold4D)、[HuggingFace 评测集](https://huggingface.co/datasets/manifoldtech/Manifold4D-Eval)
