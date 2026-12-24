package com.example.demo.repository;

import com.example.demo.dto.request.BauChonRequests.CauHinhVong;
import com.example.demo.dto.response.BauChonResponses.UngVien;
import com.example.demo.dto.response.BauChonResponses.Vong;
import com.example.demo.entity.VongBau;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface VongBauRepository extends Repository<VongBau, Integer> {

    String CHON_VONG = """
            SELECT new com.example.demo.dto.response.BauChonResponses$Vong(
                v.vongBauId, v.cuocBau.cuocBauId, v.vongTruocId, v.soVong, v.soLuaChonMoiPhieu,
                v.soNguoiDuocChon, v.trangThai, v.kieuLuaChon, v.lyDoDung)
            FROM VongBau v
            """;

    @Query(CHON_VONG + "WHERE v.cuocBau.cuocBauId = :bau ORDER BY v.vongBauId")
    List<Vong> layCacVong(@Param("bau") Integer bau);

    @Query(CHON_VONG + """
            JOIN v.cuocBau b
            WHERE v.vongBauId = :vong AND b.cuocHop.cuocHopId = :hop
            """)
    Optional<Vong> timVong(@Param("vong") Integer vong, @Param("hop") Integer hop);

    @Query("""
            SELECT new com.example.demo.dto.request.BauChonRequests$CauHinhVong(
                c.soNguoiDuocChon, c.soLuaChonMoiPhieu, c.kieuLuaChon)
            FROM CauHinhVongBau c WHERE c.cuocBauId = :bau AND c.soVong = :so
            """)
    Optional<CauHinhVong> layCauHinh(@Param("bau") Integer bau, @Param("so") Integer so);

    @Query("""
            SELECT COUNT(c) FROM CauHinhVongBau c WHERE c.cuocBauId = :bau
            """)
    int demSoVong(@Param("bau") Integer bau);

    @Query("""
            SELECT new com.example.demo.dto.response.BauChonResponses$UngVien(
                u.ungVienId, u.hoTen, u.soLuotChon, u.ketQua)
            FROM UngVienVongBau u WHERE u.vongBauId = :vong
            ORDER BY u.soLuotChon DESC, u.hoTen, u.ungVienId
            """)
    List<UngVien> ungVien(@Param("vong") Integer vong);

    @Transactional
    @Modifying
    @Query("""
            UPDATE VongBau v SET v.trangThai = :trangThai WHERE v.vongBauId = :vong
            """)
    int capNhatTrangThai(@Param("trangThai") String trangThai, @Param("vong") Integer vong);
}
