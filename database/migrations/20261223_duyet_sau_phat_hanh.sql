-- MySQL 8. Chạy trước khi khởi động BE. Không sửa văn bản đã phát hành.
SET @ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'bien_ban_cuoc_hop' AND column_name = 'xu_ly_sau_phat_hanh'),
  'SELECT 1', 'ALTER TABLE bien_ban_cuoc_hop ADD COLUMN xu_ly_sau_phat_hanh LONGTEXT NULL');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
SET @ddl = IF(EXISTS(SELECT 1 FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'ket_luan_cuoc_hop' AND column_name = 'xu_ly_sau_phat_hanh'),
  'SELECT 1', 'ALTER TABLE ket_luan_cuoc_hop ADD COLUMN xu_ly_sau_phat_hanh LONGTEXT NULL');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
