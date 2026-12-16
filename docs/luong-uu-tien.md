# Luồng ưu tiên: trước và trong cuộc họp

## Cập nhật CSDL

Sao lưu CSDL rồi chạy các migration chưa áp dụng theo đúng thứ tự:
1. `database/migrations/20261216_phan_loai_va_phan_hoi_loi_moi.sql`
2. `database/migrations/20261216_luong_cuoc_hop_uu_tien.sql`

Không chạy lại migration đã áp dụng. Khởi động lại BE và FE. Dữ liệu cũ giữ nguyên; các trường đánh giá mới để NULL nếu chưa được ghi nhận.

## Quy tắc và kịch bản kiểm thử

| Kịch bản | Kết quả mong đợi |
|---|---|
| Chưa tới giờ bắt đầu (kể cả khi đã điểm danh đủ) | Không cho mở, vẫn cho điểm danh từ 30 phút trước. |
| 0% nhưng chủ trì hoặc thư ký vắng | Không cho mở; lý do bắt đầu ngoại lệ không bỏ qua điều kiện bắt buộc. |
| Người nắm thông tin vắng | Vẫn hiển thị trong tổng tham dự nhưng không tính vào mẫu số ngưỡng. Khách ngoài và lời mời cũ chưa xác định loại vẫn tính. |
| Người đã từ chối hoặc thu hồi | Không cho điểm danh; xác nhận/mời lại trước khi điểm danh. |
| Người đang chờ phản hồi thực tế có mặt | Điểm danh chuyển lời mời thành đã xác nhận và cập nhật phiên bản. |
| Cuộc họp quá giờ nhưng chưa mở | Không mở được; đề xuất dời lịch mới và lấy phản hồi trước lịch mới. |
| Dời lịch | Bắt buộc xác nhận theo loại; nắm thông tin không chặn. Sau chốt, phiên bản lời mời tăng, phản hồi lịch cũ của người chỉ nhận thông báo không được giữ như phản hồi lịch mới; điểm danh chuẩn bị đặt lại. |
| Gợi ý lịch sớm trước khi mời | Tính cả thành phần đề xuất có ID; không tự suy diễn các dòng mô tả/đơn vị. |
| Chủ trì/thư ký trùng lịch đã xác nhận hoặc phòng không đủ sức chứa | Chặn khi trình hoặc xác nhận lịch. Các thành viên khác vẫn được cảnh báo trong gợi ý lịch. Kiểm tra tại thời điểm thao tác, chưa khóa đồng thời lịch theo cá nhân. |
| 3/10 người bỏ phiếu, ngưỡng 50% | Phiên đóng nhưng không có hiệu lực. Phiếu cũ lưu nguyên; nghị quyết trở về nháp đã công bố để tạo phiên mới. |
| Bầu có vòng nháp, đang mở hoặc chờ phân định | Chặn kết thúc họp. Chủ trì hoàn tất hoặc dừng cuộc bầu với lý do; giữ phiếu và vòng đã chốt. |

Ngưỡng 50% mặc định trên giao diện tạo mới là cấu hình đề xuất, không phải quy định pháp lý cố định. Người dùng có thể nhập 0–100%. Không thay đổi quy tắc đa số thông qua đã có. Với dữ liệu cũ đã đóng, không tính lại hiệu lực.

Các phần chưa triển khai trong đợt này: thay chủ trì/thư ký đột xuất (cần quy trình phân công/duyệt), tạm ngừng/khôi phục cuộc họp, đến dự thay người khác và khóa đồng thời lịch cá nhân.
