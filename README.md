# Online Timer Pro

Đồng hồ trực tuyến cho lớp học, thuyết trình và làm việc. [Mở Timer](https://timer.phongdang.io.vn).

- **Đếm ngược**. Nhập giờ, phút, giây hoặc chọn một trong chín mốc từ 1 đến 45 phút. Đồng hồ hiển thị thanh thời gian còn lại, đổi màu trong 10 giây cuối và phát chuông khi hết giờ. Tạm dừng giữ thời gian còn lại. Dừng hoặc đặt lại đưa bộ đếm về thời lượng đã chọn.
- **Bấm giờ**. Ghi từng vòng với thời gian chặng và tổng thời gian, chính xác đến phần trăm giây trên màn hình. Dừng giữ kết quả để xem. Đặt lại hoặc bắt đầu lượt mới sẽ xóa các vòng cũ.
- **Trình chiếu**. Phóng to đồng hồ cùng các nút điều khiển chính. Khi trình duyệt từ chối toàn màn hình, Timer mở đồng hồ phủ cửa sổ. Màn hình được giữ sáng khi đồng hồ chạy nếu trình duyệt cấp quyền.
- **Cài đặt**. Tiếng Việt và tiếng Anh, giao diện sáng và tối, phông số, màu đồng hồ, năm loại chuông tổng hợp và chỉnh âm lượng. Trình duyệt lưu tùy chọn và thời lượng đặt sẵn. Khi tải lại trang, đồng hồ sẵn sàng cho lượt mới. Phát chuông nền phụ thuộc vào việc trình duyệt còn cho phép trang chạy JavaScript và phát âm thanh.

Đổi chế độ sẽ tạm dừng đồng hồ đang chạy. Có thể quay lại chế độ trước để tiếp tục lượt đó.

## Phím tắt

| Phím | Thao tác |
| --- | --- |
| `Space` | Bắt đầu, tạm dừng hoặc tiếp tục |
| `S` | Dừng |
| `R` | Đặt lại |
| `F` | Bật hoặc thoát trình chiếu |
| `M` | Đổi chế độ |
| `1`–`9` | Chọn thời lượng khi đồng hồ đếm ngược đang nghỉ |
| `C` | Mở hoặc đóng cài đặt |
| `T` | Đổi giao diện sáng / tối |
| `L` | Đổi ngôn ngữ |

## Phát triển

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm dev --port 8787
pnpm check:worker
```

`js/clock.js` xử lý trạng thái đồng hồ và ghi vòng. `js/app.js` kết nối giao diện, lưu cài đặt và xử lý trình chiếu. `js/sound.js` tổng hợp chuông bằng Web Audio. Cloudflare phục vụ tài nguyên trong `dist/` và chạy Hono cho `/api/health`. Lệnh `pnpm run deploy` build và triển khai Worker.
