---
title: ONS2 控制台使用教程
description: ONS2 :18090 浏览器控制台图文指南，配操作演示视频，覆盖 3D 点云查看、巡检、自然语言指令、遥控接管、深浅色与内嵌调参。
---

# ONS2 控制台使用教程

> 浏览器打开 `http://<机载电脑IP>:18090` 即可操控整车，支持中英双语与全局深浅色切换。

## 实操视频导览

<WikiVideo
  src="/videos/ons2/ons2-web-console-walkthrough.mp4"
  poster="/videos/ons2/ons2-web-console-walkthrough-poster.webp"
  title="ONS2 Web 控制台操作演示"
  caption="3D 点云查看、启动巡检、自然语言指令、遥控接管、浅色主题切换与内嵌机器人调参。"
  duration="1:31"
/>

## 使用示例

<WikiVideo
  src="/videos/ons2/ons2-web-console-usage-example.mp4"
  poster="/videos/ons2/ons2-web-console-usage-example-poster.webp"
  title="ONS2 Web 控制台使用示例"
  caption="巡检页加载 office 地图与路线点、机器人沿规划路径行驶、遥控页相机画面与虚拟摇杆接管、更多页话题与录包。"
  duration="1:29"
/>

## 主界面速览（:18090）

<HotspotImage
  src="/images/ons2/console-inspection-zh.webp"
  alt="ONS2 Web 控制台主界面"
  caption="红色急停固定在右上角，任何页面一键刹停。"
  :hotspots="[
    { id: 1, x: 24, y: 4, title: '版本与健康状态', body: '显示 v0.3.0 与机器人在线状态，点击展开诊断。' },
    { id: 2, x: 81, y: 4, title: '深浅色 & 全屏', body: '一键切换整站浅色/深色（调参弹窗自动同步）与全屏模式。' },
    { id: 3, x: 94, y: 4, title: '常驻红色急停', body: '最高优先级安全锁：立即下发零速，排除险情后再解除。' },
    { id: 4, x: 38, y: 50, title: '3D 点云主视口', body: '左键旋转、滚轮缩放、右键平移；点击点云直接打点。' },
    { id: 5, x: 36, y: 95, title: '视口快捷 Dock', body: '快速切换跟随机器人、俯视与指点前往。' },
    { id: 6, x: 85, y: 12, title: '四大功能页', body: '在「巡检 / 遥控 / 指令 / 更多」之间一键切换。' }
  ]"
/>

## 其他功能页预览

<StepCarousel
  :steps="[
    {
      tag: '指令',
      title: '自然语言与语音指令',
      summary: '输入或说出目标地点，自动规划 3D 路径并反馈进度。',
      image: '/images/ons2/console-command-zh.webp',
      alt: '指令页'
    },
    {
      tag: '遥控',
      title: '虚拟摇杆与键盘接管',
      summary: '适合窄门微调或人工建图录包，手动接管优先于自动巡检。',
      image: '/images/ons2/console-teleop-zh.webp',
      alt: '遥控页'
    },
    {
      tag: '更多 & 浅色主题',
      title: '更多工具与户外浅色模式',
      summary: '集中提供调参、地图工具、录包、日志、诊断；强光环境可切浅色主题。',
      image: '/images/ons2/console-more-light-zh.webp',
      alt: '更多与浅色模式'
    },
    {
      tag: '机器人调参',
      title: '内嵌调参工作台',
      summary: '语言与主题自动跟随主界面，拖拽标定 Odin1 位置倾角后保存生效。',
      image: '/images/ons2/robot-tuner-zh.webp',
      alt: '内嵌机器人调参'
    }
  ]"
/>

## 诊断与巡检排查

- **任务暂停原因直显**：巡检被规划器或安全门控自动暂停时，控制台会在状态提示中直接标明具体原因与排查建议（如「区域未扫描」「目标被占用」「离目标太近」「目标高度与机身高不匹配」「定位或里程计中断」），便于第一时间定位问题。
- **健康检查参数核对**：诊断页「节点健康」顶部常驻「底盘参数」核对卡片，直观显示当前生效底盘类型与尺寸，并在仍使用默认 SW01 参数、修改 `robot_profile.yaml` 后未重启导航栈、或通用底盘无外部节点订阅 `/cmd_vel` 时给出黄色/红色提醒。

## 常用入口速查

| 目标 | 入口 |
| --- | --- |
| 上传地图与启动导航 | 巡检页 → 上传 `.pcd` / `.bin` → 选场地 → **启动导航** |
| 创建循环巡检路线 | 巡检页 → **编辑路线** → 3D 视口逐点点击 → 勾选循环并保存 |
| 户外强光切换浅色 | 顶栏点击 **浅色 / 深色** 按钮 |
| 紧急刹停 | 右上角红色 **紧急停止**（安全确认后再解除） |
| 导出日志与录包 | **更多 → 运行日志 / 诊断 / 录包** |

## 相关文档

- 首次装机与 OTA：[ONS2 从 0 部署使用教程](/zh/tutorials/ons2-deploy-guide)
- 自定义 / 第三方底盘接入：[新底盘适配指南](/zh/tutorials/ons2-chassis-adaptation)
- 下一步制作 `.pcd` 与 `.bin` 地图并切换有图 3D 巡检：[地图采集和导出教程](/zh/tutorials/ons2-map-guide)
- 下载安装向导：[ONS2 一键安装程序](/zh/downloads/odin-installer)
- 导航栈架构：[Odin-Nav-Stack2（v0.2）](/zh/entries/odin-nav-stack2)
