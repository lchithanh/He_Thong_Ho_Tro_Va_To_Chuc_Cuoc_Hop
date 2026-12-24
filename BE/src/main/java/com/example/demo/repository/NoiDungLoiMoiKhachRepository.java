package com.example.demo.repository;

import com.example.demo.dto.response.KhachNgoaiCuocHopResponses.TepCongBo;
import com.example.demo.dto.response.KhachNgoaiCuocHopResponses.ThuMoiCongBo;
import java.sql.Types;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class NoiDungLoiMoiKhachRepository {
    private final JdbcClient jdbc;

    public Optional<TepCongBo> taiGiayMoi(Integer khachMoiCuocHopId) {
        return jdbc.sql("""
                SELECT kieu_tep_loi_moi AS kieu_tep, noi_dung_tep_loi_moi AS noi_dung FROM khach_moi_cuoc_hop
                WHERE khach_moi_cuoc_hop_id = ? AND noi_dung_tep_loi_moi IS NOT NULL
                """).param(khachMoiCuocHopId).query(TepCongBo.class).optional();
    }

    public Optional<ThuMoiCongBo> thuMoi(Integer khachMoiCuocHopId) {
        return jdbc.sql("""
                SELECT tieu_de_loi_moi AS tieu_de, noi_dung_loi_moi AS noi_dung, ten_tep_loi_moi AS ten_tep, kieu_tep_loi_moi AS kieu_tep FROM khach_moi_cuoc_hop WHERE khach_moi_cuoc_hop_id = ? AND tieu_de_loi_moi IS NOT NULL
                """).param(khachMoiCuocHopId).query(ThuMoiCongBo.class).optional();
    }

    public int luuNoiDungThuMoi(
            Integer khachMoiCuocHopId,
            String tieuDe,
            String noiDung,
            String tenTep,
            String kieuTep,
            byte[] noiDungTep) {
        return jdbc
                .sql("""
                UPDATE khach_moi_cuoc_hop SET tieu_de_loi_moi = :tieuDe, noi_dung_loi_moi = :noiDung,
                    ten_tep_loi_moi = :ten, kieu_tep_loi_moi = :kieu, noi_dung_tep_loi_moi = :tep
                WHERE khach_moi_cuoc_hop_id = :id
                """)
                .param("id", khachMoiCuocHopId)
                .param("tieuDe", tieuDe)
                .param("noiDung", noiDung)
                .param("ten", tenTep, Types.VARCHAR)
                .param("kieu", kieuTep, Types.VARCHAR)
                .param("tep", noiDungTep, Types.BLOB)
                .update();
    }
}
