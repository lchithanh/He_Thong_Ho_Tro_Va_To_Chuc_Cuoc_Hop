-- MySQL 8.0.21+. Dừng ứng dụng và sao lưu DB trước khi chạy.
-- Chỉ chạy một lần trước khi khởi động Backend mới. Chạy lại không ghi đè các quyền đã có.
USE quan_ly_cuoc_hop_v2;

CREATE TABLE IF NOT EXISTS phan_phoi_ho_so (
    phan_phoi_id BIGINT NOT NULL AUTO_INCREMENT,
    cuoc_hop_id INT NOT NULL,
    nguoi_dung_id INT NULL,
    khach_moi_cuoc_hop_id INT NULL,
    loai_van_ban VARCHAR(20) NOT NULL,
    phien_ban INT NOT NULL,
    trang_thai VARCHAR(20) NOT NULL,
    ngay_cap DATETIME(6) NULL,
    ngay_thu_hoi DATETIME(6) NULL,
    trang_thai_email VARCHAR(20) NOT NULL DEFAULT 'KHONG_GUI',
    dot_gui_email VARCHAR(36) NULL,
    PRIMARY KEY (phan_phoi_id),
    -- Hai khóa duy nhất vì mỗi bản ghi chỉ mang một loại người nhận.
    UNIQUE KEY uk_pp_noi_bo (cuoc_hop_id, loai_van_ban, phien_ban, nguoi_dung_id),
    UNIQUE KEY uk_pp_khach (cuoc_hop_id, loai_van_ban, phien_ban, khach_moi_cuoc_hop_id),
    KEY ix_pp_khach (cuoc_hop_id, khach_moi_cuoc_hop_id, trang_thai),
    KEY ix_pp_dot_gui (cuoc_hop_id, dot_gui_email),
    CONSTRAINT fk_pp_hop FOREIGN KEY (cuoc_hop_id) REFERENCES cuoc_hop(cuoc_hop_id) ON DELETE CASCADE,
    CONSTRAINT fk_pp_noi_bo FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung(nguoi_dung_id) ON DELETE CASCADE,
    CONSTRAINT fk_pp_khach FOREIGN KEY (khach_moi_cuoc_hop_id)
        REFERENCES khach_moi_cuoc_hop(khach_moi_cuoc_hop_id) ON DELETE CASCADE,
    CONSTRAINT ck_pp_nguoi_nhan CHECK (
        (nguoi_dung_id IS NOT NULL AND khach_moi_cuoc_hop_id IS NULL)
        OR (nguoi_dung_id IS NULL AND khach_moi_cuoc_hop_id IS NOT NULL)),
    CONSTRAINT ck_pp_loai CHECK (loai_van_ban IN ('bien-ban', 'ket-luan')),
    CONSTRAINT ck_pp_ban CHECK (phien_ban > 0),
    CONSTRAINT ck_pp_trang_thai CHECK (trang_thai IN ('DA_CAP', 'DA_THU_HOI', 'HET_HIEU_LUC')),
    CONSTRAINT ck_pp_email CHECK (trang_thai_email IN ('KHONG_GUI', 'DANG_GUI', 'DA_GUI', 'LOI'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Đọc từng phiên bản trong lịch sử cũ. Không sửa/xóa JSON gốc.
-- Chuẩn hóa collation của chuỗi dùng trong migration, kể cả khi bảng cũ
-- hoặc bảng phân phối đã tạo trước đó dùng utf8mb4_0900_ai_ci.
DROP TEMPORARY TABLE IF EXISTS tmp_pp_van_ban;
CREATE TEMPORARY TABLE tmp_pp_van_ban AS
SELECT goc.cuoc_hop_id,
       CONVERT(goc.loai_van_ban USING utf8mb4) COLLATE utf8mb4_unicode_ci AS loai_van_ban,
       goc.trang_thai, lan.phien_ban,
       CONVERT(lan.thao_tac USING utf8mb4) COLLATE utf8mb4_unicode_ci AS thao_tac,
       MAX(lan.phien_ban) OVER (PARTITION BY goc.cuoc_hop_id, goc.loai_van_ban) AS ban_moi_nhat,
       JSON_EXTRACT(goc.lich_su, CONCAT('$[', lan.stt - 1, ']')) AS du_lieu
FROM (
    SELECT cuoc_hop_id, 'bien-ban' AS loai_van_ban,
           CONVERT(trang_thai USING utf8mb4) COLLATE utf8mb4_unicode_ci AS trang_thai,
           CONVERT(IF(JSON_VALID(lich_su_sau_phat_hanh), lich_su_sau_phat_hanh, '[]')
                   USING utf8mb4) COLLATE utf8mb4_unicode_ci AS lich_su
    FROM bien_ban_cuoc_hop
    UNION ALL
    SELECT cuoc_hop_id, 'ket-luan',
           CONVERT(trang_thai USING utf8mb4) COLLATE utf8mb4_unicode_ci,
           CONVERT(IF(JSON_VALID(lich_su_sau_phat_hanh), lich_su_sau_phat_hanh, '[]')
                   USING utf8mb4) COLLATE utf8mb4_unicode_ci
    FROM ket_luan_cuoc_hop
) goc
CROSS JOIN JSON_TABLE(goc.lich_su, '$[*]' COLUMNS (
    stt FOR ORDINALITY,
    phien_ban INT PATH '$.phienBan',
    thao_tac VARCHAR(30) PATH '$.thaoTac'
)) lan
WHERE lan.phien_ban > 0;

START TRANSACTION;

-- 1. Quyền nội bộ: nguoiNhan là danh sách cấp quyền thực tế của phiên bản.
INSERT INTO phan_phoi_ho_so (cuoc_hop_id, nguoi_dung_id, loai_van_ban, phien_ban,
    trang_thai, ngay_cap, trang_thai_email)
SELECT vb.cuoc_hop_id, nd.nguoi_dung_id, vb.loai_van_ban, vb.phien_ban,
       IF(vb.phien_ban = vb.ban_moi_nhat AND vb.trang_thai = 'DA_PHAT_HANH'
          AND COALESCE(vb.thao_tac, '') <> 'THU_HOI', 'DA_CAP', 'HET_HIEU_LUC'),
       CAST(REPLACE(LEFT(NULLIF(JSON_UNQUOTE(JSON_EXTRACT(vb.du_lieu,
           CONCAT('$.phanPhoi."tv-', nd.nguoi_dung_id, '".ngayCap'))), 'null'), 19), 'T', ' ') AS DATETIME),
       CASE
           WHEN JSON_UNQUOTE(JSON_EXTRACT(vb.du_lieu,
           CONCAT('$.phanPhoi."tv-', nd.nguoi_dung_id, '".email'))) = 'DA_GUI' THEN 'DA_GUI'
           WHEN JSON_UNQUOTE(JSON_EXTRACT(vb.du_lieu,
           CONCAT('$.phanPhoi."tv-', nd.nguoi_dung_id, '".email'))) IN ('LOI', 'DANG_GUI') THEN 'LOI'
           ELSE 'KHONG_GUI'
       END
FROM tmp_pp_van_ban vb
CROSS JOIN JSON_TABLE(
    CASE WHEN JSON_TYPE(JSON_EXTRACT(vb.du_lieu, '$.nguoiNhan')) = 'ARRAY'
         THEN JSON_EXTRACT(vb.du_lieu, '$.nguoiNhan') ELSE JSON_ARRAY() END,
    '$[*]' COLUMNS (nguoi_dung_id INT PATH '$')
) nhan
JOIN nguoi_dung nd ON nd.nguoi_dung_id = nhan.nguoi_dung_id
WHERE NOT EXISTS (
    SELECT 1 FROM phan_phoi_ho_so pp
    WHERE pp.cuoc_hop_id = vb.cuoc_hop_id
        AND CONVERT(pp.loai_van_ban USING utf8mb4) COLLATE utf8mb4_unicode_ci
            = CONVERT(vb.loai_van_ban USING utf8mb4) COLLATE utf8mb4_unicode_ci
        AND pp.phien_ban = vb.phien_ban AND pp.nguoi_dung_id = nd.nguoi_dung_id
);

-- 2. Quyền khách: pdf trong tuong_tac_khach là nguồn quyền thực tế cũ.
-- Metadata email lấy từ lịch sử đúng phiên bản, nếu có.
INSERT INTO phan_phoi_ho_so (cuoc_hop_id, khach_moi_cuoc_hop_id, loai_van_ban, phien_ban,
    trang_thai, ngay_cap, trang_thai_email)
SELECT km.cuoc_hop_id, km.khach_moi_cuoc_hop_id, vb.loai_van_ban, vb.phien_ban,
       IF(vb.phien_ban = vb.ban_moi_nhat AND vb.trang_thai = 'DA_PHAT_HANH'
          AND COALESCE(vb.thao_tac, '') <> 'THU_HOI', 'DA_CAP', 'HET_HIEU_LUC'),
       CAST(REPLACE(LEFT(NULLIF(JSON_UNQUOTE(JSON_EXTRACT(vb.du_lieu,
           CONCAT('$.phanPhoi."kh-', km.khach_moi_cuoc_hop_id, '".ngayCap'))), 'null'), 19), 'T', ' ') AS DATETIME),
       CASE
           WHEN JSON_UNQUOTE(JSON_EXTRACT(vb.du_lieu,
           CONCAT('$.phanPhoi."kh-', km.khach_moi_cuoc_hop_id, '".email'))) = 'DA_GUI' THEN 'DA_GUI'
           WHEN JSON_UNQUOTE(JSON_EXTRACT(vb.du_lieu,
           CONCAT('$.phanPhoi."kh-', km.khach_moi_cuoc_hop_id, '".email'))) IN ('LOI', 'DANG_GUI') THEN 'LOI'
           ELSE 'KHONG_GUI'
       END
FROM khach_moi_cuoc_hop km
JOIN tmp_pp_van_ban vb ON vb.cuoc_hop_id = km.cuoc_hop_id
    AND vb.phien_ban = CAST(NULLIF(JSON_UNQUOTE(JSON_EXTRACT(
        CASE WHEN JSON_VALID(km.tuong_tac_khach) THEN km.tuong_tac_khach ELSE '{}' END,
        CONCAT('$.pdf."', vb.loai_van_ban, '"'))), 'null') AS UNSIGNED)
WHERE NOT EXISTS (
    SELECT 1 FROM phan_phoi_ho_so pp
    WHERE pp.cuoc_hop_id = vb.cuoc_hop_id
        AND CONVERT(pp.loai_van_ban USING utf8mb4) COLLATE utf8mb4_unicode_ci
            = CONVERT(vb.loai_van_ban USING utf8mb4) COLLATE utf8mb4_unicode_ci
        AND pp.phien_ban = vb.phien_ban AND pp.khach_moi_cuoc_hop_id = km.khach_moi_cuoc_hop_id
);

-- 3. Các bản khách đã nhận trước đây có metadata lịch sử.
-- Chỉ khôi phục trạng thái hết hiệu lực, tuyệt đối không tạo thêm quyền xem hiện hành.
INSERT INTO phan_phoi_ho_so (cuoc_hop_id, khach_moi_cuoc_hop_id, loai_van_ban, phien_ban,
    trang_thai, ngay_cap, trang_thai_email)
SELECT vb.cuoc_hop_id, km.khach_moi_cuoc_hop_id, vb.loai_van_ban, vb.phien_ban,
       'HET_HIEU_LUC',
       CAST(REPLACE(LEFT(NULLIF(JSON_UNQUOTE(JSON_EXTRACT(vb.du_lieu,
           CONCAT('$.phanPhoi."', nhan.ma, '".ngayCap'))), 'null'), 19), 'T', ' ') AS DATETIME),
       CASE
           WHEN JSON_UNQUOTE(JSON_EXTRACT(vb.du_lieu, CONCAT('$.phanPhoi."', nhan.ma, '".email'))) = 'DA_GUI' THEN 'DA_GUI'
           WHEN JSON_UNQUOTE(JSON_EXTRACT(vb.du_lieu, CONCAT('$.phanPhoi."', nhan.ma, '".email'))) IN ('LOI', 'DANG_GUI') THEN 'LOI'
           ELSE 'KHONG_GUI'
       END
FROM tmp_pp_van_ban vb
CROSS JOIN JSON_TABLE(
    COALESCE(JSON_KEYS(JSON_EXTRACT(vb.du_lieu, '$.phanPhoi')), JSON_ARRAY()),
    '$[*]' COLUMNS (ma VARCHAR(40) PATH '$')
) nhan
JOIN khach_moi_cuoc_hop km ON km.cuoc_hop_id = vb.cuoc_hop_id
    AND CONVERT(nhan.ma USING utf8mb4) COLLATE utf8mb4_unicode_ci
        = CONVERT(CONCAT('kh-', km.khach_moi_cuoc_hop_id) USING utf8mb4) COLLATE utf8mb4_unicode_ci
WHERE vb.phien_ban < vb.ban_moi_nhat
AND NOT EXISTS (
    SELECT 1 FROM phan_phoi_ho_so pp
    WHERE pp.cuoc_hop_id = vb.cuoc_hop_id
        AND CONVERT(pp.loai_van_ban USING utf8mb4) COLLATE utf8mb4_unicode_ci
            = CONVERT(vb.loai_van_ban USING utf8mb4) COLLATE utf8mb4_unicode_ci
        AND pp.phien_ban = vb.phien_ban AND pp.khach_moi_cuoc_hop_id = km.khach_moi_cuoc_hop_id
);

COMMIT;
DROP TEMPORARY TABLE tmp_pp_van_ban;

-- Kết quả để đối chiếu trước khi khởi động Backend.
SELECT loai_van_ban, trang_thai, COUNT(*) AS so_quyen
FROM phan_phoi_ho_so GROUP BY loai_van_ban, trang_thai;
