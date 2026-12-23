# Duyệt biên bản và kết luận sau phát hành

Chạy database/migrations/20261223_duyet_sau_phat_hanh.sql trên schema MySQL đang dùng trước khi cập nhật backend và frontend cùng nhau. Script có thể chạy lại, thêm cột xu_ly_sau_phat_hanh vào mỗi bảng văn bản. Giữ nguyên lịch sử phát hành và các thông báo cũ. Các thông báo trước khi nâng cấp không có bản sửa để duyệt, thư ký cần trình lại nếu còn việc chưa xử lý.

## Luồng thao tác

- Thư ký được bàn giao chọn đính chính, thay thế hoặc thu hồi rồi trình chủ trì. Chủ trì kiểm tra, duyệt, trả lại hoặc từ chối.
- Chủ trì giao yêu cầu kèm lý do. Thư ký tiếp nhận, xử lý rồi trình lại. Chủ trì duyệt lần cuối. Khi chưa trình, chủ trì có thể hủy yêu cầu kèm lý do.
- Đính chính và thay thế cần tiêu đề, toàn văn mới. Thu hồi chỉ cần lý do. Tệp PDF/DOCX tùy chọn tối đa 10 MiB. Trình lại cần chọn lại tệp nếu muốn đính kèm.
- Mỗi văn bản chỉ có một yêu cầu đang xử lý. Khóa cuộc họp, phiên bản và mã mốc ngăn gửi trùng. Chỉ phê duyệt mới đổi hiệu lực. Khi duyệt, máy chủ lấy nội dung và tệp từ hồ sơ đã trình, kiểm tra lại quyền, tệp và kết quả cuộc họp. Sau thu hồi chỉ được thay thế.
- Tệp quyết định và PDF chính thức được lưu riêng. Phiên bản gốc vẫn còn. Không tự xác thực chữ ký số hay đối chiếu nội dung trong file với phần nhập tay.

## API

Dưới /api/cuoc-hop/{cuocHopId}/van-ban/{loai}/sau-phat-hanh cho bien-ban và ket-luan, GET /quyen lấy vai trò, GET /xu-ly đọc các mốc riêng cho chủ trì và thư ký, POST /xu-ly dùng multipart gồm lenh JSON và tep tùy chọn, GET /xu-ly/tep/{ma} tải tệp trình. Hai đường POST trực tiếp và POST /de-nghi cũ đã bỏ. GET /de-nghi chỉ để tra cứu thông báo cũ và mới.

## Kiểm thử

Trong BE chạy .\\mvnw.cmd "-Dtest=QuyTrinhSauPhatHanhTest,VanBanSauPhatHanhServiceTest" test với JDK của dự án. Trong FE chạy node --test src/features/sau-phat-hanh/quyTrinh.test.js và npm run build.

Thử hai tài khoản trên cả hai loại văn bản. Trình bản sửa có tệp, trả lại, sửa, trình lại, duyệt. Xác nhận phiên bản chỉ tăng một lần và tải được đúng tệp. Thử giao thu hồi, tiếp nhận, trình, duyệt và thay thế. Thử từ chối, mở hai cửa sổ để duyệt trùng và dùng tài khoản thành viên kiểm tra không đọc được hồ sơ riêng.
