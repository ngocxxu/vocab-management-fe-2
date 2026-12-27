# Từ vựng: CRUD

Người dùng tạo, đọc, sửa và xóa các từ vựng của mình. Khi tạo từ, hệ thống kiểm tra hạn mức của gói trước. Mỗi lần ghi xóa cache.

## Route

| Thao tác | Route |
|---|---|
| Liệt kê | `GET /api/v1/vocabs` |
| Ngẫu nhiên | `GET /api/v1/vocabs/random` |
| Lấy một từ | `GET /api/v1/vocabs/:id` |
| Tạo | `POST /api/v1/vocabs` |
| Thêm nhanh | `POST /api/v1/vocabs/quick-add` |
| Tạo, sửa, xóa, lấy hàng loạt | `POST /api/v1/vocabs/bulk/create`, `/bulk/update`, `/bulk/delete`, `/bulk/get` |
| Sửa | `PUT /api/v1/vocabs/:id` |
| Xóa | `DELETE /api/v1/vocabs/:id` |
| Nhập CSV | `POST /api/v1/vocabs/import/csv` |
| Xuất CSV | `GET /api/v1/vocabs/export/csv` |
| Từ liên quan | `GET`, `PUT` và `DELETE` dưới `/api/v1/vocabs/:id/related-words` |
| Text target | `/api/v1/vocabs/:vocabId/text-targets` (liệt kê, lấy, tạo, sửa, xóa) |

## Quy tắc

1. **Hạn mức.** Khi tạo từ, hệ thống gọi `assertCreationQuota` theo gói của người dùng. Có giới hạn số từ mỗi ngày.
2. **Nhập CSV.** Các dòng được xử lý theo lô 20. Kích thước lô là một hằng số trong code.
3. **Cache.** Mỗi lần ghi xóa cache từ vựng (xem [Redis và cache](/docs/architecture/backend-redis-cache)).
4. **Việc AI.** Service từ vựng dùng producer dịch để xếp hàng việc AI (xem [Tác vụ nền](/docs/architecture/backend-background-jobs)).

## Thêm nhanh bằng API key

`POST /vocabs/quick-add` thêm một từ bằng API key, không dùng phiên đăng nhập. Key quyết định thư mục. Xem [Thêm từ nhanh](/docs/architecture/backend-quick-add).

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/vocab/controllers/vocab.controller.ts` | Route từ vựng. |
| `vocab-management-be-2/src/domains/vocab/controllers/text-target.controller.ts` | Route text target. |
| `vocab-management-be-2/src/domains/vocab/services/vocab.service.ts` | Hạn mức, lô CSV và ghi dữ liệu. |
| `vocab-management-be-2/src/domains/catalog/plan/services/plan-quota.service.ts` | Kiểm tra hạn mức gói. |
| `vocab-management-be-2/src/domains/vocab/repositories/vocab.repository.ts` | Xóa cache. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Route](/docs/architecture/backend-route)
- [Thống kê và mức độ thuộc](/docs/architecture/backend-statistics-mastery)
