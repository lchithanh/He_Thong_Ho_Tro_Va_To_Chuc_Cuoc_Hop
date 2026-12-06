# Kiểm thử đề cử mở

Triển khai theo thứ tự, dừng BE trong lúc migration và sao lưu DB.
- Kiểm tra migration 20261206_bau_chon_dieu_kien.sql đã chạy.
- Chạy 20261206_de_cu_mo.sql một lần; chuyển dữ liệu phiếu cũ sang bảng v2, không xóa bảng cũ.
- Kiểm tra số bản ghi cũ/mới bằng SELECT COUNT(*) trên ung_vien_vong_bau, ung_vien_vong_bau_v2, lua_chon_phieu_bau, lua_chon_phieu_bau_v2 trước khi chạy BE.
- BE và FE phải cùng phiên bản vì ID phiếu gửi là ungVienId, không phải nguoiDungId.

| Ca | Thao tác | Mong đợi |
|---|---|---|
| 01 | Tạo cuộc bầu không cho đề cử | Có vòng 1 nháp ngay |
| 02 | Bật đề cử, chọn 3 cử tri, không chọn sẵn ứng viên | Đang đề cử, chưa có vòng |
| 03 | Cử tri chọn cán bộ | Chờ duyệt |
| 04 | Cử tri khác đề cử trùng cán bộ | Một ứng viên, hai lượt đề cử |
| 05 | Cử tri nhập tên và đơn vị người ngoài | Không tạo tài khoản, ứng viên chờ duyệt |
| 06 | Gửi quá hạn mức / không được chọn làm cử tri | API từ chối |
| 07 | Duyệt, từ chối có lý do | Trạng thái cập nhật |
| 08 | Chốt khi còn chờ duyệt hoặc thiếu ứng viên | API từ chối |
| 09 | Chốt đủ ứng viên, mở vòng | Chỉ cử tri đã chỉ định và còn có mặt được chọn |
| 10 | Gửi phiếu đúng/tối đa/tự do, chọn người ngoài | Phiếu hợp lệ |
| 11 | Gửi đề cử sau chốt, gửi phiếu trùng | API từ chối |
| 12 | Đồng phiếu, bầu phụ, vòng kế tiếp | Duy trì ID ứng viên độc lập |
| 13 | Kết thúc họp trong lúc đang đề cử | Bị chặn, có điều hướng tới lượt đề cử |
| 14 | Hủy đề cử có lý do | Giữ lịch sử, không mở vòng |
| 15 | Xem cuộc bầu cũ sau migration | Phiếu và kết quả giữ nguyên |

Chưa triển khai: thời hạn tự đóng, thu hồi đề cử, tự đề cử tùy cấu hình, mở lại sau chốt, ngưỡng đạt phiếu/quorum, phiếu trắng, xác nhận/hủy kết quả sau kiểm phiếu, bầu xếp hạng. Cử tri được chọn lúc tạo đề cử; khi mở vòng chủ trì chọn từ danh sách này và người còn có mặt. Các bản nhập tay được gộp theo họ tên/đơn vị/chức vụ, tài khoản theo ID; cần chủ trì kiểm tra khi một người xuất hiện cả hai nguồn.
