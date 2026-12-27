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

1. **Bắt đầu.** `GET /api/v1/vocab-trainers/:id/exam` bắt đầu bài thi. Các loại câu chọn sẽ xếp hàng một job AI để tạo câu hỏi. Loại audio dịch xếp hàng một job để tạo hội thoại. Job dùng khóa theo trainer và dispatcher (xem [AI job dispatcher](/docs/architecture/backend#ai-job-dispatcher)).
2. **Nộp.** `PATCH /api/v1/vocab-trainers/:id/exam` chấm ngay các câu chọn. Câu điền từ và câu audio xếp hàng chấm bằng AI rồi trả về ngay.
3. **Trạng thái.** `GET /api/v1/vocab-trainers/:id/exam/jobs/:jobId` trả về trạng thái job.
4. **Hủy.** `POST /api/v1/vocab-trainers/:id/exam/jobs/:jobId/cancel` hủy job đang chờ hoặc đang chạy.
5. **Chấm lại.** `POST /api/v1/vocab-trainers/:id/exam/regrade` xếp hàng chấm lại bằng AI. Giới hạn 10 lần mỗi phút.

## Sơ đồ

```mermaid
flowchart TD
    A[Bắt đầu bài kiểm tra] --> B{Loại câu hỏi}
    B -->|Trắc nghiệm| C[Job AI tạo câu hỏi, nếu thiếu hoặc cũ]
    B -->|Audio dịch| D[Job AI tạo hội thoại, nếu thiếu hoặc cũ]
    B -->|Điền từ| E[Tạo câu hỏi từ các từ]
    C --> F[Nộp bài]
    D --> F
    E --> F
    F --> G{Loại câu hỏi}
    G -->|Trắc nghiệm| H[Chấm ngay trên server]
    G -->|Điền từ hoặc audio| I[Job AI chấm, kết quả qua socket]
    H --> J[Đếm pass và mastery]
    I --> J
```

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

## Dữ liệu audio dịch

Với `TRANSLATION_AUDIO`, API lấy bài kiểm tra (`GET /vocab-trainer/:id/exam`) thêm hai trường:

- `sourceWords`: các từ nguồn tiếng Anh duy nhất, theo thứ tự gán.
- `dialogueMarks`: vị trí mỗi từ xuất hiện trong hội thoại. `turnIndex` là dòng. `start` và `end` là offset UTF-16 trong dòng đó, `end` không bao gồm. Vì vậy `line.text.slice(start, end)` bằng `word`.

Khớp không phân biệt hoa thường và dùng ranh giới từ. Cụm dài hơn được ưu tiên, và các mark không chồng nhau. Ngôn ngữ không có khoảng trắng (zh, ja, th) không có mark. Các trường này chỉ có ở API lấy bài kiểm tra, vì `findOne` không tải từ vựng.

Quy tắc pass và nhắc nằm ở [Đếm pass](/docs/architecture/backend-pass-counting). Trainer FSRS nằm ở [FSRS](/docs/architecture/backend-fsrs).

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
