# Tải lên media

Backend không nhận file. Nó ký một yêu cầu tải lên, và trình duyệt gửi file thẳng tới Cloudinary.

## Các bước

1. Client gọi `GET /api/v1/cloudinary/upload-signature`. Có thể truyền thư mục, upload preset và loại tài nguyên.
2. Chỉ vai trò ADMIN và MEMBER được gọi route này (xem [Endpoint và phân quyền](/docs/architecture/backend-endpoints-roles)).
3. Server kiểm tra tên thư mục. Sau đó nó tạo tham số đã ký bằng API secret của Cloudinary.
4. Phản hồi chứa chữ ký và các tham số.
5. Trình duyệt tải file lên URL upload của Cloudinary cho loại tài nguyên đó.

Code không có route server nào nhận file. Ghi chú cũ mô tả `POST /cloudinary/upload` không khớp với code.

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/media/cloudinary/controllers/cloudinary.controller.ts` | Route chữ ký. |
| `vocab-management-be-2/src/domains/media/cloudinary/services/cloudinary.service.ts` | Tạo chữ ký. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Endpoint và phân quyền](/docs/architecture/backend-endpoints-roles)
