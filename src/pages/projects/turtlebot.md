---
layout: ../../layouts/ProjectLayout.astro
title: QR-guided precision parking with a TurtleBot
description: In July 2026, Abraham Cahyadi and I competed in the Intelligent Robot Task Challenge at Guangxi Normal University’s robotics summer camp in Guilin, China. Our TurtleBot had to read three QR codes and park in the matching boxes.
tools: [Python, ROS 2, Nav2]
summary: A Python program reads a QR code at each station, looks up the matching parking box in a list of saved waypoints, and sends that position and heading to Nav2.
image: /images/projects/turtlebot/turtlebot-in-a-rectangle-map.webp
imageAlt: Our TurtleBot parked inside the middle of three red boxes, with a QR code on the right wall
result: Second place, Intelligent Robot Task Challenge
year: 2026
location: Guilin, China
---

## The course

Our TurtleBot 4 had to visit QR stations A, B, and C in that order. At each station, it scanned a code to find out whether to park in box I, II, or III. After the third stop, it had to park inside the red square at the finish gate.

<figure>
  <img
    src="/images/projects/turtlebot/turtlebot-in-a-rectangle-map.webp"
    alt="Our TurtleBot parked inside the middle of three red boxes, with a QR code on the right wall"
    width="1080"
    height="992"
    loading="lazy"
  />
  <figcaption>If a wheel touched a red line, we lost five points. If two teams tied on points, the faster team won.</figcaption>
</figure>

## How we mapped the course

I used NoMachine on my laptop to connect to the TurtleBot’s Ubuntu desktop. I ran ROS 2 commands in the robot’s terminal and watched the map take shape in RViz.

As we drove the TurtleBot around the course, its LiDAR measured the distance to the walls. The robot used odometry to estimate how far it traveled and how much it turned between scans.

GMapping combined those estimates with the LiDAR scans to build a 2D map while tracking the robot’s position and heading. This process is called simultaneous localization and mapping (SLAM).

<figure>
  <img
    src="/images/projects/turtlebot/rectangle-map.webp"
    alt="A 2D map with a black rectangular outline around a white interior and no markings for the parking boxes"
    width="1236"
    height="660"
    loading="lazy"
  />
  <figcaption>The black outline shows the walls. All three parking boxes appear as open space on the map.</figcaption>
</figure>

The LiDAR scanned horizontally above the floor, so its beam passed over the red tape. To tell the TurtleBot where to park, we still had to measure the center of each box ourselves.

## How we measured the waypoints

During practice, Abraham and I worked out a way to measure each waypoint with the TurtleBot itself. We put it in the start area. I ran `ros2 run teleop_twist_keyboard teleop_twist_keyboard` in the remote terminal so I could drive it slowly with the keyboard.

At each box, we aimed for the center and turned the robot to face the QR code. Driving it there by hand took time, but it let us check that the whole robot fit inside the red lines.

I ran `ros2 topic echo /waypoints` to read the coordinates on the map and recorded them by hand in `coordinates.csv`. We saved each waypoint as `[x, y, yaw]`. The first two numbers tell the robot where to stop, in meters. The last one tells it which way to face, in degrees.

<figure>
  <img
    src="/images/projects/turtlebot/box-ii-pose.webp"
    alt="Box II practice reading showing x = 1.946 m, y = −0.744 m, and yaw = 179.875°"
    width="737"
    height="537"
    loading="lazy"
  />
  <figcaption>For box II, we took the first two numbers from <code>Translation</code> and the last angle from <code>RPY (degree)</code>. We rounded them to <code>[1.95, -0.74, 180]</code> in our practice file.</figcaption>
</figure>

### What went wrong during practice

On one practice run, the TurtleBot reached the third QR station. My terminal showed `Navigation successful`, but the camera was pointing at a logo on the wall. The QR code was out of view.

<figure>
  <video
    src="/videos/projects/turtlebot/missed-qr-scan.mp4"
    poster="/videos/projects/turtlebot/missed-qr-scan.jpg"
    width="464"
    height="400"
    controls
    playsinline
    preload="none"
    aria-label="The TurtleBot camera and terminal during a failed scan at the third QR station"
  >
    <a href="/videos/projects/turtlebot/missed-qr-scan.mp4">Watch the practice clip (14 seconds)</a>
  </video>
  <figcaption>At 0:08, the terminal shows <code>QR result at point 3: 0</code>.</figcaption>
</figure>

In our Python program, `0` meant that 10 seconds had passed without a valid QR reading. The program skipped the parking task and told Nav2 to head for the finish gate. That run showed us why we had to check what the camera could see from each waypoint.

We also noticed that the TurtleBot sometimes turned too much or stopped close to a red line. We wanted it closer to the center of each box, so we looked at `xy_goal_tolerance` in Nav2. This setting controls how close the robot has to get to its target position. Our first setup allowed 25 cm of error. A later practice setup allowed 8 cm.

## The run

With the TurtleBot at the start gate, I launched the Python navigation program from the remote terminal. From there, the robot drove on its own.

The program kept two lists of waypoints. One told the robot where to stop to read each QR code. The other held the parking spots for boxes I, II, and III.

At the **second QR station**, the TurtleBot read `1` and announced “Test number one qualified.” The program used that number to select **box I**, the first spot on the parking list. It sent the saved position and heading to Nav2, which guided the robot there.

<figure>
  <img
    src="/images/projects/turtlebot/turtlebot-finish-the-qr1.webp"
    alt="The camera view shows the QR code, and the terminal shows the reading and the next navigation goal"
    width="828"
    height="450"
    loading="lazy"
  />
  <figcaption>The terminal shows <code>QR result at point 2: 1</code>. The next goal, <code>[1.02, -0.73, 0]</code>, matches the box I entry in <code>coordinates.csv</code>.</figcaption>
</figure>

Once the TurtleBot parked, it announced its arrival and headed to the last QR station.

## The result

Abraham and I finished second in the Intelligent Robot Task Challenge.

<figure class="portrait">
  <img
    src="/images/projects/turtlebot/competition-award.webp"
    alt="Abraham and I holding our certificates at Guangxi Normal University"
    width="900"
    height="1200"
    loading="lazy"
  />
  <figcaption>Guilin, China · July 2026</figcaption>
</figure>

<a href="https://informatika.widyakartika.ac.id/berita.php?id=1784015893" target="_blank" rel="noopener">UWIKA’s competition report</a>
