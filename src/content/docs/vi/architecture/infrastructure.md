# Hạ tầng và deploy

## Tổng quan

Cả hai repository đều build một Docker image mỗi khi có push lên nhánh `main`. Docker đóng gói một ứng dụng vào một container. Một cụm Kubernetes chạy các container.

Flux, một công cụ GitOps, giữ cụm đồng bộ với một repository hạ tầng riêng. GitOps nghĩa là Git lưu trạng thái mong muốn. Repository đó cũng cài PostgreSQL và Redis bằng Helm, một công cụ đóng gói cho Kubernetes. Việc backup chạy từ một dự án riêng.

## Cách hoạt động

```mermaid
flowchart LR
  push["Push to main"] --> ci["GitHub Actions: version and build"]
  ci --> hub["Docker Hub image"]
  hub --> scan["Flux finds the new version tag"]
  scan --> commit["Flux commits the new tag"]
  commit --> helm["Flux applies the Helm release"]
  helm --> pods["Kubernetes runs new containers"]
```

Đọc sơ đồ từ trái sang phải. Một lần push kích hoạt CI, và CI gửi một image lên Docker Hub. Sau đó Flux áp dụng tag mới vào cụm.

1. **Kiểm thử.** Frontend chạy unit test. Bước deploy của backend không chạy test.
2. **Phiên bản.** CI chọn phiên bản tiếp theo từ commit message. Commit `feat` tạo phiên bản minor. Thay đổi gây lỗi tương thích tạo phiên bản major. Các commit khác tạo phiên bản patch. Commit tăng phiên bản có cờ `[skip ci]`, nên không khởi chạy build mới.
3. **Image.** CI đẩy image với tag phiên bản và tag `latest`.
4. **Triển khai.** Flux chọn tag phiên bản cao nhất. Kubernetes khởi động container mới và dừng container cũ.

Image frontend dùng Node 20 trên Alpine Linux và chạy bằng người dùng không có quyền root. Image backend có một giai đoạn build và một giai đoạn runtime. Server tắt một cách gọn gàng khi nhận tín hiệu dừng.

Một Job của Helm trong chart backend chạy `prisma migrate deploy` sau mỗi lần cài đặt và nâng cấp. Job chạy sau khi các tài nguyên mới được áp dụng. Container mới có thể khởi động trước khi Job này xong.

Kiểm tra:

- **Trên máy bạn.** Git hook chạy lint và kiểm tra trước khi commit và push.
- **Khi có pull request.** Workflow QA chụp ảnh màn hình cho các pull request trong cùng repository có tệp danh sách QA.
- **Chạy thủ công.** Workflow E2E chạy test Playwright với backend. Bạn bắt đầu từ tab Actions. Workflow này không bao giờ chặn một lần push.

Backup:

- Mỗi Chủ nhật, một job tạo bản backup PostgreSQL, tải lên lưu trữ đám mây, và xóa các bản backup cũ hơn 30 ngày (mặc định).
- Một job hằng tuần khác kiểm tra xem bản backup mới nhất có còn mới không.
- Việc khôi phục làm thủ công.

## File chính

- `Dockerfile`: image frontend.
- `.github/workflows/deploy.yml`: test, phiên bản và đẩy image của frontend.
- `.github/workflows/qa-screenshots.yml`: chụp ảnh QA cho pull request.
- `.github/workflows/e2e.yml`: chạy end-to-end thủ công.
- `vocab-management-be-2/Dockerfile`: image backend.
- `vocab-management-be-2/.github/workflows/deploy.yml`: phiên bản backend và đẩy image.

## Trang liên quan

- [Tổng quan](/docs/architecture/overview)
- [Frontend](/docs/architecture/frontend)
- [Backend](/docs/architecture/backend)
- [Quyết định chính](/docs/architecture/key-decisions)
