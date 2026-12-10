CREATE TABLE IF NOT EXISTS nhac_hop_da_gui (
    cuoc_hop_id INT NOT NULL,
    nguoi_dung_id INT NOT NULL,
    moc_hop DATETIME NOT NULL,
    moc_ngay INT NOT NULL,
    loai VARCHAR(40) NOT NULL,
    PRIMARY KEY (cuoc_hop_id, nguoi_dung_id, moc_hop, moc_ngay, loai),
    FOREIGN KEY (cuoc_hop_id) REFERENCES cuoc_hop(cuoc_hop_id),
    FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung(nguoi_dung_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
