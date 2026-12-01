-- MySQL 8. Bổ sung các cột còn thiếu trên cả bản cài mới và bản đã chạy V2.
SET @ddl = IF(EXISTS (SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'thong_bao' AND COLUMN_NAME = 'nhom_id'),
    'DO 0', 'ALTER TABLE thong_bao ADD COLUMN nhom_id INT NULL');
PREPARE lenh FROM @ddl;
EXECUTE lenh;
DEALLOCATE PREPARE lenh;

SET @ddl = IF(EXISTS (SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'thong_bao' AND COLUMN_NAME = 'bau_lai_yeu_cau_id'),
    'DO 0', 'ALTER TABLE thong_bao ADD COLUMN bau_lai_yeu_cau_id INT NULL');
PREPARE lenh FROM @ddl;
EXECUTE lenh;
DEALLOCATE PREPARE lenh;

SET @ddl = IF(EXISTS (SELECT 1 FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'thong_bao' AND INDEX_NAME = 'idx_thong_bao_nguoi_nhom'),
    'DO 0', 'ALTER TABLE thong_bao ADD INDEX idx_thong_bao_nguoi_nhom (nguoi_dung_id, nhom_id, thong_bao_id)');
PREPARE lenh FROM @ddl;
EXECUTE lenh;
DEALLOCATE PREPARE lenh;
