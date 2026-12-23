/**
 * Automated Node.js verification suite for G0707 Orrery Commutator.
 * Validates exact 2-level G0707 specification, DC commutation, retrograde collisions,
 * tilting beam crystal balance, win/lose conditions, and storage persistence.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');

function loadModule(relPath, sandbox) {
  const fullPath = path.join(rootDir, relPath);
  const code = fs.readFileSync(fullPath, 'utf8');
  vm.runInContext(code, sandbox, { filename: relPath });
}

function createSandbox() {
  const store = {};
  const sandbox = {
    window: null,
    globalThis: null,
    Math,
    JSON,
    Number,
    Boolean,
    Array,
    Date,
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
    },
    AudioContext: null,
    performance: { now: () => Date.now() },
    document: { addEventListener: () => {} },
    setTimeout,
    clearTimeout,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  return vm.createContext(sandbox);
}

function runSuite() {
  console.log('=== G0707 Orrery Commutator Verification ===');

  // 1. Check required files exist
  const requiredFiles = [
    'index.html',
    'css/style.css',
    'js/storage.js',
    'js/audio.js',
    'js/levels.js',
    'js/physics.js',
    'js/renderer.js',
    'js/main.js',
    'assets/favicon.svg',
    'assets/orrery-emblem.svg',
  ];
  requiredFiles.forEach((f) => {
    assert(fs.existsSync(path.join(rootDir, f)), `Missing required file: ${f}`);
  });
  console.log('[PASS] Required project files present');

  const sandbox = createSandbox();
  loadModule('js/storage.js', sandbox);
  loadModule('js/audio.js', sandbox);
  loadModule('js/levels.js', sandbox);
  loadModule('js/physics.js', sandbox);

  const { OrreryLevels, OrreryPhysics, OrreryStorage } = sandbox;

  // 2. Verify exact 2 playable levels matching G0707 spec
  assert.strictEqual(OrreryLevels.LEVELS.length, 2, 'G0707 requires exactly 2 playable levels');
  const lvl1Template = OrreryLevels.createLevelState(1);
  const lvl2Template = OrreryLevels.createLevelState(2);
  assert.strictEqual(lvl1Template.retrogradeArms.length, 0, 'Level 1 must not have retrograde arms cycling');
  assert(lvl2Template.retrogradeArms.length >= 2, 'Level 2 finale must include cycling retrograde planetary arms');
  console.log('[PASS] Exact 2 levels verified (L1 tutorial without retrograde arms, L2 finale with retrograde arms)');

  // 3. Simulate winning playthroughs for both Level 1 and Level 2 at 60 Hz
  [1, 2].forEach((levelId) => {
    const state = OrreryLevels.createLevelState(levelId);
    let won = false;
    let lost = null;
    const dt = 1 / 60;
    const maxSteps = 60 * 50; // 50s cap (well within 90s/105s limits)

    for (let step = 0; step < maxSteps && !won && !lost; step++) {
      state.elapsedTime += dt;
      state.timeRemaining -= dt;

      // Active crystal beam balancing controller
      const desiredAngle = Math.max(-0.22, Math.min(0.22, -(state.crystal.pos * 0.004 + state.crystal.vel * 0.0025)));
      state.beam.tiltInput = desiredAngle > state.beam.angle ? 1 : -1;

      // Epicycle commutator flips when rotor crosses polarity transition & no retrograde arm blocks brush
      state.rotors.forEach((rotor, idx) => {
        const info = OrreryPhysics.getRotorPolarityInfo(rotor);
        const blocking = OrreryPhysics.getBlockingRetrogradeArm(state, idx);
        if (rotor.armPolarity !== info.polarity && !blocking) {
          OrreryPhysics.flipEpicycleArm(state, idx, {
            onCrystalShattered: (reason) => { lost = reason; },
          });
        }
      });

      OrreryPhysics.stepSimulation(state, dt, {
        onCrystalFall: (reason) => { lost = reason; },
        onCrystalShattered: (reason) => { lost = reason; },
        onLevelWon: () => { won = true; },
      });
    }

    assert(!lost, `Level ${levelId} unexpectedly lost during simulated clear: ${lost}`);
    assert(won, `Level ${levelId} failed to reach 100% DC Charge within simulation window`);
    assert(state.integrity === state.maxIntegrity, `Level ${levelId} lost crystal integrity during optimal play`);
    console.log(`[PASS] Level ${levelId} simulated clear verified (${state.elapsedTime.toFixed(1)}s, score ${Math.round(state.score)})`);
  });

  // 4. Verify crystal beam fall-off lose state on steep tilt
  const fallState = OrreryLevels.createLevelState(1);
  let fell = false;
  for (let i = 0; i < 60 * 6 && !fell; i++) {
    fallState.elapsedTime += 1 / 60;
    fallState.beam.tiltInput = 1;
    OrreryPhysics.stepSimulation(fallState, 1 / 60, {
      onCrystalFall: () => { fell = true; },
    });
  }
  assert(fell && fallState.crystal.shattered, 'Steep beam tilt must cause crystal payload fall-off lose state');
  console.log('[PASS] Crystal beam fall-off lose state verified');

  // 5. Verify retrograde planetary arm collision penalty & shattering in Level 2
  const retroState = OrreryLevels.createLevelState(2);
  retroState.retrogradeArms[0].angle = 0; // Directly obstructing Rotor 1 brush zone
  let retroHit = false;
  OrreryPhysics.flipEpicycleArm(retroState, 0, {
    onRetrogradeCollision: () => { retroHit = true; },
  });
  assert(retroHit, 'Flipping while retrograde arm obstructs brush must trigger collision');
  assert.strictEqual(retroState.integrity, 2, 'Retrograde collision must reduce crystal integrity by 1');
  console.log('[PASS] Retrograde planetary arm collision verified');

  // 6. Verify 2-level Storage persistence
  OrreryStorage.clearRecords();
  const res = OrreryStorage.recordLevelResult(1, 'Controlled Tutorial Room', 2400, 30, 36);
  assert.strictEqual(res.medal, 'GOLD');
  const stats = OrreryStorage.getSummaryStats();
  assert.strictEqual(stats.completedCount, 1);
  assert.strictEqual(stats.goldCount, 1);
  console.log('[PASS] Storage & medal summary verified');

  console.log('ALL G0707 VERIFICATION CHECKS PASSED!');
}

runSuite();
