# Kiểm thử hình thức bỏ phiếu

## Nâng cấp dữ liệu hiện có
- Dừng BE, sao lưu database (cả cấu trúc và dữ liệu).
- Chọn đúng database đang dùng. Chạy **một lần** `database/migrations/20261218_bau_chon_phieu_kin.sql`, theo thứ tự câu lệnh, kiểm tra không có lỗi.
- Migration bổ sung bốn cột trong bốn bảng hiện có: `cuoc_bau.che_do_bau_chon`, `cu_tri_vong_bau.da_bo_phieu_kin`, `phieu_bau.ma_phieu`, `lua_chon_phieu_bau.ma_phieu`. Không tạo/xóa bảng.
- Khóa chính của phiếu và lựa chọn chuyển sang mã phiếu; các khóa ngoại giữ quan hệ vòng và ứng viên. Danh tính/thời gian gửi của phiếu kín mới là NULL; dữ liệu cũ giữ nguyên.
- So sánh số bản ghi hai bảng phiếu trước/sau migration, kiểm tra hai SELECT cuối migration đều trả 0. Nếu gặp lỗi, dừng và phục hồi backup; **không chạy lặp toàn bộ migration**. DB MySQL DDL không rollback toàn bộ tự động.
- Bật BE mới; build/chạy FE. Không sửa hoặc reset khóa `app.bieu-quyet.khoa-phieu` hiện có (khóa này dùng cho biểu quyết ẩn danh).

## Tình huống
1. Tạo biểu quyết chọn 1 trong 2 phương án, chọn AN_DANH; mở, gửi phiếu, đóng, chỉ có tổng hợp. Với CONG_KHAI, sau khi đóng có tên và lựa chọn.
2. Tạo bầu chọn AN_DANH, cho đề cử, chốt danh sách và mở vòng. Cử tri gửi một phiếu; gửi lại trả 409. Mở giao diện chủ trì/thư ký/cử tri và kiểm tra số phiếu realtime. API xem bầu chọn không trả mã phiếu hay danh tính gắn với lựa chọn kín.
3. Trong DB, kiểm tra phiếu kín mới có hai cột danh tính/thời gian NULL, lựa chọn có danh tính NULL, mã phiếu nối đúng với phiếu; cử tri chỉ có cờ đã bỏ phiếu. Không xuất dữ liệu cá nhân của phiếu công khai vào tài liệu chia sẻ.
4. Tạo bầu chọn CONG_KHAI. Khi đang mở chỉ có tiến độ; sau DA_CHOT hoặc CHO_PHAN_DINH, bảng chi tiết công khai hiển thị người và ứng viên đã chọn. DA_HUY không hiển thị danh tính.
5. Tạo đồng phiếu tại ranh giới; vòng phụ kế thừa chế độ của cuộc bầu và vẫn đếm phiếu đúng. Đóng vòng/dừng; tổng hợp biên bản có hình thức và số liệu, không có danh tính gắn với lựa chọn.
6. Cuộc bầu cũ mang LICH_SU, không tự công khai danh tính, vẫn giữ số liệu và xử lý vòng dang dở như trước.
7. Cử tri không được chỉ định, đã rời cuộc họp hoặc gửi lựa chọn sai vòng bị từ chối; thử gọi API trực tiếp để kiểm tra.

## Giới hạn
Phiếu kín bầu chọn không có liên kết định danh trong bản ghi nghiệp vụ, nhưng không phải giao thức bầu cử mã hóa đầu-cuối: nhà vận hành có thể suy luận từ log giao dịch hoặc nhóm rất nhỏ. Biểu quyết kín tiếp tục sử dụng cơ chế HMAC hiện có.
