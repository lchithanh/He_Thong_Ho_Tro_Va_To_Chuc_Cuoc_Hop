-- AI phase 2: additive migration for quan_ly_cuoc_hop_v2.
-- Existing ket_qua_xu_ly_ai remains the analysis/job history.
CREATE TABLE IF NOT EXISTS ai_ghi_am_cuoc_hop (
  ghi_am_id INT NOT NULL AUTO_INCREMENT,
  cuoc_hop_id INT NOT NULL,
  nguoi_tao_id INT NOT NULL,
  ten_file VARCHAR(255) NOT NULL,
  khoa_luu_tru VARCHAR(255) NOT NULL,
  mime_type VARCHAR(80) NOT NULL,
  dung_luong_byte BIGINT NOT NULL,
  thoi_luong_ms BIGINT NULL,
  dong_y_gui_ai_luc DATETIME NULL,
  ngay_tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (ghi_am_id),
  UNIQUE KEY uk_ai_ghi_am_storage (khoa_luu_tru),
  KEY idx_ai_ghi_am_hop (cuoc_hop_id, ngay_tao),
  CONSTRAINT fk_ai_ga_hop FOREIGN KEY (cuoc_hop_id) REFERENCES cuoc_hop(cuoc_hop_id),
  CONSTRAINT fk_ai_ga_user FOREIGN KEY (nguoi_tao_id) REFERENCES nguoi_dung(nguoi_dung_id),
  CONSTRAINT ck_ai_ga_size CHECK (dung_luong_byte > 0),
  CONSTRAINT ck_ai_ga_duration CHECK (thoi_luong_ms IS NULL OR thoi_luong_ms >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ai_phien_am_cuoc_hop (
  phien_am_id INT NOT NULL AUTO_INCREMENT,
  ghi_am_id INT NOT NULL,
  nguoi_yeu_cau_id INT NOT NULL,
  model VARCHAR(100) NOT NULL,
  noi_dung_goc LONGTEXT NOT NULL,
  noi_dung_hieu_chinh LONGTEXT NULL,
  phien_ban INT NOT NULL DEFAULT 1,
  nguoi_hieu_chinh_id INT NULL,
  ngay_hieu_chinh DATETIME NULL,
  prompt_tokens INT NULL,
  output_tokens INT NULL,
  total_tokens INT NULL,
  ngay_tao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (phien_am_id),
  KEY idx_ai_pa_ghi_am (ghi_am_id, ngay_tao),
  CONSTRAINT fk_ai_pa_ga FOREIGN KEY (ghi_am_id) REFERENCES ai_ghi_am_cuoc_hop(ghi_am_id),
  CONSTRAINT fk_ai_pa_user FOREIGN KEY (nguoi_yeu_cau_id) REFERENCES nguoi_dung(nguoi_dung_id),
  CONSTRAINT fk_ai_pa_editor FOREIGN KEY (nguoi_hieu_chinh_id) REFERENCES nguoi_dung(nguoi_dung_id),
  CONSTRAINT ck_ai_pa_version CHECK (phien_ban > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
