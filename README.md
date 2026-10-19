# ⏱️ Online Timer Pro

> UI nền tảng: **PhongDang UI (PDUI) v1.1.0** · profile `tool` · manifest tại `vendor/pdui/pdui-manifest.json`.

<div align="center">

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-2.0.0-emerald.svg)
![Status](https://img.shields.io/badge/status-active-success.svg)
![Language](https://img.shields.io/badge/languages-VI%20%7C%20EN-purple.svg)
![Design System](https://img.shields.io/badge/design%20system-PhongDang%20UI-indigo.svg)

**Đồng hồ đếm ngược (Countdown) & Bấm giờ (Stopwatch) trực tuyến chuyên nghiệp dành cho giảng viên, thuyết trình và lớp học.**  
Giao diện Glassmorphism cao cấp, Synthetic Web Audio API đa âm sắc, chế độ Toàn màn hình (Fullscreen) số cực đại cho máy chiếu, thanh Hẹn giờ nhanh 1-click và hỗ trợ Song ngữ Anh / Việt hoàn chỉnh.

🌐 **Subdomain:** [https://timer.phongdang.io.vn](https://timer.phongdang.io.vn)  
🏛️ **Hệ sinh thái:** [https://phongdang.io.vn](https://phongdang.io.vn)

</div>

---

## ✨ Tính Năng Nổi Bật

### 1. 🎯 Chế Độ Kép Đếm Ngược (Countdown) & Bấm Giờ (Stopwatch)
* **Đếm ngược (Countdown):** Nhập trực tiếp Giờ - Phút - Giây hoặc dùng các nút hẹn giờ nhanh.
* **Bấm giờ (Stopwatch):** Đo thời gian chính xác từng mili-giây (`.ms`).
* **Cảnh báo sắp hết giờ (Urgency Warning):** Khi còn 10 giây cuối, viền đồng hồ tự động nhấp nháy chuyển hiệu ứng cảnh báo vàng/cam.
* **Trạng thái Hết giờ (Timeup / Done):** Chuyển trạng thái sang `HẾT GIỜ` (`TIME UP`), viền phát sáng đỏ và tự động phát 3 hồi chuông báo.

### 2. ⚡ Thanh Hẹn Giờ Nhanh 1-Click (Classroom Presets)
* Hỗ trợ sẵn các mốc thời gian thông dụng nhất trong giảng dạy và làm việc:
  * `1m` · `3m` · `5m` · `10m` · `15m` · `20m` · `25m 🍅 (Pomodoro)` · `30m` · `45m 🎓 (Tiết học)`.
* Bấm phím số `1` đến `9` trên bàn phím để chọn nhanh preset tương ứng.

### 3. 🔊 Động Cơ Âm Thanh Tổng Hợp Thuần Web Audio (Synthetic Sound Engine)
* **100% Client-side & Zero Dependency:** Không cần tải file MP3 bên ngoài, hoạt động 100% Offline, không lo bị chặn mạng hay CORS.
* **5 Kiểu chuông báo:**
  * 🔔 *Chuông nhẹ (Soft Chime)* — Hợp âm du dương, êm ái.
  * ⏰ *Báo thức điện tử (Digital Beep)* — Nhịp dồn dập, chuẩn xác.
  * 🏫 *Chuông trường học (School Bell)* — Rung chuông cơ học quen thuộc.
  * 🚀 *Âm thanh Sci-Fi (Futuristic)* — Âm hưởng hiện đại.
  * 🧘 *Chuông thiền (Zen Gong)* — Trầm lắng, sâu sắc.
* Thanh trượt chỉnh âm lượng từ 0% đến 100% và nút **Nghe thử / Dừng nghe thử**.

### 4. 📺 Chế Độ Toàn Màn Hình Máy Chiếu (Classroom Fullscreen)
* Nhấn phím `F` hoặc nút icon trên khung giờ để bật Toàn màn hình.
* Tự động ẩn Header, Footer và các nút phụ; số hiển thị tự phóng cực đại `clamp(4rem, 15vw, 14rem)` giúp sinh viên/học sinh từ xa nhìn rõ.
* Thanh điều khiển nổi cạnh dưới tự ẩn và chỉ hiện khi rê chuột hoặc chạm vào màn hình cảm ứng.

### 5. 👁 Chống Tắt Màn Hình (Screen Wake Lock API)
* Giữ màn hình laptop/máy chiếu luôn sáng trong suốt thời gian đếm giờ, không bị rơi vào chế độ ngủ (Sleep/Screen saver).

### 6. 🌐 Song Ngữ Tiếng Việt & English (i18n)
* Chuyển đổi ngôn ngữ tức thì giữa **Tiếng Việt 🇻🇳** và **English 🇬🇧** chỉ với 1 click hoặc phím tắt `L`.

### 7. ⌨️ Hệ Thống Phím Tắt Tiện Lợi
| Phím tắt | Chức năng |
| :--- | :--- |
| `Space` | Bắt đầu / Tạm dừng (Start / Pause) |
| `S` | Dừng hẳn (Stop) |
| `R` | Đặt lại ban đầu (Reset) |
| `F` | Bật / Tắt Toàn màn hình (Fullscreen) |
| `C` | Mở / Đóng bảng Cấu hình (Settings Drawer) |
| `T` | Chuyển chế độ Sáng / Tối (Light / Dark Theme) |
| `L` | Đổi ngôn ngữ (VI / EN) |
| `M` | Đổi chế độ Đếm ngược ⟷ Bấm giờ |
| `1` – `9` | Chọn nhanh các mốc Preset (1m – 45m) |

---

## 🛠️ Công Nghệ Sử Dụng
* **HTML5 / CSS3 / Vanilla JavaScript (ES6+)** — Không dùng framework nặng, tải trang siêu nhanh dưới 50ms.
* **PhongDang UI Design System** — Hệ thống Design tokens, Glassmorphism, Dark/Light Mode.
* **Web Audio API** — Bộ dao động sóng âm Oscillator & Gain Node thời gian thực.
* **Screen Wake Lock API** — `navigator.wakeLock`.
* **Fullscreen API** — `document.documentElement.requestFullscreen()`.
* **LocalStorage** — Tự động lưu cấu hình và trạng thái người dùng.

---

## 📂 Cấu Trúc Thư Mục
```
timer/
├── index.html        # Giao diện chính (Semantic HTML5)
├── css/
│   └── style.css     # Design system, Glassmorphism, animations, responsive
├── js/
│   ├── i18n.js       # Hệ thống từ điển song ngữ VI / EN
│   ├── sound.js      # Bộ tổng hợp âm thanh Web Audio API
│   └── app.js        # Logic điều khiển đếm giờ, phím tắt & giao diện
├── .gitignore
└── README.md
```

---

## 📄 Bản Quyền
Phát triển bởi **Phong Đặng** (© 2026).  
Thuộc hệ sinh thái [phongdang.io.vn](https://phongdang.io.vn). Mã nguồn mở theo giấy phép [MIT](LICENSE).


## Hono trên Cloudflare Workers

Worker HTTP dùng Hono tại `worker/index.mjs`. File tĩnh được Cloudflare phục vụ
trực tiếp; chỉ đường dẫn động mới chạy Worker. Mỗi project deploy độc lập.

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm dev:worker     # thử Worker và assets trên máy
pnpm check:worker   # bundle thử, không publish
pnpm run deploy         # Wrangler tự build một lần trước khi deploy
```

Health của Worker: `/api/health`. Giữ `pnpm dev` cho workflow frontend hiện có.
Cấu hình domains và bindings nằm trong `wrangler.jsonc`; secrets dùng
`pnpm exec wrangler secret put TEN_SECRET`, không đưa vào file assets.

`pnpm build` chỉ copy danh sách file public sang `dist/`, tránh upload mã Worker, cấu hình và dependencies.
