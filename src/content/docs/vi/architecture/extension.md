# Tiện ích trình duyệt

## Tổng quan

Tiện ích trình duyệt là một tiện ích Chrome. Nó dùng Manifest V3, định dạng tiện ích hiện tại. Tiện ích được build bằng Vite và plugin CRXJS. Mã dùng React 19, TypeScript, Tailwind CSS và pnpm.

## Cách hoạt động

Tiện ích có năm phần:

- **Service worker nền.** Nó chạy menu chuột phải, gọi API backend, và kiểm tra thời gian chờ giữa hai lần lưu.
- **Content script.** Nó chạy trên trang web và đọc đoạn chữ bạn chọn.
- **Popup.** Cửa sổ nhỏ mở từ biểu tượng trên thanh công cụ. Khi bạn chưa đăng nhập, popup hiện form đăng nhập.
- **Trang tùy chọn.** Cài đặt thư mục và chủ đề.
- **Mã dùng chung.** Kiểu dữ liệu, hàm lưu trữ và hằng số.

Đăng nhập:

- Tiện ích gửi access token của Auth0 tới backend.
- Tiện ích giữ phiên trong `chrome.storage.local`.

Lưu một từ:

- Service worker đọc thư mục và chủ đề đã lưu cho tài khoản của bạn, rồi gọi `/vocabs`.
- Sau khi lưu thành công, nó ghi lại thời điểm. Lần lưu tiếp theo phải chờ 60 giây.

## File chính

| File | Vai trò |
|---|---|
| `manifest.config.ts` | Manifest của tiện ích. |
| `src/background/context-menu.ts` | Menu chuột phải và luồng lưu từ. |
| `src/background/vocab-create-cooldown.ts` | Thời gian chờ 60 giây giữa hai lần lưu. |
| `src/shared/utils/storage.ts` | Đọc và ghi `chrome.storage.local`. |
| `src/shared/constants.ts` | Các đường dẫn API và độ dài thời gian chờ. |

## Trang liên quan

- [Tổng quan](/docs/architecture/overview)
- [Backend](/docs/architecture/backend)
- [Ứng dụng di động](/docs/architecture/mobile)
