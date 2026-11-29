ALTER TABLE thong_bao
    ADD COLUMN nhom_id INT NULL,
    ADD COLUMN bau_lai_yeu_cau_id INT NULL,
    ADD INDEX idx_thong_bao_nguoi_nhom (nguoi_dung_id, nhom_id, thong_bao_id);
