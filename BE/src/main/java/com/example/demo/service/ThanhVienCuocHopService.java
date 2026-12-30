package com.example.demo.service;

import java.util.LinkedHashSet;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.NoiDungThuMoi;
import com.example.demo.dto.response.CuocHopDangDienRaResponse;
import com.example.demo.dto.response.LoiMoiChoPhanHoiResponse;
import com.example.demo.dto.response.NguoiCoTheMoiResponse;
import com.example.demo.dto.response.NhatKyThamDuResponses;
import com.example.demo.dto.response.ThanhVienCuocHopResponse;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.PhongHop;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.ThanhVienCuocHopId;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.NguoiDungRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;

import lombok.RequiredArgsConstructor;

/** Quản lý lời mời nội bộ, thay đổi phản hồi và quyền truy cập phòng họp của thành viên. */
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
                Collections.singletonList(nguoiDuocMoiId),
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
                || coMaNguoiDungSai(nguoiDuocMoiIds)) {
            throw loi(HttpStatus.BAD_REQUEST, "Vui lòng chọn người tham dự hợp lệ");
        }
        CuocHop cuocHop = khoaCuocHop(cuocHopId);
        kiemTraThuKy(cuocHopId, thuKyId);
        YeuCauPheDuyet keHoachMoi = layKeHoachCoTheMoi(cuocHop);
        Map<Integer, String> phanLoai = loaiThamDuTheoNguoi == null
                ? Map.of()
                : loaiThamDuTheoNguoi;
        if (coPhanLoaiKhongHopLe(phanLoai, nguoiDuocMoiIds)) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Loại tham dự không hợp lệ hoặc không thuộc danh sách được mời");
        }
        Set<Integer> dieuHanh = idsDieuHanh(cuocHop, keHoachMoi);
        if (coNguoiDieuHanh(nguoiDuocMoiIds, dieuHanh)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chủ trì hoặc thư ký tổ chức đã được phân công, không cần mời với vai trò thành viên");
        }
        Map<String, List<NguoiDung>> nguoiNhanTheoLoai = new java.util.LinkedHashMap<>();
        for (Integer nguoiDuocMoiId : new LinkedHashSet<>(nguoiDuocMoiIds)) {
            ThanhVienCuocHop thanhVien = themThanhVienDuocMoi(
                    cuocHop,
                    nguoiDuocMoiId,
                    phanLoai.get(nguoiDuocMoiId));
            nguoiNhanTheoLoai
                    .computeIfAbsent(thanhVien.getLoaiThamDu(), k -> new ArrayList<>())
                    .add(thanhVien.getNguoiDung());
        }
        for (Map.Entry<String, List<NguoiDung>> muc : nguoiNhanTheoLoai.entrySet()) {
            String nhan = QuyTacLoiMoiHop.nhan(muc.getKey());
            thongBaoEmail.moiHop(keHoachMoi, muc.getValue(), thuMoi, nhan);
            thongBaoService.gui(cuocHop,
                            thuKyId,
                            "LOI_MOI_HOP",
                            "Bạn có lời mời họp",
                            cuocHop.getTieuDe() + " · " + nhan,
                            muc.getValue().toArray(NguoiDung[]::new));
        }
        capNhatRealtime.baoCuocHop(cuocHop, thuKyId);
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
        CuocHop cuocHop = khoaCuocHop(cuocHopId);
        kiemTraThuKy(cuocHopId, thuKyId);
        YeuCauPheDuyet keHoach = layKeHoachCoTheMoi(cuocHop);
        if (idsDieuHanh(cuocHop, keHoach).contains(nguoiDuocMoiId)) {
            throw loi(HttpStatus.CONFLICT, "Người này hiện đã được phân công điều hành");
        }
        ThanhVienCuocHop thanhVien = thanhVienCuocHopRepository
                .findByIdForUpdate(taoId(cuocHopId, nguoiDuocMoiId))
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy lời mời cũ"));
        kiemTraPhienBan(thanhVien, phienBan);
        if (!QuyTacLoiMoiHop.coTheMoiLai(thanhVien)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ mời lại lời mời đã thu hồi hoặc từ chối, chưa điểm danh");
        }
        NguoiDung nguoiNhan = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDuocMoiId);
        String loai = chonLoaiThamDu(
                cuocHop,
                nguoiNhan,
                loaiThamDu == null ? thanhVien.getLoaiThamDu() : loaiThamDu);
        khoiTaoLoiMoi(thanhVien, loai);
        String nhan = QuyTacLoiMoiHop.nhan(loai);
        thongBaoEmail.moiHop(keHoach, List.of(nguoiNhan), thuMoi, nhan);
        thongBaoService.gui(cuocHop,
                        thuKyId,
                        "LOI_MOI_HOP",
                        "Bạn được mời lại tham dự cuộc họp",
                        cuocHop.getTieuDe() + " · " + nhan + ". Vui lòng phản hồi lời mời mới.",
                        nguoiNhan);
        capNhatRealtime.baoCuocHop(cuocHop, thuKyId);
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
        CuocHop cuocHop = khoaCuocHop(cuocHopId);
        kiemTraThuKy(cuocHopId, thuKyId);
        layKeHoachCoTheMoi(cuocHop);
        ThanhVienCuocHop thanhVien = thanhVienCuocHopRepository
                .findByIdForUpdate(taoId(cuocHopId, nguoiDuocMoiId))
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy lời mời"));
        kiemTraPhienBan(thanhVien, phienBan);
        if (!QuyTacLoiMoiHop.CHUA_PHAN_LOAI.equals(loaiThamDu(thanhVien))
                || !coLoiMoiHopLe(thanhVien)
                || !QuyTacLoiMoiHop.chuaDiemDanh(thanhVien)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ bổ sung loại cho lời mời cũ còn hiệu lực, chưa phân loại và chưa điểm danh");
        }
        if (!QuyTacLoiMoiHop.loaiHopLe(loai)) {
            throw loi(HttpStatus.BAD_REQUEST, "Loại tham dự không hợp lệ");
        }
        thanhVien.setLoaiThamDu(loai);
        thanhVien.setPhienBanLoiMoi(thanhVien.getPhienBanLoiMoi() + 1);
        thongBaoService.gui(cuocHop,
                        thuKyId,
                        "LOI_MOI_HOP",
                        "Đã bổ sung loại tham dự",
                        cuocHop.getTieuDe() + " · " + QuyTacLoiMoiHop.nhan(loai),
                        thanhVien.getNguoiDung());
        capNhatRealtime.baoCuocHop(cuocHop, thuKyId);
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
                .moiHop(keHoachMoi,
                        List.of(nguoiNhan),
                        thuMoi,
                        QuyTacLoiMoiHop.nhan(loaiThamDu(thanhVien)))) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Kiểm tra email người nhận và cấu hình gửi mail của hệ thống");
        }
    }

    /** Kiểm tra quyền của thư ký và trạng thái tham dự trước khi thu hồi. */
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
        thongBaoService.gui(cuocHop,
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
            CuocHop cuocHop,
            Integer nguoiDuocMoiId,
            String loaiThamDu) {
        NguoiDung nguoiDung = nguoiDungRepository
                .findById(nguoiDuocMoiId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy người được mời"));
        if (!NguoiDungHienTaiService.dangHoatDong(nguoiDung)) {
            throw loi(HttpStatus.CONFLICT, "Tài khoản được mời không hoạt động");
        }
        ThanhVienCuocHopId id = taoId(cuocHop.getCuocHopId(), nguoiDuocMoiId);
        if (thanhVienCuocHopRepository.existsById(id)) {
            throw loi(HttpStatus.CONFLICT, "Người dùng đã có trong cuộc họp");
        }
        ThanhVienCuocHop thanhVien = new ThanhVienCuocHop();
        thanhVien.setId(id);
        thanhVien.setCuocHop(cuocHop);
        thanhVien.setNguoiDung(nguoiDung);
        thanhVien.setVaiTroTaiCuocHop("THAM_DU");
        khoiTaoLoiMoi(thanhVien, chonLoaiThamDu(cuocHop, nguoiDung, loaiThamDu));
        thanhVienCuocHopRepository.themMoi(thanhVien);
        return thanhVien;
    }

    private void khoiTaoLoiMoi(ThanhVienCuocHop thanhVien, String loai) {
        thanhVien.setNgayMoi(LocalDateTime.now());
        thanhVien.setTrangThaiMoi("CHO_PHAN_HOI");
        thanhVien.setTrangThaiThamDu("CHUA_DIEM_DANH");
        thanhVien.setLoaiThamDu(loai);
        thanhVien.setLoaiPhanHoi(null);
        thanhVien.setLyDoPhanHoi(null);
        thanhVien.setThoiGianPhanHoi(null);
        thanhVien.setPhienBanLoiMoi(thanhVien.getPhienBanLoiMoi() + 1);
    }

    String loaiThamDu(ThanhVienCuocHop thanhVien) {
        return QuyTacLoiMoiHop.loaiThamDu(thanhVien.getCuocHop(), thanhVien);
    }

    private String loaiDeXuat(CuocHop cuocHop, NguoiDung nguoiDung) {
        if (cuocHop == null || cuocHop.getDeXuat() == null || nguoiDung == null) {
            return null;
        }
        String banChup = QuyTacLoiMoiHop.banChupNguoiDung(nguoiDung);
        return cuocHop.getDeXuat().loaiThamDuDeXuat(nguoiDung.getNguoiDungId(), banChup);
    }

    private String chonLoaiThamDu(CuocHop cuocHop, NguoiDung nguoiDung, String loai) {
        if (loai != null && !QuyTacLoiMoiHop.loaiHopLe(loai)) {
            throw loi(HttpStatus.BAD_REQUEST, "Loại tham dự không hợp lệ");
        }
        String tuDeXuat = loaiDeXuat(cuocHop, nguoiDung);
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

    private void kiemTraPhienBan(ThanhVienCuocHop thanhVien, Integer phienBan) {
        if (phienBan != null && phienBan != thanhVien.getPhienBanLoiMoi()) {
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
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (!phanCongXuLyKeHoachService.laThuKyThamGia(cuocHopId, thuKyId)
                && !phanCongXuLyKeHoachService.laThuKyDuocBanGiaoHoSo(cuocHop, thuKyId)
                && !ThaoTacCuocHop.laNguoiChuTri(cuocHop, thuKyId)
                && !ThaoTacCuocHop.laNguoiDeXuat(cuocHop, thuKyId)) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền xem danh sách thành viên cuộc họp này");
        }
        Set<Integer> trungLich = nguoiTrungLich(cuocHop);
        List<ThanhVienCuocHopResponse> ketQua = new ArrayList<>();
        for (ThanhVienCuocHop thanhVien : thanhVienCuocHopRepository
                .findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHopId)) {
            ketQua.add(new ThanhVienCuocHopResponse(
                    thanhVien.getId().getNguoiDungId(),
                    thanhVien.getNguoiDung().getHoTen(),
                    thanhVien.getNguoiDung().getChucVu(),
                    thanhVien.getNguoiDung().getPhongBan() == null ? null : thanhVien.getNguoiDung().getPhongBan().getTenPhongBan(),
                    thanhVien.getVaiTroTaiCuocHop(),
                    thanhVien.getTrangThaiMoi(),
                    thanhVien.getTrangThaiThamDu(),
                    thanhVien.getThoiGianDiemDanh(),
                    thanhVien.getThoiGianRoiCuocHop(),
                    thanhVien.getThoiGianTuDiemDanh(),
                    thanhVien.getThoiGianDoiChieuDiemDanh(),
                    thanhVien.getNgayMoi(),
                    trungLich.contains(thanhVien.getId().getNguoiDungId()),
                    loaiThamDu(thanhVien),
                    thanhVien.getLoaiPhanHoi(),
                    thanhVien.getLyDoPhanHoi(),
                    thanhVien.getThoiGianPhanHoi(),
                    thanhVien.getPhienBanLoiMoi(),
                    QuyTacLoiMoiHop.coTheMoiLai(thanhVien)));
        }
        return Collections.unmodifiableList(ketQua);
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

        Set<Integer> idsDaThamGia = new HashSet<>();
        for (ThanhVienCuocHop thanhVien : thanhVienCuocHopRepository
                .findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHopId)) {
            idsDaThamGia.add(thanhVien.getId().getNguoiDungId());
        }

        Set<Integer> trungLich = nguoiTrungLich(cuocHop);
        return layNguoiCoTheMoi(idsDaThamGia, dieuHanh, trungLich, cuocHop);
    }

    private Set<Integer> nguoiTrungLich(CuocHop cuocHop) {
        LichHop lich = ThaoTacCuocHop.lichHienHanh(cuocHop);
        if (lich == null || lich.getThoiGianBatDau() == null || lich.getThoiGianKetThuc() == null) {
            return Set.of();
        }
        return new HashSet<>(
                thanhVienCuocHopRepository.timNguoiTrungLich(
                        cuocHop.getCuocHopId(),
                        lich.getThoiGianBatDau(),
                        lich.getThoiGianKetThuc()));
    }

    private Set<Integer> idsDieuHanh(CuocHop cuocHop, YeuCauPheDuyet keHoach) {
        Set<Integer> ketQua = new HashSet<>();
        for (NguoiDung nguoiDung :
                java.util.Arrays.asList(
                        cuocHop.getNguoiChuTri(),
                        cuocHop.getThuKyCuocHop(),
                        keHoach == null ? null : keHoach.getThuKyBanGiao())) {
            if (nguoiDung == null) {
                continue;
            }
            Integer ma = nguoiDung.getNguoiDungId();
            if (ma == null) {
                continue;
            }
            ketQua.add(ma);
        }
        return ketQua;
    }

    @Transactional
    public void phanHoiLoiMoi(Integer cuocHopId, Integer nguoiDungId, boolean thamDu) {
        phanHoiLoiMoi(cuocHopId, nguoiDungId, thamDu, null, null);
    }

    /** So khớp phiên bản lời mời để tránh ghi phản hồi cho thông tin đã thay đổi. */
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
        YeuCauPheDuyet lanTrinh = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId);
        String hanhDong = moTaPhanHoi(thamDu, trangThaiCu, cachPhanHoi);
        thongBaoService.gui(cuocHop,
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

        List<LoiMoiChoPhanHoiResponse> ketQua = new ArrayList<>();
        for (ThanhVienCuocHop thanhVienCuocHop : thanhVienCuocHopRepository
                .findById_NguoiDungIdAndVaiTroTaiCuocHopAndTrangThaiMoi(nguoiDungId, "THAM_DU", "CHO_PHAN_HOI")) {
            if (!(ThaoTacCuocHop.coTheLapLich(thanhVienCuocHop.getCuocHop()))) {
                continue;
            }
            if (!(coLichKeHoachDaDuyet(thanhVienCuocHop.getCuocHop()))) {
                continue;
            }
            ketQua.add(chuyenLoiMoi(thanhVienCuocHop));
        }
        return Collections.unmodifiableList(ketQua);
    }

    private LoiMoiChoPhanHoiResponse chuyenLoiMoi(ThanhVienCuocHop thanhVien) {
        CuocHop cuocHop = thanhVien.getCuocHop();
        LichHop lich = ThaoTacCuocHop.lichHienHanh(cuocHop);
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
                        .coLichMoiThamDu(cuocHop,
                                layKeHoachMoiNhat(cuocHop.getCuocHopId()));
    }

    private YeuCauPheDuyet layKeHoachMoiNhat(Integer cuocHopId) {
        return yeuCauPheDuyetRepository
                .findFirstByCuocHop_CuocHopIdAndLoaiYeuCauOrderByYeuCauPheDuyetIdDesc(cuocHopId,
                        LoaiYeuCau.KE_HOACH_CUOC_HOP)
                .orElse(null);
    }

    void baoCuocHopBatDau(CuocHop cuocHop, Integer nguoiBatDauId) {
        YeuCauPheDuyet lanTrinh = phanCongXuLyKeHoachService
                .layLanTrinhMoiNhat(cuocHop.getCuocHopId());
        NguoiDung thuKy;
        if (lanTrinh != null && lanTrinh.getThuKyBanGiao() != null) {
            thuKy = lanTrinh.getThuKyBanGiao();
        } else {
            thuKy = phanCongXuLyKeHoachService.layThuKyBanDau(cuocHop.getCuocHopId());
        }
        themNguoiDieuHanhNeuThieu(cuocHop, cuocHop.getNguoiChuTri(), "CHU_TRI");
        themNguoiDieuHanhNeuThieu(cuocHop, thuKy, "THU_KY_CUOC_HOP");

        List<NguoiDung> nguoiNhan = new ArrayList<>();
        nguoiNhan.add(cuocHop.getNguoiChuTri());
        nguoiNhan.add(thuKy);
        themNguoiDuocMoi(cuocHop, nguoiNhan);
        thongBaoService.gui(
                cuocHop,
                nguoiBatDauId,
                "CUOC_HOP_BAT_DAU",
                "Cuộc họp đã bắt đầu",
                cuocHop.getTieuDe(),
                layNguoiNhanHoatDong(nguoiNhan));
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
        return layPhongDangDienRa(nguoiDungId);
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
        ThanhVienCuocHop thanhVien = thanhVienCuocHopRepository
                .findById(taoId(cuocHop.getCuocHopId(), nguoiDungId))
                .orElse(null);
        boolean laChuTri = ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId);
        boolean laThuKy = phanCongXuLyKeHoachService.laThuKyToChuc(cuocHop, nguoiDungId);
        // Sau khi hoàn tất văn bản, thư ký bàn giao vẫn được tra cứu phòng lưu trữ,
        // nhưng không lấy lại quyền điều hành hoặc chỉnh sửa dữ liệu.
        boolean thuKyLuuTru = "DA_KET_THUC".equals(cuocHop.getTrangThai())
                && phanCongXuLyKeHoachService.laThuKyDuocBanGiaoHoSo(cuocHop, nguoiDungId);
        if (!laChuTri && !laThuKy && !thuKyLuuTru && !coLoiMoiHopLe(thanhVien)) {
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
                thanhVien == null ? "CHUA_DIEM_DANH" : thanhVien.getTrangThaiThamDu(),
                thanhVien == null ? null : thanhVien.getThoiGianDiemDanh(),
                thanhVien == null ? null : thanhVien.getThoiGianRoiCuocHop(),
                thanhVien == null ? null : thanhVien.getThoiGianTuDiemDanh(),
                thanhVien == null ? null : thanhVien.getThoiGianDoiChieuDiemDanh(),
                cuocHop.getTrangThai(),
                thanhVien == null ? null : thanhVien.getTrangThaiMoi(),
                laThuKy,
                timTenPhong(cuocHop),
                cuocHop.getThoiGianKetThucThucTe());
    }

    boolean duocXemCaHai(CuocHop hop, Integer id) {
        return phanCongXuLyKeHoachService.duocXemCaHai(hop, id);
    }

    boolean quanLyHoSo(Integer id, Integer nguoi) {
        return cuocHopRepository.findById(id)
                .map(hop -> phanCongXuLyKeHoachService.quanLyHoSo(hop, nguoi))
                .orElse(false);
    }

    boolean duocXemVanBanNoiBo(CuocHop hop, Integer nguoi, String lichSu) {
        return phanCongXuLyKeHoachService.duocXemVanBanNoiBo(hop, nguoi, lichSu);
    }

    static boolean coLoiMoiHopLe(ThanhVienCuocHop thanhVien) {
        return thanhVien != null
                && ("DA_XAC_NHAN".equals(thanhVien.getTrangThaiMoi())
                        || "CHO_PHAN_HOI".equals(thanhVien.getTrangThaiMoi()));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public LocalDateTime thamGiaCuocHop(Integer cuocHopId, Integer nguoiDungId) {
        return diemDanhCuocHopService.thamGiaCuocHop(cuocHopId, nguoiDungId);
    }

    public int xacNhanTuDiemDanh(Integer hop, Integer thuKy, List<Integer> danhSach) {
        return diemDanhCuocHopService.xacNhanTuDiemDanh(hop, thuKy, danhSach);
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

    public List<NhatKyThamDuResponses.Moc> layNhatKyThamDu(Integer cuocHopId, Integer actorId) {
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

    private boolean coMaNguoiDungSai(List<Integer> nguoiDuocMoiIds) {
        for (Integer ma : nguoiDuocMoiIds) {
            if (ma == null || ma <= 0) {
                return true;
            }
        }
        return false;
    }

    private boolean coPhanLoaiKhongHopLe(
            Map<Integer, String> phanLoai, List<Integer> nguoiDuocMoiIds) {
        for (Map.Entry<Integer, String> phanTu : phanLoai.entrySet()) {
            if (!nguoiDuocMoiIds.contains(phanTu.getKey())
                    || !QuyTacLoiMoiHop.loaiHopLe(phanTu.getValue())) {
                return true;
            }
        }
        return false;
    }

    private boolean coNguoiDieuHanh(List<Integer> nguoiDuocMoiIds, Set<Integer> dieuHanh) {
        for (Integer ma : nguoiDuocMoiIds) {
            if (dieuHanh.contains(ma)) {
                return true;
            }
        }
        return false;
    }

    private List<NguoiCoTheMoiResponse> layNguoiCoTheMoi(
            Set<Integer> idsDaThamGia,
            Set<Integer> dieuHanh,
            Set<Integer> trungLich,
            CuocHop cuocHop) {
        List<NguoiCoTheMoiResponse> daSapXep = new ArrayList<>();
        for (NguoiDung nguoiDung : nguoiDungRepository.findAll()) {
            if (!NguoiDungHienTaiService.dangHoatDong(nguoiDung)) {
                continue;
            }
            if (idsDaThamGia.contains(nguoiDung.getNguoiDungId())
                    || dieuHanh.contains(nguoiDung.getNguoiDungId())) {
                continue;
            }
            NguoiCoTheMoiResponse nguoiCoTheMoiResponse =
                    new NguoiCoTheMoiResponse(
                            nguoiDung.getNguoiDungId(),
                            nguoiDung.getHoTen(),
                            nguoiDung.getPhongBan() == null
                                    ? null
                                    : nguoiDung.getPhongBan().getTenPhongBan(),
                            nguoiDung.getChucVu(),
                            false,
                            trungLich.contains(nguoiDung.getNguoiDungId()),
                            loaiDeXuat(cuocHop, nguoiDung));
            daSapXep.add(nguoiCoTheMoiResponse);
        }
        daSapXep.sort(Comparator.comparing(NguoiCoTheMoiResponse::hoTen));
        return Collections.unmodifiableList(daSapXep);
    }

    private void themNguoiDuocMoi(CuocHop cuocHop, List<NguoiDung> nguoiNhan) {
        for (ThanhVienCuocHop thanhVien :
                thanhVienCuocHopRepository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(
                        cuocHop.getCuocHopId())) {
            if (!ThanhVienCuocHopService.coLoiMoiHopLe(thanhVien)) {
                continue;
            }
            NguoiDung nguoiDung = thanhVien.getNguoiDung();
            nguoiNhan.add(nguoiDung);
        }
    }

    private NguoiDung[] layNguoiNhanHoatDong(List<NguoiDung> nguoiNhan) {
        List<NguoiDung> ketQua = new ArrayList<>();
        for (NguoiDung nguoiDung : nguoiNhan) {
            if (nguoiDung == null) {
                continue;
            }
            if (!NguoiDungHienTaiService.dangHoatDong(nguoiDung)) {
                continue;
            }
            ketQua.add(nguoiDung);
        }
        return ketQua.toArray(NguoiDung[]::new);
    }

    private List<CuocHopDangDienRaResponse> layPhongDangDienRa(Integer nguoiDungId) {
        List<CuocHopDangDienRaResponse> ketQua = new ArrayList<>();
        for (CuocHop cuocHop :
                cuocHopRepository.findCuocHopDangDienRaGanVoiNguoiDung(nguoiDungId)) {
            if (!ThaoTacCuocHop.dangDienRa(cuocHop)) {
                continue;
            }
            CuocHopDangDienRaResponse phanTu = taoPhongHop(cuocHop, nguoiDungId);
            if (phanTu == null) {
                continue;
            }
            ketQua.add(phanTu);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private String timTenPhong(CuocHop cuocHop) {
        for (LichHop lich : cuocHop.getDanhSachLichHop()) {
            if (!ThaoTacLichHop.daXacNhan(lich)) {
                continue;
            }
            PhongHop phongHop = lich.getPhongHop();
            if (phongHop == null) {
                continue;
            }
            String giaTri = phongHop.getTenPhongHop();
            return giaTri;
        }
        return null;
    }
}
