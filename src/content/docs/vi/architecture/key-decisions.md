# Quyết định chính

## Tổng quan

Các quyết định thiết kế lớn được ghi trong Architecture Decision Records (ADR). Mỗi ADR là một ghi chú ngắn, gồm vấn đề, lựa chọn và sự đánh đổi (trade-off). Sự đánh đổi là điều bạn phải chấp nhận để có lựa chọn đó. Sáu trong số chín ADR của repository backend được liệt kê dưới đây. Mỗi liên kết mở ADR đầy đủ trên GitHub.

## Quyết định

**Đăng nhập được ánh xạ tới người dùng theo issuer và subject, không theo email.** ([ADR 0003](https://github.com/ngocxxu/vocab-management-be-2/blob/main/docs/adr/0003-identity-table-keyed-by-issuer-subject.md)) Mỗi đăng nhập là một dòng trỏ tới một người dùng. Email không phải là khóa an toàn, vì nó có thể chưa được xác minh hoặc bị dùng lại. Đánh đổi: mỗi người dùng hiện có cần một dòng trước khi chuyển sang Auth0. Nếu email trùng khi đăng nhập lần đầu, quản trị viên phải nối tài khoản bằng tay.

**Người dùng nối thêm một đăng nhập từ phiên đã đăng nhập.** ([ADR 0004](https://github.com/ngocxxu/vocab-management-be-2/blob/main/docs/adr/0004-user-initiated-account-link.md)) Đăng nhập mới có email đã thuộc về người dùng khác sẽ bị từ chối. Người dùng đăng nhập bằng cách cũ, rồi nối cách mới. Kiểm tra dùng một nonce chỉ dùng được một lần (một giá trị ngẫu nhiên), một lần đăng nhập không quá năm phút trước, và một ID token đã được xác minh. Đánh đổi: với đăng nhập mạng xã hội như Google, phiên của nhà cung cấp có thể vượt qua kiểm tra đăng nhập mới. ADR chấp nhận giới hạn này.

**Hàng đợi vẫn dùng Bull.** ([ADR 0005](https://github.com/ngocxxu/vocab-management-be-2/blob/main/docs/adr/0005-stay-on-bull-for-queues.md)) Code từng dùng lẫn hai thư viện hàng đợi, Bull và BullMQ. Bộ lắng nghe dead-letter không bao giờ chạy, nên các job lỗi không được ghi nhận. Nhóm đã bỏ việc dùng lẫn và giữ Bull. Đánh đổi: Bull đang ở chế độ bảo trì. Nếu sau này chuyển đổi, nên đổi tất cả hàng đợi cùng lúc.

**Theo dõi thay đổi chỉ đánh thức worker.** ([ADR 0001](https://github.com/ngocxxu/vocab-management-be-2/blob/main/docs/adr/0001-cdc-webhook-ignores-payload.md)) Dịch vụ theo dõi thay đổi Sequin gửi webhook khi các dòng từ vựng thay đổi. Handler bỏ qua thông điệp và chỉ đánh thức worker tạo embedding. Worker tự kiểm tra thay đổi thật bằng SQL, và vẫn kiểm tra mỗi 30 giây. Đánh đổi: worker kiểm tra nhiều dòng hơn mức cần thiết. Đổi lại, nếu một webhook bị mất, tìm kiếm chỉ cũ đi trong khoảng 30 giây.

**Ứng dụng AI có audience riêng và token ngắn hạn.** ([ADR 0006](https://github.com/ngocxxu/vocab-management-be-2/blob/main/docs/adr/0006-mcp-auth-cimd-and-audiences.md)) Token MCP chỉ dùng được với API MCP, và token của web bị từ chối ở đó. Quản trị viên phải nhập từng ứng dụng AI trước khi nó được cấp token. Token truy cập MCP sống 15 phút, nên quyền đã bị thu hồi sẽ hết hiệu lực trong vòng 15 phút. Đánh đổi: mỗi ứng dụng AI mới cần một bước của quản trị viên trước.

**Một lần làm bài được tính một lần, dưới khóa.** ([ADR 0009](https://github.com/ngocxxu/vocab-management-be-2/blob/main/docs/adr/0009-count-pass-under-the-trainer-lock.md)) Một lần làm bài chỉ được tính nếu nó bắt đầu một chu kỳ nhắc mới. Câu trả lời trắc nghiệm khóa dòng trình luyện tập trong một transaction cơ sở dữ liệu. Đường dẫn chấm bằng AI quyết định khi job được đưa vào hàng đợi và lưu kết quả, nên một lần thử lại không được tính thêm. Đánh đổi: một lần nộp trắc nghiệm nhận lỗi 409 khi một job AI của cùng trình luyện tập đang chạy.

## Trang liên quan

- [Tổng quan](/docs/architecture/overview)
- [Backend](/docs/architecture/backend)
- [Hạ tầng và deploy](/docs/architecture/infrastructure)
