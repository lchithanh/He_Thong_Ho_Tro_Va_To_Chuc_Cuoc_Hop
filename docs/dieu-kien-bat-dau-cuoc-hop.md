# M02 - Kiểm tra trước khi bắt đầu họp

- Thư ký đặt ngưỡng 0–100% khi lập kế hoạch; cấp duyệt xác nhận trong bản chụp hồ sơ. Đổi kế hoạch đã duyệt phải trình duyệt lại.
- Mẫu số là chủ trì, thư ký tổ chức và toàn bộ lời mời thành viên/khách ngoài còn hiệu lực (kể cả từ chối hoặc chưa phản hồi); mỗi đối tượng chỉ tính một lần trong danh sách tương ứng. Không tính lời mời đã thu hồi.
- Từ 30 phút trước giờ dự kiến, thư ký tổ chức có thể điểm danh tất cả đối tượng. Điểm danh trước không bắt buộc. Dấu điểm danh trước lần xác nhận lịch hiện hành hoặc ngoài cửa sổ không được tính.
- Tỷ lệ có mặt so với tổng lời mời được so sánh chính xác, không làm tròn. Nếu chưa đạt, chỉ chủ trì được bắt đầu và phải ghi lý do (1–1000 ký tự). Ngưỡng 0% giữ tương thích hồ sơ cũ.
- Điều kiện kế hoạch, lịch đã xác nhận, không chờ dời lịch và phân công hợp lệ vẫn áp dụng. Máy chủ kiểm tra lại dưới khóa cuộc họp; lưu tổng mời, số có mặt, người bắt đầu, lý do ngoại lệ. Số liệu lúc bắt đầu không thay đổi khi điểm danh sau đó.
- Migration: database/migrations/20261207_ty_le_tham_du.sql.

## API
- GET /api/cuoc-hop/{id}/dieu-kien-bat-dau: danh sách toàn bộ người được mời, số liệu, ngưỡng, quyền điểm danh và ngoại lệ.
- PUT API điểm danh nội bộ hiện có: thư ký được điểm danh lời mời còn hiệu lực từ 30 phút trước.
- PUT /api/cuoc-hop/{id}/khach/{khachId}/diem-danh: thư ký điểm danh khách với body coMat boolean.
- POST /api/cuoc-hop/{id}/bat-dau: body tùy chọn lyDoNgoaiLe; kiểm tra điều kiện ngay tại máy chủ.

## Kiểm thử tích hợp
1. Chưa có lịch hoặc đang chờ dời lịch: không mở điểm danh, không bắt đầu.
2. Trước mốc -30 phút: từ chối điểm danh. Đúng mốc: cho phép.
3. 20 người mời gồm khách ngoài, ngưỡng 60%: 12 người có mặt đạt; 11 chưa đạt.
4. Dưới ngưỡng: thư ký không thể bắt đầu; chủ trì phải nhập lý do, không được để trống.
5. Lời mời bị thu hồi không tính; từ chối/chưa phản hồi vẫn tính; lịch đổi thì đối chiếu lại.
6. Điểm danh sau khi bắt đầu không thay đổi số liệu lịch sử lúc bắt đầu.

## Duy trì tỷ lệ trong lúc họp
- Tỷ lệ hiện diện tính trên cùng danh sách lời mời; người tự điểm danh có mặt được tính, người rời sớm không còn hiện diện nhưng vẫn được tính đã tham dự trong biên bản.
- Khi thư ký ghi vắng/rời sớm hoặc cập nhật khách ngoài, so sánh tỷ lệ trước và sau ngay trong giao dịch khóa cuộc họp. Mỗi lần giảm được lưu với thời điểm, số có mặt/tổng mời trước và sau, ngưỡng và người ghi nhận. Không ghi trùng nếu tỷ lệ không đổi; tăng tỷ lệ không tạo bản ghi giảm.
- Dưới ngưỡng chỉ cảnh báo, không khóa thảo luận, biểu quyết hoặc kết thúc. Chủ trì/thư ký xem tỷ lệ và lịch sử trong phòng họp/hồ sơ; không sửa số liệu tại thời điểm bắt đầu.
- Cập nhật dựa trên điểm danh đã ghi nhận, không suy diễn rời họp vì mất kết nối mạng. Khách ngoài rời đi được thư ký cập nhật vắng.
- Migration bổ sung: database/migrations/20261207_lich_su_giam_ty_le.sql.
