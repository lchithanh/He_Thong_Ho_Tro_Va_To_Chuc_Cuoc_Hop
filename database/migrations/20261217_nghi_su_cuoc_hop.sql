-- Additive migration: preserve all approved plans, meetings, invitations and documents.
CREATE TABLE IF NOT EXISTS nghi_su_cuoc_hop (
    nghi_su_id INT NOT NULL AUTO_INCREMENT,
    cuoc_hop_id INT NOT NULL,
    thu_tu INT NOT NULL,
    tieu_de VARCHAR(255) NOT NULL,
    noi_dung TEXT NULL,
    thoi_luong_phut INT NULL,
    trang_thai VARCHAR(30) NOT NULL DEFAULT 'CHUA_THUC_HIEN',
    ghi_nhan TEXT NULL,
    bat_dau DATETIME NULL,
    ket_thuc DATETIME NULL,
    tao_boi INT NOT NULL,
    cap_nhat_boi INT NOT NULL,
    ngay_tao DATETIME NOT NULL,
    ngay_cap_nhat DATETIME NOT NULL,
    phien_ban BIGINT NOT NULL DEFAULT 0,
    PRIMARY KEY (nghi_su_id),
    UNIQUE KEY uk_nghi_su_thu_tu (cuoc_hop_id, thu_tu),
    KEY idx_nghi_su_trang_thai (cuoc_hop_id, trang_thai),
    CONSTRAINT fk_nghi_su_cuoc_hop FOREIGN KEY (cuoc_hop_id) REFERENCES cuoc_hop(cuoc_hop_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
