package com.example.demo.repository;

import static org.junit.jupiter.api.Assertions.*;

import com.example.demo.ai.dto.AiGeminiResult;
import com.example.demo.ai.repository.AiGhiAmRepository;
import com.example.demo.ai.repository.AiPhienAmRepository;
import com.example.demo.entity.PhieuBau;
import jakarta.persistence.EntityManager;
import java.util.List;
import java.util.Set;
import java.util.UUID;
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
class AnhXaEntityMySqlTest {
    @Autowired JdbcTemplate db;
    @Autowired EntityManager em;
    @Autowired CuocBauRepository bau;
    @Autowired VongBauRepository vong;
    @Autowired UngVienBauRepository ungVien;
    @Autowired PhieuBauRepository phieu;
    @Autowired PhieuBauChonRepository ghiPhieu;
    @Autowired ChucVuRepository chucVu;
    @Autowired XuLyNghiQuyetRepository nghiQuyet;
    @Autowired KhachNgoaiCuocHopRepository khach;
    @Autowired LienKetLoiMoiKhachRepository loiMoi;
    @Autowired GhiChuCuocHopRepository ghiChu;
    @Autowired AiGhiAmRepository ghiAm;
    @Autowired AiPhienAmRepository phienAm;
    @Autowired LichSuTroLyRepository troLy;
    @Autowired PhienBanKetLuanRepository ketLuan;
    @Autowired LichSuGuiThongBaoRepository email;

    @BeforeEach
    void duLieu() {
        assertEquals("emeeting_repository_test", db.queryForObject("SELECT DATABASE()", String.class));
        db.update("""
                INSERT INTO nguoi_dung (nguoi_dung_id, ho_ten, email, ten_dang_nhap, mat_khau_ma_hoa)
                VALUES (-1, 'An', 'a@example.invalid', 'test_a', 'test'),
                       (-2, 'Binh', 'b@example.invalid', 'test_b', 'test')
                """);
        db.update("""
                INSERT INTO cuoc_hop (cuoc_hop_id, tieu_de, nguoi_tao_id, nguoi_de_xuat_id, trang_thai)
                VALUES (-1, 'A', -1, -1, 'DANG_DIEN_RA')
                """);
        db.update("""
                INSERT INTO thanh_vien_cuoc_hop (cuoc_hop_id, nguoi_dung_id, trang_thai_tham_du)
                VALUES (-1,-1,'CO_MAT')
                """);
    }

    @Test
    void kiemTraTenBangVaCotTrongAnhXa() {
        for (var entity : em.getMetamodel().getEntities()) {
            em.createQuery("SELECT e FROM " + entity.getName() + " e WHERE 1 = 0", entity.getJavaType())
                    .getResultList();
        }
    }

    private void taoVong(String cheDo) {
        db.update("""
                INSERT INTO cuoc_bau (cuoc_bau_id, cuoc_hop_id, nguoi_tao_id, tieu_de, che_do_bau_chon)
                VALUES (-1,-1,-1,'Bầu tổ trưởng',?)
                """, cheDo);
        db.update("""
                INSERT INTO vong_bau (vong_bau_id, cuoc_bau_id, so_vong, so_lua_chon_moi_phieu,
                                      so_nguoi_duoc_chon, trang_thai)
                VALUES (-1,-1,1,1,1,'DANG_MO')
                """);
        db.update("""
                INSERT INTO ung_vien_bau (ung_vien_id, cuoc_bau_id, nguoi_dung_id, ho_ten, don_vi)
                VALUES (-1,-1,-1,'An',''), (-2,-1,NULL,'Chi','STU')
                """);
        db.update("""
                INSERT INTO ung_vien_vong_bau (vong_bau_id, ung_vien_id, ho_ten)
                VALUES (-1,-1,'An'), (-1,-2,'Chi')
                """);
        ghiPhieu.ganCuTri(-1, -1);
    }

    @Test
    void gioiHanDeCuVaPhamViCuocHop() {
        taoVong("CONG_KHAI");
        db.update("INSERT INTO cu_tri_de_cu (cuoc_bau_id, nguoi_dung_id) VALUES (-1,-1)");
        db.update("INSERT INTO de_cu_ung_vien (ung_vien_id, nguoi_de_cu_id) VALUES (-2,-1)");
        db.update("""
                INSERT INTO cau_hinh_vong_bau (cuoc_bau_id, so_vong, so_nguoi_duoc_chon, so_lua_chon_moi_phieu)
                VALUES (-1,1,1,1)
                """);
        assertTrue(bau.timCuocBau(-1, -2).isEmpty());
        assertEquals(bau.layDanhSach(-1), bau.layCuocBauTongHop(-1));
        assertEquals("CONG_KHAI", bau.timCuocBau(-1, -1).orElseThrow().cheDoBauChon());
        assertEquals(List.of(-1), bau.layCuTriDeCu(-1));
        assertTrue(ungVien.laCuTriDeCu(-1, -1));
        assertEquals(1, bau.demDeCu(-1, -1));
        assertTrue(bau.daDeCu(-2, -1));
        assertTrue(bau.conChoDuyet(-1));
        assertEquals(-1, bau.timUngVienNoiBo(-1, -1).orElseThrow());
        assertEquals(-2, bau.timUngVienNgoai(-1, "chi", "stu", "").orElseThrow());
        assertEquals(2, ungVien.layDeCu(-1, -2, true).size());
        assertTrue(ungVien.layDeCu(-1, -2, false).isEmpty());
        assertTrue(ungVien.layDeCu(-1, -1, false).getFirst().doToiDeCu());
        assertEquals(1, bau.duyetUngVien("DA_DUYET", null, -1, -2));
        assertEquals(0, bau.duyetUngVien("DA_DUYET", null, -1, -2));
        assertEquals("Chi · STU", ungVien.ungVienDaDuyet(-1).getFirst().hoTen());
        assertEquals(1, vong.demSoVong(-1));
        assertEquals(bau.layCauHinhVong(-1).getFirst(), vong.layCauHinh(-1, 1).orElseThrow());
        assertEquals(2, vong.ungVien(-1).size());
        assertTrue(vong.timVong(-1, -2).isEmpty());
        assertEquals(vong.layCacVong(-1).getFirst(), vong.timVong(-1, -1).orElseThrow());
        assertEquals(1, bau.layVongDangMo(-1).size());
        assertEquals(1, bau.layVongCanXuLy(-1).size());
        assertTrue(bau.layVongChoPhanDinh(-1).isEmpty());
        assertEquals(1, bau.dungCacVong("Dừng thử", -1));
        assertTrue(bau.layVongCanXuLy(-1).isEmpty());
    }

    @Test
    void phieuKinKhongLoNguoiVaVanXepHangUngVienKhongCoPhieu() {
        taoVong("KIN");
        assertTrue(phieu.coQuyenBoPhieu(-1, -1));
        assertFalse(phieu.coQuyenBoPhieu(-1, -2));
        assertFalse(phieu.daBoPhieu(-1, -1));
        assertEquals(1, bau.layLuotCanBau(-1).size());
        var ma = UUID.randomUUID().toString();
        assertEquals(1, ghiPhieu.danhDauDaBoPhieuKin(-1, -1));
        assertEquals(0, ghiPhieu.danhDauDaBoPhieuKin(-1, -1));
        ghiPhieu.luuPhieuKin(-1, ma);
        ghiPhieu.luuLuaChonKin(-1, ma, -1);
        assertTrue(phieu.daBoPhieu(-1, -1));
        assertTrue(bau.layLuotCanBau(-1).isEmpty());
        assertTrue(ghiPhieu.phieuKinNhatQuan(-1));
        assertNull(em.find(PhieuBau.class, new PhieuBau.Khoa(-1, ma)).getNguoiBoPhieuId());
        assertEquals(List.of(1, 0), phieu.xepHang(-1).stream().map(u -> u.soLuotChon()).toList());
        vong.capNhatTrangThai("DA_CHOT", -1);
        assertTrue(phieu.phieuCongKhai(-1).isEmpty());
    }

    @Test
    void phieuCongKhaiChiXemSauKhiDongVong() {
        taoVong("CONG_KHAI");
        var ma = UUID.randomUUID().toString();
        ghiPhieu.luuPhieuCongKhai(-1, ma, -1);
        ghiPhieu.luuLuaChonCongKhai(-1, ma, -1, -2);
        assertTrue(phieu.daBoPhieu(-1, -1));
        assertTrue(phieu.phieuCongKhai(-1).isEmpty());
        vong.capNhatTrangThai("DA_CHOT", -1);
        assertEquals("An", phieu.phieuCongKhai(-1).getFirst().hoTen());
    }

    @Test
    void phienAmDungCuocHopDongYVaPhienBan() {
        ghiAm.luu(-1, -1, "test", "file1", "audio/webm", 10, false);
        var ma = ghiAm.danhSach(-1).getFirst().ghiAmId();
        var result = new AiGeminiResult("test", "goc", null, null, null);
        assertEquals(0, phienAm.luu(-1, ma, -1, result));
        ghiAm.luu(-1, -1, "test2", "file2", "audio/webm", 10, true);
        int id = ghiAm.danhSach(-1).getFirst().ghiAmId();
        assertTrue(ghiAm.tep(-2, id).isEmpty());
        assertEquals(0, phienAm.luu(-2, id, -1, result));
        assertEquals(1, phienAm.luu(-1, id, -1, result));
        assertTrue(phienAm.daCoPhienAm(-1, id));
        int pa = phienAm.danhSach(-1).getFirst().phienAmId();
        assertEquals(0, phienAm.hieuChinh(-2, pa, -1, 1, "sai"));
        assertEquals(1, phienAm.hieuChinh(-1, pa, -1, 1, "sua"));
        assertEquals(0, phienAm.hieuChinh(-1, pa, -1, 1, "cu"));
        assertEquals("goc", phienAm.danhSach(-1).getFirst().noiDungGoc());
        assertEquals(0, ghiChu.demPhienAm(-1, pa, 1, 0));
        assertEquals(1, ghiChu.demPhienAm(-1, pa, null, 1));
    }

    @Test
    void khongGhiDeNguonGhiChuVaLocLichSuTroLy() {
        ghiChu.them(-1, "A", "", "B", "C", "[]");
        var g = ghiChu.danhSach(-1).getFirst();
        assertNull(g.nguoiPhatBieu());
        assertEquals(1, ghiChu.sua(-1, g.id(), "D", "An", "E", "F", 1));
        assertEquals(0, ghiChu.sua(-1, g.id(), "D", "An", "E", "F", 1));
        assertEquals("[]", ghiChu.danhSach(-1).getFirst().nguonAi());
        assertEquals(0, ghiChu.xoa(-1, g.id(), 1));
        assertEquals(1, ghiChu.xoa(-1, g.id(), 2));
        for (int i = 0; i < 6; i++)
            troLy.ghi(-1, -1, "DU_THAO_BIEN_BAN", "test", "v" + i);
        assertTrue(troLy.layLichSu(-1, -2, "DU_THAO_BIEN_BAN").isEmpty());
        var ds = troLy.layLichSu(-1, -1, "DU_THAO_BIEN_BAN");
        assertEquals(5, ds.size());
        assertEquals("v5", ds.getFirst().noiDung());
    }

    @Test
    void ketLuanVaTrangThaiGui() {
        db.update("INSERT INTO ket_luan_cuoc_hop (ket_luan_id,cuoc_hop_id,nguoi_soan_id,tieu_de) VALUES (-1,-1,-1,'A')");
        ketLuan.luuPhienBan(-1, -1, "A", null);
        ketLuan.luuPhienBan(-1, -1, "B", "noi dung");
        assertEquals(2, ketLuan.demPhienBan(-1));
        assertEquals("B", ketLuan.layPhienBan(-1).getFirst().tieuDe());
        db.update("""
                INSERT INTO lich_hop (lich_hop_id, cuoc_hop_id, nguoi_de_xuat_id, thoi_gian_bat_dau, thoi_gian_ket_thuc)
                VALUES (-1,-1,-1,'2030-01-01 08:00','2030-01-01 09:00')
                """);
        db.update("""
                INSERT INTO lich_su_gui_thong_bao (su_kien, lich_hop_id, loai, nguoi_nhan_id, trang_thai, lan_gui)
                VALUES ('DOI_LICH',-1,'THANH_VIEN',-1,'CHO_GUI',2)
                """);
        assertTrue(email.conHieuLuc(-1, "THANH_VIEN", -1, 2));
        assertFalse(email.conHieuLuc(-1, "THANH_VIEN", -1, 1));
        db.update("INSERT INTO chuc_vu (ma_chuc_vu,ten_chuc_vu) VALUES ('TEST','Test')");
        assertEquals("TEST", chucVu.findByTrangThaiOrderByTenChucVuAscIdAsc("HOAT_DONG").getFirst().getMaChucVu());
    }

    @Test
    void phanHoiKhachVaPhamViTep() {
        db.update("INSERT INTO khach_moi (khach_moi_id, ho_ten) VALUES (-1,'Khach')");
        db.update("INSERT INTO khach_moi_cuoc_hop (khach_moi_cuoc_hop_id, khach_moi_id, cuoc_hop_id) VALUES (-1,-1,-1)");
        db.update("""
                INSERT INTO lich_hop (lich_hop_id, cuoc_hop_id, nguoi_de_xuat_id, thoi_gian_bat_dau, thoi_gian_ket_thuc)
                VALUES (-1,-1,-1,'2030-01-01 08:00','2030-01-01 09:00')
                """);
        db.update("INSERT INTO phan_hoi_doi_lich (lich_hop_id,khach_moi_cuoc_hop_id) VALUES (-1,-1)");
        assertTrue(khach.layPhanHoi(-2, -1).isEmpty());
        assertNull(khach.layPhanHoi(-1, -1).orElseThrow().dongY());
        khach.phanHoiDoiLich(false, -1, -1);
        assertFalse(khach.layPhanHoi(-1, -1).orElseThrow().dongY());
        String bam = "a".repeat(64);
        loiMoi.ghiNhan(-1, bam, "cap nhat");
        assertEquals(-1, loiMoi.timIdTheoMa(bam).orElseThrow());
        assertEquals("cap nhat", loiMoi.lichSu(-1).getFirst().noiDung());
        db.update("INSERT INTO tai_lieu_cuoc_hop (tai_lieu_id, cuoc_hop_id, nguoi_tai_len_id, ten_tai_lieu) VALUES (-1,-1,-1,'A')");
        khach.capQuyenTaiLieu(-1, -1);
        assertEquals(Set.of(-1), khach.layTaiLieuDaChiaSe(-1, -1));
        assertTrue(khach.layTaiLieuDaChiaSe(-1, -2).isEmpty());
        assertEquals(1, khach.thuHoiTep(-1, -1));
        assertTrue(khach.layTaiLieuDaChiaSe(-1, -1).isEmpty());
    }

    @Test
    void nghiQuyetPhaiCongBoTruocKhiBieuQuyet() {
        db.update("INSERT INTO tai_lieu_cuoc_hop (tai_lieu_id, cuoc_hop_id, nguoi_tai_len_id, ten_tai_lieu) VALUES (-1,-1,-1,'A')");
        db.update("""
                INSERT INTO nghi_quyet (nghi_quyet_id,cuoc_hop_id,cap,tieu_de,noi_dung,trang_thai,tai_lieu_id)
                VALUES (-1,-1,1,'A','','NHAP',-1)
                """);
        assertTrue(nghiQuyet.tim(-1, -1).orElseThrow().coTheXoa());
        assertTrue(nghiQuyet.tim(-2, -1).isEmpty());
        assertTrue(nghiQuyet.layDanhSach(-1, false).isEmpty());
        assertEquals(0, nghiQuyet.ganBieuQuyet(-1, -1));
        nghiQuyet.congBo(-1);
        assertEquals(1, nghiQuyet.layCuocHop(-1).size());
        assertFalse(nghiQuyet.layDanhSach(-1, false).getFirst().coTheXoa());
        assertEquals(1, nghiQuyet.ganBieuQuyet(-1, -1));
        assertEquals(0, nghiQuyet.ganBieuQuyet(-1, -1));
        assertEquals(1, nghiQuyet.datTrangThaiTheoCuocHop("DA_DUYET", -1, -1));
        assertEquals(0, nghiQuyet.datTrangThaiTheoCuocHop("DA_DUYET", -1, -1));
    }
}
