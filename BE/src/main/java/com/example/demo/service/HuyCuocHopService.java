package com.example.demo.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.HuyCuocHopResponses.HoSoDeNghiHuy;
import com.example.demo.dto.response.HuyCuocHopResponses.TrangThaiDeNghiHuy;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.LichSuPheDuyet;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.LichHopRepository;
import com.example.demo.repository.LichSuPheDuyetRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;

import lombok.RequiredArgsConstructor;

/** Phân biệt việc đề nghị hủy, rút đề nghị và quyết định hủy đối với lịch hiện hành. */
@Service
@RequiredArgsConstructor
public class HuyCuocHopService {
    private final CuocHopRepository cuocHopRepository;
    private final LichHopRepository lichHopRepository;
    private final YeuCauPheDuyetRepository yeuCauRepository;
    private final LichSuPheDuyetRepository lichSuRepository;
    private final LichSuPheDuyetService lichSuService;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final QuyTrinhKeHoachService quyTrinhKeHoachService;
    private final PhanCongXuLyKeHoachService phanCongXuLyKeHoachService;
    private final CapNhatHoSoRealtime capNhatRealtime;
    private final ThongBaoEmailCuocHop thongBaoEmail;
    private final ThongBaoService thongBao;

    boolean duocHuy(CuocHop cuocHop, Integer nguoiDungId) {
        return coTheHuy(cuocHop) && coQuyenHuy(cuocHop, nguoiDungId);
    }

    @Transactional(readOnly = true)
    public List<HoSoDeNghiHuy> layDeNghiHuyChoToi(Integer actor) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(actor);
        return layDeNghiDuocQuyetDinh(actor);
    }

    @Transactional(readOnly = true)
    public TrangThaiDeNghiHuy layDeNghiHuy(Integer cuocHopId, Integer actor) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(actor);
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp."));
        kiemTraQuyenDeNghi(cuocHop, actor);
        return trangThaiDeNghi(cuocHop, actor);
    }

    @Transactional(isolation = org.springframework.transaction.annotation.Isolation.READ_COMMITTED)
    public TrangThaiDeNghiHuy deNghiHuy(
            Integer cuocHopId,
            Integer actor,
            Integer lichHopId,
            String lyDo) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(actor);
        CuocHop cuocHop = khoaCuocHop(cuocHopId);
        kiemTraQuyenDeNghi(cuocHop, actor);
        TrangThaiDeNghiHuy tt = trangThaiDeNghi(cuocHop, actor);
        // Yêu cầu hủy phải gắn với đúng lịch mà người dùng đang xem.
        if (!tt.duocDeNghi() || !java.util.Objects.equals(tt.lichHopId(), lichHopId)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Không còn được đề nghị hủy lịch này hoặc đã có đề nghị đang chờ.");
        }
        String noiDung = chuanHoaLyDo(lyDo);
        YeuCauPheDuyet yeuCau = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId);
        lichSuService
                .ghiNhan(cuocHopId,
                        lichHopId,
                        null,
                        actor,
                        "LICH_HOP",
                        QuyTacDeNghiHuyCuocHop.DE_NGHI,
                        noiDung,
                        yeuCau);
        thongBao.gui(cuocHop,
                        actor,
                        "CUOC_HOP_DE_NGHI_HUY",
                        "Có đề nghị hủy cuộc họp",
                        cuocHop.getTieuDe() + "\\nLý do: " + noiDung
                                + "\\nCuộc họp chưa bị hủy, vui lòng xử lý đề nghị.",
                        yeuCau.getNguoiDuyet(),
                        cuocHop.getNguoiChuTri(),
                        cuocHop.getNguoiDeXuat());
        capNhatRealtime.baoCuocHop(cuocHop, actor);
        return trangThaiDeNghi(cuocHop, actor);
    }

    @Transactional(isolation = org.springframework.transaction.annotation.Isolation.READ_COMMITTED)
    public TrangThaiDeNghiHuy xuLyDeNghiHuy(
            Integer cuocHopId,
            Integer actor,
            Integer deNghiId,
            String thaoTac,
            String lyDo) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(actor);
        CuocHop cuocHop = khoaCuocHop(cuocHopId);
        kiemTraQuyenDeNghi(cuocHop, actor);
        TrangThaiDeNghiHuy tt = trangThaiDeNghi(cuocHop, actor);
        if (!"CHO_XU_LY".equals(tt.trangThai())
                || !QuyTacDeNghiHuyCuocHop.dungDeNghi(tt.deNghiId(), deNghiId)) {
            throw loi(HttpStatus.CONFLICT, "Đề nghị không còn chờ xử lý. Hãy tải lại hồ sơ.");
        }
        boolean rut = QuyTacDeNghiHuyCuocHop.RUT.equals(thaoTac);
        boolean dongY = QuyTacDeNghiHuyCuocHop.DONG_Y.equals(thaoTac);
        if (!rut && !dongY && !QuyTacDeNghiHuyCuocHop.TU_CHOI.equals(thaoTac)) {
            throw loi(HttpStatus.BAD_REQUEST, "Thao tác xử lý không hợp lệ.");
        }
        if (rut ? !tt.duocRut() : !tt.duocQuyetDinh()) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn không có quyền xử lý đề nghị này.");
        }
        String noiDung = chuanHoaLyDo(lyDo);
        YeuCauPheDuyet yeuCau = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId);
        LichSuPheDuyet deNghi = lichSuRepository
                .findById(deNghiId)
                .orElseThrow(() -> loi(HttpStatus.CONFLICT, "Không tìm thấy đề nghị."));
        lichSuService
                .ghiNhan(cuocHopId, tt.lichHopId(), null, actor, "LICH_HOP", thaoTac, noiDung, yeuCau);
        if (dongY) {
            // Dùng đúng luồng hủy hiện tại: hủy lịch, đóng hồ sơ, thông báo và email.
            huy(cuocHopId, actor, noiDung);
            return new TrangThaiDeNghiHuy(
                    "DA_HUY",
                    deNghiId,
                    tt.lichHopId(),
                    tt.nguoiDeNghi(),
                    tt.lyDo(),
                    ten(nguoiDungHienTaiService.layTaiKhoanHoatDong(actor)),
                    noiDung,
                    false,
                    false,
                    false);
        }
        thongBao.gui(cuocHop,
                        actor,
                        "CUOC_HOP_XU_LY_DE_NGHI_HUY",
                        rut ? "Đã rút đề nghị hủy cuộc họp" : "Không đồng ý đề nghị hủy cuộc họp",
                        cuocHop.getTieuDe() + "\\n" + noiDung,
                        deNghi.getNguoiPheDuyet(),
                        yeuCau.getNguoiDuyet(),
                        cuocHop.getNguoiChuTri(),
                        cuocHop.getNguoiDeXuat());
        capNhatRealtime.baoCuocHop(cuocHop, actor);
        return trangThaiDeNghi(cuocHop, actor);
    }

    private TrangThaiDeNghiHuy trangThaiDeNghi(CuocHop cuocHop, Integer actor) {
        LichHop lich = ThaoTacCuocHop.lichHienHanh(cuocHop);
        YeuCauPheDuyet yeuCau = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHop.getCuocHopId());
        List<LichSuPheDuyet> logs = QuyTacDeNghiHuyCuocHop.lichSu(lichSuRepository, cuocHop, lich, yeuCau);
        LichSuPheDuyet moiNhat = logs.isEmpty() ? null : logs.getFirst();
        LichSuPheDuyet deNghi = timDeNghiHuy(logs);
        boolean conHieuLuc = ThaoTacCuocHop.coTheLapLich(cuocHop)
                && lich != null
                && yeuCau != null
                && yeuCau.getTrangThai() == TrangThai.DA_DUYET;
        boolean pending = conHieuLuc
                && moiNhat != null
                && QuyTacDeNghiHuyCuocHop.DE_NGHI.equals(moiNhat.getHanhDong());
        boolean laThuKy = phanCongXuLyKeHoachService.laThuKyToChuc(cuocHop, actor);
        boolean coNguoiDuyet = conHieuLuc
                && yeuCau.getNguoiDuyet() != null
                && NguoiDungHienTaiService.dangHoatDong(yeuCau.getNguoiDuyet())
                && duocHuy(cuocHop, yeuCau.getNguoiDuyet().getNguoiDungId());
        boolean laNguoiDuyet = coNguoiDuyet
                && java.util.Objects.equals(actor, yeuCau.getNguoiDuyet().getNguoiDungId())
                && deNghi != null
                && deNghi.getNguoiPheDuyet() != null
                && !java.util.Objects.equals(actor, deNghi.getNguoiPheDuyet().getNguoiDungId());
        String trangThai;
        if (!conHieuLuc) {
            trangThai = "KHONG_HIEU_LUC";
        } else if (pending) {
                trangThai = "CHO_XU_LY";
            } else if (moiNhat == null) {
                    trangThai = "CHUA_DE_NGHI";
                } else if (QuyTacDeNghiHuyCuocHop.TU_CHOI.equals(moiNhat.getHanhDong())) {
                        trangThai = "KHONG_DONG_Y";
                    } else if (QuyTacDeNghiHuyCuocHop.RUT.equals(moiNhat.getHanhDong())) {
                            trangThai = "DA_RUT";
                        } else {
                            trangThai = "DA_HUY";
                        }
        return new TrangThaiDeNghiHuy(
                trangThai,
                deNghi == null ? null : deNghi.getLichSuPheDuyetId(),
                lich == null ? null : lich.getLichHopId(),
                deNghi == null ? null : ten(deNghi.getNguoiPheDuyet()),
                deNghi == null ? null : deNghi.getYKien(),
                moiNhat == null || pending ? null : ten(moiNhat.getNguoiPheDuyet()),
                moiNhat == null || pending ? null : moiNhat.getYKien(),
                conHieuLuc
                        && laThuKy
                        && coNguoiDuyet
                        && !pending
                        && !ThaoTacCuocHop.choXacNhanDoiLich(cuocHop)
                        && !java.util.Objects.equals(actor, yeuCau.getNguoiDuyet().getNguoiDungId()),
                pending && laNguoiDuyet,
                pending && laThuKy);
    }

    private CuocHop khoaCuocHop(Integer id) {
        return cuocHopRepository
                .findByIdForUpdate(id)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp."));
    }

    private void kiemTraQuyenDeNghi(CuocHop cuocHop, Integer actor) {
        if (!phanCongXuLyKeHoachService.laThuKyToChuc(cuocHop, actor)
                && !duocHuy(cuocHop, actor)
                && !ThaoTacCuocHop.laNguoiChuTri(cuocHop, actor)) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Chỉ người phụ trách hoặc người có quyền hủy được xem đề nghị.");
        }
    }

    private static String ten(com.example.demo.entity.NguoiDung nguoiDung) {
        return nguoiDung == null ? null : nguoiDung.getHoTen();
    }

    private static String chuanHoaLyDo(String lyDo) {
        if (lyDo == null || lyDo.isBlank() || lyDo.strip().length() > 500) {
            throw loi(HttpStatus.BAD_REQUEST, "Nhập lý do từ 1 đến 500 ký tự.");
        }
        return lyDo.strip();
    }

    private static ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }

    String lyDoDaHuy(CuocHop cuocHop) {
        if (!"DA_HUY".equals(cuocHop.getTrangThai())) {
            return null;
        }
        return layYKienHuy(cuocHop);
    }

    @Transactional
    public void huy(Integer cuocHopId, Integer nguoiDungId, String lyDo) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        if (lyDo == null || lyDo.isBlank() || lyDo.strip().length() > 500) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập lý do hủy cuộc họp tối đa 500 ký tự.");
        }
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp."));
        if (!coTheHuy(cuocHop)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cuộc họp không còn ở trạng thái có thể hủy.");
        }
        if (!coQuyenHuy(cuocHop, nguoiDungId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền hủy cuộc họp này.");
        }

        String lyDoHuy = lyDo.strip();
        LichHop lichHienHanh = ThaoTacCuocHop.lichHienHanh(cuocHop);
        YeuCauPheDuyet lanHienHanh = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId);
        if (QuyTacDeNghiHuyCuocHop.dangCho(lichSuRepository, cuocHop, lichHienHanh, lanHienHanh)) {
            lichSuService
                    .ghiNhan(cuocHopId,
                            lichHienHanh.getLichHopId(),
                            null,
                            nguoiDungId,
                            "LICH_HOP",
                            QuyTacDeNghiHuyCuocHop.DONG_Y,
                            lyDoHuy,
                            lanHienHanh);
        }
        List<LichHop> cacLich = lichHopRepository
                .findByCuocHop_CuocHopIdOrderByThoiGianBatDauAsc(cuocHopId);
        LichHop lichDaCongBo = timLichDaCongBo(cacLich);
        for (LichHop lich : cacLich) {
            if (ThaoTacLichHop.coTheHuy(lich)) {
                ThaoTacLichHop.huyLich(lich, lyDoHuy);
                lichSuService
                        .ghiNhan(cuocHopId,
                                lich.getLichHopId(),
                                null,
                                nguoiDungId,
                                "LICH_HOP",
                                "HUY",
                                lyDoHuy);
            }
        }
        for (YeuCauPheDuyet yeuCauPheDuyet : layLanTrinh(cuocHopId)) {
            if (yeuCauPheDuyet.getTrangThai() == TrangThai.CHO_DUYET) {
                ThaoTacYeuCauPheDuyet.huy(yeuCauPheDuyet);
                lichSuService
                        .ghiNhan(cuocHopId,
                                null,
                                null,
                                nguoiDungId,
                                "KE_HOACH",
                                "HUY",
                                lyDoHuy,
                                yeuCauPheDuyet);
                capNhatRealtime.baoCho(
                                yeuCauPheDuyet.getNguoiTrinh() == null
                                        ? null
                                        : yeuCauPheDuyet.getNguoiTrinh().getNguoiDungId(),
                                yeuCauPheDuyet.getNguoiDuyet() == null
                                        ? null
                                        : yeuCauPheDuyet.getNguoiDuyet().getNguoiDungId(),
                                yeuCauPheDuyet.getThuKyTiepNhan() == null
                                        ? null
                                        : yeuCauPheDuyet.getThuKyTiepNhan().getNguoiDungId());
            }
        }
        ThaoTacCuocHop.huyCuocHop(cuocHop);
        lichSuService.ghiNhan(cuocHopId, null, null, nguoiDungId, "CUOC_HOP", "HUY", lyDoHuy);
        thongBao
                .guiTheoId(cuocHop,
                        nguoiDungId,
                        "CUOC_HOP_HUY",
                        "Cuộc họp đã bị hủy",
                        cuocHop.getTieuDe() + "\nLý do: " + lyDoHuy
                                + "\nKhông tiếp tục tham dự hoặc phản hồi lời mời cuộc họp này.",
                        capNhatRealtime
                                .nguoiNhanCapNhatLich(cuocHop, lichDaCongBo, lichDaCongBo != null));
        capNhatRealtime.baoCuocHop(cuocHop, nguoiDungId);
        if (lichDaCongBo != null) {
            thongBaoEmail.huyCuocHop(lichDaCongBo, lyDoHuy);
        }
    }

    private boolean coTheHuy(CuocHop cuocHop) {
        return ThaoTacCuocHop.coTheHuy(cuocHop)
                && ThaoTacCuocHop.coTheTiepTucXuLy(cuocHop)
                && !ThaoTacCuocHop.daKetThuc(cuocHop)
                && !"DANG_DIEN_RA".equals(cuocHop.getTrangThai());
    }

    private boolean coQuyenHuy(CuocHop cuocHop, Integer nguoiDungId) {
        Integer cuocHopId = cuocHop.getCuocHopId();
        YeuCauPheDuyet lanDuyet = phanCongXuLyKeHoachService.layLanDuyetCoLichDaXacNhan(cuocHopId);
        if (lanDuyet == null && ThaoTacCuocHop.coTheLapLich(cuocHop)) {
            lanDuyet = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId);
        }
        if (lanDuyet != null && lanDuyet.getTrangThai() == TrangThai.DA_DUYET) {
            return quyTrinhKeHoachService.coQuyenXuLyQuyetDinh(lanDuyet, nguoiDungId);
        }
        return ThaoTacCuocHop.laNguoiDeXuat(cuocHop, nguoiDungId);
    }

    private List<YeuCauPheDuyet> layLanTrinh(Integer cuocHopId) {
        return yeuCauRepository
                .findByCuocHop_CuocHopIdAndLoaiYeuCauOrderByThoiGianTrinhDescYeuCauPheDuyetIdDesc(cuocHopId,
                        LoaiYeuCau.KE_HOACH_CUOC_HOP);
    }

    private List<HoSoDeNghiHuy> layDeNghiDuocQuyetDinh(Integer actor) {
        List<HoSoDeNghiHuy> ketQua = new ArrayList<>();
        for (CuocHop cuocHop : lichSuRepository.timCuocHopCoDeNghiHuy(actor)) {
            HoSoDeNghiHuy hoSoDeNghiHuy =
                    new HoSoDeNghiHuy(
                            cuocHop.getCuocHopId(),
                            cuocHop.getTieuDe(),
                            trangThaiDeNghi(cuocHop, actor));
            if (!hoSoDeNghiHuy.deNghi().duocQuyetDinh()) {
                continue;
            }
            ketQua.add(hoSoDeNghiHuy);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private LichSuPheDuyet timDeNghiHuy(List<LichSuPheDuyet> logs) {
        for (LichSuPheDuyet lichSuPheDuyet : logs) {
            if (!QuyTacDeNghiHuyCuocHop.DE_NGHI.equals(lichSuPheDuyet.getHanhDong())) {
                continue;
            }
            return lichSuPheDuyet;
        }
        return null;
    }

    private String layYKienHuy(CuocHop cuocHop) {
        LichSuPheDuyet lichSuPheDuyet =
                lichSuRepository
                        .findFirstByCuocHop_CuocHopIdAndLoaiPheDuyetAndHanhDongOrderByLichSuPheDuyetIdDesc(
                                cuocHop.getCuocHopId(), "CUOC_HOP", "HUY")
                        .orElse(null);
        if (lichSuPheDuyet == null) {
            return null;
        }
        String giaTri = lichSuPheDuyet.getYKien();
        if (giaTri == null) {
            return null;
        }
        return giaTri;
    }

    private LichHop timLichDaCongBo(List<LichHop> cacLich) {
        for (LichHop lich : cacLich) {
            if (!ThaoTacLichHop.daXacNhan(lich)) {
                continue;
            }
            return lich;
        }
        return timLichCuGanNhat(cacLich);
    }

    private LichHop timLichCuGanNhat(List<LichHop> cacLich) {
        Comparator<LichHop> soSanh = Comparator.comparing(LichHop::getThoiGianXacNhan);
        LichHop moiNhat = null;
        for (LichHop lich : cacLich) {
            if (lich.getThoiGianXacNhan() == null
                    || !ThaoTacLichHop.daHuy(lich) && !ThaoTacLichHop.daBiThayThe(lich)) {
                continue;
            }
            if (moiNhat == null || soSanh.compare(lich, moiNhat) > 0) {
                moiNhat = lich;
            }
        }
        return moiNhat;
    }
}
