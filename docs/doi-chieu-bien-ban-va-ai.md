# Đối chiếu biên bản và hướng tích hợp AI

## Hiện tại
- Nguồn sự thật: biểu quyết đã đóng, vòng bầu đã chốt của cùng cuộc họp.
- GET /api/bien-ban/{bienBanId}/doi-chieu-ket-qua trả báo cáo có mã nguồn, nội dung nguồn, cảnh báo và trạng thái.
- Khi trình, BE kiểm tra lại phiên bản mới nhất đã lưu trong transaction. Các khối nguồn phải nguyên vẹn và xuất hiện đúng một lần; thiếu, sửa, trùng, nguồn bất thường hoặc tham chiếu không có nguồn đều chặn trình.
- Phần lời văn tự do ngoài khối chưa được kiểm tra ngữ nghĩa. Không xem báo cáo này là xác nhận toàn bộ văn bản đúng sự thật.
- Không tự động sửa biên bản, không thay đổi kết quả kiểm phiếu.

## Tích hợp AI sau này (chưa kích hoạt)
Một service phân tích riêng có thể nhận bản chụp phiên bản biên bản, danh sách nguồn đã kiểm tra và ghi chú được phép sử dụng. Đầu ra có cấu trúc: mã nguồn liên quan, đoạn văn cần xem xét, loại vấn đề, mức độ, giải thích và đề xuất. Các đề xuất phải có bằng chứng nguồn, không có bằng chứng thì đánh dấu cần người kiểm tra. Không gửi danh tính người bỏ phiếu hoặc lý do cá nhân. Không tự lưu/sửa văn bản, không dùng AI thay kiểm tra số liệu hay quyết định phê duyệt.

Lưu kết quả AI theo phiên bản và dấu vân tay nội dung/nguồn để tránh dùng phân tích cũ; rà soát bảng ket_qua_xu_ly_ai hiện có trước khi thiết kế lưu trữ. Không gọi AI trong transaction trình duyệt; có timeout, quyền truy cập và phương án tiếp tục kiểm tra nghiệp vụ khi AI không hoạt động. Chỉ bật tích hợp khi đã chọn nhà cung cấp và chính sách xử lý dữ liệu hồ sơ hành chính.
