# Changelog

## 5-Level Expansion (Levels 3–5)
- Added 3 new playable levels (`js/levels.js`, `js/storage.js`):
  - **Level 3 — Triad Relay Chamber**: 3 rotors + 2 flanking retrograde planetary arms.
  - **Level 4 — Counter-Rotating Eclipse**: 3 rotors (counter-spinning central rotor) + 3 bidirectional planetary arms.
  - **Level 5 — Cosmic Grand Finale**: 4-rotor celestial arc + 4 cycling planetary arms.
- Expanded commutator console and keyboard shortcuts to support up to 4 rotors (`Q`/`1`, `E`/`2`, `F`/`3`, `C`/`4`, plus direct canvas clicks) (`index.html`, `js/main.js`).
- Adjusted level selector grid responsiveness (`css/style.css`) and rotor banner spacing (`js/renderer.js`).
- Expanded `tests/verify.js` to validate and simulate winning clears across all 5 levels.

## G0707 Specification Alignment
- Rebuilt core gameplay around **epicycle-arm commutator (flip-driven sports)** mechanics on split-ring DC rotors (`js/physics.js`, `js/renderer.js`).
- Added tilting brass balance beam and fragile crystal payload with integrity (`3/3`), center boost zone, fall-off detection, and retrograde hit jolts.
- Updated HUD (`DC Charge %`, `Amps`, `Crystal Integrity`, `Score`, `Combo`, `Timer`) and instant `Space` / `A` / `D` / `R` controls.
