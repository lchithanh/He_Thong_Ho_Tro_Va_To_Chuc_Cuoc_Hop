-- MySQL 8.4. Back up first. Run ONCE on the selected eMeeting schema with BE stopped.
-- Stop if this returns any rows. Never merge guest identities automatically.
SELECT LOWER(TRIM(email)),COUNT(*) FROM khach_moi WHERE email IS NOT NULL
GROUP BY LOWER(TRIM(email)) HAVING COUNT(*)>1;
ALTER TABLE khach_moi
 ADD UNIQUE KEY uk_khach_email_chuan ((LOWER(TRIM(email)))),
 ADD COLUMN mk_khach VARCHAR(100) NULL,
 ADD COLUMN han_mk_tam DATETIME NULL,
 ADD COLUMN sai_mk INT NOT NULL DEFAULT 0,
 ADD COLUMN khoa_den DATETIME NULL,
 ADD COLUMN phien_khach CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL,
 ADD COLUMN han_phien_khach DATETIME NULL,
 ADD UNIQUE KEY uk_phien_khach(phien_khach);
ALTER TABLE khach_moi_cuoc_hop
 ADD COLUMN loai_khach VARCHAR(24) NOT NULL DEFAULT 'THONG_THUONG',
 ADD COLUMN nhan_doi_lich BOOLEAN NOT NULL DEFAULT FALSE;
