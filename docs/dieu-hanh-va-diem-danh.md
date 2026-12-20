# Chuẩn hóa điều hành và điểm danh nội bộ

- Tỷ lệ toàn cuộc họp và tỷ lệ tính điều kiện lấy từ báo cáo máy chủ; danh sách nội bộ dùng đúng các ID thành phần hiện hành. Các bản ghi thu hồi hoặc phân công cũ chỉ hiển thị để tra cứu. Thành viên từ chối/xin vắng còn hiệu lực được tính vào mẫu số theo quy tắc hiện có nhưng không được điểm danh trực tiếp. Khách ngoài ở khu vực riêng.
- Không thay đổi công thức điều kiện tham dự, dữ liệu biểu quyết/bầu chọn đã ghi hoặc cơ chế tự điểm danh hiện có. Tự điểm danh có mặt được tính theo quy tắc cũ, thư ký có thể đối chiếu và điều chỉnh.
- Đến muộn: so sánh giờ ghi nhận đến đầu tiên với mốc muộn hơn giữa lịch đã xác nhận và giờ bắt đầu thực tế. Người đến theo đúng lịch không bị xem là muộn chỉ vì cuộc họp đã bắt đầu sớm.
- Thư ký tổ chức được xác nhận có mặt, ghi vắng, ghi nhận rời sớm và quay lại khi họp đang diễn ra. Quay lại không sửa mốc điểm danh đầu tiên, xóa dấu rời đang áp dụng để phản ánh hiện diện hiện tại; mốc rời trước được lưu trong nhật ký. Không tự khôi phục quyền hiện diện khi người đã rời tự mở phòng họp. Không sửa phiếu đã bỏ.
- Mỗi lần tự điểm danh, xác nhận có mặt/vắng, rời sớm, quay lại có nhật ký sự kiện nội bộ trong bảng `nhat_ky_he_thong` hiện có (đối tượng THAM_DU_CUOC_HOP, ID cuộc họp); không thêm bảng hoặc cột. Những mốc có trước bản nâng cấp không được hồi dựng thành một lịch sử đầy đủ.
- GET /api/cuoc-hop/{id}/thanh-vien/nhat-ky-tham-du chỉ cho chủ trì hoặc thư ký tổ chức được phân công xem.
- PUT /api/cuoc-hop/{id}/thanh-vien/{nguoiDungId}/quay-lai chỉ cho phép thư ký đang phụ trách, trong cuộc họp đang diễn ra, với thành phần hiện hành đã ghi nhận rời sớm.
- Phòng họp dùng một khối tỷ lệ trực tiếp, 5 nhóm điều hướng theo quyền (Tổng quan, Sổ thư ký, Điểm danh, Biểu quyết & bầu chọn gồm cả nghiệp vụ nghị quyết, Hồ sơ và tài liệu). Các mã tab cũ vẫn điều hướng tương thích.

## Kiểm thử tích hợp đề nghị

1. Bàn giao cho thư ký mới nhưng vẫn có bản ghi của thư ký cũ: số liệu nội bộ khớp tập hiện hành, thư ký cũ ở mục tra cứu.
2. Mời hai người bắt buộc/nắm thông tin và khách ngoài; có người từ chối và thu hồi. Kiểm tra tổng tỷ lệ, tỷ lệ điều kiện, phân loại và khả năng thao tác.
3. Bắt đầu sớm/trễ, xác nhận có mặt trước/sau mốc đến muộn; kiểm tra không thay đổi lịch.
4. Ghi nhận rời sớm, tỷ lệ giảm; người rời không tự bật lại hiện diện. Thư ký ghi quay lại, hiện diện tăng và nhật ký còn cả hai lần; thử thao tác lần hai, tài khoản khác, cuộc họp đã kết thúc.
5. Thử biểu quyết/bầu chọn trước và sau khi quay lại, xác nhận phiếu đã bỏ giữ nguyên và quy tắc cử tri đã chốt không đổi.
6. Thử điều hướng từ sổ thư ký, mở phiên biểu quyết/bầu chọn đang chờ, mở kế hoạch/tài liệu, xem nghị quyết và kết thúc cuộc họp theo quyền.
