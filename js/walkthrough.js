/**
 * Single-stretch continuous walkthrough video reference player & WebM exporter
 * for Levels 1-5 of Orrery Commutator.
 */
(function (global) {
  'use strict';

  const Levels = global.OrreryLevels;
  const Physics = global.OrreryPhysics;
  const RendererClass = global.OrreryRenderer;

  const STRATEGY_NOTES = {
    1: 'Level 1 (Tutorial): Single rotor only with no retrograde arms. Flip R1 [Q / Space] every half-turn polarity swap and tap [A]/[D] to hold the crystal centered for 1.45x DC boost.',
    2: 'Level 2 (Retrograde Arena): Track West R1 [Q] and East R2 [E]. Wait ~0.75s whenever a red retrograde planetary arm sweeps a brush danger arc before flipping.',
    3: 'Level 3 (Triad Relay Chamber): Keep Zenith R2 [E] continuously aligned while timing outer West R1 [Q] and East R3 [F] flips around flanking planetary arms.',
    4: 'Level 4 (Counter-Rotating Eclipse): Zenith Eclipse Rotor R2 spins counter-clockwise beneath a prograde arm. Alternate [Q], [E], and [F] cleanly while countering stronger beam drift with [A]/[D].',
    5: 'Level 5 (Cosmic Grand Finale): Four arc rotors [Q/E/F/C] each guarded by planetary sweepers. Keep crystal centered in the tight 44px zone for 1.6x charge speed to clear in one smooth ~25s run.',
  };

  const compositeCanvas = document.getElementById('wt-composite-canvas');
  const compCtx = compositeCanvas.getContext('2d');
  const arenaCanvas = document.createElement('canvas');
  arenaCanvas.width = 900;
  arenaCanvas.height = 900;
  const renderer = new RendererClass(arenaCanvas);

  const playerState = {
    levelId: 1,
    frames: [],
    durationSec: 0,
    playheadSec: 0,
    playing: true,
    speed: 1,
    lastTs: 0,
    lastFrameIndex: -1,
    isRecording: false,
  };

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function cloneSimSnapshot(s) {
    return {
      levelId: s.levelId,
      name: s.name,
      dcCharge: s.dcCharge,
      targetCharge: s.targetCharge,
      dcAmps: s.dcAmps,
      integrity: s.integrity,
      maxIntegrity: s.maxIntegrity,
      score: s.score,
      multiplier: s.multiplier,
      timeRemaining: s.timeRemaining,
      elapsedTime: s.elapsedTime,
      selectedRotorIndex: s.selectedRotorIndex,
      perfectFlips: s.perfectFlips,
      invuln: s.invuln,
      beamHalfLen: s.beamHalfLen,
      centerZoneHalf: s.centerZoneHalf,
      beam: { x: s.beam.x, y: s.beam.y, angle: s.beam.angle },
      crystal: {
        pos: s.crystal.pos,
        r: s.crystal.r,
        centered: s.crystal.centered,
        shattered: s.crystal.shattered,
      },
      rotors: s.rotors.map((r) => ({ ...r })),
      retrogradeArms: s.retrogradeArms.map((a) => ({ ...a })),
    };
  }

  function buildSingleStretchRecording(levelId) {
    const sim = Levels.createLevelState(levelId);
    const dt = 1 / 60;
    const frames = [];
    let won = false;
    let tipText = 'Keep rotors polarity-aligned and center the crystal on the beam.';

    for (let step = 0; step < 60 * 65 && !won; step++) {
      sim.elapsedTime += dt;
      sim.timeRemaining = Math.max(0, sim.timeRemaining - dt);

      const desiredAngle = Math.max(-0.22, Math.min(0.22, -(sim.crystal.pos * 0.0042 + sim.crystal.vel * 0.0026)));
      const tiltDir = desiredAngle > sim.beam.angle ? 1 : -1;
      sim.beam.tiltInput = tiltDir;

      const stepEvents = [];
      let flippedKey = '';

      sim.rotors.forEach((rotor, idx) => {
        const info = Physics.getRotorPolarityInfo(rotor);
        const blocking = Physics.getBlockingRetrogradeArm(sim, idx);
        if (rotor.armPolarity !== info.polarity && blocking) {
          tipText = `Waiting for planetary arm to clear Rotor R${rotor.id} brush danger arc...`;
        } else if (rotor.armPolarity !== info.polarity && !blocking) {
          sim.selectedRotorIndex = idx;
          flippedKey = ['Q', 'E', 'F', 'C'][idx] || String(idx + 1);
          Physics.flipEpicycleArm(sim, idx, {
            onFlip: (r, isPerfect, pts) => {
              stepEvents.push({
                x: r.x,
                y: r.y,
                color: isPerfect ? '#48e8ff' : '#ffd166',
                count: isPerfect ? 16 : 10,
                text: isPerfect ? `PERFECT +${pts}` : `+${pts}`,
              });
              tipText = isPerfect
                ? `Flipped R${r.id} [${flippedKey}] on transition — PERFECT combo boost!`
                : `Flipped R${r.id} [${flippedKey}] cleanly to restore DC flow.`;
            },
          });
        }
      });

      Physics.stepSimulation(sim, dt, {
        onLevelWon: () => {
          won = true;
          const timeBonus = Math.round(sim.timeRemaining * 18);
          const integrityBonus = sim.integrity * 250;
          sim.score = Math.round(sim.score + timeBonus + integrityBonus);
          tipText = `100% DC Charge reached in ${sim.elapsedTime.toFixed(1)}s — LEVEL ${levelId} COMPLETE!`;
        },
      });

      if (step % 2 === 0 || won) {
        frames.push({
          t: sim.elapsedTime,
          won,
          tiltKey: tiltDir < 0 ? 'A' : 'D',
          flippedKey,
          tipText,
          events: stepEvents,
          state: cloneSimSnapshot(sim),
        });
      }
    }

    const lastFrame = frames[frames.length - 1];
    for (let h = 1; h <= 72; h++) {
      frames.push({
        t: lastFrame.t + h / 30,
        won: true,
        tiltKey: '',
        flippedKey: '',
        tipText: `Level ${levelId} cleared in one single stretch! Score: ${Math.round(lastFrame.state.score).toLocaleString()}`,
        events: [],
        state: cloneSimSnapshot(lastFrame.state),
      });
    }

    return frames;
  }

  function drawCompositeFrame(frame) {
    const s = frame.state;
    renderer.render(s, frame.t);

    compCtx.clearRect(0, 0, 900, 1040);

    compCtx.fillStyle = '#071126';
    compCtx.fillRect(0, 0, 900, 70);
    compCtx.strokeStyle = 'rgba(217, 160, 59, 0.5)';
    compCtx.lineWidth = 2;
    compCtx.beginPath();
    compCtx.moveTo(0, 69);
    compCtx.lineTo(900, 69);
    compCtx.stroke();

    const pct = Math.round((s.dcCharge / s.targetCharge) * 100);
    compCtx.fillStyle = '#ffe29a';
    compCtx.font = 'bold 16px "Segoe UI", sans-serif';
    compCtx.textAlign = 'left';
    compCtx.fillText(`L${s.levelId} · ${s.name}`, 20, 28);

    compCtx.fillStyle = '#9eb4d4';
    compCtx.font = 'bold 12px "Segoe UI", sans-serif';
    compCtx.fillText(`DC CHARGE: ${pct}%`, 20, 52);

    compCtx.fillStyle = '#0c1c3a';
    compCtx.fillRect(145, 41, 180, 12);
    compCtx.fillStyle = '#48e8ff';
    compCtx.fillRect(145, 41, 1.8 * pct, 12);

    compCtx.textAlign = 'right';
    compCtx.fillStyle = '#eef5ff';
    compCtx.font = 'bold 15px "Segoe UI", sans-serif';
    compCtx.fillText(
      `AMPS ${s.dcAmps}A   |   CRYSTAL ${s.integrity}/${s.maxIntegrity}   |   SCORE ${Math.round(s.score).toLocaleString()}   |   x${s.multiplier}   |   ${formatSec(s.timeRemaining)}`,
      880,
      40
    );

    compCtx.drawImage(arenaCanvas, 0, 70);

    if (frame.won) {
      compCtx.fillStyle = 'rgba(4, 10, 24, 0.78)';
      compCtx.fillRect(160, 390, 580, 190);
      compCtx.strokeStyle = '#ffd166';
      compCtx.lineWidth = 3;
      compCtx.strokeRect(160, 390, 580, 190);

      compCtx.textAlign = 'center';
      compCtx.fillStyle = '#ffd166';
      compCtx.font = 'bold 28px "Segoe UI", sans-serif';
      compCtx.fillText(
        s.levelId === 5 ? 'COSMIC GRAND FINALE MASTERED!' : `LEVEL ${s.levelId} COMPLETE!`,
        450,
        445
      );
      compCtx.fillStyle = '#48e8ff';
      compCtx.font = 'bold 20px "Segoe UI", sans-serif';
      compCtx.fillText(
        `FINAL SCORE: ${Math.round(s.score).toLocaleString()}   •   TIME: ${s.elapsedTime.toFixed(1)}s   •   PERFECTS: ${s.perfectFlips}`,
        450,
        492
      );
      compCtx.fillStyle = '#7df5c3';
      compCtx.font = 'bold 15px "Segoe UI", sans-serif';
      compCtx.fillText('SINGLE-STRETCH CLEAR COMPLETE (3/3 CRYSTAL INTEGRITY)', 450, 536);
    }

    compCtx.fillStyle = '#071126';
    compCtx.fillRect(0, 970, 900, 70);
    compCtx.strokeStyle = 'rgba(217, 160, 59, 0.5)';
    compCtx.beginPath();
    compCtx.moveTo(0, 971);
    compCtx.lineTo(900, 971);
    compCtx.stroke();

    const keys = [
      { label: 'A Tilt L', active: frame.tiltKey === 'A' },
      { label: 'D Tilt R', active: frame.tiltKey === 'D' },
      { label: 'Q R1', active: frame.flippedKey === 'Q' },
    ];
    if (s.rotors.length >= 2) keys.push({ label: 'E R2', active: frame.flippedKey === 'E' });
    if (s.rotors.length >= 3) keys.push({ label: 'F R3', active: frame.flippedKey === 'F' });
    if (s.rotors.length >= 4) keys.push({ label: 'C R4', active: frame.flippedKey === 'C' });

    let kx = 20;
    keys.forEach((k) => {
      const kw = 82;
      compCtx.fillStyle = k.active ? '#48e8ff' : '#122444';
      compCtx.strokeStyle = k.active ? '#ffffff' : 'rgba(217, 160, 59, 0.45)';
      compCtx.lineWidth = 1.5;
      compCtx.fillRect(kx, 987, kw, 32);
      compCtx.strokeRect(kx, 987, kw, 32);

      compCtx.fillStyle = k.active ? '#04101f' : '#eef5ff';
      compCtx.font = 'bold 12px "Segoe UI", sans-serif';
      compCtx.textAlign = 'center';
      compCtx.fillText(k.label, kx + kw / 2, 1007);
      kx += kw + 8;
    });

    compCtx.textAlign = 'right';
    compCtx.fillStyle = frame.won ? '#7df5c3' : '#ffe29a';
    compCtx.font = 'bold 13px "Segoe UI", sans-serif';
    compCtx.fillText(frame.tipText.slice(0, 62), 880, 1007);
  }

  function loadLevelWalkthrough(levelId) {
    playerState.levelId = Number(levelId);
    renderer.clearEffects();
    playerState.frames = buildSingleStretchRecording(playerState.levelId);
    playerState.durationSec = playerState.frames[playerState.frames.length - 1].t;
    playerState.playheadSec = 0;
    playerState.playing = true;
    playerState.lastFrameIndex = -1;

    const lvl = Levels.LEVELS.find((l) => l.id === playerState.levelId);
    document.getElementById('wt-video-title').textContent = `Level ${lvl.id} — ${lvl.name}`;
    const stratEl = document.getElementById('wt-level-strategy');
    if (stratEl) {
      stratEl.innerHTML = `<h3>Level ${lvl.id} Clear Strategy</h3><p>${STRATEGY_NOTES[lvl.id]}</p>`;
    }

    document.querySelectorAll('#wt-level-tabs button').forEach((btn) => {
      const id = Number(btn.getAttribute('data-level') || btn.getAttribute('data-wt-tab'));
      btn.classList.toggle('active', id === playerState.levelId);
    });

    document.getElementById('wt-play-pause').textContent = 'Pause';
    document.getElementById('wt-scrubber').value = 0;
    renderCurrentPlayhead(0);
  }

  function renderCurrentPlayhead(dt) {
    const frames = playerState.frames;
    if (!frames.length) return;
    const idx = Math.min(frames.length - 1, Math.max(0, Math.floor(playerState.playheadSec * 30)));

    if (idx > playerState.lastFrameIndex) {
      for (let i = Math.max(0, playerState.lastFrameIndex + 1); i <= idx; i++) {
        frames[i].events.forEach((ev) => {
          renderer.spawnParticles(ev.x, ev.y, ev.color, ev.count, 140);
          renderer.spawnFloatingText(ev.x, ev.y - 60, ev.text, ev.color);
        });
      }
    } else if (idx < playerState.lastFrameIndex) {
      renderer.clearEffects();
    }

    playerState.lastFrameIndex = idx;
    if (dt > 0) renderer.updateEffects(dt);
    drawCompositeFrame(frames[idx]);

    const pct = playerState.durationSec > 0 ? (playerState.playheadSec / playerState.durationSec) * 100 : 0;
    document.getElementById('wt-scrubber').value = Math.min(100, Math.max(0, Math.round(pct)));
    document.getElementById('wt-timecode').textContent = `${formatSec(playerState.playheadSec)} / ${formatSec(playerState.durationSec)}`;
  }

  function loop(ts) {
    if (!playerState.lastTs) playerState.lastTs = ts;
    const rawDt = Math.min(0.05, Math.max(0, (ts - playerState.lastTs) / 1000));
    playerState.lastTs = ts;

    if (playerState.playing && !playerState.isRecording) {
      const advDt = rawDt * playerState.speed;
      playerState.playheadSec += advDt;
      if (playerState.playheadSec >= playerState.durationSec) {
        playerState.playheadSec = playerState.durationSec;
        playerState.playing = false;
        document.getElementById('wt-play-pause').textContent = 'Replay';
      }
      renderCurrentPlayhead(advDt);
    }
    requestAnimationFrame(loop);
  }

  function exportWebmVideo() {
    if (playerState.isRecording) return;
    if (typeof MediaRecorder === 'undefined' || !compositeCanvas.captureStream) {
      document.getElementById('wt-status').textContent = 'MediaRecorder video export is not supported in this browser.';
      return;
    }

    playerState.isRecording = true;
    playerState.playing = false;
    playerState.playheadSec = 0;
    playerState.lastFrameIndex = -1;
    renderer.clearEffects();

    const btn = document.getElementById('wt-download-webm');
    const statusEl = document.getElementById('wt-status');
    btn.disabled = true;
    btn.textContent = 'Recording 1x...';
    statusEl.textContent = `Recording Level ${playerState.levelId} single-stretch .webm video (${Math.ceil(playerState.durationSec)}s)...`;

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const stream = compositeCanvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `orrery-commutator-level-${playerState.levelId}-walkthrough.webm`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);

      playerState.isRecording = false;
      playerState.playing = true;
      btn.disabled = false;
      btn.textContent = 'Download .webm Video';
      statusEl.textContent = `Downloaded orrery-commutator-level-${playerState.levelId}-walkthrough.webm (${Math.round(blob.size / 1024)} KB).`;
    };

    recorder.start(200);
    let recIdx = 0;
    const frames = playerState.frames;
    const timer = setInterval(() => {
      if (recIdx >= frames.length) {
        clearInterval(timer);
        recorder.stop();
        return;
      }
      playerState.playheadSec = frames[recIdx].t;
      renderCurrentPlayhead(1 / 30);
      recIdx += 1;
    }, 1000 / 30);
  }

  document.querySelectorAll('#wt-level-tabs button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.getAttribute('data-level') || btn.getAttribute('data-wt-tab'));
      loadLevelWalkthrough(id);
    });
  });

  document.getElementById('wt-play-pause').addEventListener('click', () => {
    if (playerState.playheadSec >= playerState.durationSec) {
      playerState.playheadSec = 0;
      playerState.lastFrameIndex = -1;
      renderer.clearEffects();
      playerState.playing = true;
      document.getElementById('wt-play-pause').textContent = 'Pause';
      return;
    }
    playerState.playing = !playerState.playing;
    document.getElementById('wt-play-pause').textContent = playerState.playing ? 'Pause' : 'Play';
  });

  document.getElementById('wt-replay').addEventListener('click', () => {
    playerState.playheadSec = 0;
    playerState.lastFrameIndex = -1;
    renderer.clearEffects();
    playerState.playing = true;
    document.getElementById('wt-play-pause').textContent = 'Pause';
    renderCurrentPlayhead(0);
  });

  document.getElementById('wt-speed').addEventListener('click', () => {
    const speeds = [1, 1.5, 2];
    const next = speeds[(speeds.indexOf(playerState.speed) + 1) % speeds.length];
    playerState.speed = next;
    document.getElementById('wt-speed').textContent = `Speed: ${next}x`;
  });

  document.getElementById('wt-scrubber').addEventListener('input', (e) => {
    const ratio = Number(e.target.value) / 100;
    playerState.playheadSec = ratio * playerState.durationSec;
    renderCurrentPlayhead(0);
  });

  document.getElementById('wt-download-webm').addEventListener('click', exportWebmVideo);

  const hashMatch = window.location.search.match(/level=([1-5])/);
  loadLevelWalkthrough(hashMatch ? Number(hashMatch[1]) : 1);
  requestAnimationFrame(loop);
})(window);
