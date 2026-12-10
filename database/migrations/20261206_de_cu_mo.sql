-- Run once, with BE stopped and a database backup. Requires 20261206_bau_chon_dieu_kien.sql.
-- Historical ballot rows remain untouched; new tables use independent candidate identity.
ALTER TABLE cuoc_bau ADD COLUMN cho_de_cu BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN trang_thai_de_cu VARCHAR(20) NOT NULL DEFAULT 'DA_CHOT',
    ADD COLUMN gioi_han_de_cu INT NOT NULL DEFAULT 1,
    ADD COLUMN kieu_de_cu VARCHAR(10) NOT NULL DEFAULT 'BOTH',
    ADD COLUMN ly_do_huy_de_cu VARCHAR(500);

CREATE TABLE ung_vien_bau (
    ung_vien_id INT AUTO_INCREMENT PRIMARY KEY,
    cuoc_bau_id INT NOT NULL,
    nguoi_dung_id INT NULL,
    ho_ten VARCHAR(255) NOT NULL,
    don_vi VARCHAR(255) NOT NULL DEFAULT '',
    chuc_vu VARCHAR(255) NOT NULL DEFAULT '',
    trang_thai VARCHAR(20) NOT NULL DEFAULT 'CHO_DUYET',
    ly_do VARCHAR(500),
    UNIQUE (cuoc_bau_id, nguoi_dung_id),
    FOREIGN KEY (cuoc_bau_id) REFERENCES cuoc_bau(cuoc_bau_id),
    FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung(nguoi_dung_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE cu_tri_de_cu (
    cuoc_bau_id INT NOT NULL, nguoi_dung_id INT NOT NULL,
    PRIMARY KEY (cuoc_bau_id, nguoi_dung_id),
    FOREIGN KEY (cuoc_bau_id) REFERENCES cuoc_bau(cuoc_bau_id),
    FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung(nguoi_dung_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE de_cu_ung_vien (
    ung_vien_id INT NOT NULL, nguoi_de_cu_id INT NOT NULL,
    thoi_gian DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (ung_vien_id, nguoi_de_cu_id),
    FOREIGN KEY (ung_vien_id) REFERENCES ung_vien_bau(ung_vien_id),
    FOREIGN KEY (nguoi_de_cu_id) REFERENCES nguoi_dung(nguoi_dung_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE ung_vien_vong_bau_v2 (
    vong_bau_id INT NOT NULL, ung_vien_id INT NOT NULL,
    ho_ten VARCHAR(255) NOT NULL, so_luot_chon INT, ket_qua VARCHAR(20),
    PRIMARY KEY (vong_bau_id, ung_vien_id),
    FOREIGN KEY (vong_bau_id) REFERENCES vong_bau(vong_bau_id),
    FOREIGN KEY (ung_vien_id) REFERENCES ung_vien_bau(ung_vien_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE lua_chon_phieu_bau_v2 (
    vong_bau_id INT NOT NULL, nguoi_bo_phieu_id INT NOT NULL, ung_vien_id INT NOT NULL,
    PRIMARY KEY (vong_bau_id, nguoi_bo_phieu_id, ung_vien_id),
    FOREIGN KEY (vong_bau_id, nguoi_bo_phieu_id) REFERENCES phieu_bau(vong_bau_id, nguoi_bo_phieu_id),
    FOREIGN KEY (vong_bau_id, ung_vien_id) REFERENCES ung_vien_vong_bau_v2(vong_bau_id, ung_vien_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO ung_vien_bau (cuoc_bau_id, nguoi_dung_id, ho_ten, trang_thai)
SELECT v.cuoc_bau_id, u.nguoi_dung_id, MAX(u.ho_ten), 'DA_DUYET'
FROM ung_vien_vong_bau u JOIN vong_bau v ON v.vong_bau_id=u.vong_bau_id
GROUP BY v.cuoc_bau_id,u.nguoi_dung_id;

INSERT INTO ung_vien_vong_bau_v2 (vong_bau_id,ung_vien_id,ho_ten,so_luot_chon,ket_qua)
SELECT u.vong_bau_id,c.ung_vien_id,u.ho_ten,u.so_luot_chon,u.ket_qua
FROM ung_vien_vong_bau u JOIN vong_bau v ON v.vong_bau_id=u.vong_bau_id
JOIN ung_vien_bau c ON c.cuoc_bau_id=v.cuoc_bau_id AND c.nguoi_dung_id=u.nguoi_dung_id;

INSERT INTO lua_chon_phieu_bau_v2 (vong_bau_id,nguoi_bo_phieu_id,ung_vien_id)
SELECT l.vong_bau_id,l.nguoi_bo_phieu_id,c.ung_vien_id
FROM lua_chon_phieu_bau l JOIN vong_bau v ON v.vong_bau_id=l.vong_bau_id
JOIN ung_vien_bau c ON c.cuoc_bau_id=v.cuoc_bau_id AND c.nguoi_dung_id=l.ung_vien_id;
