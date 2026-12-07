# M02 - Kiểm tra trước khi bắt đầu họp

- Sau duyệt kế hoạch và xác nhận lịch, hồ sơ hiển thị khối kiểm tra điều kiện cho chủ trì và thư ký tổ chức.
- Từ 30 phút trước giờ bắt đầu dự kiến, thư ký đã được bàn giao có thể xác nhận có mặt hoặc ghi vắng chủ trì, thư ký tổ chức. Không yêu cầu điểm danh toàn bộ người được mời để tránh khóa cuộc họp vì một thành viên vắng.
- Hai người điều hành phải khác nhau, hoạt động và thư ký đã có quyền tổ chức. Việc xác nhận có mặt trước giờ là tùy chọn, chỉ cảnh báo khi chưa điểm danh. Có yêu cầu dời lịch đang chờ thì không cho điểm danh trước hoặc bắt đầu.
- Điểm danh trước giờ sử dụng các trường điểm danh sẵn có. Điểm danh trước khi lịch hiện hành được xác nhận hoặc trước cửa sổ 30 phút không được tính. Khi bắt đầu, loại bỏ dấu điểm danh trước giờ của người không còn là người điều hành.
- Kiểm tra ngay trên máy chủ dưới khóa cuộc họp khi POST bắt đầu; FE chỉ cung cấp phản hồi và thao tác. Không được vượt điều kiện qua API. Không thay đổi luồng phê duyệt/dời lịch, biểu quyết, bầu chọn, văn bản sau họp.
- Không cần migration. Người tham dự khác vẫn tự điểm danh/được thư ký điểm danh sau khi bắt đầu như trước; chưa bổ sung phòng chờ, điểm danh trước giờ cho toàn bộ thành viên hoặc ngưỡng quorum.

## API
GET /api/cuoc-hop/{id}/dieu-kien-bat-dau: báo cáo điều kiện, trạng thái hai người điều hành, thời điểm mở điểm danh. Chỉ chủ trì/thư ký phụ trách của cuộc họp.
PUT API điểm danh hiện có: trước họp chỉ cho thư ký tổ chức xác nhận hai người điều hành.
POST /api/cuoc-hop/{id}/bat-dau: kiểm tra lại điều kiện và trả 409 nếu chưa đủ.

## Kiểm thử tích hợp trên máy có JDK 25 và MySQL
1. Chưa có lịch, dời lịch chờ phản hồi: không mở điểm danh, POST bắt đầu thất bại.
2. Trước mốc -30 phút: không thể điểm danh trước giờ. Đúng mốc: có thể điểm danh; mốc này không chặn thao tác bắt đầu.
3. Chủ trì chỉ xem checklist; thư ký được bàn giao xác nhận hai người. Tài khoản khác không truy cập.
4. Chỉ một người có mặt hoặc chưa điểm danh: hiển thị cảnh báo, vẫn có thể bắt đầu nếu đủ điều kiện khác.
5. Xác nhận lịch thay thế: phải đối chiếu lại điểm danh theo lịch mới. Không tính điểm danh của người điều hành cũ.
6. Điểm danh, biểu quyết/bầu chọn, kết thúc và soạn văn bản sau họp giữ quy trình cũ.
