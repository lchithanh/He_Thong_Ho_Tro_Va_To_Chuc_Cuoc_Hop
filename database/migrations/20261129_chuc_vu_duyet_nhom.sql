-- Danh mục dùng chung với các bản DB đã có chuc_vu_id, gồm bản (24).
CREATE TABLE IF NOT EXISTS chuc_vu (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    ma_chuc_vu VARCHAR(50) NOT NULL,
    ten_chuc_vu VARCHAR(150) NOT NULL,
    trang_thai VARCHAR(20) NOT NULL DEFAULT 'HOAT_DONG',
    UNIQUE KEY uk_chuc_vu_ma (ma_chuc_vu)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET @ddl = IF(EXISTS (SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'nguoi_dung' AND COLUMN_NAME = 'chuc_vu_id'),
    'DO 0', 'ALTER TABLE nguoi_dung ADD COLUMN chuc_vu_id INT NULL,
        ADD CONSTRAINT fk_nguoi_dung_chuc_vu FOREIGN KEY (chuc_vu_id) REFERENCES chuc_vu(id)');
PREPARE lenh FROM @ddl;
EXECUTE lenh;
DEALLOCATE PREPARE lenh;

INSERT INTO chuc_vu (ma_chuc_vu, ten_chuc_vu)
SELECT 'CHU_TICH', 'Chủ tịch'
WHERE NOT EXISTS (SELECT 1 FROM chuc_vu WHERE ma_chuc_vu = 'CHU_TICH');

UPDATE nguoi_dung nd
JOIN chuc_vu cv ON cv.ma_chuc_vu = 'CHU_TICH'
SET nd.chuc_vu_id = cv.id
WHERE nd.chuc_vu_id IS NULL
  AND TRIM(nd.chuc_vu) COLLATE utf8mb4_unicode_ci = 'Chủ tịch';
