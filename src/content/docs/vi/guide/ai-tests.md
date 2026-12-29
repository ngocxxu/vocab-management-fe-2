# Tạo và chấm bài test

Một số bài test được AI tạo câu hỏi hoặc chấm bài. Trang này giải thích bạn thấy gì khi AI đang làm việc.

## Tạo bài test

Khi bạn bấm `Bắt đầu kiểm tra` hoặc `Tạo bài kiểm tra` trên một bộ luyện tập chưa có câu hỏi dùng được, ứng dụng tạo câu hỏi. Bạn vẫn ở danh sách bộ luyện tập. Bạn không phải chờ ở trang bài test. Loại flip card và điền từ tạo câu hỏi ngay. Các loại khác dùng AI.

Cột Status hiện một trong các trạng thái sau:

| Trạng thái | Ý nghĩa |
|---|---|
| `Queued · about 4 min` | Bài test của bạn đang chờ đến lượt. Thời gian chỉ là ước tính. |
| `Creating…` | AI đã bắt đầu làm việc. |
| `Generating N%` | N là tỉ lệ phần AI đã xong, do server gửi về. Ví dụ 2 trên 5 phần là 40%. |
| `Ready` | Bấm `Bắt đầu kiểm tra` để làm bài. |
| `Failed` | Việc tạo chưa xong. Bấm `Retry`. |
| `Đang dừng…` | Bạn đã hủy một bài đang chạy. Việc AI đang dừng lại. Hãy đợi. Dòng sẽ đổi khi đã dừng xong. |

## Câu hỏi sau khi nộp bài

Sau khi bạn nộp bài, các câu hỏi đã lưu được coi là đã dùng xong. Lần bắt đầu bài test tiếp theo, ứng dụng tạo câu hỏi mới, chỉ một lần. Sau đó, `Bắt đầu kiểm tra` dùng câu hỏi đã lưu cho đến khi bạn nộp bài lần nữa.

## Đổi từ

Khi bạn đổi từ của bài test, các câu hỏi đã lưu sẽ bị xóa. Lần bắt đầu bài test tiếp theo, ứng dụng tạo câu hỏi mới.

## Chờ đến lượt

- Mỗi người chỉ có một bài test đang chạy tại một thời điểm.
- Nếu bạn tạo thêm bài test, các bài sau sẽ hiện `Queued`.
- Bài test của tất cả người dùng được chạy lần lượt. Một người không thể chiếm hết lượt của người khác.
- Thời gian ở dòng `Queued` chỉ là ước tính. Con số có thể tăng hoặc giảm.

## Hủy

Bấm `Cancel` ở dòng đang `Queued` hoặc `Generating`. Bài đang `Queued` dừng ngay. Bài đang chạy hiện `Đang dừng…` cho đến khi việc AI dừng hẳn, nên không tốn thêm token. Không có gì được lưu. Khi dòng không còn `Đang dừng…`, bạn có thể tạo lại bài test hoặc bấm `Bắt đầu kiểm tra`. Nếu bạn bấm làm bài khi bài vẫn đang dừng, hệ thống sẽ báo bạn đợi.

Khi bài đang `Queued`, `Creating`, `Generating` hoặc `Đang dừng…`, nút `Edit` bị tắt. Hãy sửa lại sau khi việc AI đã xong.

## Chấm bài

Sau khi bạn bấm `Submit Exam` ở bài điền từ (fill-in-the-blank), hoặc `Submit Audio` ở bài nghe dịch (translation audio), ứng dụng dùng AI để chấm bài.

Ở bài nghe dịch, bạn ghi cả đoạn hội thoại thành một đoạn âm thanh liên tục. Nhấn `Pause` giữa các câu nếu bạn cần nghỉ. Đồng hồ bài thi vẫn chạy khi tạm dừng. Bật `Gợi ý` để gạch chân các cụm từ đích trong đoạn hội thoại, nếu bài thi có gợi ý.

Ứng dụng đưa bạn về danh sách bộ luyện tập. Một thông báo ngắn cho biết việc chấm đã bắt đầu. Trên điện thoại, thông báo hiện ở đầu màn hình. Trên máy tính, thông báo hiện ở góc dưới bên phải, khoảng 8 giây. Dòng đó sau đó hiện một trong các trạng thái sau:

| Dòng hiện | Ý nghĩa | Bạn làm gì |
|---|---|---|
| `Đang chấm…` hoặc `Đang chấm 40%` | Bài của bạn đang được chấm. Phần trăm chỉ hiện với điền từ, khi máy chủ báo tiến độ. | Không cần làm gì. |
| `Đạt` hoặc `Chưa đạt` | Chấm xong. Nhãn này là kết quả của bạn. | Mở kết quả (xem bên dưới). |
| `Chấm thất bại` | Việc chấm chưa xong. | Bấm `Thử chấm lại`. Bạn được chấm lại tối đa 2 lần. |

Khi job đang chạy, nút chính của dòng hiện đúng chữ như cột `Trạng thái`, ví dụ `Đang chấm…`. Cho đến khi bạn mở kết quả một lần, nút chính của dòng là `Xem kết quả`. Bên cạnh có nút `Làm lại`, nút này bắt đầu bài test từ đầu. Sau khi bạn mở kết quả, nút chính trở lại `Bắt đầu kiểm tra` (điền từ) hoặc `Tạo bài kiểm tra` (nghe dịch). Bạn vẫn mở được kết quả trong menu ⋮, mục `Xem kết quả`.

Trạng thái này được lưu trên tài khoản của bạn, nên mọi thiết bị hiện giống nhau. Dòng hiện `Xem kết quả` cho tới khi bạn mở kết quả một lần, trên bất kỳ thiết bị nào.

Trắc nghiệm (multiple choice) và điền từ dạng chọn (fill-in-the-blank choice) được chấm ngay. Các loại này không phải chờ trong hàng đợi.

## Bài test nghe dịch

Trong bài test nghe dịch, bạn dịch một đoạn hội thoại tiếng Việt sang tiếng Anh và nói câu trả lời bằng tiếng Anh. Bạn ghi tất cả các câu thành một đoạn âm thanh liên tục.

### Bạn thấy gì

- **Đầu trang:** tên bài test và thời gian còn lại. Trên điện thoại, thanh trên cùng hiện `Quay lại`, tên bài test và thời gian còn lại.
- **Từ nguồn:** các từ tiếng Anh bạn nên dùng, hiện dưới dạng thẻ. Bấm vào thẻ không có tác dụng gì.
- **Gợi ý:** nút bật hoặc tắt gạch chân. Mặc định là tắt. Gợi ý chỉ gạch chân các cụm từ trong hội thoại. Gợi ý không thay đổi bản ghi âm hay điểm của bạn.
- **Hội thoại:** từng câu, kèm người nói (A hoặc B) và số thứ tự câu.
- **Dòng trạng thái:** dưới đầu trang, cho biết bộ ghi âm đang làm gì.
- **Thanh dưới cùng:** các nút ghi âm và thời gian ghi.

### Các trạng thái ghi âm

| Trạng thái | Dòng trạng thái | Nút ở thanh dưới | Nút Nộp bài ghi âm |
|---|---|---|---|
| Sẵn sàng | `Sẵn sàng ghi âm` | Kiểm tra micro, Tạm dừng (tắt), Bắt đầu ghi âm | Ẩn |
| Đang ghi | `Đang ghi 1 đoạn âm thanh liên tục...` | Tạm dừng, Dừng và hoàn tất | Ẩn |
| Đang tạm dừng | `Tạm dừng tại 0:17` | Tiếp tục, Dừng và hoàn tất | Ẩn |
| Đã ghi | `Đã ghi (0:05) · Sẵn sàng nộp` | Phát, Ghi lại tất cả, Nộp bài ghi âm | Hiện |

### Cách làm bài

1. Bấm `Kiểm tra micro` nếu bạn muốn kiểm tra micro trước.
2. Bấm `Bắt đầu ghi âm`. Dịch tất cả các câu trong một lượt, từ câu đầu đến câu cuối.
3. Bấm `Tạm dừng` nếu bạn cần nghỉ. Bấm `Tiếp tục` để ghi tiếp cùng một đoạn âm thanh. Đồng hồ bài thi vẫn chạy khi tạm dừng.
4. Bấm `Dừng và hoàn tất` khi bạn làm xong. Bản ghi được lưu, và các nút `Phát`, `Ghi lại tất cả`, `Nộp bài ghi âm` xuất hiện.
5. Bấm `Phát` để nghe lại bản ghi của bạn.
6. Bấm `Nộp bài ghi âm` để gửi bản ghi đi chấm. Việc chấm bài sau đó diễn ra như mô tả ở trên.

### Ghi lại

Bấm `Ghi lại tất cả` để xóa bản ghi đã lưu và bắt đầu lại từ câu đầu. Bản ghi cũ bị xóa. Bài test chỉ giữ một bản ghi.

### Bản ghi không được lưu

Nếu bản ghi ngắn hơn 1 giây, hoặc không có âm thanh, ứng dụng không lưu. Ứng dụng hiện thông báo và đưa bạn về trạng thái sẵn sàng. Hãy ghi lại.

### Rời khỏi trang

Trên điện thoại, `Quay lại` sẽ hỏi bạn xác nhận khi đã có bản ghi được lưu. Nếu bạn rời đi, bản ghi sẽ mất.

## Mẹo

- Chờ là bình thường khi nhiều người cùng tạo bài test.
- Hủy bài test bạn không cần nữa, để không tốn thời gian AI.
