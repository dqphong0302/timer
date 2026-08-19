/**
 * Online Timer Pro - Synthetic Web Audio Sound Engine (sound.js)
 * 100% Client-side synthetic audio. Zero external files or network dependencies.
 * Works 100% offline with zero CORS / 404 / autoplay blocking issues.
 */

const TimerSound = (function () {
  'use strict';

  let audioCtx = null;
  let masterGain = null;
  let isPlaying = false;
  let activeNodes = [];
  let loopTimeout = null;

  let state = {
    enabled: true,
    volume: 0.75, // 0.0 - 1.0
    preset: 'soft_bell' // soft_bell | retro_alarm | school_bell | sci_fi | gong
  };

  function getContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
        masterGain = audioCtx.createGain();
        masterGain.connect(audioCtx.destination);
        updateMasterVolume();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function updateMasterVolume() {
    if (masterGain && audioCtx) {
      const vol = state.enabled ? Math.max(0, Math.min(1, state.volume)) : 0;
      masterGain.gain.setValueAtTime(vol, audioCtx.currentTime);
    }
  }

  // ====== SYNTHESIS ENGINES ======

  // 1. Soft Melodic Chime (Harmonic Sine Waves)
  function playSoftChime(ctx, destination, startTime) {
    const freqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 arpeggio
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime + idx * 0.12);

      gain.gain.setValueAtTime(0, startTime + idx * 0.12);
      gain.gain.linearRampToValueAtTime(0.35, startTime + idx * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + idx * 0.12 + 1.2);

      osc.connect(gain);
      gain.connect(destination);

      osc.start(startTime + idx * 0.12);
      osc.stop(startTime + idx * 0.12 + 1.25);
      activeNodes.push(osc);
    });
  }

  // 2. Retro Digital Alarm (Pulsing Beep-Beep-Beep)
  function playDigitalAlarm(ctx, destination, startTime) {
    const beeps = [0, 0.18, 0.36, 0.54];
    beeps.forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(880, startTime + offset); // A5

      gain.gain.setValueAtTime(0.25, startTime + offset);
      gain.gain.setValueAtTime(0.25, startTime + offset + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + offset + 0.12);

      osc.connect(gain);
      gain.connect(destination);

      osc.start(startTime + offset);
      osc.stop(startTime + offset + 0.13);
      activeNodes.push(osc);
    });
  }

  // 3. School / Classroom Bell (Rapid high-frequency ringing chime)
  function playSchoolBell(ctx, destination, startTime) {
    const strikeCount = 14;
    for (let i = 0; i < strikeCount; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1200 + (i % 2 === 0 ? 80 : 0), startTime + i * 0.05);

      gain.gain.setValueAtTime(0.3, startTime + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + i * 0.05 + 0.18);

      osc.connect(gain);
      gain.connect(destination);

      osc.start(startTime + i * 0.05);
      osc.stop(startTime + i * 0.05 + 0.2);
      activeNodes.push(osc);
    }
  }

  // 4. Sci-Fi Harmonic Alert
  function playSciFiAlert(ctx, destination, startTime) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, startTime);
    osc.frequency.exponentialRampToValueAtTime(1400, startTime + 0.35);
    osc.frequency.exponentialRampToValueAtTime(600, startTime + 0.7);

    gain.gain.setValueAtTime(0.25, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.85);

    osc.connect(gain);
    gain.connect(destination);

    osc.start(startTime);
    osc.stop(startTime + 0.86);
    activeNodes.push(osc);
  }

  // 5. Zen / Meditation Gong
  function playZenGong(ctx, destination, startTime) {
    const baseFreqs = [174, 285, 396, 528];
    baseFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.4 / (idx + 1), startTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.4);

      osc.connect(gain);
      gain.connect(destination);

      osc.start(startTime);
      osc.stop(startTime + 2.5);
      activeNodes.push(osc);
    });
  }

  function playOneCycle(presetName) {
    const ctx = getContext();
    if (!ctx || !state.enabled) return 1000;

    const t0 = ctx.currentTime;
    updateMasterVolume();

    switch (presetName || state.preset) {
      case 'retro_alarm':
        playDigitalAlarm(ctx, masterGain, t0);
        return 800;
      case 'school_bell':
        playSchoolBell(ctx, masterGain, t0);
        return 1000;
      case 'sci_fi':
        playSciFiAlert(ctx, masterGain, t0);
        return 900;
      case 'gong':
        playZenGong(ctx, masterGain, t0);
        return 2200;
      case 'soft_bell':
      default:
        playSoftChime(ctx, masterGain, t0);
        return 1200;
    }
  }

  return {
    init() {
      const saved = localStorage.getItem('timer_sound_settings');
      if (saved) {
        try {
          state = Object.assign(state, JSON.parse(saved));
        } catch (e) {}
      }
    },

    unlock() {
      getContext();
    },

    getState() {
      return state;
    },

    setVolume(vol) {
      state.volume = Math.max(0, Math.min(1, parseFloat(vol) || 0));
      updateMasterVolume();
      this.save();
    },

    setEnabled(enabled) {
      state.enabled = !!enabled;
      updateMasterVolume();
      this.save();
    },

    setPreset(preset) {
      state.preset = preset;
      this.save();
    },

    save() {
      localStorage.setItem('timer_sound_settings', JSON.stringify(state));
    },

    // Play alarm repeatedly N times
    playAlarm(repeatCount = 3) {
      if (!state.enabled) return;
      this.stop();
      this.unlock();

      isPlaying = true;
      let count = 0;

      const runCycle = () => {
        if (!isPlaying || count >= repeatCount) {
          isPlaying = false;
          return;
        }
        count++;
        const durationMs = playOneCycle(state.preset);
        if (count < repeatCount) {
          loopTimeout = setTimeout(runCycle, durationMs + 250);
        } else {
          loopTimeout = setTimeout(() => { isPlaying = false; }, durationMs);
        }
      };

      runCycle();
    },

    // Preview selected sound
    preview(presetName, repeatCount = 3) {
      if (!state.enabled) return;
      this.stop();
      this.unlock();

      isPlaying = true;
      let count = 0;
      const preset = presetName || state.preset;

      const runCycle = () => {
        if (!isPlaying || count >= repeatCount) {
          isPlaying = false;
          return;
        }
        count++;
        const durationMs = playOneCycle(preset);
        if (count < repeatCount) {
          loopTimeout = setTimeout(runCycle, durationMs + 250);
        } else {
          loopTimeout = setTimeout(() => { isPlaying = false; }, durationMs);
        }
      };

      runCycle();
    },

    stop() {
      isPlaying = false;
      if (loopTimeout) {
        clearTimeout(loopTimeout);
        loopTimeout = null;
      }
      activeNodes.forEach((node) => {
        try { node.stop(); node.disconnect(); } catch (e) {}
      });
      activeNodes = [];
    },

    playTick() {
      if (!state.enabled) return;
      const ctx = getContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1000, ctx.currentTime);

      gain.gain.setValueAtTime(0.04 * state.volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.03);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.035);
    }
  };
})();
