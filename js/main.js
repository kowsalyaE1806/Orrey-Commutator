/**
 * Main Game Loop, Input Controller & HUD Manager for G0707 Orrery Commutator.
 */
(function (global) {
  'use strict';

  const AudioEngine = global.OrreryAudio;
  const Storage = global.OrreryStorage;
  const Levels = global.OrreryLevels;
  const Physics = global.OrreryPhysics;
  const RendererClass = global.OrreryRenderer;

  const screens = {
    menu: document.getElementById('screen-menu'),
    levels: document.getElementById('screen-levels'),
    instructions: document.getElementById('screen-instructions'),
    game: document.getElementById('screen-game'),
  };

  const overlays = {
    pause: document.getElementById('overlay-pause'),
    win: document.getElementById('overlay-win'),
    championship: document.getElementById('overlay-championship'),
    gameover: document.getElementById('overlay-gameover'),
  };

  const canvas = document.getElementById('game-canvas');
  const renderer = new RendererClass(canvas);

  const appState = {
    currentScreen: 'menu',
    currentLevelId: 1,
    simState: null,
    status: 'idle',
    lastTimestamp: 0,
    totalTime: 0,
    lastTimerSec: -1,
    keysDown: new Set(),
    pointerTilt: 0,
    holdTiltLeft: false,
    holdTiltRight: false,
  };

  function showScreen(name) {
    Object.keys(screens).forEach((k) => {
      if (screens[k]) screens[k].classList.toggle('active', k === name);
    });
    appState.currentScreen = name;
    if (name === 'menu') refreshMenuStats();
    if (name === 'levels') renderLevelCards();
  }

  function hideAllOverlays() {
    Object.values(overlays).forEach((el) => {
      if (el) el.classList.remove('active');
    });
  }

  function showOverlay(name) {
    hideAllOverlays();
    if (overlays[name]) overlays[name].classList.add('active');
  }

  function syncMuteButtons() {
    const label = AudioEngine.muted ? 'Sound: OFF' : 'Sound: ON';
    const b1 = document.getElementById('btn-sound-menu');
    const b2 = document.getElementById('btn-sound-game');
    if (b1) b1.textContent = label;
    if (b2) b2.textContent = label;
  }

  function refreshMenuStats() {
    const stats = Storage.getSummaryStats();
    const elLevels = document.getElementById('stat-levels');
    const elScore = document.getElementById('stat-score');
    const elGold = document.getElementById('stat-gold');
    if (elLevels) elLevels.textContent = `${stats.completedCount} / ${Levels.LEVELS.length}`;
    if (elScore) elScore.textContent = stats.totalBestScore.toLocaleString();
    if (elGold) elGold.textContent = `${stats.goldCount} / ${Levels.LEVELS.length}`;
  }

  function renderLevelCards() {
    const grid = document.getElementById('level-cards');
    if (!grid) return;
    const records = Storage.loadRecords();
    grid.innerHTML = '';

    Levels.LEVELS.forEach((lvl) => {
      const rec = records.levels[lvl.id] || {};
      const card = document.createElement('div');
      card.className = 'level-card';

      const medalText = rec.medal ? `<span class="medal-badge medal-${rec.medal}">${rec.medal}</span>` : '<span class="medal-badge">UNPLAYED</span>';
      const bestTimeText = rec.bestTime != null ? `${rec.bestTime.toFixed(1)}s` : '--';

      card.innerHTML = `
        <div class="level-card-header">
          <span class="level-num">LEVEL ${lvl.id}</span>
          ${medalText}
        </div>
        <h3>${lvl.name}</h3>
        <p class="level-diff">Difficulty: <strong>${lvl.difficulty}</strong> • Par: ${lvl.parTime}s</p>
        <p class="level-desc">${lvl.subtitle}</p>
        <div class="level-metrics">
          <span>Best Score: <strong>${(rec.bestScore || 0).toLocaleString()}</strong></span>
          <span>Best Time: <strong>${bestTimeText}</strong></span>
        </div>
        <button class="btn btn-primary btn-play-level" data-level="${lvl.id}">Launch Level ${lvl.id}</button>
      `;
      grid.appendChild(card);
    });

    grid.querySelectorAll('.btn-play-level').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioEngine.playClick();
        startLevel(Number(btn.getAttribute('data-level')));
      });
    });
  }

  function updateConsoleControlsVisibility(state) {
    const buttonIds = ['btn-flip-r1', 'btn-flip-r2', 'btn-flip-r3', 'btn-flip-r4'];
    buttonIds.forEach((id, idx) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const visible = idx < state.rotors.length;
      btn.style.display = visible ? 'inline-flex' : 'none';
      btn.classList.toggle('is-selected', state.selectedRotorIndex === idx);
    });
  }

  function updateHint(state) {
    const hintEl = document.getElementById('hud-hint');
    if (!hintEl || !state) return;

    const blocking = Physics.getBlockingRetrogradeArm(state, state.selectedRotorIndex);
    const activeRotor = state.rotors[state.selectedRotorIndex];

    if (blocking) {
      hintEl.textContent = `WARNING: Planetary arm crossing Rotor ${activeRotor.id} brushes — wait before flipping!`;
      hintEl.className = 'hud-hint warn';
      return;
    }
    if (!state.crystal.centered) {
      const dir = state.crystal.pos > 0 ? 'LEFT (A)' : 'RIGHT (D)';
      hintEl.textContent = `Crystal drifting off-center! Tilt ${dir} to balance for faster DC charging.`;
      hintEl.className = 'hud-hint warn';
      return;
    }
    const needFlipRotor = state.rotors.find((r) => !r.dcFlowing);
    if (needFlipRotor) {
      hintEl.textContent = `Polarity shift on Rotor ${needFlipRotor.id}! Press Space or click R${needFlipRotor.id} to flip commutator.`;
      hintEl.className = 'hud-hint';
      return;
    }
    if (state.levelId === 1) {
      hintEl.textContent = 'Tutorial: Flip commutator [Space] as the split ring turns (+/−), and balance beam [A/D] to charge 100% DC.';
    } else if (state.levelId === 2) {
      hintEl.textContent = 'Arena: Time R1 [Q] & R2 [E] flips between retrograde passes while keeping the crystal centered [A/D].';
    } else if (state.levelId <= 4) {
      hintEl.textContent = 'Triad Network: Coordinate R1 [Q], R2 [E] & R3 [F] flips around planetary arms while balancing [A/D].';
    } else {
      hintEl.textContent = 'Finale: Coordinate R1 [Q], R2 [E], R3 [F] & R4 [C] around planetary passes while keeping crystal centered [A/D].';
    }
    hintEl.className = 'hud-hint';
  }

  function updateHUD() {
    const s = appState.simState;
    if (!s) return;

    const pct = Math.round((s.dcCharge / s.targetCharge) * 100);
    document.getElementById('hud-level').textContent = `L${s.levelId} · ${s.name}`;
    document.getElementById('hud-charge').textContent = `${pct}%`;
    document.getElementById('hud-charge-bar').style.width = `${pct}%`;
    document.getElementById('hud-amps').textContent = `${s.dcAmps} A`;

    const diamonds = '♦'.repeat(s.integrity) + '◇'.repeat(Math.max(0, s.maxIntegrity - s.integrity));
    const integEl = document.getElementById('hud-integrity');
    integEl.textContent = `${diamonds} (${s.integrity}/${s.maxIntegrity})`;
    integEl.classList.toggle('danger', s.integrity === 1);

    document.getElementById('hud-score').textContent = Math.round(s.score).toLocaleString();
    document.getElementById('hud-combo').textContent = `x${s.multiplier}`;

    const totalSec = Math.max(0, Math.ceil(s.timeRemaining));
    const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const secs = String(totalSec % 60).padStart(2, '0');
    const timerEl = document.getElementById('hud-timer');
    timerEl.textContent = `${mins}:${secs}`;
    timerEl.classList.toggle('timer-low', totalSec <= 15);

    updateConsoleControlsVisibility(s);
    updateHint(s);
  }

  function startLevel(levelId) {
    appState.currentLevelId = Number(levelId);
    appState.simState = Levels.createLevelState(appState.currentLevelId);
    appState.status = 'playing';
    appState.lastTimerSec = -1;
    appState.pointerTilt = 0;
    appState.holdTiltLeft = false;
    appState.holdTiltRight = false;
    renderer.clearEffects();
    hideAllOverlays();
    showScreen('game');
    AudioEngine.startMusic();
    updateHUD();
  }

  function handleLevelWon() {
    if (appState.status !== 'playing') return;
    appState.status = 'won';
    const s = appState.simState;
    const timeBonus = Math.round(s.timeRemaining * 18);
    const integrityBonus = s.integrity * 250;
    const finalScore = Math.round(s.score + timeBonus + integrityBonus);
    s.score = finalScore;

    const { medal } = Storage.recordLevelResult(s.levelId, s.name, finalScore, s.elapsedTime, s.parTime);
    const isFinale = s.levelId >= Levels.LEVELS.length;
    AudioEngine.playVictory(isFinale);

    if (isFinale) {
      const stats = Storage.getSummaryStats();
      document.getElementById('champ-score').textContent = stats.totalBestScore.toLocaleString();
      document.getElementById('champ-gold').textContent = `${stats.goldCount} / ${Levels.LEVELS.length}`;
      showOverlay('championship');
    } else {
      document.getElementById('win-title').textContent = `Level ${s.levelId} Complete!`;
      document.getElementById('win-subtitle').textContent = `${s.name} DC circuit stabilized!`;
      const medalEl = document.getElementById('win-medal');
      medalEl.textContent = `${medal} MEDAL`;
      medalEl.className = `medal-badge medal-${medal}`;
      document.getElementById('win-score').textContent = finalScore.toLocaleString();
      document.getElementById('win-time').textContent = `${s.elapsedTime.toFixed(1)}s`;
      document.getElementById('win-perfect').textContent = `${s.perfectFlips}`;
      document.getElementById('btn-next-level').textContent = `Proceed to Level ${s.levelId + 1}`;
      showOverlay('win');
    }
    updateHUD();
  }

  function handleGameOver(reason) {
    if (appState.status !== 'playing') return;
    appState.status = 'lost';
    AudioEngine.playGameOver();
    const s = appState.simState;
    renderer.spawnParticles(s.beam.x + s.crystal.pos, s.beam.y - 20, '#48e8ff', 28, 220);
    document.getElementById('gameover-reason').textContent = reason;
    showOverlay('gameover');
    updateHUD();
  }

  function flipRotor(rotorIndex) {
    const s = appState.simState;
    if (!s || appState.status !== 'playing') return;
    if (rotorIndex < 0 || rotorIndex >= s.rotors.length) return;
    s.selectedRotorIndex = rotorIndex;

    Physics.flipEpicycleArm(s, rotorIndex, {
      onFlip: (rotor, isPerfect, pts, comboUp) => {
        AudioEngine.playFlip(isPerfect);
        if (comboUp) AudioEngine.playComboUp(s.multiplier);
        const color = isPerfect ? '#48e8ff' : '#ffd166';
        renderer.spawnParticles(rotor.x, rotor.y, color, isPerfect ? 18 : 10, 150);
        if (pts > 0) {
          renderer.spawnFloatingText(rotor.x, rotor.y - rotor.r - 12, isPerfect ? `PERFECT +${pts}` : `+${pts}`, color);
        }
      },
      onRetrogradeCollision: (x, y, integrityLeft) => {
        AudioEngine.playRetrogradeHit();
        renderer.spawnParticles(x, y, '#ff4d4d', 24, 210);
        renderer.spawnFloatingText(x, y - 16, `RETROGRADE HIT! (${integrityLeft}/3)`, '#ff6b6b');
      },
      onCrystalShattered: (reason) => handleGameOver(reason),
    });
    updateHUD();
  }

  function computeTiltInput() {
    let dir = 0;
    if (appState.keysDown.has('ArrowLeft') || appState.keysDown.has('KeyA') || appState.holdTiltLeft) dir -= 1;
    if (appState.keysDown.has('ArrowRight') || appState.keysDown.has('KeyD') || appState.holdTiltRight) dir += 1;
    if (dir === 0 && appState.pointerTilt !== 0) dir = appState.pointerTilt;
    return dir;
  }

  function stepFrame(timestamp) {
    if (!appState.lastTimestamp) appState.lastTimestamp = timestamp;
    const dt = Math.min(0.05, Math.max(0.001, (timestamp - appState.lastTimestamp) / 1000));
    appState.lastTimestamp = timestamp;
    appState.totalTime += dt;

    if (appState.currentScreen === 'game' && appState.simState) {
      if (appState.status === 'playing') {
        const s = appState.simState;
        s.elapsedTime += dt;
        s.timeRemaining = Math.max(0, s.timeRemaining - dt);
        s.beam.tiltInput = computeTiltInput();

        const curSec = Math.ceil(s.timeRemaining);
        if (curSec <= 10 && curSec > 0 && curSec !== appState.lastTimerSec) {
          appState.lastTimerSec = curSec;
          AudioEngine.playTimerWarning();
        }

        if (s.timeRemaining <= 0) {
          handleGameOver('Time expired before DC charge reached 100%!');
        } else {
          Physics.stepSimulation(s, dt, {
            onShortCircuit: (x, y) => {
              AudioEngine.playRetrogradeHit();
              renderer.spawnParticles(x, y, '#ff5555', 18, 170);
              renderer.spawnFloatingText(x, y - 24, 'POLARITY SHORT!', '#ff6b6b');
            },
            onSpark: () => AudioEngine.playSpark(),
            onCrystalFall: (reason) => handleGameOver(reason),
            onCrystalShattered: (reason) => handleGameOver(reason),
            onLevelWon: () => handleLevelWon(),
          });
        }
        updateHUD();
      }

      renderer.updateEffects(dt);
      renderer.render(appState.simState, appState.totalTime);
    }

    requestAnimationFrame(stepFrame);
  }

  function togglePause() {
    if (appState.currentScreen !== 'game') return;
    if (appState.status === 'playing') {
      appState.status = 'paused';
      showOverlay('pause');
    } else if (appState.status === 'paused') {
      appState.status = 'playing';
      hideAllOverlays();
    }
  }

  function getCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * renderer.logicalSize,
      y: ((clientY - rect.top) / rect.height) * renderer.logicalSize,
    };
  }

  function bindEvents() {
    document.getElementById('btn-play').addEventListener('click', () => {
      AudioEngine.playClick();
      startLevel(1);
    });
    document.getElementById('btn-levels').addEventListener('click', () => {
      AudioEngine.playClick();
      showScreen('levels');
    });
    document.getElementById('btn-instructions').addEventListener('click', () => {
      AudioEngine.playClick();
      showScreen('instructions');
    });
    document.getElementById('btn-back-levels').addEventListener('click', () => {
      AudioEngine.playClick();
      showScreen('menu');
    });
    document.getElementById('btn-back-instructions').addEventListener('click', () => {
      AudioEngine.playClick();
      showScreen('menu');
    });
    document.getElementById('btn-reset-records').addEventListener('click', () => {
      AudioEngine.playClick();
      Storage.clearRecords();
      refreshMenuStats();
    });

    const onSoundToggle = () => {
      AudioEngine.init();
      AudioEngine.toggleMute();
      syncMuteButtons();
    };
    document.getElementById('btn-sound-menu').addEventListener('click', onSoundToggle);
    document.getElementById('btn-sound-game').addEventListener('click', onSoundToggle);

    document.getElementById('btn-pause').addEventListener('click', () => {
      AudioEngine.playClick();
      togglePause();
    });
    document.getElementById('btn-resume').addEventListener('click', () => {
      AudioEngine.playClick();
      togglePause();
    });
    document.getElementById('btn-restart').addEventListener('click', () => {
      AudioEngine.playClick();
      startLevel(appState.currentLevelId);
    });
    document.getElementById('btn-pause-restart').addEventListener('click', () => {
      AudioEngine.playClick();
      startLevel(appState.currentLevelId);
    });
    document.getElementById('btn-retry').addEventListener('click', () => {
      AudioEngine.playClick();
      startLevel(appState.currentLevelId);
    });
    document.getElementById('btn-win-replay').addEventListener('click', () => {
      AudioEngine.playClick();
      startLevel(appState.currentLevelId);
    });
    document.getElementById('btn-next-level').addEventListener('click', () => {
      AudioEngine.playClick();
      startLevel(Math.min(Levels.LEVELS.length, appState.currentLevelId + 1));
    });
    document.getElementById('btn-champ-replay').addEventListener('click', () => {
      AudioEngine.playClick();
      startLevel(1);
    });

    ['btn-menu-top', 'btn-pause-menu', 'btn-win-menu', 'btn-champ-menu', 'btn-gameover-menu'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', () => {
          AudioEngine.playClick();
          appState.status = 'idle';
          AudioEngine.stopMusic();
          hideAllOverlays();
          showScreen('menu');
        });
      }
    });

    document.getElementById('btn-flip-active').addEventListener('click', () => {
      if (appState.simState) flipRotor(appState.simState.selectedRotorIndex);
    });
    document.getElementById('btn-flip-r1').addEventListener('click', () => flipRotor(0));
    document.getElementById('btn-flip-r2').addEventListener('click', () => flipRotor(1));
    document.getElementById('btn-flip-r3').addEventListener('click', () => flipRotor(2));
    document.getElementById('btn-flip-r4').addEventListener('click', () => flipRotor(3));

    const tiltLeftBtn = document.getElementById('btn-tilt-left');
    const tiltRightBtn = document.getElementById('btn-tilt-right');
    tiltLeftBtn.addEventListener('pointerdown', () => { appState.holdTiltLeft = true; });
    tiltRightBtn.addEventListener('pointerdown', () => { appState.holdTiltRight = true; });
    const releaseHold = () => {
      appState.holdTiltLeft = false;
      appState.holdTiltRight = false;
    };
    window.addEventListener('pointerup', releaseHold);
    tiltLeftBtn.addEventListener('pointerleave', () => { appState.holdTiltLeft = false; });
    tiltRightBtn.addEventListener('pointerleave', () => { appState.holdTiltRight = false; });

    canvas.addEventListener('pointerdown', (e) => {
      const s = appState.simState;
      if (!s || appState.status !== 'playing') return;
      const pt = getCanvasCoords(e.clientX, e.clientY);

      for (let i = 0; i < s.rotors.length; i++) {
        const r = s.rotors[i];
        const dist = Math.hypot(pt.x - r.x, pt.y - r.y);
        if (dist <= r.r + 40) {
          flipRotor(i);
          return;
        }
      }

      if (pt.y >= 540) {
        appState.pointerTilt = pt.x < s.beam.x ? -1 : 1;
      }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (appState.pointerTilt === 0 || !appState.simState) return;
      const pt = getCanvasCoords(e.clientX, e.clientY);
      appState.pointerTilt = pt.x < appState.simState.beam.x ? -1 : 1;
    });
    window.addEventListener('pointerup', () => {
      appState.pointerTilt = 0;
    });

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        if (appState.currentScreen === 'game') e.preventDefault();
      }
      appState.keysDown.add(e.code);

      if (e.repeat) return;
      if (appState.currentScreen === 'game') {
        if (e.code === 'Space' && appState.simState) {
          flipRotor(appState.simState.selectedRotorIndex);
        } else if (e.code === 'KeyQ' || e.code === 'Digit1') {
          flipRotor(0);
        } else if (e.code === 'KeyE' || e.code === 'Digit2') {
          flipRotor(1);
        } else if (e.code === 'KeyF' || e.code === 'Digit3') {
          flipRotor(2);
        } else if (e.code === 'KeyC' || e.code === 'Digit4') {
          flipRotor(3);
        } else if (e.code === 'KeyP' || e.code === 'Escape') {
          togglePause();
        } else if (e.code === 'KeyR') {
          startLevel(appState.currentLevelId);
        } else if (e.code === 'KeyM') {
          onSoundToggle();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      appState.keysDown.delete(e.code);
    });
  }

  bindEvents();
  syncMuteButtons();
  refreshMenuStats();
  requestAnimationFrame(stepFrame);
})(window);
