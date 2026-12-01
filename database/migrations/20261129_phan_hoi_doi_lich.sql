-- MySQL 8. Chạy trước bản cập nhật dữ liệu phản hồi ngày 20261130.
CREATE TABLE IF NOT EXISTS phan_hoi_doi_lich (
    lich_hop_id INT NOT NULL,
    nguoi_dung_id INT NOT NULL,
    dong_y BOOLEAN NULL,
    thoi_gian_phan_hoi DATETIME NULL,
    PRIMARY KEY (lich_hop_id, nguoi_dung_id),
    KEY idx_phan_hoi_doi_lich_nguoi (nguoi_dung_id, lich_hop_id),
    FOREIGN KEY (lich_hop_id) REFERENCES lich_hop(lich_hop_id) ON DELETE CASCADE,
    FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung(nguoi_dung_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS phan_hoi_doi_lich_khach (
    lich_hop_id INT NOT NULL,
    khach_moi_cuoc_hop_id INT NOT NULL,
    dong_y BOOLEAN NULL,
    thoi_gian_phan_hoi DATETIME NULL,
    PRIMARY KEY (lich_hop_id, khach_moi_cuoc_hop_id),
    FOREIGN KEY (lich_hop_id) REFERENCES lich_hop(lich_hop_id) ON DELETE CASCADE,
    FOREIGN KEY (khach_moi_cuoc_hop_id)
        REFERENCES khach_moi_cuoc_hop(khach_moi_cuoc_hop_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
