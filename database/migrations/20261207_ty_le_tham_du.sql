-- Chạy một lần trên schema hiện tại trước khi khởi động BE mới.
-- 0% giữ tương thích với các hồ sơ đã tồn tại.
ALTER TABLE cuoc_hop
    ADD COLUMN ty_le_tham_du_toi_thieu INT NOT NULL DEFAULT 0,
    ADD COLUMN tong_moi_khi_bat_dau INT NULL,
    ADD COLUMN co_mat_khi_bat_dau INT NULL,
    ADD COLUMN ly_do_bat_dau_thieu VARCHAR(1000) NULL,
    ADD COLUMN nguoi_bat_dau_id INT NULL,
    ADD CONSTRAINT chk_cuoc_hop_ty_le_tham_du CHECK (ty_le_tham_du_toi_thieu BETWEEN 0 AND 100);
