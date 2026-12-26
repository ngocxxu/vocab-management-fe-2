# Danh mục

Danh mục là các danh sách dùng chung: ngôn ngữ, thư mục ngôn ngữ, gói, chủ đề và loại từ. Mỗi loại có controller, service và repository riêng.

## Route

| Danh mục | Route |
|---|---|
| Ngôn ngữ | `GET /api/v1/languages`, `GET /api/v1/languages/:id`, `POST /api/v1/languages` |
| Thư mục ngôn ngữ | `GET /api/v1/language-folders`, `GET /api/v1/language-folders/my`, `GET /api/v1/language-folders/:id`, `POST`, `PUT /:id`, `DELETE /:id` |
| Chủ đề | `GET /api/v1/subjects`, `GET /:id`, `POST /generate`, `POST`, `PUT /:id`, `PATCH /reorder`, `DELETE /:id` |
| Loại từ | `GET /api/v1/word-types`, `GET /:id`, `POST`, `PUT /:id`, `DELETE /:id` |
| Gói | `GET /api/v1/plans`, `POST`, `PUT /:role`, `DELETE /:role` |

## Quy tắc

1. **Hạn mức.** Khi tạo thư mục ngôn ngữ hoặc chủ đề, hệ thống kiểm tra hạn mức của gói trước.
2. **Cache.** Các repository ngôn ngữ, chủ đề và loại từ dùng Redis (xem [Redis và cache](/docs/architecture/backend-redis-cache)).
3. **AI cho chủ đề.** `POST /api/v1/subjects/generate` xếp hàng job `SUBJECT_GENERATE`. Kết quả được gửi qua sự kiện socket `subject-generate-result` (xem [Tác vụ nền](/docs/architecture/backend-background-jobs)).
4. **Gói.** Route gói dùng vai trò (`ADMIN`, `MEMBER` hoặc `GUEST`) làm khóa.

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/catalog/language/controllers/language.controller.ts` | Route ngôn ngữ. |
| `vocab-management-be-2/src/domains/catalog/language-folder/controllers/language-folder.controller.ts` | Route thư mục. |
| `vocab-management-be-2/src/domains/catalog/subject/controllers/subject.controller.ts` | Route chủ đề. |
| `vocab-management-be-2/src/domains/catalog/word-type/controllers/word-type.controller.ts` | Route loại từ. |
| `vocab-management-be-2/src/domains/catalog/plan/controllers/plan.controller.ts` | Route gói. |
| `vocab-management-be-2/src/domains/catalog/plan/services/plan-quota.service.ts` | Kiểm tra hạn mức. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Từ vựng: CRUD](/docs/architecture/backend-vocab-crud)
- [Redis và cache](/docs/architecture/backend-redis-cache)
