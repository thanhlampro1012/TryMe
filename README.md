# TRYME · Interactive Desktop Sandbox & Plugin SDK

Trải nghiệm phần mềm Windows ngay trong trình duyệt trước khi tải về — **0 cài đặt, 0 SmartScreen, chạy 100% phía client (tuân thủ CSP chặt `style-src 'self'`, `script-src 'self'`)**.

## Bộ 2 ứng dụng mở màn (tương tác chéo qua chung một Kernel)

1. **PieWheel** — Radial menu 8 cánh + vòng phụ: giữ chuột phải (hoặc phím `Space`, `Alt+Q`, hoặc nút nổi) → hất chuột → thả để chia đôi cửa sổ, ghim luôn ở trên, biến đổi chữ và chụp SnapLens.
2. **Desktop Pet** — Tái dùng trực tiếp sprite pixel-art MIT từ `Desktop-Pet` đi dọc thanh taskbar: vuốt ve, cho ăn, đội phụ kiện, chạy phiên Tập trung tua nhanh 10 giây để nhận xu và mở phòng mini.

## Kiến trúc 4 lớp (sẵn sàng tách thành `@tryme/sdk`)

- `src/kernel.js`: Virtual OS Kernel (Event Bus + Window Manager + Clipboard/Mic/HUD/Focus/Pet services, không phụ thuộc DOM, test được thuần bằng Node).
- `src/plugins/`: Các plugin chuẩn hợp đồng `TrymeApp` (`piewheel.js`, `hud.js`, `desktop-pet.js`).
- `src/storyboard.js`: Kịch bản dẫn dắt theo preset (`suite`, `piewheel`, `desktop-pet`) + sự kiện đo chuyển đổi.
- `src/ui/desktop-shell.js` + `src/tryme.css`: Virtual Windows 11 Shell tối giản, hỗ trợ bàn phím (WCAG 2.2 AA), chế độ Mobile gọn và Web Component `<tryme-stage>`.

## Lệnh phát triển

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run sync:devorbit
npm.cmd run dev
```
