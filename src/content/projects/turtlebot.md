---
title: How our TurtleBot used QR codes to park
headline: Can our robot park inside the red lines?
description: The red tape didn’t show up on our TurtleBot’s map. If one wheel touched it, we lost five points.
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
result: We got second place in the Intelligent Robot Task Challenge
year: 2026
location: Guilin, China
---

## The course

In July 2026, our team of four competed in the Intelligent Robot Task Challenge at Guangxi Normal University’s robotics summer camp in Guilin, China.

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

## Our team

I’m Roger Jeremy, and my teammates were Abraham Cahyadi Ho, Devi Dwi Purwanto, and Tiara Sawitri.

Abraham and I worked through the code together. We kept switching places, one of us at the laptop and the other looking after the robot.

Devi, our lecturer, specializes in machine learning and taught us the math behind the robot’s rotation. Tiara gave us support and encouragement.

<figure>
  <img
    src="/images/projects/turtlebot/team-in-the-lab.webp"
    alt="Four teammates wearing blue lanyards sit behind computer monitors and smile at the camera"
    width="1200"
    height="800"
    loading="lazy"
  />
  <figcaption>The four of us in the computer lab during the summer camp.</figcaption>
</figure>

## How we practiced turning

In our earlier exercises, a Python program sent forward and turning speeds to the robot on `/cmd_vel`. In ROS 2, a named channel like this is called a topic.

We practiced a circle on the classroom floor. In the arena, we chose patterns from a menu called `PILIH POLA`, Indonesian for “choose a pattern.” Option 2 was `Infinity`, a figure eight. Option 3 was `Bintang 5 sudut`, a five-pointed star. RViz, our map viewer, showed the robot’s path as a thin green line.

<figure>
  <video
    src="/videos/projects/turtlebot/practice-patterns.mp4"
    poster="/videos/projects/turtlebot/practice-patterns.webp"
    width="1080"
    height="640"
    controls
    playsinline
    preload="none"
    aria-label="Three practice clips side by side. A TurtleBot 4 turns on a classroom floor, drives a figure eight in the arena, and drives a star in the arena."
  >
    <a href="/videos/projects/turtlebot/practice-patterns.mp4">Watch the three practice patterns (20 seconds)</a>
  </video>
  <figcaption>From left to right, part of a circle, a figure eight at 2× speed, and a star at 2.5× speed. Follow the blue battery to see the robot turn.</figcaption>
</figure>

Our star code repeated two steps five times. The robot drove in a straight line, then turned 144 degrees. If a turn stopped too early, the next line would start in the wrong direction.

Turning mattered again at the QR stations, where the robot had to stop with its camera facing the code.

## How we mapped the course

I used NoMachine on my laptop to connect to the TurtleBot’s Ubuntu desktop. From there, I ran ROS 2 commands in the robot’s terminal and watched the map take shape in RViz.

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

For mapping, we drove the TurtleBot around the course with the keyboard. Its LiDAR used laser light to measure the distance to the walls. Between scans, the robot kept track of how far it moved and how much it turned. This is called odometry.

The camp’s `gmapping.sh` script started a program that used both readings to draw a map and work out where the robot was on it. Doing both at once is called simultaneous localization and mapping (SLAM).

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

The laser passed right over the tape on the floor. The walls showed up on the map, and the boxes didn’t. Abraham and I had to find the center of each box ourselves.

## When the robot sat still

On one practice attempt, `Nav2 is ready for use!` appeared in the terminal. Our robot stayed at the start. The next line said `Waiting for system initialization...`. So we waited, and the robot still didn’t move.

The first message was about Nav2, the software that guides the robot to a goal. The second came from our own program, `nav.py`. It wouldn’t send the robot anywhere until it had laser readings on `/scan` and the robot’s estimated position and heading on `/amcl_pose`. On a different practice run, it printed `System initialization completed.` and then `QR point 1/3`, and the robot could start.

The waiting message didn’t tell me what was wrong. When our robot wouldn’t move, I opened a terminal through NoMachine and ran `ros2 topic list`. Sometimes `/wheel_status`, `/odom`, or `/scan` was missing from the list, most often `/scan`. A topic can be listed without sending any data, so this was only a first check.

I thought the robot’s computer might be getting too hot.

<figure class="work-photo">
  <video
    src="/videos/projects/turtlebot/cooling-the-robot.mp4"
    poster="/videos/projects/turtlebot/cooling-the-robot.webp"
    width="478"
    height="850"
    controls
    playsinline
    preload="none"
    aria-label="A student holds a TurtleBot 4 up to the vent of a tall white air conditioner and smiles at the camera. The camera moves closer to show the battery’s plug hanging loose."
  >
    <a href="/videos/projects/turtlebot/cooling-the-robot.mp4">Watch the robot cool down (9 seconds)</a>
  </video>
  <figcaption>Cooling the TurtleBot in front of the lab’s air conditioner, with its battery unplugged.</figcaption>
</figure>

So I took my time and restarted the robot in this order:

1. Shut it down cleanly and wait one to two minutes.
2. Unplug the battery.
3. Switch the robot on and off to use up any power left inside.
4. Hold it in front of the lab’s air conditioner to cool.
5. Plug the battery back in, power up, and wait two to three minutes before reconnecting through NoMachine.

The robot in the clip had been running since 10 in the morning. Someone asked who was more tired, the robot or the human. The answer was the robot.

<figure>
  <img
    src="/images/projects/turtlebot/turtlebot-hardware.webp"
    alt="A TurtleBot 4 seen from above on a desk. Its computer tray is pulled out, showing a fan, a circuit board, and cables. A blue battery pack rests on top next to the round LiDAR."
    width="1200"
    height="900"
    loading="lazy"
  />
  <figcaption>The camp’s TurtleBot 4 with its computer tray pulled out. I believe the computer is an NVIDIA Jetson, because the robot’s desktop had Jetson shortcuts. The blue battery sits on top, next to the round LiDAR.</figcaption>
</figure>

The camp’s startup slide said a steady green light meant startup was complete. The light couldn’t tell us whether data was reaching `nav.py`. When I checked the topic list again, the missing topics were back and we could continue practicing. These steps changed several things at once, so I can’t say for certain that heat was the cause.

## How we measured the waypoints

During practice, Abraham and I measured each stop, or waypoint, using the TurtleBot itself. We put it in the start area, and I ran `ros2 run teleop_twist_keyboard teleop_twist_keyboard` in the robot’s terminal. Then I drove it slowly with the keyboard.

At each box, we aimed for the center and turned the robot to face the QR code. Driving it there took time, but it let us check that the whole robot fit inside the red lines.

Then we read the robot’s position and rotation on the map. Rotation comes as three angles. Roll is the turn around the X axis, pitch is the turn around Y, and yaw is the turn around Z, the vertical axis. Devi taught us how to work them out in degrees.

Our robot stayed on a flat floor, so each goal needed only three numbers. I wrote them in `coordinates.csv` as `[x, y, yaw]`. The `x` and `y` values give the position in meters. The `yaw` value is the heading, which tells the robot which way to face.

<figure>
  <img
    src="/images/projects/turtlebot/box-ii-pose.webp"
    alt="Box II practice reading showing x = 1.946 m, y = −0.744 m, and yaw = 179.875°"
    width="737"
    height="537"
    loading="lazy"
  />
  <figcaption>For box II, we took the first two numbers from <code>Translation</code> and the last angle from <code>RPY (degree)</code>. We rounded them to <code>[1.95, -0.74, 180]</code> in our practice file. RPY stands for roll, pitch, and yaw.</figcaption>
</figure>

The camp manual also showed us how to pick a goal on the map in RViz. Running `ros2 topic echo /waypoints` then displayed the coordinates of the goal we had picked.

### From one stop to several

We trained with two programs before the competition. `single_point_nav.py` sent the robot to one destination, where it tried to read a QR code. `multi_point_nav.py` sent it to several stops, and the number in each QR code chose the next box. We adapted both into `nav.py` for the competition.

### What went wrong during practice

On one practice run with `nav.py`, the TurtleBot reached the third QR station. My terminal showed `Navigation successful`, but the camera was pointing at a logo on the wall. The QR code was out of view.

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

In that version of `nav.py`, `0` meant the camera hadn’t read a code in 10 seconds. The program skipped that box and sent the robot to the finish gate. After that, we checked the camera view at each stop, too.

Sometimes the TurtleBot turned too far or stopped close to the tape. We checked `xy_goal_tolerance`, the setting that tells Nav2 how close is close enough. Our first setup allowed the robot to stop up to 25 cm from the target. Later, we cut that to 8 cm.

## The run

With the TurtleBot at the start gate, I launched `nav.py` from the remote terminal. From there, the robot drove on its own.

The program kept two lists of waypoints. One told the robot where to stop to read each QR code. The other held the parking spots for boxes I, II, and III.

In the example below, the robot read `1` at the **second QR station** and said “Test number one qualified.” The program looked up **box I** in the parking list and sent its position and angle to Nav2. Once the robot parked, it said it had arrived.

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

## Helping another team

At the competition, another team’s robot sat still, just as ours had in practice. The cause may have been different, but I helped them try the same steps, from powering down and disconnecting the battery to waiting after startup.

Their team went on to complete the course from start to finish and earn Third Prize. The credit is all theirs.

My own lesson from the camp was to keep reading after `Nav2 is ready for use!` and check the data our program was waiting for.

## The result

Our team finished in second place in the Intelligent Robot Task Challenge.

<figure class="portrait">
  <img
    src="/images/projects/turtlebot/competition-award.webp"
    alt="Abraham and I holding our certificates at Guangxi Normal University"
    width="900"
    height="1200"
    loading="lazy"
  />
  <figcaption>Abraham and I with our certificates in Guilin, July 2026.</figcaption>
</figure>

<a href="https://informatika.widyakartika.ac.id/berita.php?id=1784015893" target="_blank" rel="noopener">UWIKA’s competition report</a>
