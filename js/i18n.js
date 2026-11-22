const vi = {
  skip: 'Đến nội dung chính', heading: 'Đồng hồ',
  theme: 'Đổi giao diện sáng / tối', language: 'Chuyển sang tiếng Anh',
  shortcuts: 'Phím tắt', settings: 'Cài đặt', mode: 'Đổi chế độ', countdown: 'Đếm ngược', stopwatch: 'Bấm giờ',
  ready: 'Sẵn sàng', running: 'Đang chạy', paused: 'Tạm dừng', stopped: 'Đã dừng', done: 'Hết giờ',
  start: 'Bắt đầu', pause: 'Tạm dừng', resume: 'Tiếp tục', restart: 'Bắt đầu lại',
  stop: 'Dừng', reset: 'Đặt lại', startPause: 'Bắt đầu / tạm dừng', present: 'Trình chiếu', exitPresent: 'Thoát trình chiếu',
  showControls: 'Hiện nút điều khiển', hideControls: 'Ẩn nút điều khiển',
  remaining: 'Tỷ lệ thời gian còn lại', projectionFallback: 'Chế độ trình chiếu trong cửa sổ',
  duration: 'Thời lượng', hours: 'Giờ', minutes: 'Phút', seconds: 'Giây', minuteUnit: 'phút',
  presets: 'Hẹn giờ nhanh', zero: 'Nhập thời lượng lớn hơn 0 để bắt đầu.', locked: 'Tạm dừng để đổi thời lượng.',
  lap: 'Ghi vòng', laps: 'Các vòng', lapsEmpty: 'Bấm “Ghi vòng” để lưu từng mốc khi đồng hồ đang chạy.',
  lapNumber: 'Vòng', lapSplit: 'Chặng', lapTotal: 'Tổng', close: 'Đóng',
  audio: 'Âm thanh', alarm: 'Chuông báo hết giờ', mute: 'Tắt chuông báo', unmute: 'Bật chuông báo',
  ringtone: 'Loại chuông', softBell: 'Chuông nhẹ', digital: 'Báo thức điện tử', school: 'Chuông trường học',
  sciFi: 'Âm thanh Sci-Fi', gong: 'Chuông thiền', volume: 'Âm lượng', preview: 'Nghe thử', stopPreview: 'Dừng nghe thử',
  silence: 'Tắt chuông đang reo', soundUnavailable: 'Trình duyệt chưa thể phát âm thanh.',
  display: 'Hiển thị', font: 'Phông số', palette: 'Màu đồng hồ', midnight: 'Than chì', aurora: 'Cực quang',
  sunset: 'Hoàng hôn', ocean: 'Đại dương', neon: 'Neon', fractions: 'Hiện phần trăm giây khi bấm giờ',
  wake: 'Giữ màn hình sáng khi chạy', wakeActive: 'Màn hình đang được giữ sáng', wakeUnavailable: 'Trình duyệt chưa hỗ trợ giữ màn hình sáng.',
};
const en = {
  skip: 'Skip to main content', heading: 'Timer',
  theme: 'Toggle light / dark theme', language: 'Switch to Vietnamese',
  shortcuts: 'Keyboard shortcuts', settings: 'Settings', mode: 'Switch mode', countdown: 'Countdown', stopwatch: 'Stopwatch',
  ready: 'Ready', running: 'Running', paused: 'Paused', stopped: 'Stopped', done: 'Time is up',
  start: 'Start', pause: 'Pause', resume: 'Resume', restart: 'Start again',
  stop: 'Stop', reset: 'Reset', startPause: 'Start / pause', present: 'Present', exitPresent: 'Exit presentation',
  showControls: 'Show controls', hideControls: 'Hide controls',
  remaining: 'Time remaining percentage', projectionFallback: 'In-window presentation mode',
  duration: 'Duration', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds', minuteUnit: 'min',
  presets: 'Quick presets', zero: 'Enter a duration greater than zero to start.', locked: 'Pause to set a new duration.',
  lap: 'Record lap', laps: 'Laps', lapsEmpty: 'Select “Record lap” to save a split while the stopwatch is running.',
  lapNumber: 'Lap', lapSplit: 'Split', lapTotal: 'Total', close: 'Close',
  audio: 'Sound', alarm: 'End-of-timer alarm', mute: 'Mute alarm', unmute: 'Enable alarm',
  ringtone: 'Alarm sound', softBell: 'Soft chime', digital: 'Digital alarm', school: 'School bell',
  sciFi: 'Sci-fi alert', gong: 'Zen gong', volume: 'Volume', preview: 'Preview alarm', stopPreview: 'Stop preview',
  silence: 'Silence alarm', soundUnavailable: 'The browser could not play sound.',
  display: 'Display', font: 'Clock font', palette: 'Clock colors', midnight: 'Charcoal', aurora: 'Aurora',
  sunset: 'Sunset', ocean: 'Ocean', neon: 'Neon', fractions: 'Show hundredths in stopwatch mode',
  wake: 'Keep screen awake while running', wakeActive: 'Screen is staying awake', wakeUnavailable: 'This browser does not support screen wake lock.',
};

let lang = 'vi';

export const translate = key => (lang === 'vi' ? vi : en)[key] ?? key;
export const language = () => lang;
export function localize(next) {
  lang = next === 'en' ? 'en' : 'vi';
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = translate(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-label]').forEach(el => {
    const label = translate(el.dataset.i18nLabel);
    el.setAttribute('aria-label', label);
    if (el.tagName === 'BUTTON') el.title = label;
  });
}
