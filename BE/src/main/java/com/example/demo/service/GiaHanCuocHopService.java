package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;

import com.example.demo.dto.request.GiaHanCuocHopRequests.YeuCau;
import com.example.demo.dto.response.GiaHanCuocHopResponses.DuLieu;
import com.example.demo.dto.response.GiaHanCuocHopResponses.Lan;
import com.example.demo.entity.*;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.NhatKyHeThong;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.*;

import lombok.RequiredArgsConstructor;

/** Thay đổi giờ kết thúc hiện hành, không thay đổi hồ sơ kế hoạch đã duyệt. */
@Service
@RequiredArgsConstructor
public class GiaHanCuocHopService {
    private static final String DOI_TUONG = "GIA_HAN_CUOC_HOP";
    private static final JsonMapper JSON = JsonMapper.builder().build();
    private final CuocHopRepository cuocHopRepository;
    private final LichHopRepository lichRepository;
    private final ThanhVienCuocHopRepository thanhVienRepository;
    private final NhatKyHeThongRepository nhatKy;
    private final ThanhVienCuocHopService thanhVienService;
    private final NguoiDungHienTaiService nguoiDungService;
    private final ThongBaoService thongBao;
    private final ThongBaoEmailCuocHop email;
    private final CapNhatHoSoRealtime realtime;

    @Transactional(readOnly = true)
    public DuLieu xem(Integer id, Integer actor) {
        thanhVienService.layPhongHop(id, actor);
        CuocHop cuocHop = cuocHopRepository
                .findById(id)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        return duLieu(cuocHop, actor);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public DuLieu giaHan(Integer id, Integer actor, YeuCau request) {
        NguoiDung nguoi = nguoiDungService.layTaiKhoanHoatDong(actor);
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(id)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (!ThaoTacCuocHop.laNguoiChuTri(cuocHop, actor)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ chủ trì được gia hạn cuộc họp");
        }
        if (!ThaoTacCuocHop.dangDienRa(cuocHop)) {
            throw loi(HttpStatus.CONFLICT, "Chỉ gia hạn cuộc họp đang diễn ra");
        }
        if (request == null
                || request.soPhut() == null
                || request.soPhut() < 1
                || request.soPhut() > 120
                || request.lyDo() == null
                || request.lyDo().isBlank()
                || request.lyDo().strip().length() > 500) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Chọn từ 1 đến 120 phút và nhập lý do tối đa 500 ký tự");
        }
        LichHop lich = lichRepository
                .findFirstByCuocHop_CuocHopIdAndTrangThaiOrderByLichHopIdDesc(id, "DA_XAC_NHAN")
                .orElseThrow(() -> loi(HttpStatus.CONFLICT, "Chưa có lịch đã xác nhận"));
        LocalDateTime cu = lich.getThoiGianKetThuc();
        if (!Objects.equals(cu, request.ketThucDangHieuLuc())) {
            throw loi(HttpStatus.CONFLICT, "Giờ kết thúc đã thay đổi. Tải lại rồi thử lại.");
        }
        LocalDateTime now = LocalDateTime.now().withNano(0);
        LocalDateTime moi = mocKetThucMoi(cu, now, request.soPhut());
        if (lich.getPhongHop() != null) {
            lichRepository.khoaPhongHop(lich.getPhongHop());
            if (!lichRepository
                    .khoaLichTrungPhong(
                            lich.getPhongHop().getPhongHopId(),
                            lich.getLichHopId(),
                            lich.getLichHopId(),
                            cu,
                            moi)
                    .isEmpty()) {
                throw loi(HttpStatus.CONFLICT, "Phòng họp đã có lịch khác trong thời gian gia hạn");
            }
        }
        Set<String> trung = new LinkedHashSet<>(
                lichRepository.timNguoiDieuHanhTrungLich(id, cu, moi));
        List<ThanhVienCuocHop> thanhVien = thanhVienRepository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(id);
        Set<Integer> idsTrung = new LinkedHashSet<>(
                thanhVienRepository.timNguoiTrungLich(id, cu, moi));
        themTenNguoiTrungLich(thanhVien, cuocHop, idsTrung, trung);
        if (!trung.isEmpty()) {
            throw loi(HttpStatus.CONFLICT, "Trùng lịch của: " + String.join(", ", trung));
        }
        lich.setThoiGianKetThuc(moi);
        lichRepository.save(lich);
        Lan lan = new Lan(
                cu.toString(),
                moi.toString(),
                request.lyDo().strip(),
                now.toString(),
                nguoi.getHoTen());
        NhatKyHeThong row = new NhatKyHeThong();
        row.setNguoiDung(nguoi);
        row.setDoiTuong(DOI_TUONG);
        row.setDoiTuongId(id);
        row.setHanhDong("GIA_HAN");
        row.setChiTiet(JSON.writeValueAsString(lan));
        nhatKy.save(row);
        Set<Integer> ids = realtime.nguoiNhanCapNhatLich(cuocHop, lich, true);
        thongBao
                .guiTheoId(cuocHop,
                        actor,
                        "LICH_HOP_GIA_HAN",
                        "Cuộc họp được gia hạn",
                        cuocHop.getTieuDe() + " · Kết thúc mới: "
                                + moi
                                        .format(java.time.format.DateTimeFormatter
                                                        .ofPattern("HH:mm dd/MM/yyyy"))
                                + " · Lý do: " + lan.lyDo(),
                        ids);
        email.giaHanLich(lich, lan.lyDo());
        realtime.baoCuocHop(cuocHop, actor);
        return duLieu(cuocHop, actor);
    }

    static LocalDateTime mocKetThucMoi(LocalDateTime cu, LocalDateTime thoiDiemHienTai, int phut) {
        return (cu.isAfter(thoiDiemHienTai) ? cu : thoiDiemHienTai).plusMinutes(phut);
    }

    private DuLieu duLieu(CuocHop cuocHop, Integer actor) {
        LichHop lich = lichRepository
                .findFirstByCuocHop_CuocHopIdAndTrangThaiOrderByLichHopIdDesc(cuocHop.getCuocHopId(),
                        "DA_XAC_NHAN")
                .orElse(null);
        List<Lan> lichSu = docCacLanGiaHan(cuocHop);
        String cu = lich == null ? null : lich.getThoiGianKetThuc().toString();
        return new DuLieu(
                lichSu.isEmpty() ? cu : lichSu.getLast().ketThucCu(),
                cu,
                LocalDateTime.now().toString(),
                lich != null
                        && ThaoTacCuocHop.dangDienRa(cuocHop)
                        && ThaoTacCuocHop.laNguoiChuTri(cuocHop, actor),
                lichSu);
    }

    private static ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }

    private void themTenNguoiTrungLich(
            List<ThanhVienCuocHop> thanhVien,
            CuocHop cuocHop,
            Set<Integer> idsTrung,
            Set<String> trung) {
        for (ThanhVienCuocHop mucThanhVien : thanhVien) {
            if (!"DA_XAC_NHAN".equals(mucThanhVien.getTrangThaiMoi())
                    || "NAM_THONG_TIN".equals(QuyTacLoiMoiHop.loaiThamDu(cuocHop, mucThanhVien))
                    || !idsTrung.contains(mucThanhVien.getId().getNguoiDungId())) {
                continue;
            }
            String giaTri = mucThanhVien.getNguoiDung().getHoTen();
            trung.add(giaTri);
        }
    }

    private List<Lan> docCacLanGiaHan(CuocHop cuocHop) {
        List<Lan> ketQua = new ArrayList<>();
        for (NhatKyHeThong nhatKyHeThong :
                nhatKy.findByDoiTuongAndDoiTuongIdOrderByNhatKyIdDesc(
                        DOI_TUONG, cuocHop.getCuocHopId())) {
            Lan lan = JSON.readValue(nhatKyHeThong.getChiTiet(), Lan.class);
            ketQua.add(lan);
        }
        return Collections.unmodifiableList(ketQua);
    }
}
