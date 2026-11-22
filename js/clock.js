const MAX_DURATION = (999 * 3600 + 59 * 60 + 59) * 1000;
const pad = value => String(value).padStart(2, '0');

export function durationPart(value, max) {
  return Math.min(max, Number(String(value ?? '').replace(/[^0-9]/g, '')) || 0);
}

export function durationFromFields(hours, minutes, seconds) {
  return (durationPart(hours, 999) * 3600 + durationPart(minutes, 59) * 60 + durationPart(seconds, 59)) * 1000;
}

export function splitTime(ms, roundUp = false) {
  const safe = Math.max(0, ms);
  const seconds = roundUp ? Math.ceil(safe / 1000) : Math.floor(safe / 1000);
  return {
    hours: pad(Math.floor(seconds / 3600)),
    minutes: pad(Math.floor(seconds % 3600 / 60)),
    seconds: pad(seconds % 60),
    fraction: pad(Math.floor(safe % 1000 / 10)),
  };
}

export function formatTime(ms, roundUp = false) {
  const { hours, minutes, seconds, fraction } = splitTime(ms, roundUp);
  return { main: `${hours}:${minutes}:${seconds}`, fraction: `.${fraction}` };
}

export class Clock {
  constructor(mode, duration = 0) {
    this.mode = mode;
    this.status = 'ready';
    this.duration = duration;
    this.value = duration;
    this.anchor = null;
    this.laps = [];
  }

  get running() {
    return this.status === 'running';
  }

  current(now) {
    if (!this.running) return this.value;
    return this.mode === 'timer'
      ? Math.max(0, this.anchor - now)
      : Math.min(MAX_DURATION, Math.max(0, now - this.anchor));
  }

  start(now) {
    if (this.running || (this.mode === 'timer' && this.duration === 0)) return false;
    if (this.status === 'stopped' || this.status === 'done') this.reset();
    this.anchor = this.mode === 'timer' ? now + this.value : now - this.value;
    this.status = 'running';
    return true;
  }

  finishIfDue(now) {
    if (!this.running) return false;
    const value = this.current(now);
    if (this.mode === 'timer' ? value > 0 : value < MAX_DURATION) return false;
    this.value = value;
    this.anchor = null;
    this.status = 'done';
    return true;
  }

  pause(now) {
    if (!this.running || this.finishIfDue(now)) return;
    this.value = this.current(now);
    this.anchor = null;
    this.status = 'paused';
  }

  stop(now) {
    if (this.mode === 'timer') {
      this.reset();
    } else if (this.running || this.status === 'paused') {
      this.value = this.current(now);
      this.anchor = null;
      this.status = 'stopped';
    }
  }

  reset() {
    this.status = 'ready';
    this.value = this.duration;
    this.anchor = null;
    this.laps.length = 0;
  }

  setDuration(duration) {
    if (this.mode !== 'timer' || this.running) return false;
    this.duration = Math.min(MAX_DURATION, Math.max(0, duration));
    this.reset();
    return true;
  }

  lap(now) {
    if (this.mode !== 'stopwatch' || !this.running) return;
    const total = this.current(now);
    const previous = this.laps.at(-1)?.total ?? 0;
    const lap = { number: this.laps.length + 1, total, split: total - previous };
    this.laps.push(lap);
    return lap;
  }
}
