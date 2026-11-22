// The timer synthesizes alarms locally with Web Audio.
let context;
let master;
const nodes = new Set();
const state = { enabled: true, volume: .75, preset: 'soft_bell' };
let generation = 0;
let timeout;
let onFinish;

function getContext() {
  if (context) return context;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  context = new AudioContextClass();
  master = context.createGain();
  master.connect(context.destination);
  return context;
}

function track(oscillator, gain) {
  const voice = { oscillator, gain };
  nodes.add(voice);
  oscillator.onended = () => {
    nodes.delete(voice);
    oscillator.disconnect();
    gain.disconnect();
  };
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
    track(osc, gain);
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
    track(osc, gain);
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
    track(osc, gain);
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
  track(osc, gain);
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
    track(osc, gain);
  });
}


const tones = {
  soft_bell: [playSoftChime, 1650],
  retro_alarm: [playDigitalAlarm, 800],
  school_bell: [playSchoolBell, 1000],
  sci_fi: [playSciFiAlert, 900],
  gong: [playZenGong, 2500],
};

export function configureSound(settings) {
  Object.assign(state, settings);
  if (!state.enabled || state.volume === 0) stopSound();
  if (master) master.gain.setValueAtTime(state.enabled ? state.volume : 0, context.currentTime);
}

export async function unlockSound() {
  try {
    const ctx = getContext();
    if (ctx && ctx.state !== 'running') await ctx.resume();
    return ctx?.state === 'running';
  } catch {
    return false;
  }
}

export function stopSound() {
  generation += 1;
  clearTimeout(timeout);
  for (const { oscillator, gain } of nodes) {
    oscillator.onended = null;
    try { oscillator.stop(); } catch {}
    oscillator.disconnect();
    gain.disconnect();
  }
  nodes.clear();
  const callback = onFinish;
  onFinish = undefined;
  callback?.();
}

export function playSound(repeats, onEnd, onUnavailable, unlock = false) {
  stopSound();
  if (!state.enabled || state.volume === 0) return false;
  if (!unlock && context?.state !== 'running') return false;
  const id = generation;
  onFinish = onEnd;
  const [tone, duration] = tones[state.preset] ?? tones.soft_bell;

  function playCycle() {
    if (id !== generation) return;
    if (repeats === 0) {
      stopSound();
      return;
    }
    master.gain.setValueAtTime(state.volume, context.currentTime);
    tone(context, master, context.currentTime);
    repeats -= 1;
    timeout = setTimeout(playCycle, duration + (repeats ? 225 : 30));
  }

  if (unlock) {
    unlockSound().then(ready => {
      if (id !== generation) return;
      if (ready) playCycle();
      else {
        stopSound();
        onUnavailable?.();
      }
    });
  } else playCycle();
  return true;
}
