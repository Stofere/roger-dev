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
  label: Our TurtleBot 4 parks in boxes I and III in round two.
result: We got second place in the Intelligent Robot Task Challenge
year: 2026
location: Guilin, China
---

## The course

In July 2026, our team of four competed in the Intelligent Robot Task Challenge at Guangxi Normal University’s robotics summer camp in Guilin, China.

Our TurtleBot 4 had to visit QR stations A, B, and C in that order. At each station, it scanned a QR code. A `3`, for example, meant it had to park in box III. After all three stops, it had to park inside the red square at the finish gate.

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

I’m Roger Jeremy, and my teammates are Abraham Cahyadi Ho, Devi Dwi Purwanto, and Tiara Sawitri.

Abraham and I wrote the code that makes the robot to drive autonomously.

One of our team members also made sure the robot was in the correct position, ready to operate, and monitor its condition.

Mrs. Devi reviewed our code to ensure it followed the course instruction. She also helped us determine which direction the robot should turn and how many degress to reach its destination.

Tiara supported and encouraged us throughout this project.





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

We practiced make the robot moves into a circle on the classroom floor. In the arena, our practicing program provides three patterns to choose from. Option 1 was `Kotak 1 m x 1 m`, a square. Option 2 was `Infinity`, an infinity symbol. Option 3 was `Bintang 5 sudut`, a five-pointed star. We tried options 2 and 3. RViz, our map viewer, showed the robot’s path as a thin green line.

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

## How we mapped the course

I used NoMachine on laptop to connect to the TurtleBot’s Ubuntu desktop. From there, I ran ROS 2 commands in the robot’s terminal and watched the map take shape in RViz.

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

For mapping, we drove the TurtleBot around the arena map with the keyboard. Its LiDAR used laser light to measure the distance to the walls. Between scans, the robot kept track of how far it moved and how much it turned. This is called odometry.

I ran the course’s `gmapping.sh` script, and it opened three more terminals.

The first ran SLAM Toolbox, the ROS 2 package that makes the map. It used both readings to draw the walls and work out where the robot was at the same time. That’s called simultaneous localization and mapping (SLAM).

The second opened RViz2, the ROS 2 version of RViz. It doesn’t make the map. It shows what the robot sends, such as the map, the laser readings, and the robot’s position.

The third let me drive the robot with the keyboard.

<figure>
  <img
    src="/images/projects/turtlebot/gmapping-terminals.webp"
    alt="Three terminal views. Terminal 1 runs ./gmapping.sh. Terminal 2 shows the log from slam_toolbox, which builds the map. Terminal 4 shows the driving keys: u, i, o, j, k, l, m, comma, and period."
    width="1400"
    height="962"
    loading="lazy"
  />
  <figcaption>From the course slides. Terminal 1 runs <code>gmapping.sh</code>. Terminal 2 builds the map, 3 opens RViz, and 4 shows the keys for driving.</figcaption>
</figure>

<figure>
  <img
    src="/images/projects/turtlebot/rectangle-map.webp"
    alt="A 2D map with a black rectangular outline around a white interior and no markings for the parking boxes"
    width="1236"
    height="660"
    loading="lazy"
  />
  <figcaption>The result of mapping with SLAM Toolbox and RViz2. The black outline shows the walls. All three parking boxes appear as open space on the map.</figcaption>
</figure>

The laser passed right over the tape on the floor. The walls showed up on the map, and the boxes didn’t. My team and I had to find the center of each box ourselves.

## When the robot was glitching

This was the most annoying problem we had. I ran `nav.py`, and the robot didn’t move.

<figure>
  <video
    src="/videos/projects/turtlebot/robot-not-moving.mp4"
    poster="/videos/projects/turtlebot/robot-not-moving.webp"
    width="960"
    height="600"
    controls
    playsinline
    preload="none"
    aria-label="A handheld recording of a laptop screen. The terminal runs nav.py and stops at “AMCL data has been received.” On the map, the robot stays in the bottom left corner while a clock counts to 1 minute 10 seconds."
  >
    <a href="/videos/projects/turtlebot/robot-not-moving.mp4">Watch the robot not moving (16 seconds)</a>
  </video>
  <figcaption>The clock starts when I run <code>nav.py</code>, and most of the wait plays at 10× speed. At 1:10, the robot still hasn’t moved.</figcaption>
</figure>

The last line in the clip, `AMCL data has been received.`, means the program had the robot’s estimated position on the map. `Nav2 is ready for use!` should have come next. More than a minute later, it still hadn’t appeared.

Another time, the robot didn’t move again, but the terminal stopped at a different line.

<figure>
  <video
    src="/videos/projects/turtlebot/robot-not-moving-again.mp4"
    poster="/videos/projects/turtlebot/robot-not-moving-again.webp"
    width="960"
    height="600"
    controls
    playsinline
    preload="none"
    aria-label="A second handheld recording of a laptop screen. The terminal runs nav.py, prints “Nav2 is ready for use!”, and stops at “Waiting for system initialization...”. On the map, the robot stays in the bottom left corner while a clock counts to 1 minute 10 seconds."
  >
    <a href="/videos/projects/turtlebot/robot-not-moving-again.mp4">Watch the robot not moving again (17 seconds)</a>
  </video>
  <figcaption>This clip also plays most of the wait at 10× speed. At 1:10, the terminal still says <code>Waiting for system initialization...</code>.</figcaption>
</figure>

This time, `Nav2 is ready for use!` did appear. The next line said `Waiting for system initialization...`. So we waited, and the robot still didn’t move.

The first message was about Nav2, the software that guides the robot to a goal. The second came from our own program, `nav.py`. It wouldn’t send the robot anywhere until it had laser readings on `/scan` and the robot’s estimated position and heading on `/amcl_pose`. On a different practice run, it printed `System initialization completed.` and then `QR point 1/3`, and the robot could start.

The line `amcl/get_state service not available, waiting...` looks like the problem, but it isn’t. AMCL is the program that works out where the robot is on the map. When this line appeared, `nav.py` hadn’t found it yet. A moment later it did. We know that because `Nav2 is ready for use!` can’t appear until AMCL answers. What never came was the robot’s position. In the first clip, `AMCL data has been received.` shows that it arrived. In this one, that line is missing.

`Waiting for system initialization...` didn’t tell me what was wrong. When our robot wouldn’t move, I opened a terminal through NoMachine and ran `ros2 topic list`. Sometimes `/wheel_status`, `/odom`, or `/scan` was missing from the list, most often `/scan`. A topic can be listed without sending any data, so this was only a first check.

<figure>
  <img
    src="/images/projects/turtlebot/topic-list.webp"
    alt="The output of ros2 topic list in two columns. White boxes mark the camera topics, /odom, /scan, and three wheel topics."
    width="1231"
    height="613"
    loading="lazy"
  />
  <figcaption>The manual guide book from the course told us to wait for this full list. The boxes mark topics to look for, including <code>/odom</code>, <code>/scan</code>, and <code>/wheel_status</code>.</figcaption>
</figure>

The funny thing here is this method is totally work for this robot's glitch, so the services it would appears, even this method is simpler, but it cannot be underestimated xD.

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
    aria-label="Roger Jeremy holds a TurtleBot 4 up to the vent of a tall white air conditioner and smiles at the camera. The camera moves closer to show the battery’s plug hanging loose."
  >
    <track
      src="/videos/projects/turtlebot/cooling-the-robot.en.vtt"
      kind="subtitles"
      srclang="en"
      label="English"
      default
    />
    <a href="/videos/projects/turtlebot/cooling-the-robot.mp4">Watch the robot cool down (9 seconds)</a>
  </video>
  <figcaption>Cooling the TurtleBot in front of the lab’s air conditioner, with its battery unplugged due to overheating. The sound is from later in the same recording.</figcaption>
</figure>

So I took my time and restarted the robot in this order:

1. Shut it down cleanly and wait one to two minutes.
2. Unplug the battery.
3. Switch the robot on and off to use up any power left inside.
4. Hold it in front of the lab’s air conditioner to cool.
5. Plug the battery back in, power up, and wait two to three minutes before reconnecting through NoMachine.

The robot in the clip had been running since 10 in the morning, and we recorded this at 6 p.m. You can hear someone ask who was more tired, the robot or the human. The answer was the robot, lol.

<figure>
  <img
    src="/images/projects/turtlebot/turtlebot-hardware.webp"
    alt="A TurtleBot 4 seen from above on a desk. Its computer tray is pulled out, showing a fan, a circuit board, and cables. A blue battery pack rests on top next to the round LiDAR."
    width="1200"
    height="900"
    loading="lazy"
  />
  <figcaption>The camp’s TurtleBot 4 with its computer tray pulled out. The blue battery sits on top, next to the round LiDAR.</figcaption>
</figure>

<figure class="work-photo">
  <img
    src="/images/projects/turtlebot/jetson-evidence.webp"
    alt="A desktop with NVIDIA’s green eye logo as its wallpaper. Below it are two shortcuts up close, Jetson Support Forums and Jetson Developer Zone, and a top bar with an NVIDIA icon that says 25W."
    width="600"
    height="686"
    loading="lazy"
  />
  <figcaption>The robot’s desktop on a camp slide, two of its shortcuts up close, and the NVIDIA icon from our own robot’s screen.</figcaption>
</figure>

Fun fact: a <a href="https://turtlebot.github.io/turtlebot4-user-manual/overview/features.html" target="_blank" rel="noopener">standard TurtleBot 4</a> uses a Raspberry Pi 4B. I believe this robot used an NVIDIA Jetson instead, because when I remoted it, its desktop had Jetson shortcuts and an NVIDIA icon that showed the power mode, `25W`. I forgot to check the exact model on the robot itself.

## How we measured the waypoints

During practice, Abraham and I measured each stop, or waypoint, using the TurtleBot itself. We put it in the start area, and I ran `ros2 run teleop_twist_keyboard teleop_twist_keyboard` and `ros2 run tf2_ros tf2_echo map base_link` in the robot’s terminal. 

### What are these function for?

`ros2 run teleop_twist_keyboard teleop_twist_keyboard` here's for controlling the robot with keyboard.

`ros2 run tf2_ros tf2_echo [source_frame] [target_frame]` 
We filled the source frame `map` and target frame `base_link` here's for checking the robot location specification in X, Y, Z, Roll, Pitch, and Yaw. But we just need the X, Y, and Yaw here.

Then I drove it slowly with the keyboard.

At each box, we aimed for the center and turned the robot to face the QR code. Driving it there took time, but it let us check that the whole robot fit inside the red lines.

Then we read the robot’s position and rotation on the map. Rotation comes as three angles. Roll is the turn around the X axis, pitch is the turn around Y, and yaw is the turn around Z, the vertical axis. Mrs. Devi taught us how to work them out in degrees.

Our robot stayed on a flat floor, so each goal needed only three numbers. We wrote them in `coordinates.csv` as `[x, y, yaw]`. The `x` and `y` values give the position in meters. The `yaw` value is the heading, which tells the robot which way to face.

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

That made parking slower. The robot had to move slowly for the last few centimeters, and sometimes it turned back to get closer. In a simulation after the camp, parking took about 5 seconds with 8 cm and 3 seconds with 25 cm. But the robot also stopped about 10 cm from the target instead of 25, and a wheel on the tape cost five points.

<figure class="work-photo">
  <video
    src="/videos/projects/turtlebot/turning-at-the-qr-station.mp4"
    poster="/videos/projects/turtlebot/turning-at-the-qr-station.webp"
    width="478"
    height="850"
    controls
    playsinline
    preload="none"
    aria-label="Seen from above, a TurtleBot 4 leaves the start square and drives to the first QR station. There it turns left and right several times before it faces the QR code on the wall."
  >
    <a href="/videos/projects/turtlebot/turning-at-the-qr-station.mp4">Watch the robot turning at the QR station (25 seconds)</a>
  </video>
  <figcaption>A practice drive from the start to QR station A, at normal speed.</figcaption>
</figure>

In this practice clip, the robot reaches the first QR station after about 8 seconds. Then it takes about 15 more seconds just to face the QR code. It starts turning toward the code four times. Three times, it turns away again, drives a little closer, and starts over.

The clip doesn’t show which setting was loaded, but this is what can happen with 8 cm. The robot drives to the spot first, then turns. While it turns, its estimate of its own position can shift by a few centimeters. If that puts it more than 8 cm away, it has to drive closer and turn again. In the simulation, that happened at 28 of 112 stops with 8 cm, and at only 5 of 112 with 25 cm.

`yaw_goal_tolerance` is the setting for the angle. We made it stricter too, from about 14 degrees to 9. The last turn had to be more exact, which added about 1 second to each stop in the simulation.

Another delay came from `nav.py` itself. Before every goal, it asked Nav2 whether it was ready. That check takes 4 seconds, even when Nav2 has been running the whole time. Asking once at the start would have saved 28 seconds per run.

## The run

With the TurtleBot at the start gate, I launched `nav.py` from the remote terminal. From there, the robot drove on its own. Here’s our whole second round, from the start square to the finish.

<figure class="portrait">
  <video
    src="/videos/projects/turtlebot/round-two-full-run.mp4"
    poster="/videos/projects/turtlebot/round-two-full-run.webp"
    width="480"
    height="864"
    controls
    playsinline
    preload="none"
    aria-label="Our TurtleBot 4 drives the whole course in round two. It leaves the start square, stops at three QR stations, parks in a red box after each one, and ends inside the red square at the finish."
  >
    <a href="/videos/projects/turtlebot/round-two-full-run.mp4">Watch our whole second round (2 minutes 44 seconds)</a>
  </video>
  <figcaption>Round two from start to finish, with no cuts.</figcaption>
</figure>

The program kept two lists of waypoints. One told the robot where to stop to read each QR code. The other held the parking spots for boxes I, II, and III.

In the practice run below, the robot read `1` at the **second QR station** and said “Test number one qualified.” The program looked up **box I** in the parking list and sent its position and angle to Nav2. Once the robot parked, it said it had arrived.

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

The video at the top opens with our last stop, **box I**. Watch the gap between the wheels and the tape. The robot slows down and turns a little at a time until it faces the right way.

## Another team had the same problem

At the competition, another team’s robot wouldn’t move, just like ours in practice. In my opinion, these components inside robots had a lot of bugs. The cause may have been different, but I helped them try the same steps, from powering down and unplugging the battery to waiting after startup.

Luckily, it worked. That’s the power of cooling the robot’s computer, hahaha.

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
