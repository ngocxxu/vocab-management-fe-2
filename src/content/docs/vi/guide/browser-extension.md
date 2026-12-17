# Tiện ích trình duyệt

Tiện ích trình duyệt lưu một từ từ bất kỳ trang web nào. Chọn từ, bấm chuột phải, rồi chọn `Add to Vocabulary`. Từ sẽ vào thư mục và chủ đề bạn đã chọn trong cài đặt.

## Trang này làm gì

- Thêm đoạn chữ bạn chọn trên trang web vào danh sách từ của bạn.
- Lưu mỗi từ vào thư mục và chủ đề bạn đã đặt.
- Cho phép đăng nhập bằng email và mật khẩu, hoặc bằng Google. Bạn có thể tạo tài khoản mới từ cùng một form.

## Cách cài

Kho mã có hướng dẫn cài từ mã nguồn:

1. Chạy `pnpm install`, rồi chạy `pnpm build`.
2. Mở `chrome://extensions` trong Chrome.
3. Bật `Developer mode`.
4. Bấm `Load unpacked` và chọn thư mục `dist`.

Mã nguồn nằm trên GitHub: [vocab-extension](https://github.com/ngocxxu/vocab-extension).

## Cách dùng

1. Cài tiện ích. Xem phần Cách cài bên trên.
2. Đăng nhập. Nếu bạn chưa đăng nhập, cửa sổ tiện ích hiện form đăng nhập.
3. Mở cửa sổ tiện ích. Bấm biểu tượng menu, rồi bấm `Settings`. Ở trang cài đặt, chọn `Active Folder` và `Active Subjects`, rồi bấm `Save Settings`.
4. Chọn một từ trên trang web. Bấm chuột phải và chọn `Add to Vocabulary`.

## Thời gian chờ

- Bạn chỉ thêm được một từ mới sau mỗi 60 giây.
- Khi đang chờ, menu hiện thời gian còn lại, ví dụ `Add to Vocabulary (wait 45s)`.
- Nếu bạn thử quá sớm, một thông báo cho biết bạn cần chờ bao lâu.

## Quy tắc

- Đăng nhập trước khi thêm từ. Nếu chưa đăng nhập, Chrome hiện một thông báo: `Please login first to add vocabulary`.
- Chọn thư mục và chủ đề đang dùng trước. Nếu thiếu, Chrome hiện một thông báo: `Please configure folder and subject in settings first`.
- Thời gian chờ 60 giây áp dụng cho tài khoản của bạn trên trình duyệt này. Thời gian chờ chỉ bắt đầu khi lần lưu thành công.

## Trang liên quan

- [Bắt đầu sử dụng](/docs/guide/getting-started)
- [Thư viện](/docs/guide/library)
- [Chủ đề](/docs/guide/subjects)
