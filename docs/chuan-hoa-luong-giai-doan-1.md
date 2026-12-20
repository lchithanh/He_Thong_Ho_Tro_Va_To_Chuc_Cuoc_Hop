# Chuẩn hóa thao tác eMeeting – giai đoạn 1

## Đề xuất
- Tạo và lưu nội dung thảo luận dự kiến.
- Sửa tối đa ba khung giờ ngay trên bản nháp; bản nháp cũ hết hạn mở màn hình sửa thay vì buộc tạo hồ sơ khác.
- Gửi nháp qua hộp thoại xem lại khung giờ; lý do gửi dưới 72 giờ bắt buộc với hồ sơ gửi muộn.
- Tạo từ mẫu sao chép nội dung, thời lượng, hình thức, phạm vi; không sao chép ID hồ sơ, tài liệu, phê duyệt, ngày giờ, liên kết, người tham dự hoặc phân công. Người dùng kiểm tra/chọn mới trước khi gửi.
- API chi tiết trả về định danh thành phần theo thứ tự. Cập nhật nội dung không xóa định danh cũ; nếu thay thành phần, kiểm tra định danh và tránh trùng giữa hai loại.

## Trung tâm công việc
- Hiển thị việc cần tiếp nhận, phản hồi lời mời, biểu quyết, bầu chọn, duyệt và phát hành văn bản, dời lịch theo quyền menu hiện tại.
- Dùng số liệu API hiện hữu; lỗi tải không coi là đã xử lý xong; không hiển thị dữ liệu tài khoản khác trong lúc đổi phiên.
- Báo cáo đưa xuống dưới các thao tác thường xuyên.

## Điều hành
- Tách tỷ lệ thực tế tất cả người tham dự khỏi tỷ lệ của thành phần phải tính điều kiện. Số người cần thêm lấy đúng mẫu số do BE cung cấp.

## Kiểm thử thủ công
1. Tạo bản nháp có người bắt buộc, người nắm thông tin và một phòng ban mô tả. Sửa giờ, đổi tên người trong danh mục rồi kiểm tra hai loại người vẫn xác định đúng.
2. Bản nháp chưa có giờ hoặc đã qua: bấm gửi phải mở sửa nháp. Lưu thời gian mới, gửi và nhập lý do dưới 72 giờ. Hủy hộp thoại không gửi hồ sơ.
3. Sao chép một hồ sơ đã duyệt; nội dung có sẵn nhưng lịch, thành phần, tuyến xử lý và tệp cũ không được chuyển sang hồ sơ mới.
4. Kiểm tra dashboard của thư ký/chủ trì/thành viên: đầu việc xuất hiện đúng quyền và mở đúng danh sách/tab; thử ngắt mạng và đổi tài khoản.
5. Cuộc họp có 10 người mời, 8 người có mặt, trong đó chỉ 2/5 thuộc diện tính tỷ lệ với ngưỡng 60%: hiển thị 80% toàn cuộc họp, 40% điều kiện, cần thêm 1 người phù hợp.

Không cần migration cơ sở dữ liệu cho giai đoạn này. Không thay đổi API gửi hoặc phân quyền.
