package com.example.demo.service;

import com.example.demo.dto.response.NhatKyThamDuResponses;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.dto.request.NoiDungThuMoi;
import com.example.demo.dto.response.ThanhVienCuocHopResponse;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.ThanhVienCuocHopId;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.NguoiDungRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;
import lombok.RequiredArgsConstructor;
import com.example.demo.dto.response.CuocHopDangDienRaResponse;

import com.example.demo.dto.response.LoiMoiChoPhanHoiResponse;
import com.example.demo.dto.response.NguoiCoTheMoiResponse;

@Service
@RequiredArgsConstructor
public class ThanhVienCuocHopService {
    private final CuocHopRepository cuocHopRepository;
    private final NguoiDungRepository nguoiDungRepository;
    private final ThanhVienCuocHopRepository thanhVienCuocHopRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final PhanQuyenCuocHopService phanQuyenCuocHopService;
    private final PhanCongXuLyKeHoachService phanCongXuLyKeHoachService;
    private final YeuCauPheDuyetRepository yeuCauPheDuyetRepository;
    private final CapNhatHoSoRealtime capNhatRealtime;
    private final ThongBaoService thongBaoService;
    private final ThongBaoEmailCuocHop thongBaoEmail;
    private final DiemDanhCuocHopService diemDanhCuocHopService;

    @Transactional
    public void moiThanhVien(
            Integer cuocHopId,
            Integer nguoiDuocMoiId,
            Integer thuKyId,
            NoiDungThuMoi thuMoi) {
        moiThanhVien(cuocHopId, nguoiDuocMoiId, thuKyId, thuMoi, null);
    }

    @Transactional
    public void moiThanhVien(
            Integer cuocHopId,
            Integer nguoiDuocMoiId,
            Integer thuKyId,
            NoiDungThuMoi thuMoi,
            String loaiThamDu) {
        moiDanhSachThanhVien(
                cuocHopId,
                java.util.Collections.singletonList(nguoiDuocMoiId),
                thuKyId,
                thuMoi,
                loaiThamDu == null || nguoiDuocMoiId == null
                        ? Map.of()
                        : Map.of(nguoiDuocMoiId, loaiThamDu));
    }

    @Transactional
    public void moiDanhSachThanhVien(
            Integer cuocHopId,
            List<Integer> nguoiDuocMoiIds,
            Integer thuKyId,
            NoiDungThuMoi thuMoi) {
        moiDanhSachThanhVien(cuocHopId, nguoiDuocMoiIds, thuKyId, thuMoi, Map.of());
    }

    @Transactional
    public void moiDanhSachThanhVien(
            Integer cuocHopId,
            List<Integer> nguoiDuocMoiIds,
            Integer thuKyId,
            NoiDungThuMoi thuMoi,
            Map<Integer, String> loaiThamDuTheoNguoi) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        if (nguoiDuocMoiIds == null
                || nguoiDuocMoiIds.isEmpty()
                || nguoiDuocMoiIds.stream().anyMatch(id -> id == null || id <= 0)) {
            throw loi(HttpStatus.BAD_REQUEST, "Vui lòng chọn người tham dự hợp lệ");
        }
        CuocHop ch = khoaCuocHop(cuocHopId);
        kiemTraThuKy(cuocHopId, thuKyId);
        YeuCauPheDuyet keHoachMoi = layKeHoachCoTheMoi(ch);
        Map<Integer, String> phanLoai = loaiThamDuTheoNguoi == null
                ? Map.of()
                : loaiThamDuTheoNguoi;
        if (phanLoai
                .entrySet()
                .stream()
                .anyMatch(
                        muc -> !nguoiDuocMoiIds.contains(muc.getKey())
                                || !QuyTacLoiMoiHop.loaiHopLe(muc.getValue()))) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Loại tham dự không hợp lệ hoặc không thuộc danh sách được mời");
        }
        Set<Integer> dieuHanh = idsDieuHanh(ch, keHoachMoi);
        if (nguoiDuocMoiIds.stream().anyMatch(dieuHanh::contains)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chủ trì hoặc thư ký tổ chức đã được phân công, không cần mời với vai trò thành viên");
        }
        Map<String, List<NguoiDung>> nguoiNhanTheoLoai = new java.util.LinkedHashMap<>();
        for (Integer nguoiDuocMoiId : new java.util.LinkedHashSet<>(nguoiDuocMoiIds)) {
            ThanhVienCuocHop tv = themThanhVienDuocMoi(
                    ch,
                    nguoiDuocMoiId,
                    phanLoai.get(nguoiDuocMoiId));
            nguoiNhanTheoLoai
                    .computeIfAbsent(tv.getLoaiThamDu(), k -> new ArrayList<>())
                    .add(tv.getNguoiDung());
        }
        for (var muc : nguoiNhanTheoLoai.entrySet()) {
            String nhan = QuyTacLoiMoiHop.nhan(muc.getKey());
            thongBaoEmail.moiHop(keHoachMoi, muc.getValue(), thuMoi, nhan);
            thongBaoService
                    .gui(
                            ch,
                            thuKyId,
                            "LOI_MOI_HOP",
                            "Bạn có lời mời họp",
                            ch.getTieuDe() + " · " + nhan,
                            muc.getValue().toArray(NguoiDung[]::new));
        }
        capNhatRealtime.baoCuocHop(ch, thuKyId);
    }

    /** Mời lại sau thu hồi/từ chối: tái sử dụng khóa ghép, không mở lại bằng gửi email nhắc. */
    @Transactional
    public void moiLai(
            Integer cuocHopId,
            Integer nguoiDuocMoiId,
            Integer thuKyId,
            NoiDungThuMoi thuMoi,
            String loaiThamDu,
            Integer phienBan) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop hop = khoaCuocHop(cuocHopId);
        kiemTraThuKy(cuocHopId, thuKyId);
        YeuCauPheDuyet keHoach = layKeHoachCoTheMoi(hop);
        if (idsDieuHanh(hop, keHoach).contains(nguoiDuocMoiId)) {
            throw loi(HttpStatus.CONFLICT, "Người này hiện đã được phân công điều hành");
        }
        ThanhVienCuocHop tv = thanhVienCuocHopRepository
                .findByIdForUpdate(taoId(cuocHopId, nguoiDuocMoiId))
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy lời mời cũ"));
        kiemTraPhienBan(tv, phienBan);
        if (!QuyTacLoiMoiHop.coTheMoiLai(tv)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ mời lại lời mời đã thu hồi hoặc từ chối, chưa điểm danh");
        }
        NguoiDung nguoiNhan = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDuocMoiId);
        String loai = chonLoaiThamDu(
                hop,
                nguoiNhan,
                loaiThamDu == null ? tv.getLoaiThamDu() : loaiThamDu);
        khoiTaoLoiMoi(tv, loai);
        String nhan = QuyTacLoiMoiHop.nhan(loai);
        thongBaoEmail.moiHop(keHoach, List.of(nguoiNhan), thuMoi, nhan);
        thongBaoService
                .gui(
                        hop,
                        thuKyId,
                        "LOI_MOI_HOP",
                        "Bạn được mời lại tham dự cuộc họp",
                        hop.getTieuDe() + " · " + nhan + ". Vui lòng phản hồi lời mời mới.",
                        nguoiNhan);
        capNhatRealtime.baoCuocHop(hop, thuKyId);
    }

    /** Bổ sung phân loại cho lời mời cũ không xác định được từ đề xuất; không đổi phản hồi. */
    @Transactional
    public void phanLoaiLoiMoiCu(
            Integer cuocHopId,
            Integer nguoiDuocMoiId,
            Integer thuKyId,
            String loai,
            Integer phienBan) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop hop = khoaCuocHop(cuocHopId);
        kiemTraThuKy(cuocHopId, thuKyId);
        layKeHoachCoTheMoi(hop);
        ThanhVienCuocHop tv = thanhVienCuocHopRepository
                .findByIdForUpdate(taoId(cuocHopId, nguoiDuocMoiId))
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy lời mời"));
        kiemTraPhienBan(tv, phienBan);
        if (!QuyTacLoiMoiHop.CHUA_PHAN_LOAI.equals(loaiThamDu(tv))
                || !coLoiMoiHopLe(tv)
                || !QuyTacLoiMoiHop.chuaDiemDanh(tv)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ bổ sung loại cho lời mời cũ còn hiệu lực, chưa phân loại và chưa điểm danh");
        }
        if (!QuyTacLoiMoiHop.loaiHopLe(loai)) {
            throw loi(HttpStatus.BAD_REQUEST, "Loại tham dự không hợp lệ");
        }
        tv.setLoaiThamDu(loai);
        tv.setPhienBanLoiMoi(tv.getPhienBanLoiMoi() + 1);
        thongBaoService
                .gui(
                        hop,
                        thuKyId,
                        "LOI_MOI_HOP",
                        "Đã bổ sung loại tham dự",
                        hop.getTieuDe() + " · " + QuyTacLoiMoiHop.nhan(loai),
                        tv.getNguoiDung());
        capNhatRealtime.baoCuocHop(hop, thuKyId);
    }

    @Transactional
    public void guiLaiEmailLoiMoi(
            Integer cuocHopId,
            Integer nguoiDuocMoiId,
            Integer thuKyId,
            NoiDungThuMoi thuMoi) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop cuocHop = khoaCuocHop(cuocHopId);
        kiemTraThuKy(cuocHopId, thuKyId);
        YeuCauPheDuyet keHoachMoi = layKeHoachCoTheMoi(cuocHop);
        ThanhVienCuocHop thanhVien = thanhVienCuocHopRepository
                .findByIdForUpdate(taoId(cuocHopId, nguoiDuocMoiId))
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy lời mời"));
        if (!"THAM_DU".equals(thanhVien.getVaiTroTaiCuocHop())
                || !"CHO_PHAN_HOI".equals(thanhVien.getTrangThaiMoi())) {
            throw loi(HttpStatus.CONFLICT, "Chỉ gửi lại email cho lời mời đang chờ phản hồi");
        }
        NguoiDung nguoiNhan = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDuocMoiId);
        if (!thongBaoEmail
                .moiHop(
                        keHoachMoi,
                        List.of(nguoiNhan),
                        thuMoi,
                        QuyTacLoiMoiHop.nhan(loaiThamDu(thanhVien)))) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Kiểm tra email người nhận và cấu hình gửi mail của hệ thống");
        }
    }

    @Transactional
    public void thuHoiLoiMoi(Integer cuocHopId, Integer nguoiDuocMoiId, Integer thuKyId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop cuocHop = khoaCuocHop(cuocHopId);
        kiemTraThuKy(cuocHopId, thuKyId);
        ThanhVienCuocHop thanhVien = thanhVienCuocHopRepository
                .findByIdForUpdate(taoId(cuocHopId, nguoiDuocMoiId))
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy lời mời"));
        if (!"THAM_DU".equals(thanhVien.getVaiTroTaiCuocHop())) {
            throw loi(HttpStatus.CONFLICT, "Chỉ thu hồi lời mời của người tham dự");
        }
        if ("DA_HUY".equals(thanhVien.getTrangThaiMoi())) {
            return;
        }
        if (!ThaoTacCuocHop.coTheThuHoiLoiMoi(cuocHop)
                || !coLoiMoiHopLe(thanhVien)
                || !QuyTacLoiMoiHop.chuaDiemDanh(thanhVien)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ thu hồi lời mời còn hiệu lực trước khi cuộc họp bắt đầu và khi không chờ chốt dời lịch");
        }
        thanhVien.setTrangThaiMoi("DA_HUY");
        thanhVien.setPhienBanLoiMoi(thanhVien.getPhienBanLoiMoi() + 1);
        thongBaoService
                .gui(
                        cuocHop,
                        thuKyId,
                        "LOI_MOI_THU_HOI",
                        "Lời mời họp đã được thu hồi",
                        cuocHop.getTieuDe(),
                        thanhVien.getNguoiDung());
        capNhatRealtime.baoCuocHop(cuocHop, thuKyId);
        capNhatRealtime.baoCho(nguoiDuocMoiId);
    }

    private YeuCauPheDuyet layKeHoachCoTheMoi(CuocHop cuocHop) {
        YeuCauPheDuyet keHoach = layKeHoachMoiNhat(cuocHop.getCuocHopId());
        if (!ThaoTacCuocHop.coTheLapLich(cuocHop)
                || !ThaoTacCuocHop.coLichMoiThamDu(cuocHop, keHoach)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Cần kế hoạch đã duyệt và lịch sắp tới đã xác nhận trước khi gửi lời mời");
        }
        return keHoach;
    }

    private ThanhVienCuocHop themThanhVienDuocMoi(
            CuocHop ch,
            Integer nguoiDuocMoiId,
            String loaiThamDu) {
        NguoiDung nd = nguoiDungRepository
                .findById(nguoiDuocMoiId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy người được mời"));
        if (!NguoiDungHienTaiService.dangHoatDong(nd)) {
            throw loi(HttpStatus.CONFLICT, "Tài khoản được mời không hoạt động");
        }
        ThanhVienCuocHopId id = taoId(ch.getCuocHopId(), nguoiDuocMoiId);
        if (thanhVienCuocHopRepository.existsById(id)) {
            throw loi(HttpStatus.CONFLICT, "Người dùng đã có trong cuộc họp");
        }
        ThanhVienCuocHop tv = new ThanhVienCuocHop();
        tv.setId(id);
        tv.setCuocHop(ch);
        tv.setNguoiDung(nd);
        tv.setVaiTroTaiCuocHop("THAM_DU");
        khoiTaoLoiMoi(tv, chonLoaiThamDu(ch, nd, loaiThamDu));
        thanhVienCuocHopRepository.themMoi(tv);
        return tv;
    }

    private void khoiTaoLoiMoi(ThanhVienCuocHop tv, String loai) {
        tv.setNgayMoi(LocalDateTime.now());
        tv.setTrangThaiMoi("CHO_PHAN_HOI");
        tv.setTrangThaiThamDu("CHUA_DIEM_DANH");
        tv.setLoaiThamDu(loai);
        tv.setLoaiPhanHoi(null);
        tv.setLyDoPhanHoi(null);
        tv.setThoiGianPhanHoi(null);
        tv.setPhienBanLoiMoi(tv.getPhienBanLoiMoi() + 1);
    }

    String loaiThamDu(ThanhVienCuocHop tv) {
        return QuyTacLoiMoiHop.loaiThamDu(tv.getCuocHop(), tv);
    }

    private String loaiDeXuat(CuocHop hop, NguoiDung nd) {
        if (hop == null || hop.getDeXuat() == null || nd == null) {
            return null;
        }
        String banChup = QuyTacLoiMoiHop.banChupNguoiDung(nd);
        return hop.getDeXuat().loaiThamDuDeXuat(nd.getNguoiDungId(), banChup);
    }

    private String chonLoaiThamDu(CuocHop hop, NguoiDung nd, String loai) {
        if (loai != null && !QuyTacLoiMoiHop.loaiHopLe(loai)) {
            throw loi(HttpStatus.BAD_REQUEST, "Loại tham dự không hợp lệ");
        }
        String tuDeXuat = loaiDeXuat(hop, nd);
        if (tuDeXuat != null) {
            if (loai != null && !tuDeXuat.equals(loai)) {
                throw loi(
                        HttpStatus.CONFLICT,
                        "Loại tham dự phải khớp với thành phần trong đề xuất đã duyệt");
            }
            return tuDeXuat;
        }
        // API cũ không gửi loại; người được bổ sung ngoài đề xuất mặc định nắm thông tin.
        return loai == null ? QuyTacLoiMoiHop.NAM_THONG_TIN : loai;
    }

    private void kiemTraPhienBan(ThanhVienCuocHop tv, Integer phienBan) {
        if (phienBan != null && phienBan != tv.getPhienBanLoiMoi()) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Lời mời đã thay đổi, vui lòng tải lại trước khi thao tác");
        }
    }

    @Transactional(readOnly = true)
    public List<ThanhVienCuocHopResponse> layDanhSachThanhVien(Integer cuocHopId, Integer thuKyId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        if (cuocHopId == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Thiếu mã cuộc họp");
        }
        CuocHop ch = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (!phanCongXuLyKeHoachService.laThuKyThamGia(cuocHopId, thuKyId)
                && !ThaoTacCuocHop.laNguoiChuTri(ch, thuKyId)
                && !ThaoTacCuocHop.laNguoiDeXuat(ch, thuKyId)) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền xem danh sách thành viên cuộc họp này");
        }
        Set<Integer> trungLich = nguoiTrungLich(ch);
        return thanhVienCuocHopRepository
                .findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHopId)
                .stream()
                .map(
                        tv -> new ThanhVienCuocHopResponse(
                                tv.getId().getNguoiDungId(),
                                tv.getNguoiDung().getHoTen(),
                                tv.getNguoiDung().getChucVu(),
                                tv.getNguoiDung().getPhongBan() == null
                                        ? null
                                        : tv.getNguoiDung().getPhongBan().getTenPhongBan(),
                                tv.getVaiTroTaiCuocHop(),
                                tv.getTrangThaiMoi(),
                                tv.getTrangThaiThamDu(),
                                tv.getThoiGianDiemDanh(),
                                tv.getThoiGianRoiCuocHop(),
                                tv.getThoiGianTuDiemDanh(),
                                tv.getThoiGianDoiChieuDiemDanh(),
                                tv.getNgayMoi(),
                                trungLich.contains(tv.getId().getNguoiDungId()),
                                loaiThamDu(tv),
                                tv.getLoaiPhanHoi(),
                                tv.getLyDoPhanHoi(),
                                tv.getThoiGianPhanHoi(),
                                tv.getPhienBanLoiMoi(),
                                QuyTacLoiMoiHop.coTheMoiLai(tv)))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<NguoiCoTheMoiResponse> layNguoiCoTheMoi(
            Integer cuocHopId,
            Integer thuKyId) {

        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);

        if (cuocHopId == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Thiếu mã cuộc họp");
        }

        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(
                        () -> loi(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));

        kiemTraThuKy(cuocHopId, thuKyId);
        YeuCauPheDuyet keHoach = layKeHoachCoTheMoi(cuocHop);
        Set<Integer> dieuHanh = idsDieuHanh(cuocHop, keHoach);

        Set<Integer> idsDaThamGia = thanhVienCuocHopRepository
                .findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHopId)
                .stream()
                .map(thanhVien -> thanhVien.getId().getNguoiDungId())
                .collect(Collectors.toSet());

        Set<Integer> trungLich = nguoiTrungLich(cuocHop);
        return nguoiDungRepository
                .findAll()
                .stream()
                .filter(NguoiDungHienTaiService::dangHoatDong)
                .filter(
                        nguoiDung -> !idsDaThamGia.contains(nguoiDung.getNguoiDungId())
                                && !dieuHanh.contains(nguoiDung.getNguoiDungId()))
                .map(
                        nguoiDung -> new NguoiCoTheMoiResponse(
                                nguoiDung.getNguoiDungId(),
                                nguoiDung.getHoTen(),
                                nguoiDung.getPhongBan() == null
                                        ? null
                                        : nguoiDung.getPhongBan().getTenPhongBan(),
                                nguoiDung.getChucVu(),
                                false,
                                trungLich.contains(nguoiDung.getNguoiDungId()),
                                loaiDeXuat(cuocHop, nguoiDung)))
                .sorted(Comparator.comparing(NguoiCoTheMoiResponse::hoTen))
                .toList();
    }

    private Set<Integer> nguoiTrungLich(CuocHop hop) {
        var lich = ThaoTacCuocHop.lichHienHanh(hop);
        if (lich == null || lich.getThoiGianBatDau() == null || lich.getThoiGianKetThuc() == null) {
            return Set.of();
        }
        return new java.util.HashSet<>(
                thanhVienCuocHopRepository
                        .timNguoiTrungLich(
                                hop.getCuocHopId(),
                                lich.getThoiGianBatDau(),
                                lich.getThoiGianKetThuc()));
    }

    private Set<Integer> idsDieuHanh(CuocHop hop, YeuCauPheDuyet keHoach) {
        return java.util.stream.Stream
                .of(
                        hop.getNguoiChuTri(),
                        hop.getThuKyCuocHop(),
                        keHoach == null ? null : keHoach.getThuKyBanGiao())
                .filter(Objects::nonNull)
                .map(NguoiDung::getNguoiDungId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
    }

    @Transactional
    public void phanHoiLoiMoi(Integer cuocHopId, Integer nguoiDungId, boolean thamDu) {
        phanHoiLoiMoi(cuocHopId, nguoiDungId, thamDu, null, null);
    }

    @Transactional
    public void phanHoiLoiMoi(
            Integer cuocHopId,
            Integer nguoiDungId,
            boolean thamDu,
            String lyDo,
            Integer phienBan) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = khoaCuocHop(cuocHopId);
        if (!coLichKeHoachDaDuyet(cuocHop)) {
            throw loi(HttpStatus.CONFLICT, "Cuộc họp không còn nhận phản hồi lời mời");
        }
        ThanhVienCuocHop thanhVien = thanhVienCuocHopRepository
                .findByIdForUpdate(taoId(cuocHopId, nguoiDungId))
                .orElse(null);
        if (thanhVien == null || !"THAM_DU".equals(thanhVien.getVaiTroTaiCuocHop())) {
            throw loi(HttpStatus.NOT_FOUND, "Không tìm thấy lời mời của bạn");
        }
        kiemTraPhienBan(thanhVien, phienBan);
        if (!QuyTacLoiMoiHop.coThePhanHoi(thanhVien)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Lời mời đã thu hồi hoặc đã điểm danh, không thể thay đổi phản hồi");
        }
        String trangThaiCu = thanhVien.getTrangThaiMoi();
        String trangThaiMoi = thamDu ? "DA_XAC_NHAN" : "TU_CHOI";
        // Gửi lại cùng phản hồi không làm tăng phiên bản hoặc phát thêm thông báo.
        if (trangThaiMoi.equals(trangThaiCu)) {
            return;
        }
        String lyDoSach = lyDo == null ? "" : lyDo.strip();
        if (!thamDu && (lyDoSach.isBlank() || lyDoSach.length() > 500)) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập lý do từ chối/xin vắng (tối đa 500 ký tự)");
        }
        String cachPhanHoi = QuyTacLoiMoiHop.loaiPhanHoi(trangThaiCu, thamDu);
        thanhVien.setTrangThaiMoi(trangThaiMoi);
        thanhVien.setLoaiPhanHoi(cachPhanHoi);
        thanhVien.setLyDoPhanHoi(thamDu ? null : lyDoSach);
        thanhVien.setThoiGianPhanHoi(LocalDateTime.now());
        thanhVien.setPhienBanLoiMoi(thanhVien.getPhienBanLoiMoi() + 1);
        var lanTrinh = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId);
        String hanhDong = moTaPhanHoi(thamDu, trangThaiCu, cachPhanHoi);
        thongBaoService
                .gui(
                        cuocHop,
                        nguoiDungId,
                        "PHAN_HOI_LOI_MOI",
                        "Có phản hồi lời mời họp",
                        thanhVien.getNguoiDung().getHoTen() + hanhDong + cuocHop.getTieuDe() + " · "
                                + QuyTacLoiMoiHop.nhan(loaiThamDu(thanhVien))
                                + (thamDu ? "" : ". Lý do: " + lyDoSach),
                        cuocHop.getThuKyCuocHop(),
                        cuocHop.getNguoiChuTri(),
                        lanTrinh == null ? null : lanTrinh.getThuKyBanGiao());
        capNhatRealtime.baoCuocHop(cuocHop, nguoiDungId);
    }

    private String moTaPhanHoi(boolean thamDu, String trangThaiCu, String cachPhanHoi) {
        if (thamDu) {
            return "TU_CHOI".equals(trangThaiCu) ? " xác nhận tham dự lại " : " xác nhận tham dự ";
        }
        if ("XIN_VANG".equals(cachPhanHoi)) {
            return " báo xin vắng sau khi đã xác nhận ";
        }
        return " từ chối tham dự ";
    }

    @Transactional(readOnly = true)
    public List<LoiMoiChoPhanHoiResponse> layLoiMoiChoPhanHoi(Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);

        return thanhVienCuocHopRepository
                .findById_NguoiDungIdAndVaiTroTaiCuocHopAndTrangThaiMoi(
                        nguoiDungId,
                        "THAM_DU",
                        "CHO_PHAN_HOI")
                .stream()
                .filter(tv -> ThaoTacCuocHop.coTheLapLich(tv.getCuocHop()))
                .filter(tv -> coLichKeHoachDaDuyet(tv.getCuocHop()))
                .map(this::chuyenLoiMoi)
                .toList();
    }

    private LoiMoiChoPhanHoiResponse chuyenLoiMoi(ThanhVienCuocHop thanhVien) {
        CuocHop cuocHop = thanhVien.getCuocHop();
        var lich = ThaoTacCuocHop.lichHienHanh(cuocHop);
        if (lich == null || !ThaoTacLichHop.daXacNhan(lich)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Lịch gắn với kế hoạch mới nhất chưa được xác nhận");
        }
        return new LoiMoiChoPhanHoiResponse(
                cuocHop.getCuocHopId(),
                cuocHop.getMaCuocHop(),
                cuocHop.getTieuDe(),
                lich.getThoiGianBatDau(),
                lich.getThoiGianKetThuc(),
                lich.getPhongHop() == null ? null : lich.getPhongHop().getTenPhongHop(),
                cuocHop.getLoaiHinh(),
                cuocHop.getNguoiChuTri() == null ? null : cuocHop.getNguoiChuTri().getHoTen(),
                cuocHop.getMucTieu(),
                cuocHop.getNoiDungDuKien(),
                thanhVien.getNgayMoi(),
                loaiThamDu(thanhVien));
    }

    boolean coLichKeHoachDaDuyet(CuocHop cuocHop) {
        return ThaoTacCuocHop.coTheLapLich(cuocHop)
                && ThaoTacCuocHop
                        .coLichMoiThamDu(
                                cuocHop,
                                layKeHoachMoiNhat(cuocHop.getCuocHopId()));
    }

    private YeuCauPheDuyet layKeHoachMoiNhat(Integer cuocHopId) {
        return yeuCauPheDuyetRepository
                .findFirstByCuocHop_CuocHopIdAndLoaiYeuCauOrderByYeuCauPheDuyetIdDesc(
                        cuocHopId,
                        LoaiYeuCau.KE_HOACH_CUOC_HOP)
                .orElse(null);
    }

    void baoCuocHopBatDau(CuocHop cuocHop, Integer nguoiBatDauId) {
        YeuCauPheDuyet lanTrinh = phanCongXuLyKeHoachService
                .layLanTrinhMoiNhat(cuocHop.getCuocHopId());
        NguoiDung thuKy = lanTrinh != null && lanTrinh.getThuKyBanGiao() != null
                ? lanTrinh.getThuKyBanGiao()
                : phanCongXuLyKeHoachService.layThuKyBanDau(cuocHop.getCuocHopId());
        themNguoiDieuHanhNeuThieu(cuocHop, cuocHop.getNguoiChuTri(), "CHU_TRI");
        themNguoiDieuHanhNeuThieu(cuocHop, thuKy, "THU_KY_CUOC_HOP");

        List<NguoiDung> nguoiNhan = new ArrayList<>();
        nguoiNhan.add(cuocHop.getNguoiChuTri());
        nguoiNhan.add(thuKy);
        thanhVienCuocHopRepository
                .findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHop.getCuocHopId())
                .stream()
                .filter(ThanhVienCuocHopService::coLoiMoiHopLe)
                .map(ThanhVienCuocHop::getNguoiDung)
                .forEach(nguoiNhan::add);
        thongBaoService
                .gui(
                        cuocHop,
                        nguoiBatDauId,
                        "CUOC_HOP_BAT_DAU",
                        "Cuộc họp đã bắt đầu",
                        cuocHop.getTieuDe(),
                        nguoiNhan
                                .stream()
                                .filter(Objects::nonNull)
                                .filter(NguoiDungHienTaiService::dangHoatDong)
                                .toArray(NguoiDung[]::new));
    }

    private void themNguoiDieuHanhNeuThieu(CuocHop cuocHop, NguoiDung nguoiDung, String vaiTro) {
        if (nguoiDung == null || !NguoiDungHienTaiService.dangHoatDong(nguoiDung)) {
            return;
        }
        ThanhVienCuocHopId id = taoId(cuocHop.getCuocHopId(), nguoiDung.getNguoiDungId());
        if (!thanhVienCuocHopRepository.existsById(id)) {
            thanhVienCuocHopRepository
                    .themMoi(taoThanhVienDieuHanh(cuocHop, nguoiDung, id, vaiTro));
        }
    }

    private ThanhVienCuocHop taoThanhVienDieuHanh(
            CuocHop cuocHop,
            NguoiDung nguoiDung,
            ThanhVienCuocHopId id,
            String vaiTro) {
        ThanhVienCuocHop thanhVien = new ThanhVienCuocHop();
        thanhVien.setId(id);
        thanhVien.setCuocHop(cuocHop);
        thanhVien.setNguoiDung(nguoiDung);
        thanhVien.setVaiTroTaiCuocHop(vaiTro);
        thanhVien.setTrangThaiMoi("DA_XAC_NHAN");
        return thanhVien;
    }

    @Transactional(readOnly = true)
    public List<CuocHopDangDienRaResponse> layCuocHopDangDienRaCuaToi(Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        return cuocHopRepository
                .findCuocHopDangDienRaGanVoiNguoiDung(nguoiDungId)
                .stream()
                .filter(ThaoTacCuocHop::dangDienRa)
                .map(cuocHop -> taoPhongHop(cuocHop, nguoiDungId))
                .filter(Objects::nonNull)
                .toList();
    }

    @Transactional(readOnly = true)
    public CuocHopDangDienRaResponse layPhongHop(Integer cuocHopId, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        CuocHopDangDienRaResponse phongHop = taoPhongHop(cuocHop, nguoiDungId);
        if (phongHop == null) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn không thuộc cuộc họp này");
        }
        if (!ThaoTacCuocHop.daBatDau(cuocHop)) {
            throw loi(HttpStatus.CONFLICT, "Cuộc họp chưa bắt đầu");
        }
        return phongHop;
    }

    private CuocHopDangDienRaResponse taoPhongHop(CuocHop cuocHop, Integer nguoiDungId) {
        ThanhVienCuocHop tv = thanhVienCuocHopRepository
                .findById(taoId(cuocHop.getCuocHopId(), nguoiDungId))
                .orElse(null);
        boolean laChuTri = ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId);
        boolean laThuKy = phanCongXuLyKeHoachService.laThuKyToChuc(cuocHop, nguoiDungId);
        // Sau khi hoàn tất văn bản, thư ký bàn giao vẫn được tra cứu phòng lưu trữ,
        // nhưng không lấy lại quyền điều hành hoặc chỉnh sửa dữ liệu.
        boolean thuKyLuuTru = "DA_KET_THUC".equals(cuocHop.getTrangThai())
                && phanCongXuLyKeHoachService.laThuKyDuocBanGiaoHoSo(cuocHop, nguoiDungId);
        if (!laChuTri && !laThuKy && !thuKyLuuTru && !coLoiMoiHopLe(tv)) {
            return null;
        }

        NguoiDung chuTri = cuocHop.getNguoiChuTri();
        return new CuocHopDangDienRaResponse(
                cuocHop.getCuocHopId(),
                cuocHop.getTieuDe(),
                cuocHop.getLoaiHinh(),
                chuTri == null ? null : chuTri.getHoTen(),
                laChuTri,
                cuocHop.getThoiGianBatDauThucTe(),
                cuocHop.getMucTieu(),
                cuocHop.getNoiDungDuKien(),
                tv == null ? "CHUA_DIEM_DANH" : tv.getTrangThaiThamDu(),
                tv == null ? null : tv.getThoiGianDiemDanh(),
                tv == null ? null : tv.getThoiGianRoiCuocHop(),
                tv == null ? null : tv.getThoiGianTuDiemDanh(),
                tv == null ? null : tv.getThoiGianDoiChieuDiemDanh(),
                cuocHop.getTrangThai(),
                tv == null ? null : tv.getTrangThaiMoi(),
                laThuKy,
                cuocHop
                        .getDanhSachLichHop()
                        .stream()
                        .filter(ThaoTacLichHop::daXacNhan)
                        .map(LichHop::getPhongHop)
                        .filter(Objects::nonNull)
                        .map(phong -> phong.getTenPhongHop())
                        .findFirst()
                        .orElse(null),
                cuocHop.getThoiGianKetThucThucTe());
    }

    private static boolean coLoiMoiHopLe(ThanhVienCuocHop thanhVien) {
        return thanhVien != null
                && ("DA_XAC_NHAN".equals(thanhVien.getTrangThaiMoi())
                        || "CHO_PHAN_HOI".equals(thanhVien.getTrangThaiMoi()));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public LocalDateTime thamGiaCuocHop(Integer cuocHopId, Integer nguoiDungId) {
        return diemDanhCuocHopService.thamGiaCuocHop(cuocHopId, nguoiDungId);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void diemDanhThanhVien(
            Integer cuocHopId,
            Integer nguoiDuocDiemDanhId,
            Integer thuKyId,
            boolean coMat) {
        diemDanhCuocHopService.diemDanhThanhVien(cuocHopId, nguoiDuocDiemDanhId, thuKyId, coMat);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void ghiNhanRoiSom(Integer cuocHopId, Integer nguoiDungId, Integer thuKyId) {
        diemDanhCuocHopService.ghiNhanRoiSom(cuocHopId, nguoiDungId, thuKyId);
    }

    public void ghiNhanQuayLai(Integer cuocHopId, Integer nguoiDungId, Integer thuKyId) {
        diemDanhCuocHopService.ghiNhanQuayLai(cuocHopId, nguoiDungId, thuKyId);
    }

    public java.util.List<NhatKyThamDuResponses.Moc> layNhatKyThamDu(
            Integer cuocHopId,
            Integer actorId) {
        return diemDanhCuocHopService.layNhatKyThamDu(cuocHopId, actorId);
    }

    private void kiemTraThuKy(Integer cuocHopId, Integer thuKyId) {
        if (!phanQuyenCuocHopService.laThuKyDuocPhanCong(cuocHopId, thuKyId)) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Chỉ thư ký đang phụ trách được thực hiện thao tác này");
        }
    }

    private CuocHop khoaCuocHop(Integer id) {
        if (id == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Thiếu mã cuộc họp");
        }
        return cuocHopRepository
                .findByIdForUpdate(id)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
    }

    private ThanhVienCuocHopId taoId(Integer cuocHopId, Integer nguoiDungId) {
        if (cuocHopId == null || nguoiDungId == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Thiếu mã cuộc họp hoặc người dùng");
        }
        ThanhVienCuocHopId id = new ThanhVienCuocHopId();
        id.setCuocHopId(cuocHopId);
        id.setNguoiDungId(nguoiDungId);
        return id;
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
