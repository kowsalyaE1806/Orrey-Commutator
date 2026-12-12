# Orrery Commutator

**Orrery Commutator** is a steampunk-space 2D mechanical sports puzzle game built with pure HTML5, CSS3, and JavaScript.

Inspired by an astronomical clockwork orrery, you rotate concentric brass planetary rings, trip mechanical and timed commutator switches, dodge moving gear barriers, and channel a charged plasma energy ball through interconnected orbital paths into the central Solar Core target.

- **Repository:** https://github.com/kowsalyaE1806/Orrey-Commutator
- **GitHub Pages Deployment:** Static-ready for `main` / `/ (root)` at `https://kowsalyae1806.github.io/Orrey-Commutator/` (enabled by repository owner under **Settings → Pages → Deploy from a branch**)

## Features

- **3 Handcrafted Progressive Levels**:
  1. **Level 1 – Orbital Training** (`Training`, `95s` limit): Introduces ring rotation, basic commutator relay switches, bumpers, boost chevrons, and core targeting with an interactive on-screen guide.
  2. **Level 2 – Mechanical Arena** (`Intermediate`, `120s` limit): Adds 3 rotating rings, orbiting brass deflectors, oscillating red plasma overload hazards, and a `12s` timed Chrono switch.
  3. **Level 3 – Cosmic Championship** (`Championship`, `150s` limit): Features 4 interconnected rotating rings, sequential Alpha & Beta locks, a timed Grand Vault seal, moving plasma barriers, and the Championship Victory screen.
- **2D Orbital Physics Engine** (`js/physics.js`): 6-substep circular arc wall collisions, rounded gap end-caps, tangential rotational momentum transfer, centripetal core gravity assist, anti-pinch containment guard, and Kinetic Pulse impulses.
- **Steampunk & Deep-Space Graphics** (`js/renderer.js`): Procedural 2D Canvas brass rings with rivets and degree ticks, twinkling starfields, nebulae, glowing switch-to-gate plasma conduits, velocity vector cues, and particle bursts.
- **Synthesized Web Audio Engine** (`js/audio.js`): Zero-asset Web Audio API sound effects (gear ratchets, bounces, bumpers, combo harmonics, switch relays, victory/game-over fanfares) and clockwork ambient music with mute control and automatic tab-hide suspension.
- **Sports Scoring & Scoreboard** (`js/storage.js`): Combo multipliers (up to `x5`), Energy Gems, time & shield integrity bonuses, Gold/Silver/Bronze medals, and persistent `localStorage` records.
- **Accessibility & QoL** (`index.html`, `css/style.css`, `js/main.js`): Keyboard `:focus-visible` outlines, ARIA live status announcements, `prefers-reduced-motion` support, and automatic pause when switching browser tabs.

## Controls

| Action | Keyboard | Mouse / UI |
| --- | --- | --- |
| Select Ring | `1`–`4`, `W` / `S`, or `Tab` | Click `Ring 1`–`Ring 4` button or click a ring on canvas |
| Rotate Selected Ring | `A` / `D` or `←` / `→` | Hold `Left` / `Right` buttons or drag directly on a ring |
| Launch Ball / Kinetic Pulse | `Space` | Click `LAUNCH BALL` / `KINETIC PULSE` button |
| Pause / Resume | `P` or `Esc` | Click `Pause` / `Resume` |
| Restart Level | `R` | Click `Restart` |
| Mute / Unmute Audio | `M` | Click `Mute` / `Audio` toggle |

## Project Structure

```text
Orrey-Commutator/
├── .github/
│   └── workflows/
│       └── verify.yml
├── .gitignore
├── .nojekyll
├── CHANGELOG.md
├── LICENSE
├── README.md
├── index.html
├── package.json
├── assets/
│   ├── favicon.svg
│   └── orrery-emblem.svg
├── css/
│   └── style.css
├── js/
│   ├── audio.js
│   ├── levels.js
│   ├── main.js
│   ├── physics.js
│   ├── renderer.js
│   └── storage.js
└── tests/
    ├── README.md
    └── verify.js
```

## Running Locally & Verification

No build step or runtime dependencies are required.

1. Clone the repository and open `index.html` in any modern desktop browser (or serve with any static HTTP server):
   ```bash
   git clone https://github.com/kowsalyaE1806/Orrey-Commutator.git
   cd Orrey-Commutator
   ```
2. Run the automated Node.js verification suite (syntax checks, asset checks, simulated 3-level physics solves, timed gate reset, and storage checks):
   ```bash
   npm test
   # or directly:
   node tests/verify.js
   ```

## License

Released under the [MIT License](LICENSE).
