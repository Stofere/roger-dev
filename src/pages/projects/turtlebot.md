---
layout: ../../layouts/ProjectLayout.astro
title: How our TurtleBot used QR codes to park
headline: Can our robot park inside the red lines?
description: If one wheel touched the red tape, we lost five points. In a factory, a robot that stops a few centimeters too soon could miss its charger.
tools: [Python, ROS 2, Nav2]
sourceUrl: "https://github.com/Stofere/turtlebot-autonomous-driving"
summary: Each QR code told our robot which box to park in. We had to figure out the exact spot for the robot to stop and which direction it needed to point.
image: /images/projects/turtlebot/turtlebot-in-a-rectangle-map.webp
imageAlt: Our TurtleBot parked inside the middle of three red boxes, with a QR code on the right wall
highlight:
  src: /videos/projects/turtlebot/round-two-parking.mp4
  poster: /videos/projects/turtlebot/round-two-parking.webp
  width: 960
  height: 1344
  label: Our TurtleBot 4 parks in boxes I and III in round two. A student puts both hands on his head as the robot turns in box I. Students clap when it parks in box III.
result: Second place, Intelligent Robot Task Challenge
year: 2026
location: Guilin, China
---

## The course

In July 2026, Abraham Cahyadi and I competed in the Intelligent Robot Task Challenge at Guangxi Normal University’s robotics summer camp in Guilin, China.

Our TurtleBot 4 had to visit stations A, B, and C in that order. At each station, it scanned a QR code. A `3`, for example, meant it had to park in box III. After all three stops, it had to park inside the red square at the finish gate.

<figure>
  <img
    src="/images/projects/turtlebot/turtlebot-in-a-rectangle-map.webp"
    alt="Our TurtleBot parked inside the middle of three red boxes, with a QR code on the right wall"
    width="1080"
    height="992"
    loading="lazy"
  />
  <figcaption>The referee timed both rounds. If two teams tied on points, the faster team won.</figcaption>
</figure>

## How we mapped the course

I used NoMachine on my laptop to connect to the TurtleBot’s Ubuntu desktop. I ran ROS 2 commands in the robot’s terminal and watched the map take shape in RViz.

<figure class="work-photo">
  <img
    src="/images/projects/turtlebot/roger-with-abraham.webp"
    alt="Two teammates looking at a laptop with a TurtleBot 4 on the table in front of them"
    width="925"
    height="1066"
    loading="lazy"
  />
  <figcaption>Abraham and I at the robotics camp in Guilin.</figcaption>
</figure>

As we drove the TurtleBot around the course, its LiDAR used laser light to measure the distance to the walls. Between scans, the robot kept track of how far it moved and how much it turned. This is called odometry.

GMapping used both readings to draw a map and work out where the robot was on it. Doing both at once is called simultaneous localization and mapping (SLAM).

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

The laser passed right over the tape on the floor. The robot could see the walls, but it couldn’t see the boxes on its map. Abraham and I had to find the center of each box ourselves.

## How we measured the waypoints

During practice, Abraham and I came up with a way to measure each stop, or waypoint, using the TurtleBot itself. We put it in the start area. I ran `ros2 run teleop_twist_keyboard teleop_twist_keyboard` in the robot’s terminal. That let me drive it slowly with the keyboard.

At each box, we aimed for the center and turned the robot to face the QR code. Driving it there by hand took time, but it let us check that the whole robot fit inside the red lines.

I ran `ros2 topic echo /waypoints` to read the robot’s position on the map. I wrote down each stop by hand in `coordinates.csv` as `[x, y, yaw]`. The first two numbers give the position in meters. The last one, `yaw`, tells the robot which way to face, in degrees.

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
    poster="/videos/projects/turtlebot/missed-qr-scan.webp"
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

In our Python program, `0` meant the camera hadn’t read a code in 10 seconds. The program skipped that box and sent the robot to the finish gate. We learned to check the camera view at each stop, too.

Sometimes the TurtleBot turned too far or stopped close to the tape. We checked `xy_goal_tolerance` in Nav2, the software that guided our robot. This setting tells Nav2 how close is close enough. Our first setup allowed the robot to stop up to 25 cm from the target. In a later setup, we cut that to 8 cm.

## The run

With the TurtleBot at the start gate, I launched the Python navigation program from the remote terminal. From there, the robot drove on its own.

The program kept two lists of waypoints. One told the robot where to stop to read each QR code. The other held the parking spots for boxes I, II, and III.

In the example below, the robot read `1` at the **second QR station**. It said “Test number one qualified.” The program looked up **box I** in the parking list and sent its position and angle to Nav2. Once the robot parked, it said it had arrived.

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

In round two, the robot parked in **box II, then III, then I**. The students behind the course clapped when it stopped in box III.

The video at the top opens with our last stop, **box I**. Watch the gap between the wheels and the tape. The robot slows down and turns a little at a time until it faces the right way. One student puts both hands on his head.

## What would change on a factory floor?

During practice, our robot reached the right spot but missed the QR code. That made me wonder about robots in factories. If a robot reaches its charger, how does it know it’s actually charging?

<a href="https://docs.nav2.org/rolling/tutorials/general_tutorials/using_docking/" target="_blank" rel="noopener">Nav2’s Docking Server</a> can help the robot line up with the charger and check whether the battery starts charging. I’d like to try this from different angles and count how often the robot gets it right on the first try.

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
  <figcaption>Guilin, China - July 2026</figcaption>
</figure>

<a href="https://informatika.widyakartika.ac.id/berita.php?id=1784015893" target="_blank" rel="noopener">UWIKA’s competition report</a>
