# Thời hạn và nhắc chuẩn bị
- Bản nháp không bị giới hạn; gửi mới hoặc gửi nháp phải có tất cả khung giờ trong tương lai (giờ Việt Nam); nếu bất kỳ khung giờ nào dưới 72 giờ, yêu cầu lý do và lưu vào hồ sơ đề xuất/duyệt.
- Mốc duyệt trước 24 giờ là mục tiêu nhắc việc, chưa khóa phê duyệt muộn; không tự động hủy hồ sơ.
- Scheduler mỗi 5 phút, tại cửa sổ 24-48 giờ và 0-24 giờ; ghi nhận mỗi người/mốc giờ/loại thông báo một lần. Nhắc qua thông báo hệ thống, không gửi email. Thư ký/chủ trì nhận nhắc chuẩn bị chung vì chưa có checklist chuẩn bị hoàn tất.
- Chạy migration 20261206_nhac_hop.sql trước khi chạy BE.
- Kiểm thử: gửi thiếu giờ, 71h59, 72h, nhiều khung giờ, gửi nháp; nhắc cả hồ sơ chưa lập lịch (giờ đề xuất) và đã có lịch; chạy scheduler lặp không trùng, đổi giờ có mốc nhắc mới, họp hủy không nhắc.
- Chưa triển khai: thay đại biểu,  điều kiện kết quả bỏ phiếu và các ưu tiên khác.
