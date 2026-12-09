-- Áp dụng sau khi sao lưu cơ sở dữ liệu quan_ly_cuoc_hop_v2.
CREATE TABLE IF NOT EXISTS phien_ban_ket_luan (
  phien_ban_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  ket_luan_id INT NOT NULL,
  nguoi_sua_id INT NOT NULL,
  tieu_de VARCHAR(255) NOT NULL,
  noi_dung LONGTEXT,
  ngay_tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pbkl (ket_luan_id, phien_ban_id),
  CONSTRAINT fk_pbkl_kl FOREIGN KEY (ket_luan_id) REFERENCES ket_luan_cuoc_hop(ket_luan_id),
  CONSTRAINT fk_pbkl_nd FOREIGN KEY (nguoi_sua_id) REFERENCES nguoi_dung(nguoi_dung_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
