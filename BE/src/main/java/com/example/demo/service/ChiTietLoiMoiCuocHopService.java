package com.example.demo.service;

import java.util.Comparator;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.ChiTietLoiMoiCuocHopResponses.ChiTiet;
import com.example.demo.dto.response.ChiTietLoiMoiCuocHopResponses.Tep;
import com.example.demo.dto.response.ChiTietLoiMoiCuocHopResponses.TomTat;
import com.example.demo.dto.response.TaiLieuCuocHopResponses;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.TaiLieuCuocHop;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.ThanhVienCuocHopId;
import com.example.demo.repository.ThanhVienCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Cung cấp thông tin cuộc họp và tệp đính kèm trong phạm vi lời mời của người xem. */
@Service
@RequiredArgsConstructor
public class ChiTietLoiMoiCuocHopService {
    private final ThanhVienCuocHopRepository thanhVienRepository;
    private final NguoiDungHienTaiService nguoiDungHienTai;
    private final TaiLieuCuocHopService taiLieuDeXuat;
    private final TaiLieuKeHoachService taiLieuKeHoach;
    private final ThanhVienCuocHopService thanhVienService;

    @Transactional(readOnly = true)
    public List<TomTat> danhSach(Integer nguoiDungId) {
        nguoiDungHienTai.layTaiKhoanHoatDong(nguoiDungId);
        return thanhVienRepository
                .findById_NguoiDungIdAndVaiTroTaiCuocHopAndTrangThaiMoiIn(
                        nguoiDungId,
                        "THAM_DU",
                        List.of("CHO_PHAN_HOI", "DA_XAC_NHAN", "TU_CHOI", "DA_HUY"))
                .stream()
                .filter(
                        tv -> !"CHO_PHAN_HOI".equals(tv.getTrangThaiMoi())
                                || ThaoTacCuocHop.lichHienHanh(tv.getCuocHop()) != null
                                || lichDaCongBoBiHuy(tv) != null
                                || "DA_HUY".equals(tv.getCuocHop().getTrangThai()))
                .sorted(
                        Comparator
                                .comparing(
                                        ThanhVienCuocHop::getNgayMoi,
                                        Comparator.nullsLast(Comparator.reverseOrder())))
                .map(
                        tv -> tomTat(
                                tv,
                                "DA_XAC_NHAN".equals(tv.getTrangThaiMoi())
                                        || ("CHO_PHAN_HOI".equals(tv.getTrangThaiMoi())
                                                && thanhVienService
                                                        .coLichKeHoachDaDuyet(tv.getCuocHop()))))
                .toList();
    }

    @Transactional(readOnly = true)
    public ChiTiet xem(Integer cuocHopId, Integer nguoiDungId) {
        var thanhVien = kiemTraQuyenXem(cuocHopId, nguoiDungId);
        var cuocHop = thanhVien.getCuocHop();
        return new ChiTiet(
                tomTat(thanhVien, true),
                cuocHop.getPhamViCuocHop(),
                hoTen(cuocHop.getNguoiDeXuat()),
                cuocHop.getPhongBanChuTri() == null
                        ? null
                        : cuocHop.getPhongBanChuTri().getTenPhongBan(),
                hoTen(cuocHop.getThuKyCuocHop()),
                cuocHop.getMucTieu(),
                cuocHop.getNoiDungDuKien(),
                ThaoTacCuocHop.choXacNhanDoiLich(cuocHop),
                danhSachTep(cuocHopId, "de-xuat", taiLieuDeXuat.taiLieuDeXuat(cuocHopId)),
                danhSachTep(
                        cuocHopId,
                        "ke-hoach",
                        taiLieuKeHoach.taiLieuDaDuyetCuaPhongHop(cuocHopId)));
    }

    @Transactional(readOnly = true)
    public TaiLieuCuocHopResponses.FileDeXuat docTep(
            Integer cuocHopId,
            Integer nguoiDungId,
            String nhom,
            Integer taiLieuId) {
        kiemTraQuyenXem(cuocHopId, nguoiDungId);
        return switch (nhom) {
        case "de-xuat" -> taiLieuDeXuat.docTepDeXuat(cuocHopId, taiLieuId);
        case "ke-hoach" -> {
            var tep = taiLieuKeHoach.docTepDaDuyetCuaPhongHop(cuocHopId, taiLieuId);
            yield new TaiLieuCuocHopResponses.FileDeXuat(tep.noiDung(), tep.tenFile());
        }
        default ->
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy nhóm tài liệu");
        };
    }

    private ThanhVienCuocHop kiemTraQuyenXem(Integer cuocHopId, Integer nguoiDungId) {
        nguoiDungHienTai.layTaiKhoanHoatDong(nguoiDungId);
        ThanhVienCuocHopId id = new ThanhVienCuocHopId();
        id.setCuocHopId(cuocHopId);
        id.setNguoiDungId(nguoiDungId);
        return thanhVienRepository
                .findById(id)
                .filter(tv -> "THAM_DU".equals(tv.getVaiTroTaiCuocHop()))
                .filter(
                        tv -> "DA_XAC_NHAN".equals(tv.getTrangThaiMoi())
                                || ("CHO_PHAN_HOI".equals(tv.getTrangThaiMoi())
                                        && thanhVienService.coLichKeHoachDaDuyet(tv.getCuocHop())))
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy lời mời đang có hiệu lực"));
    }

    private TomTat tomTat(ThanhVienCuocHop thanhVien, boolean coTheXem) {
        var cuocHop = thanhVien.getCuocHop();
        LichHop lich = ThaoTacCuocHop.lichHienHanh(cuocHop);
        if (lich == null) {
            lich = lichDaCongBoBiHuy(thanhVien);
        }
        boolean hopDaHuy = "DA_HUY".equals(cuocHop.getTrangThai());
        boolean coThePhanHoi = !hopDaHuy
                && QuyTacLoiMoiHop.coThePhanHoi(thanhVien)
                && thanhVienService.coLichKeHoachDaDuyet(cuocHop);
        return new TomTat(
                cuocHop.getCuocHopId(),
                cuocHop.getMaCuocHop(),
                cuocHop.getTieuDe(),
                thanhVien.getTrangThaiMoi(),
                thanhVien.getNgayMoi(),
                lich == null ? null : lich.getThoiGianBatDau(),
                lich == null ? null : lich.getThoiGianKetThuc(),
                lich == null || lich.getPhongHop() == null
                        ? null
                        : lich.getPhongHop().getTenPhongHop(),
                cuocHop.getLoaiHinh(),
                hoTen(cuocHop.getNguoiChuTri()),
                coTheXem,
                null,
                cuocHop.getTrangThai(),
                lich == null ? null : lich.getTrangThai(),
                lich != null && ThaoTacLichHop.daHuy(lich) ? lich.getLyDoThayDoi() : null,
                coThePhanHoi,
                thanhVienService.loaiThamDu(thanhVien),
                thanhVien.getLoaiPhanHoi(),
                thanhVien.getLyDoPhanHoi(),
                thanhVien.getThoiGianPhanHoi(),
                thanhVien.getPhienBanLoiMoi());
    }

    private LichHop lichDaCongBoBiHuy(ThanhVienCuocHop thanhVien) {
        return thanhVien
                .getCuocHop()
                .getDanhSachLichHop()
                .stream()
                .filter(lich -> ThaoTacLichHop.daHuy(lich) && lich.getThoiGianXacNhan() != null)
                .max(Comparator.comparing(LichHop::getThoiGianXacNhan))
                .orElse(null);
    }

    private List<Tep> danhSachTep(Integer cuocHopId, String nhom, List<TaiLieuCuocHop> taiLieu) {
        return taiLieu
                .stream()
                .map(
                        tep -> new Tep(
                                tep.getTaiLieuId(),
                                Objects
                                        .requireNonNullElse(
                                                tep.getTenFileGoc(),
                                                Objects.toString(tep.getTenTaiLieu(), "Tài liệu")),
                                tep.getDinhDangFile(),
                                "/api/cuoc-hop/" + cuocHopId + "/thanh-vien/loi-moi/" + nhom
                                        + "/tep/" + tep.getTaiLieuId()))
                .toList();
    }

    private String hoTen(NguoiDung nguoiDung) {
        return nguoiDung == null ? null : nguoiDung.getHoTen();
    }
}
