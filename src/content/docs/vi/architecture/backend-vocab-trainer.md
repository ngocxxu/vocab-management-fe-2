# Luyện tập

Trainer là một bộ học. Việc bắt đầu, nộp và chấm một bài thi đi theo các đường khác nhau, tùy loại câu hỏi.

## Loại câu hỏi

| Loại | Cách chấm |
|---|---|
| `MULTIPLE_CHOICE` | Chấm ngay trên server. |
| `FILL_IN_BLANK_CHOICE` | Chấm ngay trên server. |
| `FILL_IN_THE_BLANK` | AI chấm trong job nền. |
| `TRANSLATION_AUDIO` | AI chấm trong job nền. |

## Luồng

1. **Bắt đầu.** `GET /api/v1/vocab-trainers/:id/exam` bắt đầu bài thi. Các loại câu chọn sẽ xếp hàng một job AI để tạo câu hỏi. Job dùng khóa theo trainer và dispatcher (xem [AI job dispatcher](/docs/architecture/backend#ai-job-dispatcher)).
2. **Nộp.** `PATCH /api/v1/vocab-trainers/:id/exam` chấm ngay các câu chọn. Câu điền từ và câu audio xếp hàng chấm bằng AI rồi trả về ngay.
3. **Trạng thái.** `GET /api/v1/vocab-trainers/:id/exam/jobs/:jobId` trả về trạng thái job.
4. **Hủy.** `POST /api/v1/vocab-trainers/:id/exam/jobs/:jobId/cancel` hủy job đang chờ hoặc đang chạy.
5. **Chấm lại.** `POST /api/v1/vocab-trainers/:id/exam/regrade` xếp hàng chấm lại bằng AI. Giới hạn 10 lần mỗi phút.

## Route trainer khác

| Route | Dùng để |
|---|---|
| `POST /api/v1/vocab-trainers` | Tạo trainer. |
| `PUT /api/v1/vocab-trainers/:id` | Sửa trainer. |
| `PATCH /api/v1/vocab-trainers/:id/reminder-prompt` | Trả lời lời nhắc. |
| `GET /api/v1/vocab-trainers/:id/review-queue` | Các từ đến hạn ôn (FSRS). |
| `GET /api/v1/vocab-trainers/:id/review-summary` | Tóm tắt ôn tập. |
| `GET /api/v1/vocab-trainers/:id/review-stats` | Thống kê ôn tập. |
| `POST /api/v1/vocab-trainers/:id/review-answer` | Lưu câu trả lời ôn tập. |
| `POST /api/v1/vocab-trainers/:id/review-check` | Kiểm tra câu trả lời ôn tập. |
| `POST /api/v1/vocab-trainers/:id/clone` | Sao chép trainer. |

## Quy tắc

- Người dùng GUEST không được chấm lại lượt trả lời audio.
- Mastery được cập nhật sau khi chấm (xem [Thống kê và mức độ thuộc](/docs/architecture/backend-statistics-mastery)).

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/vocab-trainer/controllers/vocab-trainer.controller.ts` | Route trainer. |
| `vocab-management-be-2/src/domains/vocab-trainer/services/vocab-trainer.service.ts` | Bắt đầu, nộp và hủy bài thi. |
| `vocab-management-be-2/src/domains/vocab-trainer/services/vocab-trainer-regrade.service.ts` | Quy tắc chấm lại. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Thống kê và mức độ thuộc](/docs/architecture/backend-statistics-mastery)
- [Nhắc nhở và thông báo](/docs/architecture/backend-reminders)
