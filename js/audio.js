/**
 * Procedural Web Audio API synthesizer for G0707 Orrery Commutator.
 * Generates epicycle commutator flip snaps, DC flow hums, combo chimes,
 * retrograde jam alarms, and crystal integrity effects with zero external assets.
 */
(function (global) {
  'use strict';

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.muted = false;
      this.musicTimer = null;
      this.musicPlaying = false;
      this.stepIndex = 0;
      this.lastTickAt = 0;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return true;
      }
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.7;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.2;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.75;
      this.sfxGain.connect(this.masterGain);
      return true;
    }

    setMuted(muted) {
      this.muted = !!muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.7, this.ctx.currentTime, 0.03);
      }
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    playTone(freq, duration, type = 'sine', volume = 0.25, slideTo = null, targetGain = null) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(targetGain || this.sfxGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playClick() {
      this.init();
      this.playTone(620, 0.06, 'triangle', 0.18, 420);
    }

    playFlip(isPerfect = false) {
      this.init();
      this.playTone(320, 0.07, 'square', 0.18, 520);
      if (isPerfect) {
        setTimeout(() => this.playTone(880, 0.16, 'sine', 0.22, 1175), 35);
      }
    }

    playComboUp(multiplier = 2) {
      if (!this.ctx || this.muted) return;
      const base = 520 + Math.min(5, Math.max(1, multiplier)) * 110;
      this.playTone(base, 0.12, 'sine', 0.15, base * 1.25);
    }

    playSpark() {
      if (!this.ctx || this.muted) return;
      const now = performance.now();
      if (now - this.lastTickAt < 220) return;
      this.lastTickAt = now;
      this.playTone(210, 0.1, 'sawtooth', 0.12, 90);
    }

    playRetrogradeHit() {
      this.init();
      this.playTone(175, 0.24, 'sawtooth', 0.28, 65);
      setTimeout(() => this.playTone(125, 0.24, 'square', 0.2, 52), 75);
    }

    playTimerWarning() {
      if (!this.ctx || this.muted) return;
      this.playTone(880, 0.06, 'sine', 0.12, 840);
    }

    playVictory(isFinale = false) {
      this.init();
      const notes = isFinale
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : [440, 554.37, 659.25, 880];
      notes.forEach((n, idx) => {
        setTimeout(() => {
          this.playTone(n, 0.34, 'triangle', 0.24, n * 1.01);
          this.playTone(n * 0.5, 0.38, 'sine', 0.14);
        }, idx * 115);
      });
    }

    playGameOver() {
      this.init();
      const notes = [392, 329.63, 261.63, 196];
      notes.forEach((n, idx) => {
        setTimeout(() => this.playTone(n, 0.3, 'sawtooth', 0.18, n * 0.92), idx * 140);
      });
    }

    startMusic() {
      if (this.musicPlaying) return;
      if (!this.init()) return;
      this.musicPlaying = true;
      const scale = [146.83, 174.61, 220.0, 261.63, 293.66, 349.23, 293.66, 220.0];
      const bass = [73.42, 73.42, 87.31, 65.41];

      const tick = () => {
        if (!this.musicPlaying) return;
        if (this.ctx && !this.muted && this.ctx.state === 'running') {
          const note = scale[this.stepIndex % scale.length];
          this.playTone(note, 0.42, 'sine', 0.14, null, this.musicGain);
          if (this.stepIndex % 2 === 0) {
            const b = bass[Math.floor(this.stepIndex / 2) % bass.length];
            this.playTone(b, 0.78, 'triangle', 0.16, null, this.musicGain);
          }
          if (this.stepIndex % 4 === 0) {
            this.playTone(note * 2, 0.14, 'triangle', 0.05, null, this.musicGain);
          }
          this.stepIndex++;
        }
        this.musicTimer = setTimeout(tick, 440);
      };
      tick();
    }

    stopMusic() {
      this.musicPlaying = false;
      if (this.musicTimer) {
        clearTimeout(this.musicTimer);
        this.musicTimer = null;
      }
    }
  }

  const audioInstance = new SoundEngine();

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (!audioInstance.ctx) return;
      if (document.hidden) {
        audioInstance.ctx.suspend().catch(() => {});
      } else if (!audioInstance.muted) {
        audioInstance.ctx.resume().catch(() => {});
      }
    });
  }

  global.OrreryAudio = audioInstance;
})(typeof window !== 'undefined' ? window : globalThis);
