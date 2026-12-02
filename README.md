# Rocket Bike

A small, browser-based bike riding game made with HTML5, CSS3, vanilla JavaScript, and the Canvas 2D API. No build step or third-party dependencies are required.

## Run locally

Open `index.html` in a modern browser. If your browser blocks JavaScript modules on local files, serve the project folder with any static file server, for example:

```sh
npx serve .
```

Then open the local URL printed by the server.

## Controls

- **W** or **Up Arrow** — fire a short rocket burst (wait for recharge before the next burst)
- **S** or **Down Arrow** — brake
- **A** or **Left Arrow** — lean back in the air
- **D** or **Right Arrow** — lean forward in the air
- **Space** — jump
- **Enter** — start, resume, or continue
- **P** or **Escape** — pause or resume
- **R** or the **RESTART** button — restart the current level with a fresh bike, heat, score, and timer
- Gameplay keys do not scroll the page while riding; held inputs clear when the game loses focus or pauses.
- Pausing stops bike movement, level hazards, effects, and the active timer/countdown until play resumes.
- The HUD awards 10 points per meter traveled and tracks active ride time in Level 1; Level 2 has a visible 30-second countdown. Both timers pause with the game.
- Level 1 is a gentle training trail with one rock; completing it shows the score and time and unlocks Level 2, a longer, steeper ridge run with six rocks, a timed lift gate, and a cool mountain palette.
- The Level 2 gate follows a repeatable opening cycle. It safely blocks the bike when closed and stays raised while the bike passes through.
- Reach the Level 2 finish before the countdown expires. Measured rocket bursts, heat management, and the gate's opening cycle leave a fair route within the limit.
- Rocket flames, boost trails, exhaust, and collision sparks/rings are visual-only effects with bounded, self-cleaning particles; they do not affect movement or collisions.
- Finish detection requires forward movement across the finish line. Continuing to Level 2 resets the bike, heat, timer, score, particles, and level-specific tips.
- Rocket bursts accelerate the bike up to the speed limit; it coasts with rolling friction between bursts, and braking slows it faster. The bike stays within the trail bounds and does not reverse.
- Heat rises while a rocket burst is active and cools once thrust ends. At 100% the engine overheats and locks boost until heat falls to 32% or lower; the HUD and disabled boost control show the cooling state. The HUD bar transitions through safe, warning, and pulsing critical states.
- Rock hazards end the ride on contact. Jump early enough to clear the rocks; a collision stops the bike and triggers one crash effect, and retrying resets the ride.
- Finish and failure screens explain the outcome and show the final level score and active ride time. Retry starts the current level again; completing the campaign offers a fresh ride or return to the menu.

Movement runs on fixed 60 Hz updates, with physics substeps for longer time steps to keep acceleration and braking consistent across display frame rates.

The on-screen controls also work with mouse, touch, and other pointer input. Original sound effects for boost, overheating, collisions, and level completion are synthesized in the browser and can be toggled from the menu or header. Sound is optional; the game remains playable when Web Audio is unavailable.

The ride moves through menu, playing, paused, level-complete, win, and lose states. Each completed level shows its score and active ride time; **Continue to Level 2** starts the next course, and completing Level 2 ends the campaign.

## Project structure

```text
css/style.css       Page layout and responsive styling
js/main.js          Fixed-step game loop, state transitions, and rendering
js/bike.js          Bike state, animated rider, and Canvas artwork
js/physics.js       Movement, terrain contact, and collisions
js/levels.js        Trail terrain and obstacle layout
js/hud.js           Ride statistics and overlays
js/input.js         Keyboard and pointer controls
js/audio.js         Optional synthesized sound effects
js/particles.js     Boost and crash particles
assests/images/     Reserved for game images
assests/sounds/     Reserved for game audio
```
