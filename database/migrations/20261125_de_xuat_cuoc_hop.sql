-- Bản mẫu (18) lưu nội dung đề xuất trực tiếp trong cuoc_hop.
-- Những hồ sơ cũ tiếp tục đọc nội dung ở cuoc_hop cho tới khi lưu đề xuất riêng.
CREATE TABLE IF NOT EXISTS de_xuat_cuoc_hop (
    de_xuat_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    tieu_de VARCHAR(255) NOT NULL,
    muc_tieu TEXT NULL,
    noi_dung_du_kien LONGTEXT NULL,
    thoi_luong_du_kien_phut INT NULL,
    ket_qua_ky_vong TEXT NULL,
    bat_dau_de_xuat_1 DATETIME NULL,
    bat_dau_de_xuat_2 DATETIME NULL,
    bat_dau_de_xuat_3 DATETIME NULL,
    dia_diem_de_xuat VARCHAR(255) NULL,
    nen_tang_truc_tuyen_de_xuat VARCHAR(100) NULL,
    lien_ket_truc_tuyen_de_xuat VARCHAR(2048) NULL,
    huong_dan_truc_tuyen_de_xuat VARCHAR(500) NULL,
    thanh_phan_bat_buoc_de_xuat TEXT NULL,
    thanh_phan_tuy_chon_de_xuat TEXT NULL,
    yeu_cau_chuan_bi_de_xuat TEXT NULL,
    lien_ket_tai_lieu_de_xuat TEXT NULL,
    loai_hinh VARCHAR(20) NOT NULL,
    pham_vi_cuoc_hop VARCHAR(30) NOT NULL,
    phong_ban_chu_tri_id INT NULL,
    nguoi_tao_id INT NOT NULL,
    nguoi_de_xuat_id INT NOT NULL,
    nguoi_chu_tri_de_nghi_id INT NULL,
    thu_ky_de_nghi_id INT NULL,
    co_khach_moi_ben_ngoai BOOLEAN NOT NULL DEFAULT FALSE,
    trang_thai VARCHAR(30) NOT NULL,
    buoc_xu_ly_hien_tai VARCHAR(35) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET @ddl = IF(EXISTS (SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cuoc_hop' AND COLUMN_NAME = 'de_xuat_id'),
    'DO 0', 'ALTER TABLE cuoc_hop ADD COLUMN de_xuat_id INT NULL,
        ADD UNIQUE KEY uk_cuoc_hop_de_xuat (de_xuat_id),
        ADD CONSTRAINT fk_cuoc_hop_de_xuat FOREIGN KEY (de_xuat_id) REFERENCES de_xuat_cuoc_hop(de_xuat_id)');
PREPARE lenh FROM @ddl;
EXECUTE lenh;
DEALLOCATE PREPARE lenh;
