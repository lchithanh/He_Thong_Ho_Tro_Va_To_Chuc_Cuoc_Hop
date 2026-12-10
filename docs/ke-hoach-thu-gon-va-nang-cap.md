# Thu gọn và nâng cấp cuộc họp hành chính
## Phạm vi
Không phát triển quản lý nhóm liên phòng và nhiệm vụ sau họp. Giữ họp liên phòng ban, họp nội bộ/toàn cơ quan/khách ngoài, bầu chọn chung, biểu quyết, nghị quyết, biên bản, kết luận.
## Đợt 1 (đã chỉnh mã nguồn)
- Ẩn menu nhóm và lịch công tác nhóm, bỏ trường chọn nhóm trong đề xuất.
- Chặn API tạo nhóm, đề xuất họp nhóm, yêu cầu bầu lại mới và gắn nhóm vào đề xuất mới (HTTP 410). Giữ bảng, đọc và thao tác hồ sơ nhóm cũ trong giai đoạn chuyển tiếp; chưa xóa sạch phụ thuộc.
- Bầu chọn: ứng viên là tài khoản nội bộ hoạt động, có thể không có mặt trong họp; tách khỏi cử tri, cử tri vẫn phải có mặt và được chỉ định.
- Chọn đúng N (mặc định tương thích), tối đa N hoặc tự do 1..tất cả ứng viên; chọn một là đúng 1. Chọn tất cả khi lọc ứng viên và khi bỏ phiếu tự do. Bầu Top N và vòng phụ hiện hành giữ nguyên; vòng phụ dùng đúng số suất còn thiếu.
- Migration 20261206_bau_chon_dieu_kien.sql: chạy một lần trước BE, cần bảng vong_bau và cau_hinh_vong_bau hiện có. Sao lưu trước. Không DROP dữ liệu.
## Đợt sau (tiến độ từng hạng mục)
|Mã|Hạng mục|
|---|---|
|M01|Kiểm tra trùng lịch cá nhân/sức chứa/thiết bị|
|M02|Đã bổ sung kiểm tra trước bắt đầu và điểm danh trước giờ cho chủ trì/thư ký; xem [chi tiết](dieu-kien-bat-dau-cuoc-hop.md). Chưa mở điểm danh trước giờ cho toàn bộ thành viên.|
|M03|Ủy quyền, thay chủ trì/thư ký|
|M04|Đổi phản hồi lời mời, tham dự thay|
|M05|Nhật ký vào ra và quay lại|
|M06|Tạm dừng/tiếp tục/kết thúc bất thường|
|M07|Bổ sung ngưỡng trúng cử, quorum, phiếu trắng, tự bầu, quyền xác nhận, rút ứng viên, bầu lại, bảo mật phiếu|
|M08|Hủy/biểu quyết lại, ngưỡng và điều kiện biểu quyết|
|M09|Đính chính/thu hồi/thay thế văn bản|
|M10|Tự lưu và phục hồi dữ liệu|
|M11|Thu hồi đề xuất về nháp|
|M12|Chương trình thảo luận, nội dung phát sinh|
## Kiểm thử cần thực hiện
- FE build: chạy thành công, cảnh báo kích thước bundle/CSS.
- BE compile: bị chặn do Maven Central không truy cập được; Java yêu cầu 25 trong pom, môi trường chỉ có JRE 21. Test đơn vị đã thêm nhưng chưa chạy.
- Chưa chạy migration với MySQL thật; không merge main trước khi kiểm thử.
- Mở bầu 3 suất từ 8 ứng viên (2 người ngoài họp), chỉ cử tri có mặt được bỏ phiếu; chọn đúng 3, tối đa 3, tự do 1..8; thử phiếu rỗng, trùng ID, vượt giới hạn, ứng viên ngoài danh sách, gửi lặp. Kiểm tra bầu phụ và vòng kế tiếp.
- Dữ liệu lịch sử: mở hồ sơ nhóm cũ, kiểm tra không tạo nhóm hoặc họp nhóm mới; luồng họp liên phòng thường phải không đổi.
