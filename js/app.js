/**
 * Online Timer Pro - Main Application Logic (app.js)
 * High precision Countdown & Stopwatch for Lecturers and Classrooms.
 * Integrated with i18n.js, sound.js, WakeLock API, and Fullscreen API.
 */

document.addEventListener("DOMContentLoaded", () => {
  'use strict';

  // ====== STATE ======
  let mode = "timer"; // "timer" (countdown) | "stopwatch"
  let timerInterval = null;
  let startTime = 0;
  let elapsedTime = 300000; // default 5 minutes in ms
  let targetTime = 0;
  let isRunning = false;
  let isPaused = false;
  let isDone = false;

  let wakeLock = null;
  let currentBgKey = "midnight";

  // ====== DOM ELEMENTS ======
  const byId = (id) => document.getElementById(id);
  const isDark = () => document.documentElement.classList.contains("dark");

  const bodyEl = byId("body-bg");
  const frameEl = byId("frame");
  const mainTimeEl = byId("main-time");
  const msTimeEl = byId("ms-time");

  const modePill = byId("mode-pill");
  const statePill = byId("state-pill");

  const heroBtnTimer = byId("hero-btn-timer");
  const heroBtnStopwatch = byId("hero-btn-stopwatch");
  const modeKnob = byId("mode-knob");

  const btnStart = byId("btn-start");
  const btnPause = byId("btn-pause");
  const btnStop = byId("btn-stop");
  const btnReset = byId("btn-reset");
  const btnConfig = byId("btn-config");
  const btnConfigTop = byId("btn-config-top");
  const btnFullscreen = byId("btn-fullscreen");
  const btnToggleControls = byId("btn-toggle-controls");
  const controlBar = byId("control-bar");
  const controlWrapper = byId("control-wrapper");

  const configPanel = byId("config-panel");
  const configIcon = byId("config-icon");
  const txtConfig = byId("txt-config");

  const tabTimer = byId("tab-timer");
  const tabStopwatch = byId("tab-stopwatch");
  const timerInputs = byId("timer-inputs");
  const inputH = byId("input-h");
  const inputM = byId("input-m");
  const inputS = byId("input-s");

  const fontSelect = byId("font-select");
  const showMsToggle = byId("show-ms");
  const bgSwatches = document.querySelectorAll("[data-bg]");

  const wakelockToggle = byId("wakelock-toggle");
  const wakeStatus = byId("wakelock-status");
  const soundEnabled = byId("sound-enabled");
  const soundSelect = byId("sound-select");
  const soundVolume = byId("sound-volume");
  const btnPreview = byId("btn-preview");
  const btnPreviewStop = byId("btn-preview-stop");

  const themeToggle = byId("theme-toggle");
  const themeIcon = byId("theme-icon");
  const themeLabel = byId("theme-label");
  const langToggle = byId("lang-toggle");
  const langLabel = byId("lang-label");

  const presetChips = document.querySelectorAll(".preset-chip");
  const presetsWrap = byId("presets-wrap");

  // ====== ICONS ======
  const EYE_ON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
  const EYE_OFF_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>';

  // ====== BACKGROUND GRADIENTS ======
  const BG_DARK = {
    midnight: `radial-gradient(circle at 20% 10%, rgba(59,130,246,.22), transparent 45%),
               radial-gradient(circle at 80% 90%, rgba(236,72,153,.16), transparent 45%),
               linear-gradient(135deg, #1a2a45, #22355a 55%, #1a2a45)`,
    aurora:   `radial-gradient(circle at 15% 15%, rgba(16,185,129,.25), transparent 40%),
               radial-gradient(circle at 85% 85%, rgba(124,58,237,.22), transparent 40%),
               linear-gradient(135deg,#1a2a45,#0f766e 45%,#7c3aed)`,
    sunset:   `radial-gradient(circle at 25% 20%, rgba(245,158,11,.20), transparent 42%),
               radial-gradient(circle at 75% 80%, rgba(244,63,94,.18), transparent 42%),
               linear-gradient(135deg,#22355a,#b45309 45%,#be123c)`,
    ocean:    `radial-gradient(circle at 20% 80%, rgba(34,197,94,.18), transparent 40%),
               radial-gradient(circle at 80% 20%, rgba(14,165,233,.22), transparent 40%),
               linear-gradient(135deg,#1a2a45,#0ea5e9 45%,#22c55e)`,
    neon:     `radial-gradient(circle at 25% 25%, rgba(34,211,238,.18), transparent 45%),
               radial-gradient(circle at 80% 80%, rgba(251,113,133,.16), transparent 45%),
               linear-gradient(135deg,#1a2a45,#22d3ee 40%,#fb7185)`
  };

  const BG_LIGHT = {
    midnight: `radial-gradient(circle at 15% 15%, rgba(59,130,246,.18), transparent 45%),
               radial-gradient(circle at 85% 85%, rgba(236,72,153,.14), transparent 45%),
               linear-gradient(135deg,#f8fafc,#e2e8f0 55%,#f8fafc)`,
    aurora:   `radial-gradient(circle at 20% 20%, rgba(16,185,129,.18), transparent 45%),
               radial-gradient(circle at 80% 80%, rgba(124,58,237,.16), transparent 45%),
               linear-gradient(135deg,#f8fafc,#dbeafe 45%,#ede9fe)`,
    sunset:   `radial-gradient(circle at 20% 25%, rgba(245,158,11,.16), transparent 45%),
               radial-gradient(circle at 80% 75%, rgba(244,63,94,.12), transparent 45%),
               linear-gradient(135deg,#fff7ed,#ffe4e6 45%,#ede9fe)`,
    ocean:    `radial-gradient(circle at 20% 80%, rgba(34,197,94,.14), transparent 45%),
               radial-gradient(circle at 80% 20%, rgba(14,165,233,.16), transparent 45%),
               linear-gradient(135deg,#f8fafc,#dbeafe 45%,#dcfce7)`,
    neon:     `radial-gradient(circle at 25% 25%, rgba(34,211,238,.12), transparent 45%),
               radial-gradient(circle at 80% 80%, rgba(251,113,133,.10), transparent 45%),
               linear-gradient(135deg,#ffffff,#cffafe 40%,#ffe4e6)`
  };

  function setBackgroundPreset(key) {
    currentBgKey = key || "midnight";
    const bgMap = isDark() ? BG_DARK : BG_LIGHT;
    const bg = bgMap[currentBgKey] || bgMap.midnight;
    if (bodyEl) {
      bodyEl.style.backgroundImage = bg;
      bodyEl.style.backgroundColor = isDark() ? "#1a2a45" : "#f8fafc";
    }
    bgSwatches.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.bg === currentBgKey);
    });
  }

  // ====== TIME FORMATTING & DISPLAY ======
  const pad2 = (n) => (n < 10 ? "0" : "") + n;

  function formatTime(ms) {
    const safeMs = Math.max(0, ms);
    const totalSeconds = Math.floor(safeMs / 1000);
    const milliseconds = Math.floor((safeMs % 1000) / 10);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return { h: pad2(h), m: pad2(m), s: pad2(s), ms: pad2(milliseconds) };
  }

  function updateDisplay(ms) {
    const t = formatTime(ms);
    if (mainTimeEl) mainTimeEl.textContent = `${t.h}:${t.m}:${t.s}`;
    if (msTimeEl) msTimeEl.textContent = `.${t.ms}`;
  }

  // ====== PILLS & STATUS ======
  function setStatePill(key, tone = "neutral") {
    if (!statePill) return;
    statePill.textContent = i18n.t(key);
    const toneClass = tone === "run" ? " pill-run" : tone === "pause" ? " pill-pause" : tone === "done" ? " pill-done" : "";
    statePill.className = "pill" + toneClass;
  }

  function updatePills() {
    if (modePill) {
      modePill.textContent = mode === "timer" ? i18n.t("modePillTimer") : i18n.t("modePillSw");
    }
    if (isDone) {
      setStatePill("stateDone", "done");
    } else if (isRunning) {
      setStatePill("stateRun", "run");
    } else if (isPaused) {
      setStatePill("statePause", "pause");
    } else {
      setStatePill("stateReady", "neutral");
    }
  }

  // ====== INPUTS HANDLING ======
  function sanitizeInput(el) {
    el.value = (el.value || "").replace(/\D/g, "");
  }

  function readInputsMs() {
    if (!inputH || !inputM || !inputS) return 300000;
    sanitizeInput(inputH);
    sanitizeInput(inputM);
    sanitizeInput(inputS);

    const h = parseInt(inputH.value || "0", 10) || 0;
    let m = parseInt(inputM.value || "0", 10) || 0;
    let s = parseInt(inputS.value || "0", 10) || 0;

    m = Math.min(59, Math.max(0, m));
    s = Math.min(59, Math.max(0, s));

    inputH.value = String(Math.max(0, h));
    inputM.value = String(m);
    inputS.value = String(s);

    return (h * 3600 + m * 60 + s) * 1000;
  }

  function setInputsFromMs(ms) {
    const totalSec = Math.floor(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (inputH) inputH.value = String(h);
    if (inputM) inputM.value = String(m);
    if (inputS) inputS.value = String(s);
  }

  function updateTimerPreviewFromInputs() {
    if (mode !== "timer" || isRunning) return;
    elapsedTime = readInputsMs();
    isDone = false;
    clearFlash();
    updateDisplay(elapsedTime);
    updatePills();
    syncPresetChips(Math.floor(elapsedTime / 1000));
  }

  // ====== FLASH EFFECTS ======
  function setWarnFlash() {
    if (frameEl) frameEl.classList.add("warn-flash");
  }

  function clearWarnFlash() {
    if (frameEl) frameEl.classList.remove("warn-flash");
  }

  function setDoneFlash(on) {
    if (frameEl) frameEl.classList.toggle("done-flash", !!on);
  }

  function clearFlash() {
    clearWarnFlash();
    setDoneFlash(false);
  }

  // ====== MODE SWITCHING ======
  function setMode(newMode) {
    pauseTimer(true);
    TimerSound.stop();
    clearFlash();

    mode = newMode;
    isDone = false;

    const isTimer = mode === "timer";

    if (heroBtnTimer) {
      heroBtnTimer.classList.toggle("active", isTimer);
      heroBtnTimer.setAttribute("aria-selected", isTimer ? "true" : "false");
    }
    if (heroBtnStopwatch) {
      heroBtnStopwatch.classList.toggle("active", !isTimer);
      heroBtnStopwatch.setAttribute("aria-selected", !isTimer ? "true" : "false");
    }
    if (modeKnob) modeKnob.classList.toggle("right", !isTimer);

    if (tabTimer) tabTimer.classList.toggle("active", isTimer);
    if (tabStopwatch) tabStopwatch.classList.toggle("active", !isTimer);

    if (timerInputs) timerInputs.classList.toggle("hidden", !isTimer);
    if (presetsWrap) presetsWrap.classList.toggle("hidden", !isTimer);

    if (isTimer) {
      elapsedTime = readInputsMs();
      updateDisplay(elapsedTime);
    } else {
      elapsedTime = 0;
      updateDisplay(0);
    }

    updatePills();
    saveSettings();
  }

  // ====== PRESETS ======
  function syncPresetChips(seconds) {
    presetChips.forEach((chip) => {
      const chipSec = parseInt(chip.dataset.seconds || "0", 10);
      chip.classList.toggle("active", chipSec === seconds);
    });
  }

  function applyPreset(seconds) {
    if (isRunning) pauseTimer(true);
    TimerSound.stop();
    clearFlash();
    isDone = false;

    setInputsFromMs(seconds * 1000);
    elapsedTime = seconds * 1000;
    updateDisplay(elapsedTime);
    updatePills();
    syncPresetChips(seconds);
    saveSettings();
  }

  // ====== TIMER LOGIC ======
  function startTimer() {
    if (isRunning) return;
    TimerSound.unlock();
    clearFlash();
    TimerSound.stop();
    isDone = false;
    isPaused = false;

    if (mode === "timer") {
      if (elapsedTime <= 0 || isDone) {
        elapsedTime = readInputsMs();
      }
      if (elapsedTime <= 0) return;
      targetTime = Date.now() + elapsedTime;
    } else {
      startTime = Date.now() - elapsedTime;
    }

    isRunning = true;
    if (btnStart) btnStart.classList.add("hidden");
    if (btnPause) btnPause.classList.remove("hidden");

    updatePills();
    requestWakeLock();

    timerInterval = requestAnimationFrame(tick);
  }

  function tick() {
    if (!isRunning) return;
    const now = Date.now();

    if (mode === "stopwatch") {
      elapsedTime = now - startTime;
      updateDisplay(elapsedTime);
      timerInterval = requestAnimationFrame(tick);
      return;
    }

    elapsedTime = targetTime - now;

    if (!isDone) {
      if (elapsedTime > 0 && elapsedTime <= 10000) {
        setWarnFlash();
      } else {
        clearWarnFlash();
      }
    }

    if (elapsedTime <= 0) {
      elapsedTime = 0;
      updateDisplay(0);
      timerFinished();
      return;
    }

    updateDisplay(elapsedTime);
    timerInterval = requestAnimationFrame(tick);
  }

  function pauseTimer(silent = false) {
    isRunning = false;
    isPaused = true;
    if (timerInterval) cancelAnimationFrame(timerInterval);
    timerInterval = null;

    if (btnStart) btnStart.classList.remove("hidden");
    if (btnPause) btnPause.classList.add("hidden");

    if (!silent) updatePills();
  }

  function stopTimer() {
    pauseTimer(true);
    TimerSound.stop();
    clearFlash();
    isDone = false;
    isPaused = false;

    if (mode === "timer") {
      elapsedTime = readInputsMs();
      updateDisplay(elapsedTime);
    } else {
      updateDisplay(elapsedTime);
    }

    updatePills();
    saveSettings();
  }

  function resetTimer() {
    pauseTimer(true);
    TimerSound.stop();
    clearFlash();
    isDone = false;
    isPaused = false;

    if (mode === "timer") {
      elapsedTime = readInputsMs();
      updateDisplay(elapsedTime);
    } else {
      elapsedTime = 0;
      updateDisplay(0);
    }

    updatePills();
    saveSettings();
  }

  function timerFinished() {
    pauseTimer(true);
    isDone = true;
    isPaused = false;
    clearWarnFlash();
    setDoneFlash(true);
    updatePills();

    TimerSound.playAlarm(3);
  }

  // ====== FULLSCREEN ======
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  // ====== CONFIG PANEL (DRAWER) ======
  function toggleConfig() {
    if (!configPanel) return;
    const open = configPanel.classList.toggle("open");
    if (configIcon) configIcon.textContent = open ? "▾" : "▴";
    if (txtConfig) txtConfig.textContent = open ? i18n.t("cfgHandleClose") : i18n.t("cfgHandle");
    requestAnimationFrame(updateSettingsShift);
  }

  function toggleControls() {
    if (!controlBar || !btnToggleControls) return;
    const hidden = controlBar.classList.toggle("controls-hidden");
    btnToggleControls.innerHTML = hidden ? EYE_OFF_SVG : EYE_ON_SVG;
  }

  function updateSettingsShift() {
    const root = document.documentElement;
    if (!configPanel || !configPanel.classList.contains("open") || !controlWrapper) {
      root.style.setProperty("--timer-settings-shift", "0px");
      return;
    }
    const panelRect = configPanel.getBoundingClientRect();
    const ctrlRect = controlWrapper.getBoundingClientRect();
    const overlap = ctrlRect.bottom - panelRect.top;
    const shift = overlap > 0 ? overlap + 14 : 0;
    root.style.setProperty("--timer-settings-shift", `${Math.min(shift, Math.round(window.innerHeight * 0.6))}px`);
  }

  // ====== THEME & FONTS ======
  // PDUI.Theme (vendored pdui.js) handles localStorage(pd_theme), html class,
  // icon/label via data-pd-theme-icon/label, and fires pdui:themechange.
  // We only subscribe for timer-specific hooks.

  function syncThemeUI() {
    // data-pd-theme-icon/label auto-update; i18n labels need manual sync.
    const dark = isDark();
    if (themeIcon) themeIcon.textContent = dark ? "☀️" : "🌙";
    if (themeLabel) themeLabel.textContent = dark ? i18n.t("themeLight") : i18n.t("themeDark");
  }

  function onThemeChange() {
    syncThemeUI();
    setBackgroundPreset(currentBgKey);
    saveSettings();
  }

  document.addEventListener("pdui:themechange", onThemeChange);

  // Font trang trí chỉ được nạp từ Google Fonts khi người dùng chọn,
  // giúp giảm tải mạng khi mở trang lần đầu.
  const loadedFonts = new Set();
  function ensureFontLoaded(fontValue) {
    const match = /^'?([^',]+)'?/.exec(fontValue || "");
    if (!match) return;
    const family = match[1].trim();
    // Inter và JetBrains Mono đã nạp sẵn trong <head>.
    if (!family || family === "Inter" || family === "JetBrains Mono") return;
    if (loadedFonts.has(family)) return;
    loadedFonts.add(family);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    // Không chỉ định trục wght để tương thích cả font chỉ có một weight
    // (vd: Share Tech Mono) lẫn font nhiều weight.
    link.href =
      "https://fonts.googleapis.com/css2?family=" +
      encodeURIComponent(family).replace(/%20/g, "+") +
      "&display=swap";
    document.head.appendChild(link);
  }

  function changeFont() {
    if (fontSelect && fontSelect.value) {
      ensureFontLoaded(fontSelect.value);
      document.body.style.fontFamily = fontSelect.value;
      if (mainTimeEl) mainTimeEl.style.fontFamily = fontSelect.value;
    }
  }

  function toggleMs() {
    if (msTimeEl && showMsToggle) {
      msTimeEl.style.display = showMsToggle.checked ? "inline-block" : "none";
    }
  }

  // ====== SCREEN WAKE LOCK ======
  async function requestWakeLock() {
    if (!wakelockToggle || !wakelockToggle.checked) return;
    if ("wakeLock" in navigator) {
      try {
        wakeLock = await navigator.wakeLock.request("screen");
        if (wakeStatus) wakeStatus.classList.remove("hidden");
        wakeLock.addEventListener("release", () => {
          if (wakeStatus) wakeStatus.classList.add("hidden");
        });
      } catch (e) {}
    }
  }

  function releaseWakeLock() {
    if (wakeLock) {
      wakeLock.release().catch(() => {});
      wakeLock = null;
    }
    if (wakeStatus) wakeStatus.classList.add("hidden");
  }

  // ====== LOCAL STORAGE ======
  const STORAGE_KEY = "timer_pro_settings_v4";

  function saveSettings() {
    const data = {
      theme: isDark() ? "dark" : "light",
      lang: i18n.getLanguage(),
      mode,
      bgKey: currentBgKey,
      font: fontSelect?.value,
      showMs: !!showMsToggle?.checked,
      inputH: inputH?.value || "0",
      inputM: inputM?.value || "5",
      inputS: inputS?.value || "0",
      soundEnabled: !!soundEnabled?.checked,
      soundPreset: soundSelect?.value || "soft_bell",
      soundVolume: soundVolume?.value || "0.75",
      wakeLockEnabled: !!wakelockToggle?.checked
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  // ====== EVENT LISTENERS ======
  // PDUI.Theme auto-binds click via data-pd-theme-toggle in <header>.
  // Keyboard shortcut 't' toggles via PDUI.Theme.
  if (langToggle) {
    langToggle.addEventListener("click", () => {
      i18n.toggleLanguage();
      updatePills();
      syncThemeUI();
      if (txtConfig) {
        const open = configPanel && configPanel.classList.contains("open");
        txtConfig.textContent = open ? i18n.t("cfgHandleClose") : i18n.t("cfgHandle");
      }
      saveSettings();
    });
  }

  if (btnFullscreen) btnFullscreen.addEventListener("click", toggleFullscreen);
  if (btnStart) btnStart.addEventListener("click", startTimer);
  if (btnPause) btnPause.addEventListener("click", () => pauseTimer(false));
  if (btnStop) btnStop.addEventListener("click", stopTimer);
  if (btnReset) btnReset.addEventListener("click", resetTimer);

  if (btnConfig) btnConfig.addEventListener("click", toggleConfig);
  if (btnConfigTop) btnConfigTop.addEventListener("click", toggleConfig);
  if (btnToggleControls) btnToggleControls.addEventListener("click", toggleControls);

  if (tabTimer) tabTimer.addEventListener("click", () => setMode("timer"));
  if (tabStopwatch) tabStopwatch.addEventListener("click", () => setMode("stopwatch"));
  if (heroBtnTimer) heroBtnTimer.addEventListener("click", () => setMode("timer"));
  if (heroBtnStopwatch) heroBtnStopwatch.addEventListener("click", () => setMode("stopwatch"));

  // Presets click
  presetChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const sec = parseInt(chip.dataset.seconds || "300", 10);
      applyPreset(sec);
    });
  });

  // Inputs change
  if (inputH) inputH.addEventListener("input", updateTimerPreviewFromInputs);
  if (inputM) inputM.addEventListener("input", updateTimerPreviewFromInputs);
  if (inputS) inputS.addEventListener("input", updateTimerPreviewFromInputs);

  // Sound settings
  if (soundEnabled) {
    soundEnabled.addEventListener("change", () => {
      TimerSound.setEnabled(soundEnabled.checked);
      saveSettings();
    });
  }
  if (soundSelect) {
    soundSelect.addEventListener("change", () => {
      TimerSound.setPreset(soundSelect.value);
      saveSettings();
    });
  }
  if (soundVolume) {
    soundVolume.addEventListener("input", () => {
      TimerSound.setVolume(parseFloat(soundVolume.value));
      saveSettings();
    });
  }
  if (btnPreview) {
    btnPreview.addEventListener("click", () => {
      TimerSound.preview(soundSelect ? soundSelect.value : "soft_bell", 3);
    });
  }
  if (btnPreviewStop) {
    btnPreviewStop.addEventListener("click", () => {
      TimerSound.stop();
    });
  }

  // UI settings
  if (fontSelect) {
    fontSelect.addEventListener("change", () => {
      changeFont();
      saveSettings();
    });
  }
  if (showMsToggle) {
    showMsToggle.addEventListener("change", () => {
      toggleMs();
      saveSettings();
    });
  }

  // Swatches
  bgSwatches.forEach((btn) => {
    btn.addEventListener("click", () => {
      setBackgroundPreset(btn.dataset.bg);
      saveSettings();
    });
  });

  // WakeLock toggle
  if (wakelockToggle) {
    wakelockToggle.addEventListener("change", () => {
      if (!wakelockToggle.checked) releaseWakeLock();
      else if (isRunning) requestWakeLock();
      saveSettings();
    });
  }

  // Keyboard Shortcuts
  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "select" || tag === "textarea") return;

    const k = e.key.toLowerCase();
    if (e.code === "Space") {
      e.preventDefault();
      isRunning ? pauseTimer(false) : startTimer();
    } else if (k === "s") {
      stopTimer();
    } else if (k === "r") {
      resetTimer();
    } else if (k === "f") {
      toggleFullscreen();
    } else if (k === "c") {
      toggleConfig();
    } else if (k === "t") {
      window.PDUI.Theme.toggle();
    } else if (k === "l") {
      if (langToggle) langToggle.click();
    } else if (k === "m") {
      setMode(mode === "timer" ? "stopwatch" : "timer");
    } else if (["1", "2", "3", "4", "5", "6", "7", "8", "9"].includes(k)) {
      const idx = parseInt(k, 10) - 1;
      if (presetChips[idx]) presetChips[idx].click();
    }
  });

  // Global user interaction to unlock audio
  ['click', 'keydown', 'touchstart'].forEach((evt) => {
    document.addEventListener(evt, () => TimerSound.unlock(), { once: true });
  });

  window.addEventListener("resize", () => requestAnimationFrame(updateSettingsShift));
  window.addEventListener("beforeunload", saveSettings);

  // ====== INITIALIZATION ======
  function init() {
    i18n.init();
    TimerSound.init();

    const saved = loadSettings();

    if (saved) {
      // Theme đã được PDUI.Theme.init() (via pdui.js) xử lý trước khi app init chạy.
      // Chỉ migr từ settings blob cũ nếu chưa có pd_theme (backward compat).
      let hasPdTheme = false;
      try { hasPdTheme = !!localStorage.getItem("pd_theme"); } catch (e) {}
      if (!hasPdTheme && saved.theme) {
        window.PDUI.Theme.set(saved.theme);
      }
      saveSettings(); // ensure pd_theme mirrors timer settings on first load

      if (saved.lang) i18n.setLanguage(saved.lang);

      currentBgKey = saved.bgKey || "midnight";
      setBackgroundPreset(currentBgKey);

      mode = saved.mode || "timer";

      if (saved.font && fontSelect) {
        fontSelect.value = saved.font;
        changeFont();
      }

      if (saved.showMs !== undefined && showMsToggle) {
        showMsToggle.checked = !!saved.showMs;
        toggleMs();
      }

      if (saved.inputH !== undefined && inputH) inputH.value = saved.inputH;
      if (saved.inputM !== undefined && inputM) inputM.value = saved.inputM;
      if (saved.inputS !== undefined && inputS) inputS.value = saved.inputS;

      if (saved.soundEnabled !== undefined && soundEnabled) soundEnabled.checked = !!saved.soundEnabled;
      if (saved.soundPreset && soundSelect) soundSelect.value = saved.soundPreset;
      if (saved.soundVolume !== undefined && soundVolume) soundVolume.value = saved.soundVolume;

      TimerSound.setEnabled(soundEnabled ? soundEnabled.checked : true);
      TimerSound.setPreset(soundSelect ? soundSelect.value : "soft_bell");
      TimerSound.setVolume(soundVolume ? parseFloat(soundVolume.value) : 0.75);

      if (saved.wakeLockEnabled !== undefined && wakelockToggle) {
        wakelockToggle.checked = !!saved.wakeLockEnabled;
      }
    } else {
      setBackgroundPreset("midnight");
    }

    syncThemeUI();
    setMode(mode);

    if (configPanel) configPanel.classList.remove("open");
    if (configIcon) configIcon.textContent = "▴";
    if (txtConfig) txtConfig.textContent = i18n.t("cfgHandle");

    saveSettings();
  }

  init();
});
