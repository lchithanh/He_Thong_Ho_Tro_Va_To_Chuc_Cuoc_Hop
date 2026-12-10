package com.example.demo.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.repository.PhongBanRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.dto.ThongTinBoSungDeXuatDto;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DanhMucDeXuatService {

    private final JdbcClient jdbc;
    private final CuocHopRepository cuocHopRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final PhongBanRepository phongBanRepository;
    private final PhanQuyenCuocHopService phanQuyenCuocHopService;

    public record NoiDungDeXuatGoc(String tieuDe, String mucTieu, String noiDungDuKien, String loaiHinh,
            Integer thoiLuongDuKienPhut, String tenNguoiDeXuat, ThongTinBoSungDeXuatDto thongTinDeXuat) {}

    @Transactional(readOnly = true)
    public NoiDungDeXuatGoc layNoiDungGoc(Integer cuocHopId, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        var ch = cuocHopRepository.findById(cuocHopId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (!phanQuyenCuocHopService.coQuyenXemChiTietDeXuat(ch, nguoiDungId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền xem đề xuất");
        }
        var deXuat = ch.getDeXuat();
        if (deXuat == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Hồ sơ chưa có đề xuất gốc");
        return new NoiDungDeXuatGoc(deXuat.getTieuDe(), deXuat.getMucTieu(), deXuat.getNoiDungDuKien(),
                deXuat.getLoaiHinh(), deXuat.getThoiLuongDuKienPhut(),
                deXuat.getNguoiDeXuat().getHoTen(), ThongTinBoSungDeXuatDto.tu(deXuat.getThongTinBoSung()));
    }

    public record PhongBanDeXuat(Integer phongBanId, String tenPhongBan) {}
    public record NhanSuDeXuat(Integer nguoiDungId, String hoTen, Integer phongBanId, String tenPhongBan,
            String chucVu, String capNhanSu) {}
    public record PhongHopDeXuat(Integer phongHopId, String tenPhongHop, String viTri) {}
    public record DanhMucDeXuat(List<NhanSuDeXuat> nhanSu, List<PhongBanDeXuat> phongBan,
            List<PhongHopDeXuat> phongHop) {}

    @Transactional(readOnly = true)
    public DanhMucDeXuat layDanhMucDeXuat(Integer nguoiDungId) {
        phanQuyenCuocHopService.kiemTraQuyenTaoDeXuat(nguoiDungId);
        var nhanSu = jdbc.sql("""
                SELECT nd.nguoi_dung_id, nd.ho_ten, pb.phong_ban_id, pb.ten_phong_ban, nd.chuc_danh_hien_thi AS chuc_vu,
                    CASE WHEN vt.ma_vai_tro = 'LANH_DAO' THEN 'LANH_DAO'
                         WHEN pb.truong_phong_id = nd.nguoi_dung_id THEN 'TRUONG_PHONG'
                         ELSE 'CAN_BO' END AS cap_nhan_su
                FROM nguoi_dung nd
                JOIN nguoi_dung_vai_tro nvt ON nvt.nguoi_dung_id = nd.nguoi_dung_id
                JOIN vai_tro vt ON vt.vai_tro_id = nvt.vai_tro_id AND vt.trang_thai = 'HOAT_DONG'
                LEFT JOIN phong_ban pb ON pb.phong_ban_id = nd.phong_ban_id AND pb.trang_thai = 'HOAT_DONG'
                WHERE nd.trang_thai = 'HOAT_DONG' AND vt.ma_vai_tro IN ('LANH_DAO', 'THU_KY', 'CAN_BO')
                ORDER BY FIELD(cap_nhan_su, 'LANH_DAO', 'TRUONG_PHONG', 'CAN_BO'), pb.ten_phong_ban,
                    nd.ho_ten, nd.nguoi_dung_id
                """).query(NhanSuDeXuat.class).list();
        var phongBan = phongBanRepository.findByTrangThaiOrderByTenPhongBanAsc("HOAT_DONG").stream()
                .map(phong -> new PhongBanDeXuat(phong.getPhongBanId(), phong.getTenPhongBan()))
                .toList();
        var phongHop = jdbc.sql("""
                SELECT phong_hop_id, ten_phong_hop, vi_tri FROM phong_hop
                WHERE trang_thai = 'SAN_SANG'
                ORDER BY ten_phong_hop, phong_hop_id
                """).query(PhongHopDeXuat.class).list();
        return new DanhMucDeXuat(nhanSu, phongBan, phongHop);
    }
}
