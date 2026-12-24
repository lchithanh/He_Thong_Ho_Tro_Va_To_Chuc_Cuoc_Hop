package com.example.demo.repository;

import com.example.demo.entity.LichHop;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

public interface GoiYLichHopRepository extends Repository<LichHop, Integer> {

    interface LichBan {
        Integer getId();

        LocalDateTime getBatDau();

        LocalDateTime getKetThuc();
    }

    // Dùng chung quy tắc thành phần khi đếm người và khi tìm lịch bận.
    String THANH_VIEN_DU_KIEN = """
            FROM nguoi_dung nd JOIN cuoc_hop ch ON (
                ch.nguoi_chu_tri_id = nd.nguoi_dung_id OR ch.thu_ky_cuoc_hop_id = nd.nguoi_dung_id
                OR EXISTS (SELECT 1 FROM thanh_vien_cuoc_hop tv
                    WHERE tv.cuoc_hop_id = ch.cuoc_hop_id AND tv.nguoi_dung_id = nd.nguoi_dung_id
                    AND tv.trang_thai_moi IN ('DA_XAC_NHAN', 'CHO_PHAN_HOI'))
                OR EXISTS (SELECT 1 FROM thanh_phan_de_xuat tp
                    WHERE tp.de_xuat_id = ch.de_xuat_id AND tp.nguoi_dung_id = nd.nguoi_dung_id
                    AND NOT EXISTS (SELECT 1 FROM thanh_vien_cuoc_hop tv0
                        WHERE tv0.cuoc_hop_id = ch.cuoc_hop_id AND tv0.nguoi_dung_id = nd.nguoi_dung_id)))
            """;

    @Query(value = "SELECT DISTINCT nd.nguoi_dung_id " + THANH_VIEN_DU_KIEN
            + "WHERE ch.cuoc_hop_id = :hop", nativeQuery = true)
    List<Integer> layThanhVienDuKien(@Param("hop") Integer hop);

    @Query("""
            SELECT COUNT(k) FROM KhachMoiCuocHop k
            WHERE k.cuocHop.cuocHopId = :hop AND k.trangThaiMoi NOT IN ('TU_CHOI', 'DA_HUY')
            """)
    int demKhachMoiDuKien(@Param("hop") Integer hop);

    default List<LichBan> layLichBanThanhVien(
            Integer hop, List<Integer> thanhVien, LocalDateTime dau, LocalDateTime cuoi) {
        return thanhVien.isEmpty() ? List.of() : timLichBanThanhVien(hop, thanhVien, dau, cuoi);
    }

    @Query(value = """
            SELECT DISTINCT nd.nguoi_dung_id AS id, l.thoi_gian_bat_dau AS batDau,
                   l.thoi_gian_ket_thuc AS ketThuc
            """ + THANH_VIEN_DU_KIEN + """
            JOIN lich_hop l ON l.cuoc_hop_id = ch.cuoc_hop_id
            WHERE nd.nguoi_dung_id IN (:nguoi) AND ch.cuoc_hop_id <> :hop
              AND ch.trang_thai NOT IN ('DA_HUY','DA_KET_THUC')
              AND l.trang_thai = 'DA_XAC_NHAN'
              AND l.thoi_gian_bat_dau < :cuoi AND l.thoi_gian_ket_thuc > :dau
            """, nativeQuery = true)
    List<LichBan> timLichBanThanhVien(
            @Param("hop") Integer hop,
            @Param("nguoi") List<Integer> thanhVien,
            @Param("dau") LocalDateTime dau,
            @Param("cuoi") LocalDateTime cuoi);

    @Query("""
            SELECT l.phongHop.phongHopId AS id, l.thoiGianBatDau AS batDau,
                   l.thoiGianKetThuc AS ketThuc
            FROM LichHop l
            WHERE l.phongHop IS NOT NULL AND l.lichHopId <> :lichCu
              AND l.trangThai = 'DA_XAC_NHAN'
              AND l.thoiGianBatDau < :cuoi AND l.thoiGianKetThuc > :dau
            """)
    List<LichBan> layLichBanPhong(
            @Param("lichCu") int lichDangDungId,
            @Param("dau") LocalDateTime dau,
            @Param("cuoi") LocalDateTime cuoi);
}
