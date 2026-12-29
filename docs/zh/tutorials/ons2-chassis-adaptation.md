---
title: 新底盘适配指南
description: "面向第三方或自研底盘的 ONS2 接入指南：安装厂商 SDK，复制 ROS 2 Python/C++ /cmd_vel 桥接模板，在 /robot-tuner 标定并完成首次使用检查。"
---

# 新底盘适配指南

> 适用于尚未预适配的轮式、履带或四足底盘。全程不需要修改 ONS2 容器，只需在宿主机安装厂商 SDK 并运行一个 `/cmd_vel` 桥接节点。

## 先确认：你的底盘是否需要自己写桥接？

| 底盘类型 | 应该怎么做 |
| --- | --- |
| **官方已提供适配的底盘**（无需自写桥接） | **宇树系列（Go2、AS2、AS2W）**、**璇玑系列（SW01）**、**松灵系列（Scout Mini）**、**越疆 Lubot Mini**。使用对应官方适配包完成部署后，只需在 `/robot-tuner` 核对车身与传感器位姿。 |
| **其它第三方 / 自研底盘**（轮式 / 履带 / 四足等） | 按本页 4 步完成厂商 SDK 安装、`/cmd_vel` 桥接节点编写与首跑检查。 |

<Figure src="/images/ons2/chassis-adapt-flow-zh.svg?v=3" alt="新底盘适配四步流程图" caption="新底盘适配主线：先验厂商底层控制，再接标准 /cmd_vel，最后可视化标定并完成首跑检查。" :priority="true" />

## 第 1 步：安装机器人厂商 SDK 并验证底盘可动

<Figure src="/images/ons2/chassis-bridge-arch-zh.svg?v=2" alt="ONS2 容器、宿主机桥接节点与机器人底盘控制架构" caption="ONS2 容器只输出标准 /cmd_vel；厂商 SDK 与底盘桥接节点部署在宿主机。坐标约定为 +X 前进、+Y 向左、+Z 逆时针左转。" />

- **架构分工**：ONS2 容器以 `--network=host` 运行，负责感知、定位、规划、避障与网页控制；**不需要把厂商 SDK 装进容器**，直接在机载电脑宿主机安装底盘 SDK / 驱动即可。

- **先验底层可控**：用机器人厂商自带例程（CAN / 串口 / 以太网 / RPC）确认三件事——**能低速前进、能原地转向、发零速能立刻刹停**，再进行下一步。

## 第 2 步：编写 /cmd_vel 桥接节点（Python / C++ 模板）

| 项目 | 约定 |
| --- | --- |
| `linear.x` | 前进为 `+`，单位 `m/s` |
| `linear.y` | 向左为 `+`，单位 `m/s`；差速 / 履带底盘置 `0` |
| `angular.z` | 逆时针左转为 `+`，单位 `rad/s` |
| 超时保护 | `0.3–0.5 s` 未收到新指令必须发零速 |
| `ROS_DOMAIN_ID` | ONS2 默认 `98`，桥接节点必须保持一致 |

安装完厂商 SDK 后，只需复制下方任意一份模板，把 `send_to_robot` / `sendToRobot` 中的占位代码替换成你机器人的速度控制与停机 API 即可。

::: code-group

```python [ROS 2 Python (rclpy)]
#!/usr/bin/env python3
"""Minimal /cmd_vel -> vendor SDK bridge for a custom ONS2 chassis."""

import time

import rclpy
from geometry_msgs.msg import Twist
from rclpy.node import Node


class MyRobotBridge(Node):
    def __init__(self):
        super().__init__("my_robot_bridge")
        self.declare_parameter("cmd_vel_topic", "/cmd_vel")
        self.declare_parameter("cmd_timeout", 0.4)
        self.declare_parameter("holonomic", False)
        self.declare_parameter("max_vx", 0.5)
        self.declare_parameter("max_vy", 0.3)
        self.declare_parameter("max_vyaw", 0.8)

        self.cmd_vel_topic = self.get_parameter("cmd_vel_topic").value
        self.cmd_timeout = float(self.get_parameter("cmd_timeout").value)
        self.holonomic = bool(self.get_parameter("holonomic").value)
        self.max_vx = float(self.get_parameter("max_vx").value)
        self.max_vy = float(self.get_parameter("max_vy").value)
        self.max_vyaw = float(self.get_parameter("max_vyaw").value)

        self.last_cmd = (0.0, 0.0, 0.0)
        self.last_cmd_time = None
        self.subscription = self.create_subscription(
            Twist, self.cmd_vel_topic, self.cmd_vel_callback, 10
        )
        self.timer = self.create_timer(0.02, self.control_loop)  # 50 Hz
        self.get_logger().info("listening on {}".format(self.cmd_vel_topic))

    @staticmethod
    def clamp(value, limit):
        return max(-limit, min(limit, value))

    def cmd_vel_callback(self, msg):
        vx = self.clamp(float(msg.linear.x), self.max_vx)
        vy = self.clamp(float(msg.linear.y), self.max_vy) if self.holonomic else 0.0
        vyaw = self.clamp(float(msg.angular.z), self.max_vyaw)
        self.last_cmd = (vx, vy, vyaw)
        self.last_cmd_time = time.monotonic()

    def control_loop(self):
        now = time.monotonic()
        stale = self.last_cmd_time is None or (now - self.last_cmd_time) > self.cmd_timeout
        vx, vy, vyaw = (0.0, 0.0, 0.0) if stale else self.last_cmd
        self.send_to_robot(vx, vy, vyaw)

    def send_to_robot(self, vx, vy, vyaw):
        # TODO: Replace these examples with your vendor SDK calls.
        # if vx == 0.0 and vy == 0.0 and vyaw == 0.0:
        #     robot_sdk.stop()
        # else:
        #     robot_sdk.move(vx=vx, vy=vy, yaw_rate=vyaw)
        pass

    def emergency_stop(self):
        try:
            self.send_to_robot(0.0, 0.0, 0.0)
        except Exception as exc:
            self.get_logger().warn("failed to send final zero velocity: {}".format(exc))


def main():
    rclpy.init()
    node = MyRobotBridge()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.emergency_stop()
        node.destroy_node()
        if rclpy.ok():
            rclpy.shutdown()


if __name__ == "__main__":
    main()
```

```cpp [ROS 2 C++ (rclcpp)]
// Minimal /cmd_vel -> vendor SDK bridge for a custom ONS2 chassis.
#include <algorithm>
#include <chrono>
#include <functional>
#include <memory>
#include <string>

#include "geometry_msgs/msg/twist.hpp"
#include "rclcpp/rclcpp.hpp"

class MyRobotBridge : public rclcpp::Node
{
public:
  MyRobotBridge() : Node("my_robot_bridge")
  {
    cmd_vel_topic_ = declare_parameter<std::string>("cmd_vel_topic", "/cmd_vel");
    cmd_timeout_ = declare_parameter<double>("cmd_timeout", 0.4);
    holonomic_ = declare_parameter<bool>("holonomic", false);
    max_vx_ = declare_parameter<double>("max_vx", 0.5);
    max_vy_ = declare_parameter<double>("max_vy", 0.3);
    max_vyaw_ = declare_parameter<double>("max_vyaw", 0.8);

    subscription_ = create_subscription<geometry_msgs::msg::Twist>(
      cmd_vel_topic_, 10,
      std::bind(&MyRobotBridge::cmdVelCallback, this, std::placeholders::_1));
    timer_ = create_wall_timer(
      std::chrono::milliseconds(20),
      std::bind(&MyRobotBridge::controlLoop, this));  // 50 Hz

    RCLCPP_INFO(get_logger(), "listening on %s", cmd_vel_topic_.c_str());
  }

  ~MyRobotBridge() override
  {
    sendToRobot(0.0, 0.0, 0.0);
  }

private:
  void cmdVelCallback(const geometry_msgs::msg::Twist::SharedPtr msg)
  {
    last_vx_ = std::clamp(msg->linear.x, -max_vx_, max_vx_);
    last_vy_ = holonomic_ ? std::clamp(msg->linear.y, -max_vy_, max_vy_) : 0.0;
    last_vyaw_ = std::clamp(msg->angular.z, -max_vyaw_, max_vyaw_);
    last_cmd_time_ = std::chrono::steady_clock::now();
    have_cmd_ = true;
  }

  void controlLoop()
  {
    const auto now = std::chrono::steady_clock::now();
    const auto age = std::chrono::duration<double>(now - last_cmd_time_).count();
    const bool stale = !have_cmd_ || age > cmd_timeout_;
    if (stale) {
      sendToRobot(0.0, 0.0, 0.0);
    } else {
      sendToRobot(last_vx_, last_vy_, last_vyaw_);
    }
  }

  void sendToRobot(double vx, double vy, double vyaw)
  {
    // TODO: Replace these examples with your vendor SDK calls.
    // if (vx == 0.0 && vy == 0.0 && vyaw == 0.0) {
    //   robot_sdk.stop();
    // } else {
    //   robot_sdk.move(vx, vy, vyaw);
    // }
    (void)vx;
    (void)vy;
    (void)vyaw;
  }

  std::string cmd_vel_topic_;
  double cmd_timeout_{0.4};
  bool holonomic_{false};
  double max_vx_{0.5};
  double max_vy_{0.3};
  double max_vyaw_{0.8};
  double last_vx_{0.0};
  double last_vy_{0.0};
  double last_vyaw_{0.0};
  bool have_cmd_{false};
  std::chrono::steady_clock::time_point last_cmd_time_{std::chrono::steady_clock::now()};
  rclcpp::Subscription<geometry_msgs::msg::Twist>::SharedPtr subscription_;
  rclcpp::TimerBase::SharedPtr timer_;
};

int main(int argc, char ** argv)
{
  rclcpp::init(argc, argv);
  rclcpp::spin(std::make_shared<MyRobotBridge>());
  rclcpp::shutdown();
  return 0;
}
```

:::

也可以直接使用仓库中可运行的独立模板：[examples/generic_chassis_bridge](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/tree/main/examples/generic_chassis_bridge)（含 Python、C++、`CMakeLists.txt` 与完整验证说明）。先按 README 用 dry-run 验证订阅、限幅与 `0.4 s` 超时零速保护，再替换厂商 SDK 钩子：

```bash
python3 examples/generic_chassis_bridge/python/cmd_vel_bridge.py --differential --dry-run
ros2 run generic_cmd_vel_bridge cmd_vel_bridge --ros-args -p differential:=true -p dry_run:=true
```

启动桥接节点后，用下面 3 行确认它确实订阅了速度话题：

```bash
export ROS_DOMAIN_ID=98
python3 my_robot_bridge.py  # C++ 版本则运行编译出的 my_robot_bridge 可执行文件
ros2 topic info /cmd_vel -v  # Subscription count / 订阅者列表中应出现 my_robot_bridge
```

## 第 3 步：在 /robot-tuner 标定车身与 Odin1 位姿

<Figure src="/images/ons2/robot-tuner-zh.webp" alt="机器人调参工作台" caption="在可视化调参页同步核对俯视 / 侧视模型、车体尺寸、Odin1 安装偏移和运动约束。" />

1. 切换底盘接口为 **`通用 /cmd_vel`**（展开「高级参数」核对 `速度话题` 与 `ROS_DOMAIN_ID`）。

2. 设置运动学与首测速度：差速/履带车务必选 **`差速禁止`**（自动锁定 `max_vy = 0`）；首次上车一律选 **`保守`** 速度档与 **`标准/宽松`** 安全余量。

3. 卷尺实测并填入车长/宽/高及 Odin1 相对车身中心的 `X/Y/Z` 与倾角（**低头为正 `+`**），看侧视图确认青色自清除盒底边离地至少 **`5 cm`**（避免平地误报假障碍）。

4. 点击 **保存并重启导航**，等待状态栏显示「已保存」且无红色参数冲突。

保存后，`robot_profile.yaml` 是单一事实来源：导航栈启动脚本与 `web_console` 都会自动读取其中的 `速度话题` / `ROS_DOMAIN_ID`；如果控制台已在运行，修改话题或域后需重启控制台。

## 第 4 步：完成「首次使用检查」与 6 项安全首跑

<StepCarousel
  :steps="[
    {
      tag: '首次使用检查',
      title: '5 项自动体检 + 3 项人工确认',
      summary: '面板实时检查配置落盘、运动学限速、Odin1 在线、底盘订阅链路与急停状态；可一键打开遥控页验方向。',
      image: '/images/ons2/robot-tuner-first-use-zh.webp',
      alt: '机器人调参页首次使用检查面板'
    },
    {
      tag: '遥控验方向与急停',
      title: '低速遥控验方向，红色急停随时可刹停',
      summary: '架空车轮或在空旷区域低速点动前进、后退与左右转向；移动中实测右上角红色急停能立即停车。',
      image: '/images/ons2/console-teleop-zh.webp',
      alt: 'ONS2 控制台遥控页与红色急停按钮'
    }
  ]"
/>

1. **配置已落盘**：`/robot-tuner` 状态显示已保存，且没有红色校验错误。

2. **接口与通信一致**：底盘桥接节点运行在同一个 `ROS_DOMAIN_ID`，首次使用检查能在 `/cmd_vel`（或自定义话题）检测到外部订阅者。

3. **Odin1 点云与位姿在线**：3D 画面有点云；手推机器人时位姿按相同方向平滑移动。

4. **低速点动验方向**：优先架空车轮或在空旷区打开 **遥控** 页，低速点前进/后退/左右，实车方向必须与画面一致；反向先在桥接节点修正符号。

5. **验红色急停**：低速移动时点右上角红色 **急停**（以及物理急停，如有），确认立即刹停且不会自动恢复。

6. **先无图短距试跑**：保持默认 **3D 无图模式**，先发 `1–2 m` 近点，确认能启动、避障并干净刹停，再做更大范围或有图任务。

排查时打开主控制台 **更多 → 诊断**：「节点健康」顶部的底盘参数卡片会持续核对磁盘配置与运行中的导航栈是否一致，并检查通用底盘 `/cmd_vel` 的外部订阅状态。

## 常见问题与下一步

| 问题 | 优先排查 |
| --- | --- |
| `/cmd_vel` 没有外部订阅者 | 桥接节点是否启动、是否与 ONS2 使用同一个 `ROS_DOMAIN_ID`、话题名是否与 `/robot-tuner` 高级参数一致 |
| 前进 / 转向方向相反 | 不要改 ONS2；在桥接节点调用厂商 SDK 前对对应速度分量取反 |
| 差速底盘横向抖动 | 在 `/robot-tuner` 选择「差速禁止」，并确认桥接节点强制 `linear.y = 0` |
| 平地出现假障碍 | 核对 Odin1 低头角符号（低头为 `+`）、安装高度与青色自清除盒离地间隙 |

- 上游参考：[新机器人底盘接入指南（GitHub）](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/03_integrate_your_robot.md)
- 下一步：[ONS2 控制台使用教程](/zh/tutorials/ons2-web-console)
