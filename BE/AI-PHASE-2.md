# AI — đợt 2A

Chạy migration `database/migrations/20261211_ai_ghi_am_phien_am.sql` trên DB v2 sau khi sao lưu. Hai bảng mới, giữ nguyên `ket_qua_xu_ly_ai` để tái sử dụng cho phân tích ở đợt sau. Không import lại dump.

Phiên âm gốc chỉ INSERT, hiệu chỉnh cập nhật riêng với optimistic version. Quyền dựa trên QuyenBienBanService. Chưa có upload, endpoint, lưu file vật lý, job chạy AI, hoặc phân tích lưu DB. Không gọi repository trực tiếp từ controller. Trước khi mở API cần kiểm tra quyền, trạng thái biên bản, đồng ý gửi dữ liệu, giới hạn và chính sách xóa file. Không lưu API key hoặc âm thanh trong Git.
