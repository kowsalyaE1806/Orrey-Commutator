/**
 * Physics & Commutator Network Engine for G0707 Orrery Commutator.
 * Simulates spinning split-ring DC rotors, epicycle-arm flip polarity matching,
 * cycling retrograde planetary arms with sprite collision windows,
 * and fragile crystal payload balance on a tilting brass beam.
 */
(function (global) {
  'use strict';

  const TAU = Math.PI * 2;

  /**
   * Normalize angle in radians to [0, 2π).
   * @param {number} a
   * @returns {number}
   */
  function normAngle(a) {
    let res = a % TAU;
    if (res < 0) res += TAU;
    return res;
  }

  /**
   * Clamp a numeric value to [min, max].
   * @param {number} val
   * @param {number} min
   * @param {number} max
   * @returns {number}
   */
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  /**
   * Compute the rotor's natural brush polarity (+1 or -1) and whether it is in the split-ring transition gap.
   * @param {Object} rotor
   * @returns {{ polarity: number, inTransition: boolean, cosVal: number }}
   */
  function getRotorPolarityInfo(rotor) {
    const cosVal = Math.cos(rotor.angle);
    return {
      polarity: cosVal >= 0 ? 1 : -1,
      inTransition: Math.abs(cosVal) < 0.24,
      cosVal,
    };
  }

  /**
   * Compute world position and brush-block state of a retrograde planetary arm.
   * @param {Object} arm
   * @param {Array} rotors
   * @returns {{ x: number, y: number, blockingBrush: boolean }}
   */
  function getRetrogradeArmState(arm, rotors) {
    const rotor = rotors[arm.rotorIndex] || rotors[0];
    const x = rotor.x + Math.cos(arm.angle) * arm.orbitRadius;
    const y = rotor.y + Math.sin(arm.angle) * arm.orbitRadius;
    // Brush contacts sit at horizontal axis (0 and PI); arm blocks flips when sweeping near 0 or PI
    const blockingBrush = Math.abs(Math.sin(arm.angle)) < Math.sin(arm.dangerHalfArc || 0.38);
    return { x, y, blockingBrush };
  }

  /**
   * Check whether a rotor's brush zone is currently obstructed by a cycling retrograde planetary arm.
   * @param {Object} state
   * @param {number} rotorIndex
   * @returns {Object|null}
   */
  function getBlockingRetrogradeArm(state, rotorIndex) {
    for (let i = 0; i < state.retrogradeArms.length; i++) {
      const arm = state.retrogradeArms[i];
      if (arm.rotorIndex !== rotorIndex) continue;
      const info = getRetrogradeArmState(arm, state.rotors);
      if (info.blockingBrush) return arm;
    }
    return null;
  }

  /**
   * Flip the epicycle commutator arm polarity on the given rotor index.
   * Detects retrograde arm collisions and perfect transition timing.
   * @param {Object} state
   * @param {number} rotorIndex
   * @param {Object} callbacks
   * @returns {boolean}
   */
  function flipEpicycleArm(state, rotorIndex, callbacks = {}) {
    const rotor = state.rotors[rotorIndex];
    if (!rotor) return false;

    const blockingArm = getBlockingRetrogradeArm(state, rotorIndex);
    if (blockingArm) {
      blockingArm.hitFlash = 1.0;
      const armPos = getRetrogradeArmState(blockingArm, state.rotors);
      if (state.invuln <= 0) {
        state.invuln = 1.15;
        state.integrity = Math.max(0, state.integrity - 1);
        state.multiplier = 1;
        // Retrograde collision jolts the tilting beam
        const joltDir = rotorIndex === 0 ? -1 : 1;
        state.crystal.vel += joltDir * 95;
        state.beam.angle = clamp(state.beam.angle + joltDir * 0.08, -state.beam.maxAngle, state.beam.maxAngle);
        if (callbacks.onRetrogradeCollision) {
          callbacks.onRetrogradeCollision(armPos.x, armPos.y, state.integrity);
        }
        if (state.integrity <= 0 && callbacks.onCrystalShattered) {
          state.crystal.shattered = true;
          callbacks.onCrystalShattered('Retrograde planetary arm impact shattered the crystal payload!');
        }
      }
      return false;
    }

    rotor.armPolarity = rotor.armPolarity === 1 ? -1 : 1;
    rotor.flipFlash = 1.0;
    state.totalFlips += 1;

    const info = getRotorPolarityInfo(rotor);
    const nowAligned = rotor.armPolarity === info.polarity;
    const isPerfect = nowAligned && Math.abs(info.cosVal) < 0.48;

    if (isPerfect) {
      state.perfectFlips += 1;
      state.comboTimer = 5.0;
      const prevMult = state.multiplier;
      state.multiplier = Math.min(5, state.multiplier + 1);
      const pts = 150 * state.multiplier;
      state.score += pts;
      if (callbacks.onFlip) callbacks.onFlip(rotor, true, pts, state.multiplier > prevMult);
    } else if (nowAligned) {
      state.score += 50;
      if (callbacks.onFlip) callbacks.onFlip(rotor, false, 50, false);
    } else {
      if (callbacks.onFlip) callbacks.onFlip(rotor, false, 0, false);
    }
    return true;
  }

  /**
   * Advance one simulation frame (sub-stepped for smooth crystal beam dynamics).
   * @param {Object} state
   * @param {number} dt
   * @param {Object} callbacks
   */
  function stepSimulation(state, dt, callbacks = {}) {
    if (state.invuln > 0) state.invuln = Math.max(0, state.invuln - dt);
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.multiplier = 1;
    }

    // Rotate DC rotors & retrograde planetary arms
    state.rotors.forEach((rotor) => {
      rotor.angle = normAngle(rotor.angle + rotor.omega * dt);
      if (rotor.flipFlash > 0) rotor.flipFlash = Math.max(0, rotor.flipFlash - dt * 3.0);
    });

    state.retrogradeArms.forEach((arm) => {
      arm.angle = normAngle(arm.angle + arm.omega * dt);
      if (arm.hitFlash > 0) arm.hitFlash = Math.max(0, arm.hitFlash - dt * 2.5);
    });

    // Evaluate DC polarity alignment across all rotors
    let alignedCount = 0;
    let anyShorted = false;
    state.rotors.forEach((rotor) => {
      const info = getRotorPolarityInfo(rotor);
      const aligned = rotor.armPolarity === info.polarity;
      rotor.dcFlowing = aligned;
      if (aligned) {
        alignedCount += 1;
        rotor.mismatchTime = 0;
      } else {
        if (!info.inTransition) {
          anyShorted = true;
          rotor.mismatchTime += dt;
          if (rotor.mismatchTime > 2.4 && state.invuln <= 0) {
            rotor.mismatchTime = 0.6;
            state.invuln = 1.1;
            state.integrity = Math.max(0, state.integrity - 1);
            state.multiplier = 1;
            if (callbacks.onShortCircuit) callbacks.onShortCircuit(rotor.x, rotor.y);
            if (state.integrity <= 0 && callbacks.onCrystalShattered) {
              state.crystal.shattered = true;
              callbacks.onCrystalShattered('DC polarity short-circuit shattered the fragile crystal payload!');
              return;
            }
          }
        }
      }
    });

    if (state.crystal.shattered) return;

    const flowRatio = state.rotors.length ? alignedCount / state.rotors.length : 0;
    state.dcAmps = Math.round(flowRatio * 120);

    // Update tilting beam & crystal payload physics (4 substeps)
    const SUBSTEPS = 4;
    const subDt = dt / SUBSTEPS;
    const { beam, crystal } = state;

    for (let s = 0; s < SUBSTEPS; s++) {
      // Player tilt input + subtle oscillatory orrery rotor torque drift
      const rotorDrift = Math.sin(state.elapsedTime * 1.45 + (state.rotors[0]?.angle || 0)) * state.beamTorqueDrift;
      const shortJitter = anyShorted ? Math.sin(state.elapsedTime * 14) * 0.28 : 0;
      const tiltSpeed = 1.35;

      beam.angle = clamp(
        beam.angle + (beam.tiltInput * tiltSpeed + rotorDrift + shortJitter) * subDt,
        -beam.maxAngle,
        beam.maxAngle
      );

      // Crystal sliding along tilted beam
      const accel = state.beamGravity * Math.sin(beam.angle);
      crystal.vel += accel * subDt;
      crystal.vel *= Math.pow(state.beamFriction, subDt * 60);
      crystal.pos += crystal.vel * subDt;

      // Check beam edge fall-off
      if (Math.abs(crystal.pos) > state.beamHalfLen - crystal.r * 0.35) {
        crystal.shattered = true;
        if (callbacks.onCrystalFall) {
          callbacks.onCrystalFall('The fragile crystal payload slid off the tilting beam!');
        }
        return;
      }
    }

    crystal.centered = Math.abs(crystal.pos) <= state.centerZoneHalf;

    // Charge DC Capacitor when DC is flowing
    if (flowRatio > 0 && !anyShorted) {
      const centerBoost = crystal.centered ? state.centerBonusMultiplier : 0.72;
      const gain = state.chargeRate * flowRatio * centerBoost * dt;
      state.dcCharge = Math.min(state.targetCharge, state.dcCharge + gain);
      state.score += gain * 12 * state.multiplier;
    } else if (anyShorted) {
      state.dcCharge = Math.max(0, state.dcCharge - 2.4 * dt);
      if (callbacks.onSpark) callbacks.onSpark();
    }

    if (state.dcCharge >= state.targetCharge) {
      state.dcCharge = state.targetCharge;
      if (callbacks.onLevelWon) callbacks.onLevelWon();
    }
  }

  global.OrreryPhysics = {
    TAU,
    normAngle,
    clamp,
    getRotorPolarityInfo,
    getRetrogradeArmState,
    getBlockingRetrogradeArm,
    flipEpicycleArm,
    stepSimulation,
  };
})(typeof window !== 'undefined' ? window : globalThis);
