# Rocket Bike G0264

A browser-based bike game built with HTML5, CSS3, vanilla JavaScript, and the Canvas 2D API. It has no build step or third-party runtime dependencies.

## Run locally

Use a modern browser with Canvas 2D and JavaScript module support. Serving the project over localhost is recommended because browsers may block JavaScript modules when `index.html` is opened directly as a `file://` URL.

From the project root, start Python's built-in static server:

```powershell
py -m http.server 8000
```

If the `py` launcher is unavailable, use `python -m http.server 8000` or `python3 -m http.server 8000`. Open [http://localhost:8000](http://localhost:8000) in your browser. Stop the server with Ctrl+C.

## Controls

| Input | Action |
| --- | --- |
| W or Up Arrow | Tap for one short rocket burst |
| S or Down Arrow | Brake while held |
| A or Left Arrow | Lean back while airborne |
| D or Right Arrow | Lean forward while airborne |
| Space | Jump over rocks |
| P or Escape | Pause or resume |
| R or Restart button | Restart the current level |
| Enter | Start, resume, continue, or retry |

The on-screen brake, boost, and jump controls also support pointer and touch input. Tap boost or jump; hold brake. Sound effects can be toggled from the menu or header.

## Mechanics

- Rocket bursts accelerate the bike; it coasts between bursts and braking reduces speed. A cooldown limits how often another burst can start.
- Boosting adds engine heat. Heat cools after thrust ends. At 100% the engine overheats and boost stays locked until heat falls to 32% or lower.
- The HUD shows score, time, level, speed, and engine heat. Score is earned by distance and resets for each level.
- Rock contact ends the ride. Jump early to clear hazards. A closed lift gate blocks progress without causing a crash.
- Pause stops gameplay and the active timer. Restart resets the bike, heat, score, timer, and level effects.
- Sound effects are synthesized with Web Audio. No sound files are required, and the game remains playable if Web Audio is unavailable.

## Levels

1. **Training** — An untimed introduction with a single rock and a finish line. Complete it to continue to Level 2.
2. **Ridge Run** — A longer route with six rocks, a repeating lift-gate cycle, and a 30-second countdown. Time boost bursts, cool the engine, and pass the gate while it is open.

The completion and failure screens show the score and ride time for the current level. A collision or Level 2 timeout offers a retry; completing both levels offers a fresh campaign.

## Testing

There is no automated test runner configured. After starting the local server, use this manual smoke-test checklist:

1. Open the instructions, start a ride, and check keyboard and on-screen controls.
2. Tap boost, release it, and observe acceleration, heat gain, cooldown, and cooling. Repeated bursts should trigger overheat lockout; wait for heat to reach 32% or lower and verify boost returns.
3. On Level 1, collide with the rock and verify the loss screen and retry. Restart and jump the rock, then reach the finish and continue to Level 2.
4. On Level 2, watch the gate open and close, pass it while open, and reach the finish before the countdown expires. Separately, let the timer expire and verify the timeout screen.
5. Pause during Level 2 and confirm the countdown stops. Resume, restart, and confirm the ride state resets.
6. Check the browser developer console for errors.

## Project structure

```text
index.html          Game page and interface
css/style.css       Page layout and responsive styling
js/main.js          Game loop, state transitions, and Canvas rendering
js/bike.js          Bike state and Canvas artwork
js/physics.js       Movement, terrain contact, and collisions
js/levels.js        Terrain, obstacles, and lift-gate timing
js/hud.js           Ride statistics and status panels
js/input.js         Keyboard and pointer controls
js/audio.js         Optional synthesized sound effects
js/particles.js     Boost, exhaust, and collision effects
assests/images/     Reserved for image assets
assests/sounds/     Reserved for sound assets
```

The asset folders currently contain placeholders only; the game does not reference external image or sound files.
