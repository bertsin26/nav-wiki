---
title: New Chassis Adaptation Guide
description: "Integrate a third-party or custom chassis with ONS2: install the vendor SDK, copy a ROS 2 Python/C++ /cmd_vel bridge template, calibrate in /robot-tuner, and complete the First-Use Check."
---

# New Chassis Adaptation Guide

> For wheeled, tracked, or quadruped bases that are not pre-integrated. You do not need to modify the ONS2 container — install the vendor SDK on the host and run one `/cmd_vel` bridge node.

## First Check: Do You Need a Custom Bridge?

| Chassis type | What to do |
| --- | --- |
| **Officially supported chassis** (no custom bridge needed) | **Unitree series (Go2, AS2, AS2W)**, **Xuanji series (SW01)**, **AgileX series (Scout Mini)**, and **Dobot Lubot Mini**. After deploying with the matching official adaptation package, only verify body size and sensor pose in `/robot-tuner`. |
| **Other third-party or custom bases** (wheeled, tracked, or quadruped) | Follow the 4 steps on this page to install the vendor SDK, write the `/cmd_vel` bridge node, and complete the first-drive checks. |

<Figure src="/images/ons2/chassis-adapt-flow-en.svg?v=3" alt="Four-step new chassis adaptation workflow" caption="Adaptation flow: verify vendor low-level control first, bridge standard /cmd_vel, then tune visually and complete the first-drive safety checks." :priority="true" />

## Step 1: Install Vendor SDK & Verify Base Motion

<Figure src="/images/ons2/chassis-bridge-arch-en.svg?v=2" alt="ONS2 container, host bridge node, and robot chassis control architecture" caption="The ONS2 container emits standard /cmd_vel only; vendor SDKs and the chassis bridge run on the host. Coordinate convention: +X forward, +Y left, +Z counter-clockwise." />

- **Architecture split**: The ONS2 container runs with `--network=host` and handles perception, localization, planning, obstacle avoidance, and the web console. **Do not install the vendor SDK inside the container** — install the chassis SDK or driver directly on the onboard computer host.

- **Verify low-level control first**: Use the robot vendor's own demo (CAN, serial, Ethernet, or RPC) to confirm three things — **the base can move slowly forward, turn in place, and stop immediately on zero velocity** — before continuing.

## Step 2: Write the /cmd_vel Bridge Node (Python or C++ Templates)

| Item | Convention |
| --- | --- |
| `linear.x` | Forward is `+`, in `m/s` |
| `linear.y` | Left is `+`, in `m/s`; force to `0` for differential or tracked bases |
| `angular.z` | Counter-clockwise left turn is `+`, in `rad/s` |
| Timeout protection | Send zero velocity after `0.3–0.5 s` without fresh commands |
| `ROS_DOMAIN_ID` | ONS2 defaults to `98`; the bridge node must use the same domain |

After installing the vendor SDK, copy either template below and replace the placeholder in `send_to_robot` or `sendToRobot` with your robot's velocity-control and stop APIs.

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

You can also use the runnable standalone templates in the repository: [examples/generic_chassis_bridge](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/tree/main/examples/generic_chassis_bridge) (Python, C++, `CMakeLists.txt`, and full verification notes). Follow the README dry-run flow first to verify subscription, clamping, and the `0.4 s` zero-velocity watchdog before replacing the vendor SDK hook:

```bash
python3 examples/generic_chassis_bridge/python/cmd_vel_bridge.py --differential --dry-run
ros2 run generic_cmd_vel_bridge cmd_vel_bridge --ros-args -p differential:=true -p dry_run:=true
```

After starting the bridge node, verify the subscription with these 3 lines:

```bash
export ROS_DOMAIN_ID=98
python3 my_robot_bridge.py  # C++: run the compiled my_robot_bridge executable instead
ros2 topic info /cmd_vel -v  # Subscription count / list should include my_robot_bridge
```

## Step 3: Tune Body Size & Odin1 Pose in /robot-tuner

<Figure src="/images/ons2/robot-tuner-en.webp" alt="Visual robot tuning workspace" caption="Use the visual tuner to verify top/side views, body dimensions, Odin1 mount offsets, and motion constraints together." />

1. Switch the chassis interface to **Generic `/cmd_vel`** (expand **Advanced** and verify `cmd_vel topic` plus `ROS_DOMAIN_ID`).

2. Set kinematics and a safe first-run speed: for differential/tracked bases, select **Diff-drive** (automatically locks `max_vy = 0`); always start with the **Slow** speed tier and **Std/Wide** safety margin.

3. Tape-measure and enter body length/width/height plus Odin1 `X/Y/Z` offset and pitch relative to the body center (**tilted down is `+`**). In the side view, make sure the teal self-clear box clears the floor by at least **`5 cm`** to prevent phantom floor obstacles.

4. Click **Save & Restart Nav**, then wait for the status line to show Saved with zero red validation errors.

Once saved, `robot_profile.yaml` is the single source of truth: both the navigation launch scripts and `web_console` automatically load its `cmd_vel topic` and `ROS_DOMAIN_ID`; if the console is already running, restart it after changing the topic or domain.

## Step 4: Run First-Use Check & 6-Point Safe First Drive

<StepCarousel
  :steps="[
    {
      tag: 'First-Use Check',
      title: '5 automatic checks + 3 manual confirmations',
      summary: 'The panel verifies profile persistence, kinematic limits, Odin1 online state, chassis subscriber link, and E-Stop readiness; one button jumps directly to Teleop.',
      image: '/images/ons2/robot-tuner-first-use-en.webp',
      alt: 'Robot Tuner First-Use Check panel'
    },
    {
      tag: 'Teleop & E-Stop',
      title: 'Verify directions at low speed and test the red E-Stop',
      summary: 'Lift the wheels or use an open area to tap forward, backward, and turning commands at low speed; while moving, confirm the top-right red E-Stop stops the robot immediately.',
      image: '/images/ons2/console-teleop-en.webp',
      alt: 'ONS2 Console Teleop tab and red E-Stop button'
    }
  ]"
/>

1. **Profile saved**: `/robot-tuner` shows Saved with zero red validation errors.

2. **Bridge subscribed**: Your chassis bridge runs on the same `ROS_DOMAIN_ID`, and First-Use Check detects an external subscriber on `/cmd_vel` (or your custom topic).

3. **Sensor online**: The 3D viewport shows live point cloud; pushing the robot by hand moves the pose smoothly in the matching direction.

4. **Teleop direction check**: Preferably with wheels lifted or in an open area, open the **Teleop** tab and tap forward/back/left/right at low speed. Real motion must match screen directions; if reversed, invert signs in your chassis bridge before navigation.

5. **E-Stop test**: While moving slowly, click the top-right red **E-Stop** (and physical E-Stop if present) and confirm immediate stop without auto-resuming.

6. **Short mapless trial**: Keep default **Mapless 3D** mode and send a short `1–2 m` goal first to verify startup, obstacle avoidance, and clean stop before larger or mapped missions.

For troubleshooting, open **More → Diagnostics** in the main console: the Chassis Profile card at the top of **Node Health** continuously checks whether the saved profile matches the running navigation stack and whether a generic chassis has an external `/cmd_vel` subscriber.

## Troubleshooting & Next Steps

| Problem | Check first |
| --- | --- |
| No external subscriber on `/cmd_vel` | Bridge node running, same `ROS_DOMAIN_ID` as ONS2, and topic name identical to `/robot-tuner` Advanced settings |
| Forward or steering direction reversed | Do not change ONS2; invert the matching velocity sign inside the bridge node before calling the vendor SDK |
| Differential chassis jitter | Select **Diff-drive** in `/robot-tuner` and confirm the bridge forces `linear.y = 0` |
| Phantom floor obstacles | Verify Odin1 pitch sign (`+` = tilted down), mount height, and teal self-clear floor clearance |

- Upstream reference: [Integrate Your Own Robot (GitHub)](https://github.com/ManifoldTechLtd/Odin-Nav-Stack2/blob/main/docs/usage/03_integrate_your_robot.md)
- Next page: [Navigation Usage Guide](/en/tutorials/ons2-web-console)
