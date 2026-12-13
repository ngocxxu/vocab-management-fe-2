# Backend

## Tổng quan

Backend là một API NestJS viết bằng TypeScript. NestJS chia code thành các module. Mỗi module phụ trách một tính năng, như từ vựng, trình luyện tập hoặc nhắc nhở.

Dữ liệu nằm trong PostgreSQL. Code đọc và ghi dữ liệu bằng Prisma, một bộ công cụ làm việc với cơ sở dữ liệu. Redis chạy các tác vụ nền và đếm số lần gọi để giới hạn. Qdrant, một cơ sở dữ liệu vector, lưu embedding. Embedding là một danh sách số biểu thị ý nghĩa của một đoạn văn bản. Nhờ đó, ứng dụng có thể tìm kiếm theo ý nghĩa.

## Cách hoạt động

- **Route.** Các route nằm dưới một tiền tố chung, như `/api/v1`. Bước kiểm tra dữ liệu (validation) so khớp dữ liệu yêu cầu với các lớp DTO. DTO mô tả cấu trúc của một yêu cầu.
- **Xác thực trên mọi route.** Một guard toàn cục đọc bearer token. Nó kiểm tra chữ ký, issuer, audience và thời hạn của token Auth0. Route công khai bỏ qua bước này. Vai trò chỉ lấy từ cơ sở dữ liệu, không lấy từ claim trong token.
- **Bảng identity.** Mỗi đăng nhập ánh xạ tới một dòng người dùng theo issuer và subject. Email không bao giờ được dùng để ghép tài khoản. Một đường dẫn Supabase cũ vẫn chấp nhận phiên cũ. Đường dẫn này ghi log mỗi lần dùng, nên có thể gỡ bỏ sau.
- **Tác vụ nền.** Các hàng đợi Bull trên Redis chạy email, thông báo đẩy, phản hồi trò chuyện và các tác vụ AI. Một bộ lập lịch kiểm tra nhắc nhở theo định kỳ.
- **Cập nhật trực tiếp.** Socket.IO gửi cập nhật trò chuyện và thông báo. Một Redis adapter cho phép mọi instance API tới được mọi kết nối đang mở.
- **Tìm kiếm.** Khi một từ thay đổi, một worker tạo embedding mới và lưu vào Qdrant. Worker kiểm tra thay đổi mỗi 30 giây. Dịch vụ theo dõi thay đổi Sequin gửi webhook để đánh thức worker sớm hơn.
- **AI và MCP.** Một factory chọn nhà cung cấp AI theo tên, như Gemini hoặc Groq. Endpoint MCP cho phép ứng dụng AI dùng chín công cụ. MCP là giao thức chuẩn để kết nối ứng dụng AI với công cụ. Mỗi công cụ kiểm tra scope (quyền), như đọc hoặc ghi. Người dùng gói miễn phí không dùng được MCP.

```mermaid
flowchart TD
  req["HTTP request"] --> auth["Global auth guard"]
  auth --> limit["Per-user rate limit (Redis)"]
  limit --> pipe["Validation"]
  pipe --> ctrl["Controller"]
  ctrl --> svc["Service and repository"]
  svc --> db["PostgreSQL"]
```

Đọc sơ đồ từ trên xuống. Mỗi yêu cầu đi qua guard xác thực, rồi giới hạn số lần gọi, rồi kiểm tra dữ liệu. Controller chuyển việc cho service. Service đọc hoặc ghi PostgreSQL qua repository.

## File chính

- `vocab-management-be-2/src/server.ts`: khởi động API.
- `vocab-management-be-2/src/app/application.module.ts`: liệt kê các module gốc.
- `vocab-management-be-2/src/auth/guards/global-auth.guard.ts`: kiểm tra token trên mỗi route.
- `vocab-management-be-2/src/auth/services/auth-token.service.ts`: xác minh token của Auth0.
- `vocab-management-be-2/src/queues/queues.module.ts`: thiết lập hàng đợi nền.
- `vocab-management-be-2/src/domains/mcp/guards/mcp-auth.guard.ts`: kiểm tra quyền truy cập MCP.
- `vocab-management-be-2/prisma/schema.prisma`: các model cơ sở dữ liệu.

## Trang liên quan

- [Tổng quan](/docs/architecture/overview)
- [Frontend](/docs/architecture/frontend)
- [Quyết định chính](/docs/architecture/key-decisions)
- [Connect AI](/docs/guide/connect-ai)
