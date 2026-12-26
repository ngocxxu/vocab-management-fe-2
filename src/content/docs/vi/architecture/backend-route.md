# Route

Mọi route của API bắt đầu bằng `/api/v1`. Mỗi controller tự đặt đường dẫn của nó. Một validation pipe toàn cục kiểm tra mọi body yêu cầu theo lớp DTO.

## Chi tiết

- **Tiền tố.** `src/server.ts` đặt tiền tố chung là `/api/v1/`. Biến môi trường `API_PREFIX` có thể thay thế nó. Route metadata của MCP nằm ngoài tiền tố này.
- **Kiểm tra dữ liệu.** `ValidationPipe` toàn cục chạy với `transform: true`, nên dữ liệu được chuyển thành instance của lớp DTO. Tùy chọn `whitelist` đang được comment trong code, nên các trường lạ không bị loại bỏ.
- **Thứ tự route.** Đường dẫn cố định phải đứng trước các route `:id`. Ví dụ, `search/semantic` được khai báo phía trên `:id` trong controller từ vựng.

Ví dụ các route từ vựng:

| Method | Đường dẫn | Hành động |
|---|---|---|
| GET | `/api/v1/vocabs` | Liệt kê từ |
| POST | `/api/v1/vocabs` | Tạo từ |
| GET | `/api/v1/vocabs/:id` | Lấy một từ |
| PUT | `/api/v1/vocabs/:id` | Cập nhật từ |
| DELETE | `/api/v1/vocabs/:id` | Xóa từ |
| GET | `/api/v1/vocabs/search/semantic` | Tìm theo ý nghĩa |

Lỗi trên các route này dùng định dạng được mô tả trong [Xử lý lỗi và log](/docs/architecture/backend-errors-logging).

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/server.ts` | Đặt tiền tố, validation pipe và filter. |
| `vocab-management-be-2/src/domains/vocab/controllers/vocab.controller.ts` | Các route từ vựng. |
| `vocab-management-be-2/src/domains/vocab/controllers/text-target.controller.ts` | Các route text target. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Xác thực trên mọi route](/docs/architecture/backend-auth)
