# Kiểm thử luồng tổ chức cuộc họp

Mặc định không bật chế độ demo. Khi vận hành bình thường, chủ trì hoặc thư ký có thể bắt đầu từ 30 phút trước giờ đã xác nhận nếu đủ điều kiện; chỉ chủ trì được xác nhận ngoại lệ điểm danh/tỷ lệ/thành phần bắt buộc với lý do.

## Chạy demo trên dữ liệu kiểm thử

Tại thư mục BE, dừng tiến trình Backend cũ rồi chạy PowerShell:

```powershell
$env:EMEETING_DEMO_ENABLED = "true"
.\mvnw.cmd spring-boot:run
```

Frontend sẽ hiển thị thông báo khi server bật chế độ demo. Thư ký tổ chức hoặc chủ trì được bắt đầu trước cửa sổ 30 phút và khi thiếu điểm danh, thành phần hoặc tỷ lệ, sau khi nhập lý do. Không tự động điểm danh, không sửa lịch gốc, vẫn ghi nhận người bắt đầu, giờ thực tế, số người có mặt và lý do có tiền tố [DEMO].

Vẫn bắt buộc: kế hoạch đã duyệt/bàn giao; lịch hợp lệ, chưa hết giờ và không có dời lịch đang chờ; không có đề nghị hủy đang chờ; chủ trì và thư ký được phân công hợp lệ, phòng trực tiếp sẵn sàng.

Chế độ demo vẫn thay đổi dữ liệu và phát thông báo thực. Chỉ dùng với cơ sở dữ liệu và tài khoản kiểm thử. Không bật ở môi trường vận hành.

## Tắt demo

Dừng Backend, xóa biến môi trường của phiên PowerShell rồi khởi động lại:

```powershell
Remove-Item Env:EMEETING_DEMO_ENABLED -ErrorAction SilentlyContinue
.\mvnw.cmd spring-boot:run
```
