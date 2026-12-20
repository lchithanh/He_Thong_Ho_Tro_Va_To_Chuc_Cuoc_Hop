package com.example.demo.service;

import java.sql.Types;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.dto.request.NoiDungThuMoi;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.dto.response.KhachNgoaiCuocHopResponses.ThuMoiCongBo;
import com.example.demo.dto.response.KhachNgoaiCuocHopResponses.TepCongBo;
import lombok.RequiredArgsConstructor;

/** Persistence of invitation content and attachments within the guest invitation. */
@Service
@RequiredArgsConstructor
public class NoiDungLoiMoiKhachService {
    private final JdbcClient jdbc;

    TepCongBo taiGiayMoi(KhachMoiCuocHop loiMoi) {
        return jdbc.sql("""
                SELECT kieu_tep_loi_moi AS kieu_tep, noi_dung_tep_loi_moi AS noi_dung FROM khach_moi_cuoc_hop
                WHERE khach_moi_cuoc_hop_id = ? AND noi_dung_tep_loi_moi IS NOT NULL
                """).param(loiMoi.getKhachMoiCuocHopId()).query(TepCongBo.class).optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tệp giấy mời"));
    }

    ThuMoiCongBo thuMoi(KhachMoiCuocHop loiMoi) {
        return jdbc.sql("""
                SELECT tieu_de_loi_moi AS tieu_de, noi_dung_loi_moi AS noi_dung, ten_tep_loi_moi AS ten_tep, kieu_tep_loi_moi AS kieu_tep FROM khach_moi_cuoc_hop WHERE khach_moi_cuoc_hop_id = ? AND tieu_de_loi_moi IS NOT NULL
                """).param(loiMoi.getKhachMoiCuocHopId()).query(ThuMoiCongBo.class).optional().orElse(null);
    }

    void luuNoiDungThuMoi(KhachMoiCuocHop loiMoi, String tieuDe, NoiDungThuMoi thuMoi, TepThuMoi tep) {
        jdbc.sql("""
                UPDATE khach_moi_cuoc_hop SET tieu_de_loi_moi = :tieuDe, noi_dung_loi_moi = :noiDung,
                    ten_tep_loi_moi = :ten, kieu_tep_loi_moi = :kieu, noi_dung_tep_loi_moi = :tep
                WHERE khach_moi_cuoc_hop_id = :id
                """).param("id", loiMoi.getKhachMoiCuocHopId()).param("tieuDe", tieuDe)
                .param("noiDung", thuMoi.noiDung() == null || thuMoi.noiDung().isBlank()
                        ? "Trân trọng kính mời bạn tham dự cuộc họp." : thuMoi.noiDung().strip())
                .param("ten", tep == null ? null : tep.tenTep(), Types.VARCHAR)
                .param("kieu", tep == null ? null : tep.kieuTep(), Types.VARCHAR)
                .param("tep", tep == null ? null : tep.noiDung(), Types.BLOB).update();
    }

}
