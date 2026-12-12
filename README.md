# Orrery Commutator

**Orrery Commutator** is a steampunk-space 2D mechanical sports puzzle game built with pure HTML5, CSS3, and JavaScript.

Inspired by an astronomical clockwork orrery, you rotate concentric brass planetary rings, trigger mechanical and timed commutator switches, dodge moving gear barriers, and guide a charged plasma energy ball through interconnected orbital paths into the target astrolabe goal.

## Features

- **3 Handcrafted Progressive Levels**:
  1. **Level 1 – Orbital Training** (`Training`): Learn ring rotation, basic commutator switches, bumpers, and orbital launching.
  2. **Level 2 – Mechanical Arena** (`Intermediate`): Multiple rotating rings, moving gear & plasma overload obstacles, timed chrono-switches, and orbital boost chevrons.
  3. **Level 3 – Cosmic Championship** (`Championship`): Four interconnected rotating rings, dual polarity locks, timed Grand Vault seal, moving barriers, and the Championship Victory screen.
- **Real-Time 2D Orbital Physics**: Sub-stepped circular arc wall collisions, rounded gap end-caps, tangential ring momentum transfer, centripetal gravity assist, kinetic pulse actuator, and spark particle effects.
- **Steampunk & Deep-Space Aesthetics**: Custom 2D Canvas brass gears, riveted rings, starfields, nebulae, pulse-ready indicator aura, trajectory cues, and glowing plasma conduits.
- **Accessibility & QoL**: Keyboard `:focus-visible` outlines, ARIA live status announcements, `prefers-reduced-motion` support, and automatic pause + audio suspend when switching browser tabs.
- **Synthesized Web Audio Engine**: Procedural clockwork music loop, combo harmonics, and crisp mechanical/energy sound effects with mute control (zero external audio dependencies).
- **Persistent Scoreboard**: LocalStorage high scores, best completion times, summary statistics, and Gold/Silver/Bronze medal tracking.

## Controls

- **Select Ring**: `1` / `2` / `3` / `4`, `Tab`, `W` / `S`, or click a ring / HUD selector
- **Rotate Selected Ring**: `A` / `D`, `Left` / `Right`, drag directly on the ring, or use the on-screen rotation buttons
- **Launch Ball / Kinetic Pulse**: `Space` or click the **Launch / Pulse** button
- **Pause / Resume**: `P` or `Esc`
- **Restart Level**: `R`
- **Mute / Unmute Audio**: `M`

## Project Structure

```text
Orrey-Commutator/
├── .github/
│   └── workflows/
│       └── pages.yml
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

## Running Locally & Automated Verification

No build tools or runtime dependencies required.

1. Open `index.html` in any modern desktop browser, or deploy with the included GitHub Pages workflow (`.github/workflows/pages.yml`).
2. Run the automated verification suite (Node.js required):
   ```bash
   npm test
   # or directly:
   node tests/verify.js
   ```

## License

Released under the [MIT License](LICENSE).
