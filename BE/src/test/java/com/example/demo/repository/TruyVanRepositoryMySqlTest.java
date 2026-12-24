package com.example.demo.repository;

import static org.junit.jupiter.api.Assertions.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@Transactional
@EnabledIfEnvironmentVariable(named = "EMEETING_MYSQL_TEST", matches = "true")
class TruyVanRepositoryMySqlTest {
    @Autowired JdbcTemplate db;
    @Autowired GoiYLichHopRepository goiY;
    @Autowired LichHopRepository lich;
    @Autowired DanhMucDeXuatRepository danhMuc;
    @Autowired NguoiDungRepository nguoi;
    @Autowired KetQuaXuLyAIRepository ai;

    private static final LocalDateTime DAU = LocalDateTime.of(2030, 1, 2, 8, 0);
    private static final LocalDateTime CUOI = DAU.plusHours(2);

    @BeforeEach
    void taoDuLieu() {
        assertEquals("emeeting_repository_test", db.queryForObject("SELECT DATABASE()", String.class));
        db.update("""
                INSERT INTO nguoi_dung (nguoi_dung_id, ho_ten, email, ten_dang_nhap, mat_khau_ma_hoa, trang_thai)
                VALUES (-1, 'An', 'a@example.invalid', 'test_a', 'test', 'HOAT_DONG'),
                       (-2, 'Binh', 'b@example.invalid', 'test_b', 'test', 'KHOA')
                """);
        db.update("""
                INSERT INTO cuoc_hop (cuoc_hop_id, tieu_de, nguoi_tao_id, nguoi_de_xuat_id,
                                     nguoi_chu_tri_id, buoc_xu_ly_hien_tai)
                VALUES (-1, 'A', -1, -1, -1, 'THU_KY_TO_CHUC'), (-2, 'B', -1, -1, -1, 'THU_KY_TO_CHUC')
                """);
        db.update("""
                INSERT INTO phong_hop (phong_hop_id, ten_phong_hop, trang_thai)
                VALUES (-1, 'Test A', 'SAN_SANG'), (-2, 'Test B', 'BAO_TRI')
                """);
    }

    @Test
    void locDanhMucVaUngVien() {
        db.update("INSERT INTO vai_tro (vai_tro_id, ma_vai_tro, ten_vai_tro) VALUES (-1, 'CAN_BO', 'Test')");
        db.update("INSERT INTO nguoi_dung_vai_tro (nguoi_dung_id, vai_tro_id) VALUES (-1, -1)");
        assertEquals("CAN_BO", danhMuc.layNhanSu().getFirst().capNhanSu());
        assertEquals(List.of(-1), danhMuc.layPhongHop().stream().map(p -> p.phongHopId()).toList());
        assertEquals(List.of(-1), nguoi.layNguoiHoatDong().stream().map(n -> n.nguoiDungId()).toList());
    }

    @Test
    void chiDemKhachConTrongKeHoach() {
        db.update("INSERT INTO khach_moi (khach_moi_id, ho_ten) VALUES (-1,'A'),(-2,'B'),(-3,'C'),(-4,'D')");
        db.update("""
                INSERT INTO khach_moi_cuoc_hop (khach_moi_id, cuoc_hop_id, trang_thai_moi)
                VALUES (-1,-1,'DONG_Y'),(-2,-1,'CHO_PHAN_HOI'),(-3,-1,'DA_HUY'),(-4,-1,'TU_CHOI')
                """);
        assertEquals(2, goiY.demKhachMoiDuKien(-1));
        assertEquals(0, goiY.demKhachMoiDuKien(-2));
    }

    @Test
    void locLichBanTheoNguoiPhongVaBienThoiGian() {
        db.update("""
                INSERT INTO lich_hop (lich_hop_id, cuoc_hop_id, phong_hop_id, nguoi_de_xuat_id,
                                      thoi_gian_bat_dau, thoi_gian_ket_thuc, trang_thai)
                VALUES (-10, -1, -1, -1, ?, ?, 'DA_XAC_NHAN')
                """, DAU, CUOI);
        assertEquals(List.of(-1), goiY.layThanhVienDuKien(-1));
        assertTrue(goiY.layLichBanThanhVien(-2, List.of(), DAU, CUOI).isEmpty());
        assertTrue(goiY.layLichBanThanhVien(-1, List.of(-1), DAU, CUOI).isEmpty());
        var ban = goiY.layLichBanThanhVien(-2, List.of(-1), DAU, CUOI).getFirst();
        assertEquals(-1, ban.getId());
        assertEquals(DAU, ban.getBatDau());
        assertEquals(CUOI, ban.getKetThuc());
        assertTrue(goiY.layLichBanPhong(-10, DAU, CUOI).isEmpty());
        assertTrue(goiY.layLichBanPhong(-1, CUOI, CUOI.plusHours(1)).isEmpty());
        var phong = goiY.layLichBanPhong(-1, DAU.minusHours(1), CUOI.plusHours(1)).getFirst();
        assertEquals(-1, phong.getId());
        assertEquals(DAU, phong.getBatDau());
        assertEquals(CUOI, phong.getKetThuc());
        assertTrue(lich.layLichBanPhong(-1, DAU, CUOI).getFirst().lichCuaHoSo());
        assertFalse(lich.layLichBanPhong(-2, DAU, CUOI).getFirst().lichCuaHoSo());
        assertTrue(lich.layLichBanPhong(-2, DAU.minusHours(1), DAU).isEmpty());
    }

    @Test
    void choPhanHoiChuTriKeCaKhiLaNguoiDeXuat() {
        db.update("""
                INSERT INTO lich_hop (lich_hop_id, cuoc_hop_id, nguoi_de_xuat_id,
                                      thoi_gian_bat_dau, thoi_gian_ket_thuc, la_lich_doi)
                VALUES (-10, -1, -1, ?, ?, 1)
                """, DAU, CUOI);
        db.update("INSERT INTO phan_hoi_doi_lich (lich_hop_id, nguoi_dung_id, bat_buoc) VALUES (-10,-1,1)");
        assertTrue(lich.layIdDoiLichCanXuLy().isEmpty());
        db.update("UPDATE phan_hoi_doi_lich SET dong_y = 1 WHERE lich_hop_id = -10");
        assertEquals(List.of(-10), lich.layIdDoiLichCanXuLy());
    }

    @Test
    void chiLayPhanTichDaHoanThanhDungCuocHop() {
        db.update("""
                INSERT INTO ket_qua_xu_ly_ai (ket_qua_ai_id, cuoc_hop_id, nguoi_yeu_cau_id,
                                             loai_xu_ly, trang_thai, ket_qua_dau_ra)
                VALUES (-1, -1, -1, 'PHAN_TICH_PHIEN_AM', 'HOAN_THANH', 'ok'),
                       (-2, -1, -1, 'PHAN_TICH_PHIEN_AM', 'CHO_XU_LY', 'cho')
                """);
        assertEquals(Optional.of("ok"), ai.layDuLieuAi(-1, -1));
        assertTrue(ai.layDuLieuAi(-2, -1).isEmpty());
        assertTrue(ai.layDuLieuAi(-1, -2).isEmpty());
    }
}
