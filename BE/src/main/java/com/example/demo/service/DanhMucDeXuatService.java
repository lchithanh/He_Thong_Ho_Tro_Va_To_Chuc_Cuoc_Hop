package com.example.demo.service;

import com.example.demo.dto.response.DanhMucDeXuatResponses.DanhMucDeXuat;
import com.example.demo.dto.response.DanhMucDeXuatResponses.PhongBanDeXuat;
import com.example.demo.dto.response.DanhMucDeXuatResponses.NoiDungDeXuatGoc;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.repository.DanhMucDeXuatRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.repository.PhongBanRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.dto.ThongTinBoSungDeXuatDto;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DanhMucDeXuatService {

    private final DanhMucDeXuatRepository truyVanDanhMucDeXuat;
    private final CuocHopRepository cuocHopRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final PhongBanRepository phongBanRepository;
    private final PhanQuyenCuocHopService phanQuyenCuocHopService;

    @Transactional(readOnly = true)
    public NoiDungDeXuatGoc layNoiDungGoc(Integer cuocHopId, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        var ch = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        if (!phanQuyenCuocHopService.coQuyenXemChiTietDeXuat(ch, nguoiDungId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền xem đề xuất");
        }
        var deXuat = ch.getDeXuat();
        if (deXuat == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Hồ sơ chưa có đề xuất gốc");
        }
        return new NoiDungDeXuatGoc(
                deXuat.getTieuDe(),
                deXuat.getMucTieu(),
                deXuat.getNoiDungDuKien(),
                deXuat.getLoaiHinh(),
                deXuat.getThoiLuongDuKienPhut(),
                deXuat.getNguoiDeXuat().getHoTen(),
                ThongTinBoSungDeXuatDto.tu(deXuat.getThongTinBoSung()));
    }

    @Transactional(readOnly = true)
    public DanhMucDeXuat layDanhMucDeXuat(Integer nguoiDungId) {
        phanQuyenCuocHopService.kiemTraQuyenTaoDeXuat(nguoiDungId);
        var nhanSu = truyVanDanhMucDeXuat.layNhanSu();
        var phongBan = phongBanRepository
                .findByTrangThaiOrderByTenPhongBanAsc("HOAT_DONG")
                .stream()
                .map(phong -> new PhongBanDeXuat(phong.getPhongBanId(), phong.getTenPhongBan()))
                .toList();
        var phongHop = truyVanDanhMucDeXuat.layPhongHop();
        return new DanhMucDeXuat(nhanSu, phongBan, phongHop);
    }
}
