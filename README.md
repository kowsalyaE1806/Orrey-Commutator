# Orrery Commutator (G0707)

A flip-driven mechanical space sports game built with **HTML5 Canvas, CSS3, and Vanilla JavaScript**.

Control epicycle-arm commutator networks within brass celestial orreries to keep direct current (DC) flowing as split-ring rotors spin while keeping a fragile crystal payload centered on a tilting beam, timing every adjustment around retrograde planetary arms.

## Playable Levels (Exact 2-Level Structure)

1. **Level 1 — Controlled Tutorial Room (`Tutorial`)**
   - Master basic epicycle-arm commutator flips to keep direct current flowing as the spinning split-ring rotor alternates polarity (`+` / `−`).
   - Balance the tilting brass beam (`A` / `D` or arrow keys / pointer) so the fragile crystal payload stays centered for boosted DC charging before retrograde arms enter play.
2. **Level 2 — Retrograde Finale (`Medium`)**
   - Dual spinning rotors (`Q` / `1` and `E` / `2`, or click directly on rotors) plus two cycling **retrograde planetary arms**.
   - Time every commutator flip cleanly around retrograde danger zones while keeping the crystal centered under heavier beam torque drift.

## Controls

- **Tilt Beam**: `A` / `D`, `←` / `→`, hold the on-screen tilt buttons, or press/drag along the lower beam area
- **Flip Active Rotor**: `Space` or click a rotor hub directly on the canvas
- **Flip Specific Rotor**: `Q` / `1` (Rotor 1) and `E` / `2` (Rotor 2)
- **Pause / Resume**: `P` or `Esc`
- **Instant Restart**: `R`
- **Toggle Sound**: `M`

## Running & Verification

Open `index.html` directly in any modern browser or serve via static HTTP/GitHub Pages.

Run the automated Node.js verification suite:

```bash
npm test
```

## Project Structure

- `index.html` — Single-screen layout, HUD bars, menus, overlays, and commutator console
- `css/style.css` — Steampunk brass & deep-space visual theme
- `js/levels.js` — Exact 2-level configuration (`Controlled Tutorial Room`, `Retrograde Finale`)
- `js/physics.js` — Split-ring polarity tracking, epicycle flip timing, retrograde collision windows, and sub-stepped crystal beam balance
- `js/renderer.js` — 2D HTML5 Canvas renderer for gears, rotors, DC conduits, retrograde arms, beam, and particles
- `js/audio.js` — Procedural Web Audio API SFX & ambient clockwork music
- `js/storage.js` — LocalStorage records and Gold/Silver/Bronze medal tracking
- `js/main.js` — RequestAnimationFrame loop, input handling, and HUD updates
- `tests/verify.js` — Automated gameplay physics & G0707 specification test suite
