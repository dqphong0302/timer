import { Clock, durationFromFields, durationPart, formatTime, splitTime } from './clock.js';
import { language, localize, translate as t } from './i18n.js';
import { configureSound, playSound, stopSound, unlockSound } from './sound.js';

const byId = id => document.getElementById(id);
const frame = byId('frame');
const display = byId('time-display');
const mainTime = byId('main-time');
const fractionalTime = byId('ms-time');
const progress = byId('time-progress');
const primary = byId('btn-primary');
const stop = byId('btn-stop');
const reset = byId('btn-reset');
const fullscreen = byId('btn-fullscreen');
const projectionControls = byId('projection-controls');
const controls = byId('clock-controls');
const hint = byId('setup-hint');
const modeButtons = [...document.querySelectorAll('[data-mode]')];
const presetButtons = [...document.querySelectorAll('[data-seconds]')];
const durationFields = ['input-h', 'input-m', 'input-s'].map(byId);
const lapButtons = [byId('btn-lap'), byId('btn-lap-stage')];
const settingsDialog = byId('settings-dialog');
const shortcutsDialog = byId('shortcuts-dialog');
const soundToggle = byId('sound-toggle');
const preview = byId('btn-preview');
const soundNotice = byId('sound-notice');
const useSound = byId('sound-enabled');
const tone = byId('sound-select');
const volume = byId('sound-volume');
const font = byId('font-select');
const palette = byId('palette-select');
const fractions = byId('show-ms');
const keepAwake = byId('wakelock-toggle');
const theme = byId('theme-toggle');
const langToggle = byId('lang-toggle');
const MAX_TIMEOUT = 2_147_483_647;
const SETTINGS_KEY = 'timer_pro_settings_v4';

function readStorage(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function readSettings(key) {
  try { return JSON.parse(readStorage(key)) ?? {}; } catch { return {}; }
}
function writeStorage(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}
function selectValue(select, value) {
  if ([...select.options].some(option => option.value === value)) select.value = value;
}

const saved = readSettings(SETTINGS_KEY);
const previousSound = readSettings('timer_sound_settings');
let mode = saved.mode === 'stopwatch' ? 'stopwatch' : 'timer';
const initialDuration = durationFromFields(saved.inputH ?? 0, saved.inputM ?? 5, saved.inputS ?? 0);
const clocks = { timer: new Clock('timer', initialDuration), stopwatch: new Clock('stopwatch') };
const active = () => clocks[mode];
const now = () => mode === 'timer' ? Date.now() : performance.now();
let paintRequest;
let deadlineTimeout;
let wakeLock;
let wakeRequestPending = false;
let soundKind;
let fallbackProjection = false;
let controlsHidden = false;
let projectionTrigger = null;
const projectionSiblings = [...document.querySelectorAll('.topbar, .workspace-heading, .setup, .workspace-foot, .skip-link')];
const loadedFonts = new Set(['Inter', 'JetBrains Mono', 'Space Grotesk']);

function save() {
  const { hours, minutes, seconds } = splitTime(clocks.timer.duration);
  writeStorage(SETTINGS_KEY, JSON.stringify({
    mode, lang: language(), theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
    bgKey: palette.value, font: font.value, showMs: fractions.checked, inputH: hours, inputM: minutes,
    inputS: seconds, soundEnabled: useSound.checked, soundPreset: tone.value,
    soundVolume: volume.value, wakeLockEnabled: keepAwake.checked,
  }));
}

function label(button, text) {
  button.title = text;
  button.setAttribute('aria-label', text);
}
function setText(node, text) {
  if (node.textContent !== text) node.textContent = text;
}
function icon(id, name) {
  byId(id).setAttribute('href', '#ico-' + name);
}

function renderDigits() {
  const clock = active();
  const isCountdown = mode === 'timer';
  const value = clock.current(now());
  const { main, fraction } = formatTime(value, isCountdown);
  const showFractions = !isCountdown && fractions.checked;
  setText(mainTime, main);
  if (showFractions) setText(fractionalTime, fraction);
  fractionalTime.hidden = !showFractions;
  display.dataset.compact = String(showFractions || main.length > 8);
  if (isCountdown) {
    const ratio = clock.duration ? Math.min(1, value / clock.duration) : 0;
    frame.style.setProperty('--remaining', ratio);
    const percent = String(Math.round(ratio * 100));
    if (progress.getAttribute('aria-valuenow') !== percent) progress.setAttribute('aria-valuenow', percent);
  }
  frame.dataset.urgent = String(isCountdown && clock.running && value > 0 && value <= 10000);
}

function renderControls() {
  const clock = active();
  const isCountdown = mode === 'timer';
  const primaryKey = clock.running ? 'pause' : { paused: 'resume', stopped: 'restart', done: 'restart' }[clock.status] ?? 'start';
  frame.dataset.status = clock.status;
  setText(byId('mode-pill'), t(isCountdown ? 'countdown' : 'stopwatch'));
  setText(byId('state-pill'), t(clock.status));
  setText(byId('primary-label'), t(primaryKey));
  icon('primary-icon', clock.running ? 'pause' : 'play');
  label(primary, t(primaryKey));
  primary.disabled = isCountdown && clock.duration === 0;
  stop.disabled = clock.status === 'ready' || clock.status === 'stopped';
  reset.disabled = clock.status === 'ready';
  byId('timer-inputs').hidden = !isCountdown;
  byId('laps-panel').hidden = isCountdown;
  byId('btn-lap-stage').hidden = isCountdown;
  progress.hidden = !isCountdown;
  frame.dataset.mode = mode;
  byId('duration-fields').disabled = isCountdown && clock.running;
  modeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
  for (const button of presetButtons) {
    button.disabled = !isCountdown || clock.running;
    button.setAttribute('aria-pressed', String(Number(button.dataset.seconds) * 1000 === clock.duration));
  }
  for (const button of lapButtons) button.disabled = isCountdown || !clock.running;
  const invalid = isCountdown && clock.duration === 0;
  setText(hint, isCountdown && clock.running ? t('locked') : invalid ? t('zero') : '');
  hint.dataset.invalid = String(invalid);
  document.title = clock.status === 'done' && isCountdown ? t('done') + ' | Online Timer Pro' : 'Online Timer Pro';
}

function renderLaps() {
  const laps = clocks.stopwatch.laps;
  const time = ms => {
    const value = formatTime(ms);
    return value.main + value.fraction;
  };
  const rows = [...laps].reverse().map(lap => {
    const row = document.createElement('tr');
    [lap.number, time(lap.split), time(lap.total)].forEach(value => { row.insertCell().textContent = value; });
    return row;
  });
  byId('lap-rows').replaceChildren(...rows);
  byId('laps-empty').hidden = laps.length > 0;
  byId('laps-scroll').hidden = laps.length === 0;
}

function renderSound() {
  const enabled = useSound.checked;
  const silent = !enabled || Number(volume.value) === 0;
  label(soundToggle, t(soundKind === 'alarm' ? 'silence' : enabled ? 'mute' : 'unmute'));
  soundToggle.setAttribute('aria-pressed', String(enabled));
  icon('sound-icon', silent ? 'mute' : 'sound');
  byId('volume-value').textContent = Math.round(Number(volume.value) * 100) + '%';
  preview.disabled = silent;
  setText(preview, t(soundKind === 'preview' ? 'stopPreview' : 'preview'));
}

function updateSound() {
  configureSound({ enabled: useSound.checked, preset: tone.value, volume: Number(volume.value) });
  renderSound();
}

function play(kind) {
  stopSound();
  soundKind = kind;
  const end = () => {
    soundKind = undefined;
    renderSound();
  };
  soundNotice.hidden = true;
  if (!playSound(kind === 'preview' ? 1 : 3, end, () => { soundNotice.hidden = false; }, kind === 'preview')) end();
  renderSound();
}

function applyDisplaySettings() {
  const family = font.value.split(',')[0].replace(/'/g, '');
  if (!loadedFonts.has(family)) {
    loadedFonts.add(family);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(family) + '&display=swap';
    document.head.append(link);
  }
  display.style.setProperty('--display-font', font.value);
  frame.dataset.palette = palette.value;
  renderDigits();
}

function renderLocale() {
  localize(language());
  langToggle.textContent = language().toUpperCase();
  label(langToggle, t('language'));
  label(theme, t('theme'));
  langToggle.lang = language();
  for (const button of presetButtons) {
    const text = Number(button.dataset.seconds) / 60 + ' ' + t('minuteUnit');
    button.textContent = text;
    label(button, text);
  }
  renderControls();
  renderSound();
  syncProjection();
}

function wakeEligible() {
  return Boolean(navigator.wakeLock && keepAwake.checked && active().running && !document.hidden);
}

async function syncWakeLock() {
  if (!wakeEligible()) {
    const previous = wakeLock;
    wakeLock = undefined;
    byId('wakelock-status').hidden = true;
    if (previous) await previous.release().catch(() => {});
    return;
  }
  if (wakeLock || wakeRequestPending) return;
  wakeRequestPending = true;
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (!wakeEligible() || lock.released) {
      await lock.release();
      return;
    }
    wakeLock = lock;
    byId('wakelock-status').hidden = false;
    lock.addEventListener('release', () => {
      if (lock !== wakeLock) return;
      wakeLock = undefined;
      byId('wakelock-status').hidden = true;
    }, { once: true });
  } catch {
    // The browser may deny a lock while hidden or when saving power.
  } finally {
    wakeRequestPending = false;
  }
}

function scheduleDeadline() {
  clearTimeout(deadlineTimeout);
  const delay = Math.min(MAX_TIMEOUT, Math.ceil(active().current(now())));
  deadlineTimeout = setTimeout(checkDeadline, delay);
}

function paint() {
  paintRequest = undefined;
  if (active().finishIfDue(now())) {
    updateState();
    if (mode === 'timer') play('alarm');
    return;
  }
  renderDigits();
  if (active().running && !document.hidden) paintRequest = requestAnimationFrame(paint);
}

function updateState() {
  cancelAnimationFrame(paintRequest);
  clearTimeout(deadlineTimeout);
  renderControls();
  renderDigits();
  void syncWakeLock();
  if (active().running) {
    if (!document.hidden) paintRequest = requestAnimationFrame(paint);
    if (mode === 'timer') scheduleDeadline();
  }
}

function checkDeadline() {
  if (!active().running) return;
  if (active().finishIfDue(now())) {
    updateState();
    if (mode === 'timer') play('alarm');
  } else if (mode === 'timer') {
    scheduleDeadline();
  }
}

function toggleRun() {
  const clock = active();
  if (clock.running) {
    clock.pause(now());
    if (mode === 'timer' && clock.status === 'done') play('alarm');
  } else {
    stopSound();
    if (clock.start(now()) && useSound.checked && Number(volume.value) > 0) void unlockSound();
    if (mode === 'stopwatch') renderLaps();
  }
  updateState();
}

function clearRun(restart) {
  stopSound();
  const clock = active();
  if (restart) clock.reset();
  else clock.stop(now());
  renderLaps();
  updateState();
}

function setMode(next) {
  if (next === mode) return;
  checkDeadline();
  active().pause(now());
  stopSound();
  mode = next;
  renderLaps();
  updateState();
  save();
}

function normalizeFields() {
  const { hours, minutes, seconds } = splitTime(clocks.timer.duration);
  [hours, minutes, seconds].forEach((value, i) => { durationFields[i].value = value; });
}

function setDuration(duration, normalize) {
  if (mode !== 'timer' || !active().setDuration(duration)) return;
  stopSound();
  if (normalize) normalizeFields();
  updateState();
  save();
}

function recordLap() {
  if (active().lap(now())) {
    renderLaps();
    byId('laps-scroll').scrollTop = 0;
  }
}

function syncProjection() {
  const projecting = fallbackProjection || document.fullscreenElement === frame;
  document.body.classList.toggle('projecting', projecting);
  if (!projecting) controlsHidden = false;
  projectionControls.hidden = !projecting;
  controls.inert = controlsHidden;
  label(projectionControls, t(controlsHidden ? 'showControls' : 'hideControls'));
  projectionControls.setAttribute('aria-controls', controls.id);
  projectionControls.setAttribute('aria-expanded', String(!controlsHidden));
  for (const element of projectionSiblings) element.inert = projecting;
  byId('projection-notice').hidden = !fallbackProjection;
  icon('view-icon', projecting ? 'collapse' : 'expand');
  label(fullscreen, t(projecting ? 'exitPresent' : 'present'));
  fullscreen.setAttribute('aria-pressed', String(projecting));
  if (!projecting && projectionTrigger) {
    projectionTrigger.focus();
    projectionTrigger = null;
  }
}

async function toggleProjection() {
  if (fallbackProjection) {
    fallbackProjection = false;
  } else if (document.fullscreenElement === frame) {
    await document.exitFullscreen().catch(() => {});
  } else {
    projectionTrigger = fullscreen;
    try {
      if (!frame.requestFullscreen) throw new Error('Fullscreen unavailable');
      await frame.requestFullscreen();
    } catch {
      fallbackProjection = true;
    }
    fullscreen.focus();
  }
  syncProjection();
}

function toggleTheme() {
  const dark = document.documentElement.classList.toggle('dark');
  icon('theme-icon', dark ? 'sun' : 'moon');
  theme.setAttribute('aria-pressed', String(dark));
  writeStorage('pd_theme', dark ? 'dark' : 'light');
  save();
}

function toggleLanguage() {
  localize(language() === 'vi' ? 'en' : 'vi');
  writeStorage('timer_lang', language());
  renderLocale();
  save();
}

function openDialog(dialog) {
  if (document.body.classList.contains('projecting') || settingsDialog.open || shortcutsDialog.open) return;
  dialog.showModal();
}

// Action buttons retain focus while changing from start to pause to resume.
primary.addEventListener('click', toggleRun);
stop.addEventListener('click', () => clearRun(false));
reset.addEventListener('click', () => clearRun(true));
fullscreen.addEventListener('click', toggleProjection);
projectionControls.addEventListener('click', () => { controlsHidden = !controlsHidden; syncProjection(); });
document.addEventListener('fullscreenchange', syncProjection);
document.addEventListener('visibilitychange', () => {
  checkDeadline();
  updateState();
});
window.addEventListener('pageshow', () => {
  checkDeadline();
  updateState();
});
byId('btn-config').addEventListener('click', () => openDialog(settingsDialog));
byId('btn-shortcuts').addEventListener('click', () => openDialog(shortcutsDialog));
settingsDialog.addEventListener('close', () => { if (soundKind === 'preview') stopSound(); });
theme.addEventListener('click', toggleTheme);
langToggle.addEventListener('click', toggleLanguage);
modeButtons.forEach(button => button.addEventListener('click', () => setMode(button.dataset.mode)));
presetButtons.forEach(button => button.addEventListener('click', () => setDuration(Number(button.dataset.seconds) * 1000, true)));
lapButtons.forEach(button => button.addEventListener('click', recordLap));

for (const [i, field] of durationFields.entries()) {
  field.addEventListener('focus', () => field.select());
  field.addEventListener('input', () => {
    const clean = field.value.replace(/[^0-9]/g, '');
    field.value = clean && Number(clean) > (i === 0 ? 999 : 59) ? String(durationPart(clean, i === 0 ? 999 : 59)) : clean;
    setDuration(durationFromFields(...durationFields.map(input => input.value)), false);
  });
  field.addEventListener('blur', normalizeFields);
  field.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !primary.disabled) {
      event.preventDefault();
      primary.focus();
      toggleRun();
    }
  });
}

soundToggle.addEventListener('click', () => {
  if (soundKind === 'alarm') stopSound();
  else {
    useSound.checked = !useSound.checked;
    if (useSound.checked && active().running) void unlockSound();
    updateSound();
    save();
  }
});
preview.addEventListener('click', () => { if (soundKind === 'preview') stopSound(); else play('preview'); });
for (const element of [tone, useSound, volume]) {
  element.addEventListener(element === volume ? 'input' : 'change', () => {
    if (element === tone && soundKind === 'preview') stopSound();
    if (useSound.checked && active().running) void unlockSound();
    updateSound();
    save();
  });
}
for (const element of [font, palette, fractions]) {
  element.addEventListener('change', () => { applyDisplaySettings(); save(); });
}
keepAwake.addEventListener('change', () => { void syncWakeLock(); save(); });

document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
  const key = event.key.toLowerCase();
  if (key === 'escape' && fallbackProjection) {
    event.preventDefault();
    void toggleProjection();
    return;
  }
  if (settingsDialog.open || shortcutsDialog.open) {
    if (settingsDialog.open && key === 'c' && !event.target.matches('input, select, textarea, [contenteditable]')) {
      settingsDialog.close();
    }
    return;
  }
  if (event.target.closest?.('input, select, textarea, [contenteditable]')) return;
  if (key === ' ' && event.target.closest?.('button, a')) return;
  const commands = {
    ' ': () => { if (!primary.disabled) toggleRun(); },
    s: () => { if (!stop.disabled) clearRun(false); },
    r: () => { if (!reset.disabled) clearRun(true); },
    f: toggleProjection,
    c: () => openDialog(settingsDialog),
    t: toggleTheme,
    l: toggleLanguage,
    m: () => { if (!document.body.classList.contains('projecting')) setMode(mode === 'timer' ? 'stopwatch' : 'timer'); },
  };
  const command = commands[key];
  if (command) {
    event.preventDefault();
    command();
  } else if (/^[1-9]$/.test(key) && mode === 'timer' && !active().running) {
    event.preventDefault();
    presetButtons[Number(key) - 1].click();
  }
});

localize(saved.lang ?? readStorage('timer_lang'));
selectValue(font, saved.font);
selectValue(palette, saved.bgKey);
selectValue(tone, saved.soundPreset ?? previousSound.preset);
useSound.checked = (saved.soundEnabled ?? previousSound.enabled) !== false;
fractions.checked = saved.showMs !== false;
keepAwake.checked = saved.wakeLockEnabled !== false;
volume.value = saved.soundVolume ?? previousSound.volume ?? .75;
keepAwake.disabled = !navigator.wakeLock;
byId('wake-unavailable').hidden = !keepAwake.disabled;
normalizeFields();
const dark = document.documentElement.classList.contains('dark');
icon('theme-icon', dark ? 'sun' : 'moon');
theme.setAttribute('aria-pressed', String(dark));
applyDisplaySettings();
updateSound();
renderLocale();
renderLaps();
updateState();
