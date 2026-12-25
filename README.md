# Orrery Commutator (G0707)

A flip-driven mechanical space sports game built with **HTML5 Canvas, CSS3, and Vanilla JavaScript**.

Control epicycle-arm commutator networks within brass celestial orreries to keep direct current (DC) flowing as split-ring rotors spin while keeping a fragile crystal payload centered on a tilting beam, timing every adjustment around retrograde planetary arms.

## Playable Levels (5 Chambers)

1. **Level 1 — Controlled Tutorial Room (`Tutorial`)**
   - Single primary rotor without retrograde planetary arms; learn commutator flips (`Space`) and crystal beam balance (`A`/`D`).
2. **Level 2 — Retrograde Arena (`Medium`)**
   - Dual spinning rotors (`Q`/`1` and `E`/`2`) with two cycling retrograde planetary arms sweeping the brush zones.
3. **Level 3 — Triad Relay Chamber (`Medium+`)**
   - Triangle-mounted triple-rotor network (`Q`, `E`, `F` or `1`–`3`) with flanking outer retrograde planetary arms.
4. **Level 4 — Counter-Rotating Eclipse (`Hard`)**
   - Triple rotors with a counter-spinning central eclipse rotor and three opposing planetary sweepers under heavier beam drift.
5. **Level 5 — Cosmic Grand Finale (`Champion`)**
   - Full four-rotor celestial arc (`Q`, `E`, `F`, `C` or `1`–`4`) with four cycling planetary arms and peak beam balance challenge.

## Controls

- **Tilt Beam**: `A` / `D`, `←` / `→`, hold the on-screen tilt buttons, or press/drag along the lower beam area
- **Flip Active Rotor**: `Space` or click a rotor hub directly on the canvas
- **Flip Specific Rotor**: `Q`/`1` (R1), `E`/`2` (R2), `F`/`3` (R3), `C`/`4` (R4)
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

- `index.html` — Single-screen layout, HUD bars, 5-level selector, overlays, and 4-rotor commutator console
- `walkthrough.html` — Complete Play Rules & interactive single-stretch walkthrough video reference player (with `.webm` export) for Levels 1–5
- `css/style.css` — Steampunk brass & deep-space visual theme
- `js/levels.js` — 5-level configuration (`Controlled Tutorial Room` through `Cosmic Grand Finale`)
- `js/physics.js` — Split-ring polarity tracking, epicycle flip timing, retrograde collision windows, and sub-stepped crystal beam balance
- `js/renderer.js` — 2D HTML5 Canvas renderer for gears, rotors, DC conduits, retrograde arms, beam, and particles
- `js/audio.js` — Procedural Web Audio API SFX & ambient clockwork music
- `js/storage.js` — LocalStorage records and Gold/Silver/Bronze medal tracking across all 5 chambers
- `js/main.js` — RequestAnimationFrame loop, input handling, and HUD updates
- `js/walkthrough.js` — Single-stretch level clear replay engine & `.webm` recorder
- `tests/verify.js` — Automated gameplay physics & 5-level verification suite
