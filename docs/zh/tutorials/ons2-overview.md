---
title: 快速了解 ONS2
description: 3 分钟了解 ONS2（v0.3.0）能做什么、支持哪些传感器/机载电脑/底盘、开箱物料清单与从 0 到跑起来的完整路线图。
---

# 快速了解 ONS2

> **Odin-Nav-Stack2（ONS2）** 是为搭载 **Odin1 / Odin1 Lite** 的轮式或四足机器人打造的一套「开箱即用的自主导航大脑」——**零 ROS 2 源码编译**，通过浏览器即可完成装机、调参、3D 巡检、语音指令、远程遥控与在线升级（当前产品版 **v0.3.0**）。请持续关注 ManifoldTech 版本发布信息，及时使用最新版，获得更多功能支持。

<Figure src="/images/ons2/console-inspection-zh.webp" alt="ONS2 控制台 3D 点云与自主巡检实时画面" caption="打开浏览器即可直观操控：3D 点云实时定位、打点循环巡检、实时避障与一键急停。" :priority="true" />

## ONS2 能做什么

拿到一台装好传感器的机器人后，ONS2 直接提供以下 7 项核心能力，无需自己写导航算法：

<FeatureDeck
  :items="[
    { num: '01', tag: '定位', title: '3D 建图与重定位', summary: '基于 3D 点云地图实时确定机器人位置，也支持不建图的 3D 无图直走。', useCase: '固定办公楼/工厂/园区长期巡检，或临时场地快速测试' },
    { num: '02', tag: '巡检', title: '定点与循环自主巡检', summary: '在浏览器 3D 点云上鼠标点几个航点，机器人按顺序自动往返巡检。', useCase: '机房定时巡检、走廊自动往返、多点位停留' },
    { num: '03', tag: '避障', title: '实时避障与局部规划', summary: '遇到临时行人、纸箱、窄门等障碍自动绕行或刹停，盲区障碍短时记忆。', useCase: '办公区人车混行、狭窄通道通行' },
    { num: '04', tag: '语音', title: '自然语言与语音指令', summary: '在控制台输入或说出目的地（如去某个点位），自动规划 3D 路线前往。', useCase: '展会演示、非专业人员零门槛下达任务' },
    { num: '05', tag: '技能生态', title: '插件化技能市场', summary: '开放式技能插件生态，涵盖 VLM 视觉巡检、智能对话聊天、车牌识别等能力，按需搭配自由编排。', useCase: '巡检异常识别、人机语音交互、园区车辆核查与定制化任务流' },
    { num: '06', tag: '远程操控', title: '浏览器远程监控与遥控', summary: '电脑/平板打开网页（:18090）看 3D 点云、相机画面、虚拟摇杆接管与一键急停。', useCase: '现场试跑、窄门人工微调、远程值守' },
    { num: '07', tag: '运维升级', title: '局域网一键 OTA 升级', summary: '通过运维页（:18099）在线验签升级或一键回滚，已有地图与参数自动保留。', useCase: '后续版本迭代，无需重新拆机刷镜像' }
  ]"
  :page-size="3"
/>

## 支持的传感器、机载电脑与底盘

| 硬件层 | 当前支持 | 选型与接入要点 |
| --- | --- | --- |
| **感知传感器** | **Odin1**（USB 3.0）<br>**Odin1 Lite**（千兆网口） | 两者供电均为 **DC 12V / 2A**；Odin1 须直插主板蓝色 USB 3.0（5000 Mbps），Odin1 Lite 通过一分三航插网线接入（2-Pin 时间同步杜邦线默认悬空不接） |
| **机载电脑** | **RK3576 / RK3588 开发板**<br>**Jetson Orin NX 载板**<br>**x86 NUC 迷你主机** | 要求 **Ubuntu 24.04**（`arm64` 或 `amd64`）、内存 ≥ 2 GB、可用存储 ≥ 15 GB |
| **机器人底盘** | **宇树系列（Go2、AS2、AS2W）**、**璇玑系列（SW01）**、**松灵系列（Scout Mini）**、**越疆 Lubot Mini**<br>**通用 `/cmd_vel` 自定义底盘**（轮式 / 履带 / 四足） | 可视化调参页（`/robot-tuner`）一键切换底盘与横移约束；自定义底盘接入详见 [新底盘适配指南](/zh/tutorials/ons2-chassis-adaptation)。**其它机器人型号欢迎在 [GitHub Issues](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/issues) 反馈给我们** |

## 开箱物料清单

动手装机前，先核对以下物品是否齐全：

- **机载端**：1 台已装（或待烧录）Ubuntu 24.04 的机载电脑 + 对应直流电源适配器。
- **传感器与线材**：1 台 Odin1（配锁紧 USB 3.0 数据线 + 航插转 DC 12V / 2A 电源线）或 Odin1 Lite（配一分三航插线 + DC 12V / 2A 电源线）。
- **底盘与网络**：机器人底盘 + 同一局域网环境（路由器或直连网线），保证机载电脑开放 SSH（端口 `22`）。
- **操作电脑**：任意 Windows / macOS / Linux 电脑（用于运行一键安装程序与打开浏览器控制台）。

## 阅读路线图

顺着左侧 **ONS2 专栏** 从上往下读，按 7 步即可跑通整车：

1. **开发板系统烧录教程** → 还没有 Ubuntu 24.04 系统时，先看 [开发板系统烧录教程](/zh/tutorials/board-system-flashing)（含 4 类开发板连电脑刷机接线图与步骤）。
2. **ONS2 一键安装程序** → 前往 [ONS2 一键安装程序](/zh/downloads/odin-installer) 获取 Windows / macOS / Linux 单文件图形工具。
3. **ONS2 从 0 部署使用教程** → 按 [ONS2 从 0 部署使用教程](/zh/tutorials/ons2-deploy-guide) 核对 Odin1 / Odin1 Lite 接线图、跑完 6 步一键装机，并在 `/robot-tuner` 拖滑块量好车体尺寸与传感器位姿。
4. **新底盘适配指南（非预适配底盘必看）** → 第三方或自研底盘按 [新底盘适配指南](/zh/tutorials/ons2-chassis-adaptation) 安装厂商 SDK、接入 `/cmd_vel` 并完成首次使用检查。
5. **ONS2 控制台使用教程（默认 3D 无图首跑、遥控与巡检）** → 按 [ONS2 控制台使用教程](/zh/tutorials/ons2-web-console) 打点巡检、语音下达指令、录包诊断；后续版本升级走 `:18099` 运维台即可。
6. **地图采集和导出教程（固定场地有图 3D 巡检）** → 按 [地图采集和导出教程](/zh/tutorials/ons2-map-guide) 使用 Q9000 或 Odin 设备采集数据，并通过 **MindCloudX AI（XAI）云平台**（推荐）或 MindCloud Studio 导出 `.pcd` + `.bin` 地图上传切换有图模式。
7. **更多进阶开发文档（GitHub）** → 自定义底盘、参数深调与语音模型部署可直接查阅 GitHub 上游文档：[机器人接入](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/03_integrate_your_robot.zh-CN.md) · [参数调优](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/02_parameter_tuning.zh-CN.md) · [语音模型部署](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/voice_model_deployment.md)。

::: tip 新手首次上车安全提示
首次接好自定义底盘测试时，建议先将轮子架空或在空旷平地用低速测试遥控前/后/左/右转向是否正确，确认右上角红色 **紧急停止** 按钮随时可一键刹停后再开启自动巡检。
:::

## 适用场景与注意事项

提前了解适用范围，能帮你更快判断 ONS2 是否匹配你的现场：

- **最适合的场景**：室内办公区、走廊、厂房、仓库、展厅及室外园区等具备常规几何/视觉特征的环境。
- **有图模式 vs 3D 无图模式**：刚安装完成默认使用 **3D 无图模式**，适合快速验证实时避障与局部通行；固定场地多点往返巡检在导入地图后切换为 **有图 3D 巡检**（定位稳、可保存固定路线）。
- **注意事项**：
  - 大面积纯白无纹理长走廊、整面落地透明玻璃或强镜面反射环境容易影响点云与重定位稳定性；
  - 极端强逆光、大雨、大烟雾或浓粉尘场景会影响传感器感知与导航表现；
  - 建图后的场地若发生大范围布局改造，建议重新采集并更新地图。

## 暂时没有真机？先在仿真器里体验

如果手头暂时没有传感器或实体底盘，也可以先在带独立显卡的电脑上通过 **[MT-Real2Sim-Tutorial](/zh/entries/mt-real2sim-tutorial)**（基于 Isaac Sim 6.2 + 3DGS 的真实场景仿真器）一键启动网页端控制台，直接体验 ONS2 在真实 3D 重建场景中的完整导航流程。

> 想深入了解导航栈底层算法模块、源码结构与 v0.2 技术笔记？请移步算法条目：[Odin-Nav-Stack2（v0.2）](/zh/entries/odin-nav-stack2)。
