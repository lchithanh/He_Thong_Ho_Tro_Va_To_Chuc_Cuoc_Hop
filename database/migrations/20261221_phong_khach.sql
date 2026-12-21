-- Chạy một lần sau 20261221_cong_khach.sql, khi backend đang dừng.
USE quan_ly_cuoc_hop_v2;
ALTER TABLE khach_moi_cuoc_hop ADD COLUMN tuong_tac_khach LONGTEXT NULL;
