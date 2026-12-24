package com.example.demo.repository;

import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class TaiKhoanKhachRepository {
    private final JdbcClient db;

    public record Credential(
            int id,
            String password,
            LocalDateTime temporary,
            LocalDateTime locked) {
    }

    public Optional<Credential> lock(String email) {
        return db
                .sql("""
            SELECT khach_moi_id,mk_khach,han_mk_tam,khoa_den FROM khach_moi
            WHERE LOWER(TRIM(email))=? AND trang_thai='HOAT_DONG' FOR UPDATE
            """)
                .param(email.strip().toLowerCase(Locale.ROOT))
                .query(
                        (r, i) -> new Credential(
                                r.getInt(1),
                                r.getString(2),
                                r.getObject(3, LocalDateTime.class),
                                r.getObject(4, LocalDateTime.class)))
                .optional();
    }

    public void capTam(String encoded, int id) {
        db.sql("""
            UPDATE khach_moi SET mk_khach=?,han_mk_tam=DATE_ADD(NOW(),INTERVAL 24 HOUR),
            sai_mk=0,khoa_den=NULL,phien_khach=NULL,han_phien_khach=NULL WHERE khach_moi_id=?
            """).params(encoded, id).update();
    }

    public void sai(int id) {
        db.sql("""
                UPDATE khach_moi SET khoa_den=IF(sai_mk>=4,DATE_ADD(NOW(),INTERVAL 15 MINUTE),NULL),
                sai_mk=MOD(sai_mk+1,5) WHERE khach_moi_id=?
                """).param(id).update();
    }

    public void doi(String encoded, int id) {
        db
                .sql("UPDATE khach_moi SET mk_khach=?,han_mk_tam=NULL WHERE khach_moi_id=?")
                .params(encoded, id)
                .update();
    }

    public void taoPhien(String digest, int id) {
        db.sql("""
            UPDATE khach_moi SET sai_mk=0,khoa_den=NULL,phien_khach=?,
            han_phien_khach=DATE_ADD(NOW(),INTERVAL 1 HOUR) WHERE khach_moi_id=?
            """).params(digest, id).update();
    }

    public Optional<Integer> chuPhien(String digest) {
        return db.sql("""
            SELECT khach_moi_id FROM khach_moi WHERE phien_khach=? AND han_phien_khach>NOW()
            AND trang_thai='HOAT_DONG' AND han_mk_tam IS NULL
            """).param(digest).query(Integer.class).optional();
    }

    public void xoa(String digest) {
        db
                .sql(
                        "UPDATE khach_moi SET phien_khach=NULL,han_phien_khach=NULL WHERE phien_khach=?")
                .param(digest)
                .update();
    }
}
