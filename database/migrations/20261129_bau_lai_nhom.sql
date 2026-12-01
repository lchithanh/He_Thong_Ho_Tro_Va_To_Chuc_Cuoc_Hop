-- MySQL 8. Chạy sau khi có nhóm và các bảng bầu chọn.
CREATE TABLE IF NOT EXISTS nhom_bau_lai (
    yeu_cau_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nhom_id INT NOT NULL,
    nguoi_de_xuat_id INT NOT NULL,
    ly_do VARCHAR(500) NOT NULL,
    bau_to_truong BOOLEAN NOT NULL,
    bau_thu_ky BOOLEAN NOT NULL,
    trang_thai VARCHAR(25) NOT NULL DEFAULT 'CHO_TIEP_NHAN',
    gio_du_kien DATETIME NULL,
    ung_vien_to_truong JSON NULL,
    ung_vien_thu_ky JSON NULL,
    thu_ky_tiep_nhan_id INT NULL,
    ngay_tiep_nhan DATETIME NULL,
    nguoi_duyet_id INT NULL,
    ngay_duyet DATETIME NULL,
    phan_hoi VARCHAR(500) NULL,
    ngay_tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    cuoc_hop_id INT NULL,
    KEY idx_nhom_bau_lai_nhom (nhom_id, yeu_cau_id),
    FOREIGN KEY (nhom_id) REFERENCES nhom_lien_phong(nhom_id),
    FOREIGN KEY (nguoi_de_xuat_id) REFERENCES nguoi_dung(nguoi_dung_id),
    FOREIGN KEY (thu_ky_tiep_nhan_id) REFERENCES nguoi_dung(nguoi_dung_id),
    FOREIGN KEY (nguoi_duyet_id) REFERENCES nguoi_dung(nguoi_dung_id),
    FOREIGN KEY (cuoc_hop_id) REFERENCES cuoc_hop(cuoc_hop_id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DELIMITER //
DROP PROCEDURE IF EXISTS bo_sung_cot_bau_lai_nhom //
CREATE PROCEDURE bo_sung_cot_bau_lai_nhom(IN ten_bang VARCHAR(64), IN ten_cot VARCHAR(64), IN dinh_nghia VARCHAR(255))
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ten_bang AND COLUMN_NAME = ten_cot
    ) THEN
        SET @ddl_bau_lai = CONCAT('ALTER TABLE `', ten_bang, '` ADD COLUMN `', ten_cot, '` ', dinh_nghia);
        PREPARE lenh FROM @ddl_bau_lai;
        EXECUTE lenh;
        DEALLOCATE PREPARE lenh;
    END IF;
END //
DELIMITER ;

CALL bo_sung_cot_bau_lai_nhom('cuoc_bau', 'bau_lai_yeu_cau_id',
    'INT NULL, ADD CONSTRAINT fk_cuoc_bau_nhom FOREIGN KEY (bau_lai_yeu_cau_id) REFERENCES nhom_bau_lai(yeu_cau_id)');
CALL bo_sung_cot_bau_lai_nhom('cuoc_bau', 'chuc_danh_nhom', 'VARCHAR(25) NULL');
CALL bo_sung_cot_bau_lai_nhom('vong_bau', 'nguoi_trung_cu_nhom_id', 'INT NULL');
CALL bo_sung_cot_bau_lai_nhom('vong_bau', 'nguoi_xac_nhan_nhom_id', 'INT NULL');
CALL bo_sung_cot_bau_lai_nhom('vong_bau', 'ngay_mo_nhom', 'DATETIME NULL');
CALL bo_sung_cot_bau_lai_nhom('vong_bau', 'ngay_dong_nhom', 'DATETIME NULL');
CALL bo_sung_cot_bau_lai_nhom('vong_bau', 'ngay_xac_nhan_nhom', 'DATETIME NULL');
CALL bo_sung_cot_bau_lai_nhom('nhom_lien_phong_de_xuat', 'to_truong_khi_gui_id', 'INT NULL');
DROP PROCEDURE bo_sung_cot_bau_lai_nhom;

ALTER TABLE cuoc_bau MODIFY cuoc_hop_id INT NULL;

CREATE TABLE IF NOT EXISTS nhom_ban_giao_chuc_danh (
    vong_bau_id INT NOT NULL PRIMARY KEY,
    yeu_cau_id INT NOT NULL,
    nguoi_ban_giao_id INT NOT NULL,
    nguoi_nhan_id INT NOT NULL,
    noi_dung VARCHAR(2000) NULL,
    ngay_gui DATETIME NULL,
    ngay_nhan DATETIME NULL,
    FOREIGN KEY (vong_bau_id) REFERENCES vong_bau(vong_bau_id),
    FOREIGN KEY (yeu_cau_id) REFERENCES nhom_bau_lai(yeu_cau_id),
    FOREIGN KEY (nguoi_ban_giao_id) REFERENCES nguoi_dung(nguoi_dung_id),
    FOREIGN KEY (nguoi_nhan_id) REFERENCES nguoi_dung(nguoi_dung_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
