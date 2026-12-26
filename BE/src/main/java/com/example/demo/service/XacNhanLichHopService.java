package com.example.demo.service;

import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.PhongHop;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.LichHopRepository;

import lombok.RequiredArgsConstructor;

/** Kiểm tra lịch đi kèm lần trình và xử lý lịch cũ khi chốt phương án thay thế. */
@Service
@RequiredArgsConstructor
class XacNhanLichHopService {
    private final LichHopRepository lichHopRepository;
    private final LichSuPheDuyetService lichSuPheDuyetService;
    private final ThongBaoEmailCuocHop thongBaoEmail;

    // Bên gọi giữ khóa cuộc họp và thực hiện thao tác trong cùng giao dịch phê duyệt.
    void xacNhan(CuocHop cuocHop, LichHop lich, NguoiDung nguoiDuyet, YeuCauPheDuyet yeuCau) {
        kiemTraLichDeXuat(cuocHop, lich, HttpStatus.CONFLICT);
        LichHop lichCu = layLichBiThayThe(lich);
        PhongHop phong = lich.getPhongHop();
        if (phong != null) {
            lichHopRepository.khoaPhongHop(phong);
            kiemTraLichDeXuat(cuocHop, lich, HttpStatus.CONFLICT);
        }

        Integer lichCuId = lichCu == null ? lich.getLichHopId() : lichCu.getLichHopId();
        if (phong != null
                && (!"SAN_SANG".equals(phong.getTrangThai())
                        || !lichHopRepository
                                .khoaLichTrungPhong(
                                        phong.getPhongHopId(),
                                        lich.getLichHopId(),
                                        lichCuId,
                                        lich.getThoiGianBatDau(),
                                        lich.getThoiGianKetThuc())
                                .isEmpty())) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Phòng họp không còn sẵn sàng hoặc đã có lịch trùng. Hãy đề xuất lại lịch.");
        }

        kiemTraNguoiVaSucChua(cuocHop, lich, HttpStatus.CONFLICT);
        ThaoTacCuocHop.thucHien(() -> {
            if (lichCu != null) {
                ThaoTacLichHop.ganVoiLichBiThayThe(lich, lichCu);
                ThaoTacLichHop.danhDauDaBiThayThe(lichCu);
            }
            ThaoTacLichHop.xacNhan(lich, nguoiDuyet);
        });
        Integer nguoiDuyetId = nguoiDuyet == null ? null : nguoiDuyet.getNguoiDungId();
        String hanhDong = nguoiDuyet == null ? "TU_CHOT_LICH_MOI" : "PHE_DUYET";
        String noiDung = nguoiDuyet == null
                ? "Hệ thống chốt lịch mới sau khi đủ phản hồi đồng ý."
                : yeuCau == null
                        ? "Lịch họp đã được xác nhận"
                        : "Lịch họp được xác nhận cùng kế hoạch";
        lichSuPheDuyetService
                .ghiNhan(
                        cuocHop.getCuocHopId(),
                        lich.getLichHopId(),
                        null,
                        nguoiDuyetId,
                        "LICH_HOP",
                        hanhDong,
                        noiDung,
                        yeuCau);
        thongBaoEmail.xacNhanLich(lich, lichCu != null);
    }

    // Từ chối hồ sơ là kết thúc lần trình, không để lịch đã công bố còn chiếm phòng.
    // Không sửa các quyết định phê duyệt cũ; ghi riêng sự kiện hủy lịch.
    void dongLichKhiTuChoiKeHoach(
            CuocHop cuocHop,
            YeuCauPheDuyet yeuCau,
            NguoiDung nguoiThucHien,
            String lyDo) {
        String lyDoLich = lyDo.strip();
        if (lyDoLich.length() > 500) {
            lyDoLich = lyDoLich.substring(0, 500);
        }
        LichHop lichTrinh = yeuCau.getLichHop();
        if (lichTrinh != null && ThaoTacLichHop.dangDeXuat(lichTrinh)) {
            ThaoTacLichHop.tuChoi(lichTrinh, nguoiThucHien, lyDoLich);
        }
        for (LichHop lich : cuocHop.getDanhSachLichHop()) {
            if (!ThaoTacLichHop.daXacNhan(lich)) {
                continue;
            }
            ThaoTacLichHop.huyLich(lich, lyDoLich);
            lichSuPheDuyetService
                    .ghiNhan(
                            cuocHop.getCuocHopId(),
                            lich.getLichHopId(),
                            null,
                            nguoiThucHien.getNguoiDungId(),
                            "LICH_HOP",
                            "HUY",
                            lyDoLich,
                            yeuCau);
            thongBaoEmail.huyLich(lich, lyDoLich);
        }
    }

    void kiemTraLichCuaLanTrinh(
            CuocHop cuocHop,
            LichHop lich,
            LichHop lichDaDuyet,
            HttpStatus status) {
        if (lich == null || !ThaoTacLichHop.daXacNhan(lich)) {
            kiemTraLichTruocKhiTrinh(cuocHop, lich, status);
            return;
        }
        if (lichDaDuyet == null
                || !lichDaDuyet.getLichHopId().equals(lich.getLichHopId())
                || !lichPhuHop(cuocHop, lich)) {
            throw loi(
                    status,
                    "Lịch đã xác nhận không còn phù hợp. Chọn lịch đề xuất còn hiệu lực.");
        }
        if (lich.getPhongHop() != null) {
            lichHopRepository.khoaPhongHop(lich.getPhongHop());
        }
        if (!ThaoTacLichHop.phongSanSang(cuocHop, lich)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Phòng của lịch đã xác nhận không còn sẵn sàng. Hãy đề xuất lại lịch.");
        }
    }

    void kiemTraLichTruocKhiTrinh(CuocHop cuocHop, LichHop lich, HttpStatus status) {
        kiemTraLichDeXuat(cuocHop, lich, status);
        LichHop lichCu = layLichBiThayThe(lich);
        PhongHop phong = lich.getPhongHop();
        if (phong != null) {
            Integer lichCuId = lichCu == null ? lich.getLichHopId() : lichCu.getLichHopId();
            if (!"SAN_SANG".equals(phong.getTrangThai())
                    || lichHopRepository
                            .existsLichHopTrungKhiThayThe(
                                    phong.getPhongHopId(),
                                    lichCuId,
                                    lich.getLichHopId(),
                                    lich.getThoiGianBatDau(),
                                    lich.getThoiGianKetThuc())) {
                throw loi(
                        HttpStatus.CONFLICT,
                        "Phòng họp không còn sẵn sàng hoặc đã có lịch trùng. Hãy đề xuất lại lịch.");
            }
        }
        kiemTraNguoiVaSucChua(cuocHop, lich, status);
    }

    private void kiemTraNguoiVaSucChua(CuocHop cuocHop, LichHop lich, HttpStatus status) {
        var trung = lichHopRepository
                .timNguoiDieuHanhTrungLich(
                        cuocHop.getCuocHopId(),
                        lich.getThoiGianBatDau(),
                        lich.getThoiGianKetThuc());
        if (!trung.isEmpty()) {
            throw loi(
                    status,
                    "Chủ trì hoặc thư ký trùng lịch: " + String.join(", ", trung)
                            + ". Chọn thời gian khác.");
        }
        if (lich.getPhongHop() != null) {
            int soNguoi = lichHopRepository.demNguoiDuKien(cuocHop.getCuocHopId());
            Integer sucChua = lich.getPhongHop().getSucChua();
            if (sucChua == null || soNguoi > sucChua) {
                throw loi(
                        status,
                        "Phòng họp không đủ sức chứa (" + soNguoi + " người dự kiến / " + sucChua
                                + " chỗ).");
            }
        }
    }

    private void kiemTraLichDeXuat(CuocHop cuocHop, LichHop lich, HttpStatus status) {
        if (lich == null || !ThaoTacLichHop.dangDeXuat(lich) || !lichPhuHop(cuocHop, lich)) {
            throw loi(status, "Chọn lịch đề xuất còn hiệu lực và phù hợp với hình thức họp.");
        }
    }

    private boolean lichPhuHop(CuocHop cuocHop, LichHop lich) {
        return lich.getCuocHop() != null
                && cuocHop.getCuocHopId().equals(lich.getCuocHop().getCuocHopId())
                && lich.getThoiGianBatDau() != null
                && lich.getThoiGianBatDau().isAfter(LocalDateTime.now())
                && lich.getThoiGianKetThuc() != null
                && lich.getThoiGianKetThuc().isAfter(lich.getThoiGianBatDau())
                && (!"TRUC_TIEP".equals(cuocHop.getLoaiHinh()) || lich.getPhongHop() != null)
                && (!"TRUC_TUYEN".equals(cuocHop.getLoaiHinh()) || lich.getPhongHop() == null);
    }

    private LichHop layLichBiThayThe(LichHop lich) {
        LichHop lichCu = lich.getLichThayThe();
        Integer cuocHopId = lich.getCuocHop().getCuocHopId();
        if (lichCu == null) {
            return layLichDaXacNhan(cuocHopId);
        }
        if (!cuocHopId.equals(lichCu.getCuocHop().getCuocHopId())
                || !ThaoTacLichHop.daXacNhan(lichCu)) {
            throw loi(HttpStatus.CONFLICT, "Lịch cũ được thay thế không còn hợp lệ.");
        }
        return lichCu;
    }

    LichHop layLichDaXacNhan(Integer cuocHopId) {
        return lichHopRepository
                .findFirstByCuocHop_CuocHopIdAndTrangThaiOrderByLichHopIdDesc(
                        cuocHopId,
                        "DA_XAC_NHAN")
                .orElse(null);
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
