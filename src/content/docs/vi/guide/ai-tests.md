# Tạo và chấm bài test

Một số bài test được AI tạo câu hỏi hoặc chấm bài. Trang này giải thích bạn thấy gì khi AI đang làm việc.

## Tạo bài test

Khi bạn bấm `Start Exam` trên một bộ luyện tập chưa có câu hỏi, hoặc đã nộp bài trước đó, ứng dụng dùng AI để tạo câu hỏi. Bạn vẫn ở danh sách bộ luyện tập. Bạn không phải chờ ở trang bài test.

Cột Status hiện một trong các trạng thái sau:

| Trạng thái | Ý nghĩa |
|---|---|
| `Queued · about 4 min` | Bài test của bạn đang chờ đến lượt. Thời gian chỉ là ước tính. |
| `Creating…` | AI đã bắt đầu làm việc. |
| `Generating N%` | N là tỉ lệ phần AI đã xong, do server gửi về. Ví dụ 2 trên 5 phần là 40%. |
| `Ready` | Bấm `Start Exam` để làm bài. |
| `Failed` | Việc tạo chưa xong. Bấm `Retry`. |
| `Đang dừng…` | Bạn đã hủy một bài đang chạy. Việc AI đang dừng lại. Hãy đợi. Dòng sẽ đổi khi đã dừng xong. |

## Câu hỏi sau khi nộp bài

Sau khi bạn nộp bài, các câu hỏi đã lưu được coi là đã dùng xong. Lần mở bài tiếp theo, ứng dụng tạo câu hỏi mới bằng AI, chỉ một lần. Sau đó, `Start Exam` dùng câu hỏi đã lưu cho đến khi bạn nộp bài lần nữa.

## Đổi từ

Khi bạn đổi từ của bài test, các câu hỏi đã lưu sẽ bị xóa. Lần mở bài tiếp theo, ứng dụng tạo câu hỏi mới bằng AI.

## Chờ đến lượt

- Mỗi người chỉ có một bài test đang chạy tại một thời điểm.
- Nếu bạn tạo thêm bài test, các bài sau sẽ hiện `Queued`.
- Bài test của tất cả người dùng được chạy lần lượt. Một người không thể chiếm hết lượt của người khác.
- Thời gian ở dòng `Queued` chỉ là ước tính. Con số có thể tăng hoặc giảm.

## Hủy

Bấm `Cancel` ở dòng đang `Queued` hoặc `Generating`. Bài đang `Queued` dừng ngay. Bài đang chạy hiện `Đang dừng…` cho đến khi việc AI dừng hẳn, nên không tốn thêm token. Không có gì được lưu. Khi dòng không còn `Đang dừng…`, bạn có thể tạo lại bài test hoặc bấm `Start Exam`. Nếu bạn bấm làm bài khi bài vẫn đang dừng, hệ thống sẽ báo bạn đợi.

Khi bài đang `Queued`, `Creating`, `Generating` hoặc `Đang dừng…`, nút `Edit` bị tắt. Hãy sửa lại sau khi việc AI đã xong.

## Chấm bài

Sau khi bạn bấm `Submit Exam` ở bài điền từ (fill-in-the-blank) hoặc bài nghe dịch (translation audio), ứng dụng dùng AI để chấm bài.

Ứng dụng đưa bạn về danh sách bộ luyện tập. Dòng đó sau đó hiện một trong các trạng thái sau:

| Dòng hiện | Ý nghĩa | Bạn làm gì |
|---|---|---|
| `Grading…` | Bài của bạn đang được chấm. | Không cần làm gì. |
| `View results` | Chấm xong. | Bấm để xem kết quả bất cứ lúc nào. |
| `Grading failed` | Việc chấm chưa xong. | Bấm `Retry grading`. Bạn được chấm lại tối đa 2 lần. |

Trắc nghiệm (multiple choice) và điền từ dạng chọn (fill-in-the-blank choice) được chấm ngay. Các loại này không phải chờ trong hàng đợi.

## Mẹo

- Chờ là bình thường khi nhiều người cùng tạo bài test.
- Hủy bài test bạn không cần nữa, để không tốn thời gian AI.
