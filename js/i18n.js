/**
 * Online Timer Pro - Bilingual i18n System (i18n.js)
 * Full Vietnamese & English localization dictionary.
 */

const i18n = (function () {
  'use strict';

  const DICTIONARY = {
    vi: {
      brandTitle: 'Online Timer Pro',
      brandSub: 'Đếm ngược & Bấm giờ trực tuyến',
      langBtnTitle: 'Chuyển sang Tiếng Anh (EN)',
      themeBtnTitle: 'Chuyển chế độ Sáng / Tối',
      themeLight: 'Sáng',
      themeDark: 'Tối',
      fullscreenBtnTitle: 'Toàn màn hình (F)',

      heroTitle: 'Online Timer Pro',
      heroSub: 'Tập trung • Đơn giản • Chính xác',
      heroCountdown: 'ĐẾM NGƯỢC',
      heroStopwatch: 'BẤM GIỜ',

      modePillTimer: 'ĐẾM NGƯỢC',
      modePillSw: 'BẤM GIỜ',

      stateReady: 'SẴN SÀNG',
      stateRun: 'ĐANG CHẠY',
      statePause: 'TẠM DỪNG',
      stateDone: 'HẾT GIỜ',

      btnStartTitle: 'Bắt đầu (Space)',
      btnPauseTitle: 'Tạm dừng (Space)',
      btnStopTitle: 'Dừng (S)',
      btnResetTitle: 'Đặt lại (R)',
      btnConfigTitle: 'Cấu hình (C)',
      btnToggleControlsTitle: 'Ẩn / Hiện nút điều khiển',

      presetsTitle: 'Hẹn giờ nhanh cho lớp học:',
      preset1m: '1 phút',
      preset3m: '3 phút',
      preset5m: '5 phút',
      preset10m: '10 phút',
      preset15m: '15 phút',
      preset20m: '20 phút',
      preset25m: '25 phút (Pomodoro)',
      preset30m: '30 phút',
      preset45m: '45 phút (Tiết học)',

      hotkeysHint: 'Phím tắt: Space (Chạy/Dừng) · S (Dừng) · R (Đặt lại) · F (Toàn màn hình) · C (Cấu hình) · T (Đổi Theme) · L (Đổi Ngôn ngữ)',

      cfgHandle: 'CẤU HÌNH',
      cfgHandleClose: 'THU GỌN',
      secMode: 'Chế độ hoạt động',
      tabTimer: 'Đếm ngược',
      tabSw: 'Bấm giờ',
      lblH: 'Giờ',
      lblM: 'Phút',
      lblS: 'Giây',

      secUI: 'Giao diện & Phông chữ',
      lblFont: 'Phông chữ hiển thị',
      lblBg: 'Màu nền Gradient',
      lblShowMs: 'Hiện mili-giây (.ms)',

      secSys: 'Âm thanh & Hệ thống',
      lblWake: '👁 Giữ màn hình luôn sáng (Wake Lock)',
      lblSound: '🔊 Bật âm thanh chuông báo',
      lblRingtone: 'LOẠI CHUÔNG',
      lblVolume: 'ÂM LƯỢNG',
      btnPreview: 'Nghe thử chuông (3 lần)',
      btnStopPreviewTitle: 'Dừng nghe thử',

      soundSoftBell: '🔔 Chuông nhẹ (Soft Chime)',
      soundDigitalAlarm: '⏰ Báo thức điện tử (Digital Beep)',
      soundSchoolBell: '🏫 Chuông trường học (School Bell)',
      soundSciFi: '🚀 Âm thanh Sci-Fi (Futuristic)',
      soundGong: '🧘 Chuông thiền (Zen Gong)',

      footerCopy: 'Một công cụ thuộc hệ sinh thái',
      footerHome: '🌐 phongdang.io.vn',
      footerGitHub: '💻 GitHub'
    },
    en: {
      brandTitle: 'Online Timer Pro',
      brandSub: 'Online Countdown & Stopwatch',
      langBtnTitle: 'Switch to Vietnamese (VI)',
      themeBtnTitle: 'Toggle Light / Dark mode',
      themeLight: 'Light',
      themeDark: 'Dark',
      fullscreenBtnTitle: 'Fullscreen (F)',

      heroTitle: 'Online Timer Pro',
      heroSub: 'Focused • Simple • Precise',
      heroCountdown: 'COUNTDOWN',
      heroStopwatch: 'STOPWATCH',

      modePillTimer: 'COUNTDOWN',
      modePillSw: 'STOPWATCH',

      stateReady: 'READY',
      stateRun: 'RUNNING',
      statePause: 'PAUSED',
      stateDone: 'TIME UP',

      btnStartTitle: 'Start (Space)',
      btnPauseTitle: 'Pause (Space)',
      btnStopTitle: 'Stop (S)',
      btnResetTitle: 'Reset (R)',
      btnConfigTitle: 'Settings (C)',
      btnToggleControlsTitle: 'Toggle controls visibility',

      presetsTitle: 'Quick Classroom Presets:',
      preset1m: '1 min',
      preset3m: '3 min',
      preset5m: '5 min',
      preset10m: '10 min',
      preset15m: '15 min',
      preset20m: '20 min',
      preset25m: '25 min (Pomodoro)',
      preset30m: '30 min',
      preset45m: '45 min (Class session)',

      hotkeysHint: 'Hotkeys: Space (Start/Pause) · S (Stop) · R (Reset) · F (Fullscreen) · C (Config) · T (Theme) · L (Language)',

      cfgHandle: 'SETTINGS',
      cfgHandleClose: 'COLLAPSE',
      secMode: 'Operation Mode',
      tabTimer: 'Countdown',
      tabSw: 'Stopwatch',
      lblH: 'Hours',
      lblM: 'Minutes',
      lblS: 'Seconds',

      secUI: 'Appearance & Typography',
      lblFont: 'Display Font',
      lblBg: 'Gradient Background',
      lblShowMs: 'Show milliseconds (.ms)',

      secSys: 'Sound & System',
      lblWake: '👁 Keep screen awake (Wake Lock)',
      lblSound: '🔊 Enable sound alarm',
      lblRingtone: 'RINGTONE',
      lblVolume: 'VOLUME',
      btnPreview: 'Preview alarm (3x)',
      btnStopPreviewTitle: 'Stop preview',

      soundSoftBell: '🔔 Soft Chime',
      soundDigitalAlarm: '⏰ Digital Beep',
      soundSchoolBell: '🏫 School Bell',
      soundSciFi: '🚀 Sci-Fi Alert',
      soundGong: '🧘 Zen Gong',

      footerCopy: 'A tool from the ecosystem of',
      footerHome: '🌐 phongdang.io.vn',
      footerGitHub: '💻 GitHub'
    }
  };

  let currentLang = 'vi';

  function applyToDOM() {
    document.documentElement.lang = currentLang;
    const dict = DICTIONARY[currentLang] || DICTIONARY.vi;

    // Elements with data-i18n
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    // Elements with data-i18n-title
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (dict[key]) {
        el.title = dict[key];
      }
    });

    // Elements with data-i18n-placeholder
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key]) {
        el.placeholder = dict[key];
      }
    });

    // Update language toggle button label
    const langLabel = document.getElementById('lang-label');
    if (langLabel) {
      langLabel.textContent = currentLang === 'vi' ? 'VI' : 'EN';
    }

    const langToggle = document.getElementById('lang-toggle');
    if (langToggle) {
      langToggle.title = dict.langBtnTitle;
    }

    // Update theme toggle label
    const isDark = document.documentElement.classList.contains('dark');
    const themeLabel = document.getElementById('theme-label');
    if (themeLabel) {
      themeLabel.textContent = isDark ? dict.themeLight : dict.themeDark;
    }
  }

  return {
    init(defaultLang = 'vi') {
      const saved = localStorage.getItem('timer_lang');
      currentLang = saved && DICTIONARY[saved] ? saved : defaultLang;
      applyToDOM();
    },

    setLanguage(lang) {
      if (DICTIONARY[lang]) {
        currentLang = lang;
        localStorage.setItem('timer_lang', lang);
        applyToDOM();
      }
    },

    getLanguage() {
      return currentLang;
    },

    t(key) {
      const dict = DICTIONARY[currentLang] || DICTIONARY.vi;
      return dict[key] || key;
    },

    toggleLanguage() {
      const next = currentLang === 'vi' ? 'en' : 'vi';
      this.setLanguage(next);
      return next;
    },

    refresh() {
      applyToDOM();
    }
  };
})();
