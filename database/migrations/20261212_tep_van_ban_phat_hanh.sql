-- Chạy trong CSDL eMeeting trước khi cập nhật ứng dụng. Không sửa tệp đính kèm cũ.
CREATE TABLE IF NOT EXISTS tep_van_ban_phat_hanh (
    cuoc_hop_id INT NOT NULL,
    loai VARCHAR(12) NOT NULL,
    van_ban_id INT NOT NULL,
    phien_ban INT NOT NULL,
    nguoi_tai_id INT NOT NULL,
    ngay_tai DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ten_tep VARCHAR(180) NOT NULL,
    sha256 CHAR(64) NOT NULL,
    noi_dung MEDIUMBLOB NOT NULL,
    PRIMARY KEY (cuoc_hop_id, loai, van_ban_id, phien_ban),
    FOREIGN KEY (cuoc_hop_id) REFERENCES cuoc_hop(cuoc_hop_id),
    FOREIGN KEY (nguoi_tai_id) REFERENCES nguoi_dung(nguoi_dung_id),
    CHECK (phien_ban > 0 AND loai IN ('bien-ban','ket-luan'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
