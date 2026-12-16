-- Chạy một lần trước khi khởi động Backend mới. Giữ nguyên các vòng/phiếu cũ.
ALTER TABLE vong_bau ADD COLUMN ly_do_dung VARCHAR(500) NULL;

-- Không suy diễn lại kết quả đã đóng của dữ liệu cũ. NULL là chưa có đánh giá ngưỡng.
ALTER TABLE bieu_quyet ADD COLUMN dat_ty_le_tham_gia_khi_dong TINYINT(1) NULL;

-- Lưu mẫu số tính tỷ lệ cạnh tổng số người được mời, tránh làm thay đổi thống kê cũ.
ALTER TABLE cuoc_hop ADD COLUMN tong_tinh_ty_le_khi_bat_dau INT NULL,
    ADD COLUMN co_mat_tinh_ty_le_khi_bat_dau INT NULL;
