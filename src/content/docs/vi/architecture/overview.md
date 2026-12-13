# Tổng quan

## Vocab là gì

Vocab là ứng dụng web để học từ vựng. Ngoài ra còn có ứng dụng di động và tiện ích trình duyệt. Bạn tạo danh sách từ, nhóm từ theo chủ đề và luyện tập trong trình luyện tập (trainer). Trình luyện tập dùng lặp lại ngắt quãng (spaced repetition). Nó hiện lại mỗi từ ngay trước khi bạn có thể quên. Bạn cũng có thể cho các ứng dụng AI, như ChatGPT hoặc Claude, đọc, thêm, sửa và xóa từ của bạn. Tính năng này gọi là Connect AI.

Dự án có năm kho mã:

- **Frontend (FE)**: ứng dụng web, viết bằng Next.js, một framework của React. Nó tạo ra các trang bạn thấy.
- **Backend (BE)**: API viết bằng NestJS, một framework của Node.js. Nó kiểm tra quy tắc và đọc, ghi dữ liệu.
- **Ứng dụng di động**: app Expo cho điện thoại. Nó dùng cùng API backend.
- **Tiện ích trình duyệt**: tiện ích Chrome, lưu từ từ các trang web. Nó dùng cùng API backend.
- **Hạ tầng**: triển khai frontend và backend, và thiết lập cơ sở dữ liệu cùng Redis.

Đăng nhập dùng hai dịch vụ:

- **Auth0**: dịch vụ đăng nhập cho ứng dụng web. Nó xử lý đăng nhập bằng Google và mật khẩu. Auth0 giữ mật khẩu. Vocab không lưu mật khẩu.
- **Supabase**: dịch vụ đăng nhập cũ hơn. Ứng dụng di động và tiện ích trình duyệt đăng nhập qua dịch vụ này. Trong khi chuyển sang Auth0, backend vẫn nhận token Supabase.

## Cách hoạt động

```mermaid
flowchart TD
  browser["Browser"] --> frontend["Frontend (Next.js)"]
  browser --> auth0["Auth0 sign-in"]
  frontend --> auth0
  frontend --> backend["Backend (NestJS API)"]
  mobile["Mobile app (Expo)"] --> backend
  mobile --> supabase["Supabase sign-in"]
  extension["Browser extension"] --> backend
  backend --> supabase
  backend --> db["PostgreSQL"]
  backend --> redis["Redis"]
  infra["Infrastructure repo"] -.-> frontend
  infra -.-> backend
```

Đọc sơ đồ từ trên xuống. Trình duyệt của bạn làm việc với frontend và Auth0. Frontend gọi backend để lấy dữ liệu. Ứng dụng di động và tiện ích trình duyệt cũng gọi backend. Chỉ backend đọc cơ sở dữ liệu. PostgreSQL là cơ sở dữ liệu. Redis chạy các tác vụ nền và giới hạn số lần gọi. Các đường chấm cho thấy kho hạ tầng triển khai frontend và backend.

Yêu cầu lấy dữ liệu diễn ra như sau:

1. Trình duyệt hỏi frontend một trang.
2. Frontend đọc cookie phiên của bạn. Cookie là một tệp nhỏ do trình duyệt lưu. Mã của trang không đọc được cookie này.
3. Frontend gọi backend với access token. Đây là một token có chữ ký (JWT) để chứng minh bạn là ai.
4. Backend kiểm tra token và trả về dữ liệu của bạn.

Đăng nhập diễn ra như sau:

1. Frontend chuyển bạn sang Auth0. Nó dùng PKCE, một bước bảo mật để kiểm tra cùng một ứng dụng đã bắt đầu và kết thúc đăng nhập.
2. Bạn đăng nhập tại Auth0. Auth0 gửi bạn trở lại với một mã dùng một lần.
3. Frontend đổi mã lấy token trên server và lưu token vào cookie.
4. Frontend báo cho backend biết về phiên đăng nhập. Lần đầu tiên, backend tạo hồ sơ người dùng cho bạn.

Ứng dụng di động và tiện ích trình duyệt đăng nhập bằng Supabase. Xem [Ứng dụng di động](/docs/architecture/mobile) và [Tiện ích trình duyệt](/docs/architecture/extension).

## File chính

- `src/proxy.ts`: bảo vệ các trang cần đăng nhập.
- `src/app/api/auth/callback/route.ts`: hoàn tất đăng nhập.
- `vocab-management-be-2/src/auth/services/auth-token.service.ts`: kiểm tra token của Auth0.
- `vocab-management-be-2/src/app/application.module.ts`: liệt kê các module của backend.

## Trang liên quan

- [Frontend](/docs/architecture/frontend)
- [Backend](/docs/architecture/backend)
- [Ứng dụng di động](/docs/architecture/mobile)
- [Tiện ích trình duyệt](/docs/architecture/extension)
- [Hạ tầng và deploy](/docs/architecture/infrastructure)
- [Quyết định chính](/docs/architecture/key-decisions)
- [Bắt đầu sử dụng](/docs/guide/getting-started)
