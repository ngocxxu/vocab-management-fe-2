# Frontend

## Tổng quan

Frontend là một ứng dụng Next.js 16. Nó dùng React 19, TypeScript và Tailwind CSS v4 để tạo giao diện.

Ứng dụng có ba nhóm trang:

- **Trang công khai**: trang giới thiệu và các hướng dẫn `/docs`.
- **Trang cần đăng nhập**: bảng điều khiển, danh sách từ, trình luyện tập và hồ sơ.
- **Đường dẫn đăng nhập**: bắt đầu, hoàn tất, làm mới và kết thúc phiên.

Ứng dụng không dùng SDK của Auth0. Nó tự thực hiện các bước đăng nhập.

## Cách hoạt động

- **Phần server và client.** Trang tải dữ liệu trên server. Client component, như biểu mẫu và hộp thoại, chạy trong trình duyệt của bạn.
- **Server action.** Server action là một hàm chạy trên server mà trình duyệt có thể gọi. Mỗi action kiểm tra người dùng, gọi backend, rồi làm mới dữ liệu của trang.
- **serverApi.** Đây là hàm trợ giúp để gọi backend. Nó thêm access token của bạn. Nếu backend trả về 401 (chưa đăng nhập), nó làm mới token một lần rồi thử lại.
- **Quy tắc phân lớp.** ESLint kiểm tra cấu trúc. Thành phần giao diện không được gọi API hoặc `fetch()` trực tiếp.
- **Cookie phiên.** Cookie access token sống 1 giờ. Cookie refresh token sống 7 ngày. Lớp bảo vệ trong `src/proxy.ts` dùng refresh token để lấy access token mới khi token cũ bị thiếu hoặc còn 60 giây trở xuống. Nếu làm mới thất bại và access token bị thiếu hoặc đã hết hạn, nó đưa bạn đến trang đăng nhập. Khi không có refresh token, nó chỉ đưa bạn đến trang đăng nhập nếu access token bị thiếu.
- **Khóa làm mới.** Auth0 xoay vòng refresh token, nên mỗi token chỉ dùng được một lần. Khóa cho phép các yêu cầu song song dùng chung một lần làm mới. Nếu không có khóa, một yêu cầu có thể dùng một token đã được dùng rồi.
- **Ngôn ngữ.** Hỗ trợ tiếng Anh (`en`) và tiếng Việt (`vi`). Cookie ngôn ngữ lưu lựa chọn của bạn. Lựa chọn này cũng được gửi tới backend và trang đăng nhập của Auth0.
- **/docs.** Các trang hướng dẫn là tệp Markdown. Chỉ các trang có trong `nav.ts` mới được hiển thị. Nếu thiếu tệp tiếng Việt, trang hiện nội dung tiếng Anh, và một bài kiểm tra sẽ báo lỗi.

```mermaid
flowchart LR
  request["Page request"] --> guard["Route guard (src/proxy.ts)"]
  guard --> page["Server page or action"]
  page --> api["serverApi"]
  api --> backend["Backend API"]
```

Đọc sơ đồ từ trái sang phải. Mỗi yêu cầu đi qua lớp bảo vệ route trước. Sau đó, một trang hoặc action trên server gọi backend qua serverApi. Trình duyệt không bao giờ đọc được access token, vì token nằm trong HttpOnly cookie. HttpOnly nghĩa là mã của trang không đọc được cookie này.

## File chính

- `src/proxy.ts`: lớp bảo vệ route và làm mới token.
- `src/utils/server-api.ts`: gọi backend.
- `src/actions/auth.ts`: `requireAuth()` và `verifyUser()`.
- `src/libs/refresh-lock.ts`: chia sẻ một lần làm mới.
- `src/utils/auth-cookies.ts`: cài đặt cookie.
- `src/features/docs/services/server/load-doc.ts`: tải các trang `/docs`.

## Trang liên quan

- [Tổng quan](/docs/architecture/overview)
- [Backend](/docs/architecture/backend)
- [Quyết định chính](/docs/architecture/key-decisions)
- [Bắt đầu sử dụng](/docs/guide/getting-started)
