# Changelog

## G0707 Specification Alignment
- Rebuilt core gameplay around **epicycle-arm commutator (flip-driven sports)** mechanics on split-ring DC rotors (`js/physics.js`, `js/renderer.js`).
- Replaced prior 3-level ring-ball layout with **exact 2 playable levels** matching G0707 (`js/levels.js`):
  - **Level 1**: Controlled Tutorial Room (single rotor, no retrograde planetary arms cycling).
  - **Level 2**: Retrograde Finale (dual rotors, cycling retrograde planetary arms, crystal beam balance).
- Added tilting brass balance beam and fragile crystal payload with integrity (`3/3`), center boost zone, fall-off detection, and retrograde hit jolts.
- Updated HUD (`DC Charge %`, `Amps`, `Crystal Integrity`, `Score`, `Combo`, `Timer`) and instant `Space` / `Q` / `E` / `A` / `D` / `R` controls (`index.html`, `css/style.css`, `js/main.js`).
- Upgraded automated verification suite (`tests/verify.js`) to simulate winning clearances, crystal fall-off loss, retrograde arm collisions, and 2-level storage persistence.
