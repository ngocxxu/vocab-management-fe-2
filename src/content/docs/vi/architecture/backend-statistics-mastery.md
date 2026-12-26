# Thống kê và mức độ thuộc

Số liệu thống kê đến từ service mastery của từ vựng. Mỗi kết quả bài thi cập nhật mức độ người dùng nhớ một từ.

## Route thống kê

| Route | Hiển thị |
|---|---|
| `GET /api/v1/vocabs/statistics/dashboard` | Tất cả các phần cùng lúc. |
| `GET /api/v1/vocabs/statistics/summary` | Số liệu tóm tắt. |
| `GET /api/v1/vocabs/statistics/by-subject` | Số liệu theo chủ đề. |
| `GET /api/v1/vocabs/statistics/progress` | Tiến độ theo thời gian. |
| `GET /api/v1/vocabs/statistics/problematic` | Các từ người dùng thấy khó. |
| `GET /api/v1/vocabs/statistics/problematic/languages` | Từ khó theo ngôn ngữ. |
| `GET /api/v1/vocabs/statistics/distribution` | Số từ phân bố theo mức độ thuộc. |

## Cập nhật mastery

- `VocabMasteryService.updateMastery(vocabId, userId, isCorrect)` cập nhật một từ của một người dùng.
- Hàm này được gọi sau khi chấm bài thi. Chấm câu điền từ và luồng nộp bài của trainer đều gọi nó, với kết quả đúng hoặc sai.
- FSRS là phương pháp lên lịch. Service FSRS và service thống kê FSRS xử lý ngày ôn tập và số liệu ôn tập.

## File chính

| File | Vai trò |
|---|---|
| `vocab-management-be-2/src/domains/vocab/controllers/vocab.controller.ts` | Route thống kê. |
| `vocab-management-be-2/src/domains/vocab/services/vocab-mastery.service.ts` | Cập nhật mastery. |
| `vocab-management-be-2/src/domains/vocab/services/fsrs.service.ts` | Lên lịch FSRS. |
| `vocab-management-be-2/src/domains/vocab/services/fsrs-stats.service.ts` | Thống kê FSRS. |
| `vocab-management-be-2/src/domains/vocab/repositories/vocab-mastery.repository.ts` | Truy vấn mastery. |

## Liên quan

- [Backend](/docs/architecture/backend)
- [Từ vựng: CRUD](/docs/architecture/backend-vocab-crud)
- [Luyện tập](/docs/architecture/backend-vocab-trainer)
