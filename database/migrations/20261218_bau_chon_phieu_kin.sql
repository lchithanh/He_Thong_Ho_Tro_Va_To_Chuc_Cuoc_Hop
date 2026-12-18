-- Chạy MỘT LẦN trên CSDL hiện tại, dừng BE và sao lưu trước khi chạy.
-- Không tạo bảng mới. Phiếu lịch sử vẫn giữ người bỏ phiếu, không tự động công khai.
-- Yêu cầu: cấu trúc ung_vien_vong_bau dùng ung_vien_id như database/quan_ly_cuoc_hop_v2.sql.
ALTER TABLE cuoc_bau ADD COLUMN che_do_bau_chon VARCHAR(20) NOT NULL DEFAULT 'LICH_SU';
ALTER TABLE cu_tri_vong_bau ADD COLUMN da_bo_phieu_kin BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE phieu_bau ADD COLUMN ma_phieu CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL;
ALTER TABLE lua_chon_phieu_bau ADD COLUMN ma_phieu CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL;

-- Gán mã cho từng phiếu cũ, liên kết lại lựa chọn của chính phiếu đó.
SET @safe_updates_cu = @@SQL_SAFE_UPDATES;
SET SQL_SAFE_UPDATES = 0;
UPDATE phieu_bau SET ma_phieu = UUID() WHERE ma_phieu IS NULL;
UPDATE lua_chon_phieu_bau l JOIN phieu_bau p
    ON p.vong_bau_id = l.vong_bau_id AND p.nguoi_bo_phieu_id = l.nguoi_bo_phieu_id
SET l.ma_phieu = p.ma_phieu WHERE l.ma_phieu IS NULL;
SET SQL_SAFE_UPDATES = @safe_updates_cu;

-- Bỏ FK cũ từ lựa chọn tới phiếu theo người bỏ phiếu; tên FK có thể khác giữa DB.
SET @fk_cu = (SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'lua_chon_phieu_bau'
      AND REFERENCED_TABLE_NAME = 'phieu_bau' AND COLUMN_NAME = 'nguoi_bo_phieu_id' LIMIT 1);
SET @lenh = IF(@fk_cu IS NULL, 'SELECT 1',
    CONCAT('ALTER TABLE lua_chon_phieu_bau DROP FOREIGN KEY `', REPLACE(@fk_cu, '`', '``'), '`'));
PREPARE lenh_doi_khoa FROM @lenh;
EXECUTE lenh_doi_khoa;
DEALLOCATE PREPARE lenh_doi_khoa;

-- Bỏ FK từ phiếu đến cử tri trong lúc thay đổi nullable; tạo lại ở bước dưới.
SET @fk_cu_tri = (SELECT CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'phieu_bau'
      AND REFERENCED_TABLE_NAME = 'cu_tri_vong_bau' AND COLUMN_NAME = 'nguoi_bo_phieu_id' LIMIT 1);
SET @lenh = IF(@fk_cu_tri IS NULL, 'SELECT 1',
    CONCAT('ALTER TABLE phieu_bau DROP FOREIGN KEY `', REPLACE(@fk_cu_tri, '`', '``'), '`'));
PREPARE lenh_doi_khoa FROM @lenh;
EXECUTE lenh_doi_khoa;
DEALLOCATE PREPARE lenh_doi_khoa;

-- Vẫn giữ duy nhất một phiếu có danh tính mỗi cử tri/vòng, còn NULL được lặp cho phiếu kín.
-- Chỉ số mới cũng giữ FK phieu_bau -> cu_tri_vong_bau khi có danh tính.
ALTER TABLE phieu_bau ADD UNIQUE KEY uk_phieu_bau_cu_tri (vong_bau_id, nguoi_bo_phieu_id);
ALTER TABLE phieu_bau
    DROP PRIMARY KEY,
    MODIFY ma_phieu CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    MODIFY nguoi_bo_phieu_id INT NULL,
    MODIFY thoi_gian_gui DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
    ADD PRIMARY KEY (vong_bau_id, ma_phieu),
    ADD CONSTRAINT fk_phieu_bau_vong FOREIGN KEY (vong_bau_id) REFERENCES vong_bau(vong_bau_id),
    ADD CONSTRAINT fk_phieu_bau_cu_tri FOREIGN KEY (vong_bau_id, nguoi_bo_phieu_id)
        REFERENCES cu_tri_vong_bau(vong_bau_id, nguoi_dung_id);

ALTER TABLE lua_chon_phieu_bau
    DROP PRIMARY KEY,
    MODIFY ma_phieu CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    MODIFY nguoi_bo_phieu_id INT NULL,
    ADD PRIMARY KEY (vong_bau_id, ma_phieu, ung_vien_id),
    ADD CONSTRAINT fk_lua_chon_ma_phieu FOREIGN KEY (vong_bau_id, ma_phieu)
        REFERENCES phieu_bau(vong_bau_id, ma_phieu);

-- Chỉ chạy kiểm tra sau khi migration thành công; cả hai số phải bằng 0.
SELECT COUNT(*) AS phieu_thieu_ma FROM phieu_bau WHERE ma_phieu IS NULL;
SELECT COUNT(*) AS lua_chon_thieu_ma FROM lua_chon_phieu_bau WHERE ma_phieu IS NULL;
