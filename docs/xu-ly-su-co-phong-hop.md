# Xử lý sự cố phòng họp

## Quy tắc

- ADMIN cập nhật phòng sang BẢO TRÌ hoặc NGỪNG SỬ DỤNG. Giữ nguyên trạng thái hồ sơ và lịch xác nhận.
- Sau khi lưu trạng thái phòng, hệ thống rà soát lịch đề xuất hoặc xác nhận chưa kết thúc; bỏ lịch và hồ sơ đã hủy hoặc kết thúc. Gửi thông báo nội bộ theo cuộc họp, tránh gửi lặp cho cùng người nhận. Với lịch đã công bố, sử dụng cơ chế email/cập nhật lời mời khách ngoài hiện có, tùy cấu hình email. Email và thông báo được xử lý sau commit bằng giao dịch riêng; lỗi gửi không tự đảo ngược trạng thái phòng.
- Các lịch liên quan hiển thị cảnh báo tình trạng phòng. Không gửi lời mời mới hoặc bắt đầu cuộc họp trực tiếp nếu phòng chưa sẵn sàng. Lịch mới cũng phải qua kiểm tra hiện có về trùng lịch, sức chứa, lịch chủ trì và thư ký.
- Nếu giờ họp còn ở tương lai, thư ký có thể giữ nguyên giờ và chọn phòng khác bằng chức năng đổi phòng/dời lịch. Giữ quy trình phân quyền, phản hồi thành viên và xác nhận lịch. Chỉ sau khi lịch mới được chốt mới đánh dấu lịch cũ THAY_THE; không sửa đè hồ sơ đã duyệt.
- Không giữ lịch cũ khi lịch đã qua giờ bắt đầu hoặc phòng không sẵn sàng. Nếu đề xuất dời lịch không chốt được khi hết hạn, đóng đề xuất đó bằng trạng thái TU_CHOI và lịch sử TU_DE_XUAT_LAI. Thư ký có thể lập lịch khác. Người có quyền xác nhận cũng có thể trả lại đề xuất khi lịch cũ không dùng được. Không tự hủy cuộc họp.
- Nếu phòng sẵn sàng trở lại, gửi thông báo cập nhật nhưng không tự hồi sinh lịch đã hủy/hết giờ hoặc tự xác nhận lịch mới.
- Nếu cuộc họp đang diễn ra, thông báo để người điều hành quyết định xử lý tại chỗ; không tự kết thúc cuộc họp hoặc đổi phòng của cuộc họp đang diễn ra.
- Không thay cấu trúc MySQL và không đổi các URL API hiện có. Dữ liệu trả về lịch bổ sung tình trạng phòng và quyền trả lại đề xuất dời lịch.

## Vị trí mã nguồn

| Thành phần | File |
|---|---|
| Cập nhật trạng thái phòng và phát sự kiện | PhongHopService.java |
| Truy vấn lịch bị ảnh hưởng | LichHopRepository.java |
| Thông báo sau commit và email | ThongBaoSuCoPhongHopService.java, ThongBaoEmailCuocHop.java |
| Quy tắc dùng phòng và giữ lịch cũ | ThaoTacLichHop.java |
| Kiểm tra lịch tại trình/duyệt | XacNhanLichHopService.java, ChuyenCapPheDuyetService.java |
| Giữ lịch, trả lại và tự xử lý đề xuất quá hạn | LichHopService.java |
| Lịch sử kết quả | LichSuPheDuyetService.java, NhatKyDoiLichRepository.java |
| Cảnh báo UI và thao tác | lichHopHienThi.js, LichCuaHoSo.jsx, LichHopThuKy.jsx |

## Kịch bản kiểm thử trên MySQL thử nghiệm

1. Phê duyệt cuộc họp trực tiếp có phòng A lúc 09:00–10:30 ngày hôm sau và gửi lời mời. ADMIN đổi A sang bảo trì. Kiểm tra hộp thư, lịch cá nhân, chi tiết hồ sơ, không chọn A khi gợi ý lịch, không bắt đầu hoặc gửi lời mời mới.
2. Giữ nguyên 09:00–10:30, chọn phòng B đủ chỗ và không trùng. Hoàn thành phản hồi và chốt bằng tài khoản có quyền. Xác nhận lịch ở B, lịch A THAY_THE và lịch sử được lưu.
3. Với lịch A bị bảo trì, đề xuất B không đủ phản hồi; kiểm tra hết hạn không gửi thông báo giữ lịch cũ và xuất hiện kết quả CẦN ĐỀ XUẤT LẠI. Tạo đề xuất C, không hủy cuộc họp.
4. Trước hạn, người duyệt thử giữ A: nhận 409. Chọn yêu cầu đề xuất lại, thư ký tạo C. Kiểm tra người không có quyền không được trả lại hoặc chốt.
5. Nếu A được khôi phục trước giờ bắt đầu, kiểm tra có thể giữ A khi các điều kiện khác hợp lệ. Phòng B chuyển bảo trì sau đề xuất: không chốt được B.
6. Hồ sơ đang chờ cấp trên: đổi phòng đã chọn sang bảo trì, trình/duyệt lại bị chặn. Trả lại hồ sơ để chọn phòng mới.
7. Đổi trạng thái cùng giá trị hai lần: không tạo hai sự kiện; kiểm tra nhiều lịch của cùng phòng, lịch đã hủy, lịch đã kết thúc và họp trực tuyến không bị tác động sai.
8. Kiểm tra email khi bật cấu hình email trên môi trường thử nghiệm; không gửi thư thử đến địa chỉ thật.
