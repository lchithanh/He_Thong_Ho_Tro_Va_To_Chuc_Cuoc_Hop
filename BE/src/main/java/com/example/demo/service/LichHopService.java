package com.example.demo.service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.CapNhatLichHopRequest;
import com.example.demo.dto.response.LichHopResponse;
import com.example.demo.dto.response.LichHopResponses.ChiTietLichCalendar;
import com.example.demo.dto.response.LichHopResponses.DoiLichCanXuLy;
import com.example.demo.dto.response.LichHopResponses.GoiYLich;
import com.example.demo.dto.response.LichHopResponses.LichBanPhong;
import com.example.demo.dto.response.LichHopResponses.LoiMoiDoiLich;
import com.example.demo.dto.response.LichHopResponses.LuaChonPhongHop;
import com.example.demo.dto.response.LichHopResponses.NhatKyDoiLich;
import com.example.demo.dto.response.LichHopResponses.TienDoDoiLich;
import com.example.demo.dto.response.LichHopResponses.TienDoDoiLichResponse;
import com.example.demo.dto.response.LichHopResponses.TrangThaiGuiEmailDoiLich;
import com.example.demo.dto.response.LichHopResponses;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.PhongHop;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.GoiYLichHopRepository;
import com.example.demo.repository.LichHopJdbcRepository;
import com.example.demo.repository.LichHopRepository;
import com.example.demo.repository.NguoiDungRepository;
import com.example.demo.repository.PhongHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;
import com.example.demo.repository.projection.PhanHoiDoiLichProjection.NguoiNhanDoiLich;

import lombok.RequiredArgsConstructor;

/** Điều phối lịch phòng, lấy phản hồi khi dời lịch và xử lý phương án cũ khi hết hạn. */
@Service
@RequiredArgsConstructor
@Transactional
public class LichHopService {
    private final LichHopJdbcRepository truyVanLichHop;
    private final GoiYLichHopRepository goiYLichHopRepository;
    private final PhanHoiDoiLichService phanHoiService;
    private final NhatKyDoiLichService nhatKyDoiLichService;
    private final CapNhatHoSoRealtime capNhatRealtime;
    private final ThongBaoService thongBao;
    private final PhanCongXuLyKeHoachService phanCong;
    private final ThongBaoEmailCuocHop thongBaoEmail;
    private final TrangThaiEmailDoiLich trangThaiEmailDoiLich;
    private final HuyCuocHopService huyCuocHopService;
    private final LichHopRepository lichHopRepository;
    private final QuyTrinhKeHoachService quyTrinhKeHoachService;
    private final XacNhanLichHopService xacNhanLichHopService;
    private final CuocHopRepository cuocHopRepository;
    private final PhongHopRepository phongHopRepository;
    private final NguoiDungRepository nguoiDungRepository;
    private final LichSuPheDuyetService lichSuPheDuyetService;
    private final PhanQuyenCuocHopService phanQuyenCuocHopService;
    private final ThanhVienCuocHopRepository thanhVienCuocHopRepository;

    private final YeuCauPheDuyetRepository yeuCauPheDuyetRepository;

    @Transactional(readOnly = true)
    public List<LuaChonPhongHop> layPhongHopDeXuat(
            Integer cuocHopId,
            Integer nguoiDungId,
            LocalDateTime batDau,
            LocalDateTime ketThuc) {
        kiemTraTaiKhoanHoatDong(nguoiDungId);
        kiemTraQuyenTraCuuPhong(cuocHopId, nguoiDungId);
        if (batDau != null || ketThuc != null) {
            if (batDau == null || ketThuc == null || !ketThuc.isAfter(batDau)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Khoảng giờ kiểm tra không hợp lệ");
            }
        }
        LichHop lichDangDung;
        if (batDau == null) {
            lichDangDung = null;
        } else {
            lichDangDung = xacNhanLichHopService.layLichDaXacNhan(cuocHopId);
        }
        Integer lichDangDungId = lichDangDung == null ? -1 : lichDangDung.getLichHopId();
        List<LuaChonPhongHop> ketQua = new ArrayList<>();
        for (PhongHop phong : phongHopRepository.findAll()) {
            ketQua.add(new LuaChonPhongHop(
                    phong.getPhongHopId(),
                    phong.getTenPhongHop(),
                    phong.getViTri(),
                    phong.getSucChua(),
                    phong.getMoTa(),
                    phong.getTrangThai(),
                    batDau == null ? null : lichHopRepository.existsLichHopTrung(phong.getPhongHopId(),
                    lichDangDungId,
                    batDau,
                    ketThuc)));
        }
        return Collections.unmodifiableList(ketQua);
    }

    private void kiemTraQuyenTraCuuPhong(Integer cuocHopId, Integer nguoiDungId) {
        YeuCauPheDuyet yeuCau = phanCong.layLanTrinhMoiNhat(cuocHopId);
        if (yeuCau == null
                || yeuCau.getLichHop() == null
                || !duocLamLaiLichBiTuChoi(yeuCau.getLichHop(), yeuCau, nguoiDungId)) {
            phanQuyenCuocHopService.kiemTraLaThuKy(cuocHopId, nguoiDungId);
        }
    }

    @Transactional(readOnly = true)
    public List<LichBanPhong> layLichBanPhong(
            Integer cuocHopId,
            Integer nguoiDungId,
            java.time.LocalDate ngay) {
        kiemTraTaiKhoanHoatDong(nguoiDungId);
        kiemTraQuyenTraCuuPhong(cuocHopId, nguoiDungId);
        return lichHopRepository
                .layLichBanPhong(cuocHopId, ngay.atStartOfDay(), ngay.plusDays(1).atStartOfDay());
    }

    /** Xếp hạng khung giờ dựa trên dữ liệu bận của thành viên và phòng. */
    @Transactional(readOnly = true)
    public List<GoiYLich> goiYLich(Integer hop, Integer nd, java.time.LocalDate ngay, int phut) {
        kiemTraTaiKhoanHoatDong(nd);
        kiemTraQuyenTraCuuPhong(hop, nd);
        LocalDateTime bayGio = QuyTacThoiHanHop.bayGio();
        if (ngay == null || ngay.isBefore(bayGio.toLocalDate()) || phut < 15 || phut > 480) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Chọn ngày hôm nay hoặc tương lai, thời lượng 15–480 phút");
        }
        CuocHop cuocHop = cuocHopRepository
                .findById(hop)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        boolean trucTuyen = "TRUC_TUYEN".equals(cuocHop.getLoaiHinh());
        List<Integer> thanhVien = goiYLichHopRepository.layThanhVienDuKien(hop);
        int soKhach = goiYLichHopRepository.demKhachMoiDuKien(hop);
        LocalDateTime dau = ngay.atStartOfDay();
        LocalDateTime cuoi = ngay.plusDays(5).atStartOfDay();
        List<BoXepHangLichHop.BanNguoi> lichNguoiTam = new ArrayList<>();
        for (GoiYLichHopRepository.LichBan lichBan : goiYLichHopRepository
                .layLichBanThanhVien(hop, thanhVien, dau, cuoi)) {
            lichNguoiTam.add(new BoXepHangLichHop.BanNguoi(
                    lichBan.getId(),
                    lichBan.getBatDau(),
                    lichBan.getKetThuc()));
        }
        List<BoXepHangLichHop.BanNguoi> lichNguoi = Collections.unmodifiableList(lichNguoiTam);

        List<BoXepHangLichHop.Phong> phong =
                trucTuyen ? List.<BoXepHangLichHop.Phong>of() : layPhongSanSang();
        LichHop lichDangDung = trucTuyen ? null : xacNhanLichHopService.layLichDaXacNhan(hop);
        int lichDangDungId = lichDangDung == null ? -1 : lichDangDung.getLichHopId();
        List<BoXepHangLichHop.BanPhong> lichPhong =
                trucTuyen
                        ? List.<BoXepHangLichHop.BanPhong>of()
                        : layLichBanPhong(lichDangDungId, dau, cuoi);
        List<GoiYLich> ketQua = new ArrayList<>();
        for (BoXepHangLichHop.GoiY goiY : BoXepHangLichHop
                .xep(ngay, phut, bayGio, trucTuyen, thanhVien.size() + soKhach, phong, lichPhong, lichNguoi)) {
            ketQua.add(new GoiYLich(
                    goiY.batDau(),
                    goiY.ketThuc(),
                    goiY.phongId(),
                    goiY.tenPhong(),
                    goiY.soNguoiBan(),
                    goiY.sucChua(),
                    thanhVien.size(),
                    soKhach));
        }
        return Collections.unmodifiableList(ketQua);
    }

    // =====================================================
    // LẤY DANH SÁCH LỊCH HỌP
    // =====================================================
    @Transactional(readOnly = true)
    public List<LichHopResponse> layDanhSachLichHop(Integer nguoiDungId) {
        kiemTraTaiKhoanHoatDong(nguoiDungId);
        if (phanQuyenCuocHopService.coVaiTro(nguoiDungId, "ADMIN")) {
            List<LichHopResponse> ketQua = new ArrayList<>();
            for (LichHop lichHop : lichHopRepository.findAll()) {
                ketQua.add(chuyenDoiResponse(lichHop));
            }
            return Collections.unmodifiableList(ketQua);
        }
        List<LichHopResponse> ketQua = new ArrayList<>();
        for (LichHop lichHop : lichHopRepository
                .findLichHopCuaNguoiDung(nguoiDungId, LoaiYeuCau.KE_HOACH_CUOC_HOP)) {
            ketQua.add(chuyenDoiResponse(lichHop));
        }
        return Collections.unmodifiableList(ketQua);
    }

    // =====================================================
    // LẤY LỊCH THEO CUỘC HỌP
    // =====================================================
    @Transactional(readOnly = true)
    public List<LichHopResponse> layLichTheoCuocHop(
            Integer cuocHopId,
            Integer nguoiDungId) {
        kiemTraTaiKhoanHoatDong(nguoiDungId);
        kiemTraMaHopLe(cuocHopId, "cuộc họp");
        if (!cuocHopRepository.existsById(cuocHopId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp");
        }
        kiemTraQuyenXemCuocHop(cuocHopId, nguoiDungId);
        List<LichHopResponse> ketQua = new ArrayList<>();
        for (LichHop lichHop : lichHopRepository.findByCuocHop_CuocHopIdOrderByThoiGianBatDauAsc(cuocHopId)) {
            ketQua.add(chuyenDoiResponse(lichHop));
        }
        return Collections.unmodifiableList(ketQua);
    }

    // =====================================================
    // XEM CHI TIẾT LỊCH HỌP
    // =====================================================
    @Transactional(readOnly = true)
    public LichHopResponse layChiTiet(
            Integer lichHopId,
            Integer nguoiDungId) {
        kiemTraTaiKhoanHoatDong(nguoiDungId);
        LichHop lichHop = timLichHop(lichHopId);
        kiemTraQuyenXemCuocHop(
                lichHop.getCuocHop().getCuocHopId(),
                nguoiDungId);
        return chuyenDoiResponse(lichHop);
    }

    @Transactional(readOnly = true)
    public ChiTietLichCalendar layChiTietCalendar(Integer lichHopId, Integer nguoiDungId) {
        kiemTraTaiKhoanHoatDong(nguoiDungId);
        LichHop lich = timLichHop(lichHopId);
        CuocHop cuocHop = lich.getCuocHop();
        Integer cuocHopId = cuocHop.getCuocHopId();
        kiemTraQuyenXemCuocHop(cuocHopId, nguoiDungId);
        YeuCauPheDuyet yeuCau = yeuCauPheDuyetRepository
                .findFirstByCuocHop_CuocHopIdAndLoaiYeuCauOrderByYeuCauPheDuyetIdDesc(cuocHopId,
                        LoaiYeuCau.KE_HOACH_CUOC_HOP)
                .orElse(null);
        boolean duocXuLyDoiLich = lich.isLaLichDoi()
                && ThaoTacLichHop.dangDeXuat(lich)
                && ThaoTacCuocHop.coTheLapLich(cuocHop)
                && quyTrinhKeHoachService.coQuyenXacNhanLich(cuocHop, nguoiDungId);
        boolean lichCuSuDungDuoc = ThaoTacLichHop
                .coTheGiuLichCu(cuocHop, lich.getLichThayThe(), LocalDateTime.now());
        boolean duocGiuLichCu = duocXuLyDoiLich && lichCuSuDungDuoc;
        boolean duocDeXuatLai = duocXuLyDoiLich
                && !lichCuSuDungDuoc
                && lich.getLichThayThe() != null
                && ThaoTacLichHop.daXacNhan(lich.getLichThayThe());
        boolean duocXacNhan = ThaoTacCuocHop.coTheLapLich(cuocHop)
                && ThaoTacLichHop.coTheXacNhan(lich)
                && lich.getThoiGianBatDau() != null
                && lich.getThoiGianBatDau().isAfter(LocalDateTime.now())
                && (lich.isLaLichDoi()
                        || (yeuCau != null
                                && yeuCau.getLichHop() != null
                                && lichHopId.equals(yeuCau.getLichHop().getLichHopId())))
                && quyTrinhKeHoachService.coQuyenXacNhanLich(cuocHop, nguoiDungId);
        boolean nguoiDeXuat = ThaoTacCuocHop.laNguoiDeXuat(cuocHop, nguoiDungId);
        boolean xemTep = yeuCau != null
                && (nguoiDeXuat
                        || phanQuyenCuocHopService.coVaiTro(nguoiDungId, "ADMIN")
                        || (yeuCau.getNguoiTrinh() != null
                                && nguoiDungId.equals(yeuCau.getNguoiTrinh().getNguoiDungId()))
                        || (yeuCau.getNguoiDuyet() != null
                                && nguoiDungId.equals(yeuCau.getNguoiDuyet().getNguoiDungId()))
                        || (yeuCau.getThuKyTiepNhan() != null
                                && nguoiDungId.equals(yeuCau.getThuKyTiepNhan().getNguoiDungId())));
        boolean xemThanhVien = nguoiDeXuat
                || ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId)
                || phanQuyenCuocHopService.laThuKy(cuocHopId, nguoiDungId);
        boolean xemKeHoach = xemTep
                || ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId)
                || phanQuyenCuocHopService.coQuyenXemChiTietDeXuat(cuocHop, nguoiDungId);
        PhongHop phong = lich.getPhongHop();
        boolean lamLai = duocLamLaiLichBiTuChoi(lich, yeuCau, nguoiDungId);
        boolean duocHuy = lamLai || duocHuyLich(lich, nguoiDungId);
        boolean duocSua = lamLai
                || (duocHuy
                        && ThaoTacLichHop.dangDeXuat(lich)
                        && !lich.isLaLichDoi()
                        && (ThaoTacCuocHop.dangLapKeHoach(cuocHop) || ThaoTacCuocHop.coTheLapLich(cuocHop)));
        boolean duocDoi = ThaoTacLichHop.daXacNhan(lich)
                && java.util.Objects
                        .equals(lich.getLichHopId(),
                                ThaoTacCuocHop.lichHienHanh(cuocHop) == null
                                        ? null
                                        : ThaoTacCuocHop.lichHienHanh(cuocHop).getLichHopId())
                && ThaoTacCuocHop.coTheLapLich(cuocHop)
                && !ThaoTacCuocHop.choXacNhanDoiLich(cuocHop)
                && phanCong.laThuKyToChuc(cuocHop, nguoiDungId);
        return new ChiTietLichCalendar(
                chuyenDoiResponse(lich),
                phong == null
                        ? null
                        : new LuaChonPhongHop(
                                phong.getPhongHopId(),
                                phong.getTenPhongHop(),
                                phong.getViTri(),
                                phong.getSucChua(),
                                phong.getMoTa(),
                                phong.getTrangThai(),
                                null),
                xemKeHoach ? cuocHop.getMucTieu() : null,
                xemKeHoach ? cuocHop.getNoiDungDuKien() : null,
                xemTep ? yeuCau.getYeuCauPheDuyetId() : null,
                xemTep ? yeuCau.getGhiChuTrinh() : null,
                duocXacNhan,
                xemThanhVien,
                duocHuy,
                huyCuocHopService.duocHuy(cuocHop, nguoiDungId),
                duocGiuLichCu,
                duocSua,
                duocDoi,
                cuocHop.getLoaiHinh(),
                duocDeXuatLai);
    }

    boolean duocLamLaiLichBiTuChoi(LichHop lich, YeuCauPheDuyet yeuCauPheDuyet, Integer nguoiDungId) {
        CuocHop cuocHop = lich.getCuocHop();
        return "TU_CHOI".equals(cuocHop.getTrangThai())
                && !ThaoTacCuocHop.daBatDau(cuocHop)
                && ((!lich.isLaLichDoi()
                        && (ThaoTacLichHop.daTuChoi(lich) || ThaoTacLichHop.dangDeXuat(lich)))
                        || (ThaoTacLichHop.daHuy(lich) && lich.getThoiGianXacNhan() != null))
                && yeuCauPheDuyet != null
                && yeuCauPheDuyet.getTrangThai() == TrangThai.TU_CHOI
                && yeuCauPheDuyet.getLichHop() != null
                && yeuCauPheDuyet.getLichHop().getLichHopId().equals(lich.getLichHopId())
                && phanCong.laThuKyBanDau(cuocHop.getCuocHopId(), nguoiDungId);
    }

    boolean duocLamLaiLichBiTuChoi(LichHop lich, Integer nguoiDungId) {
        kiemTraTaiKhoanHoatDong(nguoiDungId);
        return duocLamLaiLichBiTuChoi(lich,
                phanCong.layLanTrinhMoiNhat(lich.getCuocHop().getCuocHopId()),
                nguoiDungId);
    }

    /** Đề xuất lịch mới và phân nhóm người nhận. Lịch cũ chỉ bị thay thế sau khi chốt. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public LichHopResponse doiLich(
            Integer lichCuId,
            Integer nguoiDungId,
            CapNhatLichHopRequest request) {
        LichHop lichCu = timLichHopVaKhoa(lichCuId);
        CuocHop cuocHop = lichCu.getCuocHop();
        kiemTraTaiKhoanHoatDong(nguoiDungId);
        kiemTraQuyenDoiLich(nguoiDungId, lichCu, cuocHop);
        if (request == null
                || request.lyDoThayDoi() == null
                || request.lyDoThayDoi().isBlank()
                || request.lyDoThayDoi().strip().length() > 500) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Nhập lý do dời lịch tối đa 500 ký tự");
        }
        kiemTraThoiGian(request.thoiGianBatDau(), request.thoiGianKetThuc());
        PhongHop phongMoi;
        if (request.phongHopId() == null) {
            phongMoi = (lichCu.getPhongHop() == null ? null : timPhongHop(lichCu.getPhongHop().getPhongHopId()));
        } else {
            phongMoi = timPhongHop(request.phongHopId());
        }
        if (java.util.Objects
                .equals(
                        phongMoi == null ? null : phongMoi.getPhongHopId(),
                        lichCu.getPhongHop() == null ? null : lichCu.getPhongHop().getPhongHopId())
                && request.thoiGianBatDau().equals(lichCu.getThoiGianBatDau())
                && request.thoiGianKetThuc().equals(lichCu.getThoiGianKetThuc())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Chọn khung giờ hoặc phòng khác lịch hiện tại");
        }
        YeuCauPheDuyet keHoach = timKeHoachHopLe(cuocHop);
        LichHop lichMoi = ThaoTacLichHop
                .taoDeXuat(cuocHop,
                        phongMoi,
                        timNguoiDung(nguoiDungId),
                        request.thoiGianBatDau(),
                        request.thoiGianKetThuc(),
                        request.lyDoThayDoi().strip());
        lichMoi.setLaLichDoi(true);
        try {
            lichMoi.setHanPhanHoiDoiLich(ThaoTacLichHop
                                    .chonHanPhanHoiDoiLich(LocalDateTime.now(),
                                            lichCu.getThoiGianBatDau(),
                                            request.thoiGianBatDau(),
                                            request.hanPhanHoi()));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, ex.getMessage());
        }
        ThaoTacLichHop.ganVoiLichBiThayThe(lichMoi, lichCu);
        lichHopRepository.saveAndFlush(lichMoi);
        xacNhanLichHopService.kiemTraLichTruocKhiTrinh(cuocHop, lichMoi, HttpStatus.CONFLICT);
        lichSuPheDuyetService
                .ghiNhan(cuocHop.getCuocHopId(),
                        lichMoi.getLichHopId(),
                        null,
                        nguoiDungId,
                        "LICH_HOP",
                        "DOI_LICH",
                        lichMoi.getLyDoThayDoi());
        thongBaoDeXuatDoiLich(nguoiDungId, request, cuocHop, phongMoi, keHoach, lichMoi);
        capNhatRealtime.baoCuocHop(cuocHop, nguoiDungId);
        return chuyenDoiResponse(lichMoi);
    }

    private void kiemTraQuyenDoiLich(Integer nguoiDungId, LichHop lichCu, CuocHop cuocHop) {
        if (!phanCong.laThuKyToChuc(cuocHop, nguoiDungId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ thư ký tổ chức được dời lịch");
        }
        if (!ThaoTacCuocHop.coTheLapLich(cuocHop)
                || !ThaoTacLichHop.daXacNhan(lichCu)
                || !java.util.Objects
                        .equals(lichCu.getLichHopId(),
                                ThaoTacCuocHop.lichHienHanh(cuocHop) == null
                                        ? null
                                        : ThaoTacCuocHop.lichHienHanh(cuocHop).getLichHopId())
                || ThaoTacCuocHop.choXacNhanDoiLich(cuocHop)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cần lịch đã xác nhận và chưa có yêu cầu dời lịch đang chờ xử lý");
        }
    }

    /** Tách người phải trả lời và người chỉ nhận tin trước khi gửi thông báo dời lịch. */
    private void thongBaoDeXuatDoiLich(
            Integer nguoiDungId,
            CapNhatLichHopRequest request,
            CuocHop cuocHop,
            PhongHop phongMoi,
            YeuCauPheDuyet keHoach,
            LichHop lichMoi) {
        boSungLoaiThamDuChoLoiMoiCu(cuocHop);
        List<NguoiNhanDoiLich> nhomNhan = phanHoiService
                .taoDanhSach(lichMoi.getLichHopId(),
                        cuocHop.getCuocHopId(),
                        nguoiDungId,
                        Boolean.TRUE.equals(request.chiThongBaoThanhVien()));
        // Tách người cần phản hồi khỏi người chỉ nhận thông báo trước khi gửi thư.
        List<Integer> batBuocIds = new ArrayList<>();
        List<Integer> chiThongBaoIds = new ArrayList<>();
        for (NguoiNhanDoiLich nguoiNhan : nhomNhan) {
            if (nguoiNhan.batBuoc()) {
                batBuocIds.add(nguoiNhan.nguoiDungId());
            } else {
                chiThongBaoIds.add(nguoiNhan.nguoiDungId());
            }
        }
        List<NguoiDung> batBuoc = nguoiDungRepository.findAllById(batBuocIds);
        List<NguoiDung> chiThongBao = nguoiDungRepository.findAllById(chiThongBaoIds);
        String noiDung = "Giờ đề xuất: " + lichMoi.getThoiGianBatDau()
                + (phongMoi == null ? " · Trực tuyến" : " · Phòng " + phongMoi.getTenPhongHop())
                + ". " + lichMoi.getLyDoThayDoi();
        if (!batBuoc.isEmpty()) {
            thongBao.gui(cuocHop,
                            nguoiDungId,
                            "DOI_LICH",
                            "Bắt buộc phản hồi dời lịch",
                            noiDung + "\nBạn cần xác nhận đồng ý hoặc không đồng ý trước hạn: "
                                    + lichMoi.getHanPhanHoiDoiLich()
                                    + ". " + ThongBaoEmailCuocHop.huongDanLichCu(lichMoi),
                            batBuoc.toArray(NguoiDung[]::new));
        }
        if (!chiThongBao.isEmpty()) {
            thongBao.gui(cuocHop,
                            nguoiDungId,
                            "DOI_LICH_NAM_THONG_TIN",
                            "Dời lịch — chỉ nắm bắt thông tin",
                            noiDung + "\nBạn không cần phản hồi. "
                                    + ThongBaoEmailCuocHop.huongDanLichCu(lichMoi),
                            chiThongBao.toArray(NguoiDung[]::new));
        }
        // Người duyệt cần mở hồ sơ xử lý; không gửi trùng nếu đã là người nhận đề xuất.
        NguoiDung nguoiDuyet = keHoach.getNguoiDuyet();
        if (nguoiDuyet != null
                && !batBuocIds.contains(nguoiDuyet.getNguoiDungId())
                && !chiThongBaoIds.contains(nguoiDuyet.getNguoiDungId())) {
            thongBao.gui(cuocHop,
                            nguoiDungId,
                            "DOI_LICH_CAP_NHAT",
                            "Có đề xuất dời lịch",
                            noiDung,
                            nguoiDuyet);
        }
        thongBaoEmail.deXuatDoiLich(lichMoi, batBuoc, chiThongBao, false);
    }

    /** Bổ sung phân loại còn thiếu trước khi truy vấn danh sách người nhận lịch mới. */
    private void boSungLoaiThamDuChoLoiMoiCu(CuocHop cuocHop) {
        for (ThanhVienCuocHop thanhVien : thanhVienCuocHopRepository
                .findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHop.getCuocHopId())) {
            if (!"THAM_DU".equals(thanhVien.getVaiTroTaiCuocHop()) || thanhVien.getLoaiThamDu() != null) {
                continue;
            }
            String loai = QuyTacLoiMoiHop.loaiThamDu(cuocHop, thanhVien);
            if (QuyTacLoiMoiHop.loaiHopLe(loai)) {
                thanhVien.setLoaiThamDu(loai);
                thanhVien.setPhienBanLoiMoi(thanhVien.getPhienBanLoiMoi() + 1);
            }
        }
        thanhVienCuocHopRepository.flush();
    }

    @Transactional(readOnly = true)
    public List<NhatKyDoiLich> nhatKyDoiLich(Integer nguoiDungId) {
        kiemTraTaiKhoanHoatDong(nguoiDungId);
        return nhatKyDoiLichService.layNhatKy(nguoiDungId);
    }

    @Transactional(readOnly = true)
    public TrangThaiGuiEmailDoiLich xemTrangThaiGuiEmailDoiLich(
            Integer lichHopId,
            Integer nguoiDungId) {
        LichHop lich = timLichHop(lichHopId);
        kiemTraQuyenXemEmailDoiLich(lich, nguoiDungId);
        return new TrangThaiGuiEmailDoiLich(
                trangThaiEmailDoiLich.layKetQua(lichHopId),
                conNhanPhanHoiDoiLich(lich));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public TrangThaiGuiEmailDoiLich guiLaiEmailDoiLich(Integer lichHopId, Integer nguoiDungId) {
        LichHop lich = timLichHopVaKhoa(lichHopId);
        kiemTraQuyenXemEmailDoiLich(lich, nguoiDungId);
        if (!conNhanPhanHoiDoiLich(lich)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Lịch mới đã ngừng nhận phản hồi.");
        }
        List<NguoiNhanDoiLich> nguoiNhan = phanHoiService.layNguoiNhanEmail(lichHopId);
        List<NguoiDung> batBuoc = layNguoiNhanBatBuoc(nguoiNhan);
        List<NguoiDung> chiThongBao = layNguoiChiThongBao(nguoiNhan);
        thongBaoEmail.deXuatDoiLich(lich, batBuoc, chiThongBao, true);
        return new TrangThaiGuiEmailDoiLich(trangThaiEmailDoiLich.layKetQua(lichHopId), true);
    }

    private void kiemTraQuyenXemEmailDoiLich(LichHop lich, Integer nguoiDungId) {
        kiemTraTaiKhoanHoatDong(nguoiDungId);
        if (!lich.isLaLichDoi() || !phanCong.laThuKyToChuc(lich.getCuocHop(), nguoiDungId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ thư ký tổ chức được quản lý email dời lịch.");
        }
    }

    private boolean conNhanPhanHoiDoiLich(LichHop lich) {
        return lich.isLaLichDoi()
                && ThaoTacLichHop.dangDeXuat(lich)
                && ThaoTacLichHop.hanPhanHoiDoiLich(lich).isAfter(LocalDateTime.now());
    }

    @Transactional(readOnly = true)
    public List<LoiMoiDoiLich> loiMoiDoiLich(Integer nguoiDungId) {
        kiemTraTaiKhoanHoatDong(nguoiDungId);
        return truyVanLichHop.loiMoiDoiLich(nguoiDungId, LocalDateTime.now());
    }

    /** Kiểm tra đề xuất còn nhận ý kiến trước khi lưu lựa chọn của người được mời. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void phanHoiDoiLich(Integer lichHopId, Integer nguoiDungId, boolean dongY) {
        kiemTraTaiKhoanHoatDong(nguoiDungId);
        LichHop lich = timLichHopVaKhoa(lichHopId);
        if (!conNhanPhanHoiDoiLich(lich)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Lịch mới đã ngừng nhận phản hồi");
        }
        int soDong = phanHoiService.ghiPhanHoi(lichHopId, nguoiDungId, dongY);
        if (soDong == 0) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Bạn không có lời mời xác nhận lịch này");
        }
        capNhatRealtime.baoCuocHop(lich.getCuocHop(), nguoiDungId);
    }

    @Transactional(readOnly = true)
    public TienDoDoiLichResponse xemTienDoDoiLich(Integer lichHopId, Integer nguoiDungId) {
        LichHop lich = timLichHop(lichHopId);
        kiemTraTaiKhoanHoatDong(nguoiDungId);
        if (!phanCong.laThuKyToChuc(lich.getCuocHop(), nguoiDungId)
                && !quyTrinhKeHoachService.coQuyenXacNhanLich(lich.getCuocHop(), nguoiDungId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền xem phản hồi dời lịch");
        }
        List<LichHopResponses.PhanHoiDoiLich> phanHoi = phanHoiService.layPhanHoiBatBuoc(lichHopId);
        int dongY = (int) demDongY(phanHoi);
        int tuChoi = (int) demTuChoi(phanHoi);
        TienDoDoiLich tongHop = new TienDoDoiLich(phanHoi.size(), dongY, tuChoi);
        LocalDateTime hanPhanHoi = ThaoTacLichHop.hanPhanHoiDoiLich(lich);
        LocalDateTime hienTai = LocalDateTime.now();
        boolean dangDeXuat = ThaoTacLichHop.dangDeXuat(lich);
        boolean duocChot = dangDeXuat
                && lich.getThoiGianBatDau().isAfter(hienTai)
                && ThaoTacLichHop.phongSanSang(lich.getCuocHop(), lich)
                && tongHop.isDuocChot();
        return new TienDoDoiLichResponse(
                tongHop.tong(),
                dongY,
                tuChoi,
                duocChot,
                hanPhanHoi,
                dangDeXuat && hanPhanHoi.isAfter(hienTai),
                phanHoi,
                phanHoiService.layNguoiChiThongBao(lichHopId));
    }

    /** Xác nhận riêng cho hồ sơ đã được duyệt trước khi áp dụng duyệt kèm lịch. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public LichHopResponse xacNhanLichHop(Integer lichHopId, Integer nguoiXacNhanId) {
        kiemTraTaiKhoanHoatDong(nguoiXacNhanId);
        LichHop lich = timLichHopVaKhoa(lichHopId);
        CuocHop cuocHop = lich.getCuocHop();

        kiemTraQuyenXacNhanLich(cuocHop, nguoiXacNhanId);
        kiemTraLichKhongChoDuyetKeHoach(lichHopId);
        if (!ThaoTacCuocHop.coTheLapLich(cuocHop)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cuộc họp không ở bước tổ chức");
        }
        YeuCauPheDuyet yeuCau = yeuCauPheDuyetRepository
                .findFirstByCuocHop_CuocHopIdAndLoaiYeuCauOrderByYeuCauPheDuyetIdDesc(cuocHop.getCuocHopId(),
                        LoaiYeuCau.KE_HOACH_CUOC_HOP)
                .orElseThrow();
        if (!lich.isLaLichDoi()
                && (yeuCau.getLichHop() == null
                        || !lichHopId.equals(yeuCau.getLichHop().getLichHopId()))) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Hãy trình lịch đề xuất cùng kế hoạch để duyệt.");
        }
        if (lich.isLaLichDoi()) {
            if (!lich.getThoiGianBatDau().isAfter(LocalDateTime.now())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Đã hết hạn chốt lịch mới. Hãy giữ lịch cũ nếu còn hiệu lực hoặc hủy cuộc họp");
            }
            TienDoDoiLich phanHoi = phanHoiService.demPhanHoiDoiLich(lichHopId);
            if (!phanHoi.isDuocChot()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Chỉ chốt lịch mới khi tất cả người bắt buộc phản hồi đã đồng ý");
            }
        }
        xacNhanVaThongBao(lich, timNguoiDung(nguoiXacNhanId));
        return chuyenDoiResponse(lich);
    }

    private void xacNhanVaThongBao(LichHop lich, NguoiDung nguoiXacNhan) {
        CuocHop cuocHop = lich.getCuocHop();
        Integer nguoiXacNhanId = nguoiXacNhan == null ? null : nguoiXacNhan.getNguoiDungId();
        xacNhanLichHopService.xacNhan(cuocHop, lich, nguoiXacNhan, null);
        if (lich.isLaLichDoi()) {
            phanHoiService.dongBoLoiMoiSauKhiDoiLich(cuocHop.getCuocHopId(), lich.getLichHopId());
            thongBao
                    .guiTheoId(cuocHop,
                            nguoiXacNhanId,
                            "DOI_LICH_KET_QUA",
                            "Đã xác nhận giờ họp mới",
                            "Giờ họp mới: " + lich.getThoiGianBatDau(),
                            capNhatRealtime.nguoiNhanCapNhatLich(cuocHop, lich, true));
        }
        capNhatRealtime.baoCuocHop(cuocHop, nguoiXacNhanId);
    }

    @Transactional(readOnly = true)
    public List<Integer> layDoiLichHetHan() {
        return truyVanLichHop.layDoiLichHetHan(LocalDateTime.now());
    }

    @Transactional(readOnly = true)
    public List<DoiLichCanXuLy> layDoiLichCanXuLy(Integer nguoiDungId) {
        kiemTraTaiKhoanHoatDong(nguoiDungId);
        ArrayList<DoiLichCanXuLy> ketQua = new ArrayList<DoiLichCanXuLy>();
        for (Integer id : lichHopRepository.layIdDoiLichCanXuLy()) {
            LichHop lich = timLichHop(id);
            CuocHop hop = lich.getCuocHop();
            if (!lich.isLaLichDoi() || !ThaoTacLichHop.dangDeXuat(lich)) {
                continue;
            }
            boolean coQuyen = quyTrinhKeHoachService.coQuyenXacNhanLich(hop, nguoiDungId);
            boolean canXuLy = lich.getDaBaoDoiLichHetHan() != null
                    && (coQuyen
                            || phanCong.laThuKyToChuc(hop, nguoiDungId)
                            || huyCuocHopService.duocHuy(hop, nguoiDungId));
            if (!canXuLy && !coQuyen) {
                continue;
            }
            TienDoDoiLich td = phanHoiService.demPhanHoiDoiLich(id);
            LichHop cu = lich.getLichThayThe();
            boolean duocChot = coQuyen
                    && cu != null
                    && ThaoTacCuocHop.coTheLapLich(hop)
                    && ThaoTacLichHop.coTheXacNhan(lich)
                    && lich.getThoiGianBatDau() != null
                    && lich.getThoiGianBatDau().isAfter(LocalDateTime.now())
                    && ThaoTacLichHop.phongSanSang(hop, lich)
                    && td.isDuocChot();
            if (!duocChot && !canXuLy) {
                continue;
            }
            ketQua.add(
                            new DoiLichCanXuLy(
                                    id,
                                    hop.getCuocHopId(),
                                    hop.getTieuDe(),
                                    ThaoTacLichHop.hanPhanHoiDoiLich(lich),
                                    duocChot,
                                    td.tong(),
                                    td.dongY(),
                                    td.tuChoi(),
                                    lich.getLyDoThayDoi(),
                                    cu == null ? null : cu.getThoiGianBatDau(),
                                    cu == null ? null : cu.getThoiGianKetThuc(),
                                    diaDiemChot(cu),
                                    lich.getThoiGianBatDau(),
                                    lich.getThoiGianKetThuc(),
                                    diaDiemChot(lich)));
        }
        return ketQua;
    }

    private String diaDiemChot(LichHop lich) {
        if (lich == null) {
            return "Chưa có lịch";
        }
        PhongHop phong = lich.getPhongHop();
        if (phong == null) {
            if ("TRUC_TUYEN".equals(lich.getCuocHop().getLoaiHinh())) {
                return "Trực tuyến";
            } else {
                return "Chưa có phòng";
            }
        }
        return phong.getTenPhongHop() + (phong.getViTri() == null || phong.getViTri().isBlank()
                ? ""
                : " · " + phong.getViTri());
    }

    private boolean doiLichCanTuXuLy(LichHop lich) {
        return lich.isLaLichDoi()
                && ThaoTacLichHop.dangDeXuat(lich)
                && lich.getDaBaoDoiLichHetHan() == null
                && ThaoTacCuocHop.coTheLapLich(lich.getCuocHop())
                && !ThaoTacLichHop.hanPhanHoiDoiLich(lich).isAfter(LocalDateTime.now());
    }

    /** Trả về false khi tác vụ nền cần tiếp tục xử lý phương án dự phòng. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public boolean tuChotDoiLichHetHan(Integer lichHopId) {
        LichHop lich = timLichHopVaKhoa(lichHopId);
        // Trả về true khi không còn việc để xử lý, kể cả khi người dùng vừa chốt thủ công.
        if (!doiLichCanTuXuLy(lich)) {
            return true;
        }

        // Trả về false để tác vụ nền kiểm tra khả năng giữ lịch cũ trong giao dịch riêng.
        if (!lich.getThoiGianBatDau().isAfter(LocalDateTime.now())) {
            return false;
        }
        if (!phanHoiService.demPhanHoiDoiLich(lichHopId).isDuocChot()) {
            return false;
        }
        xacNhanVaThongBao(lich, null);
        return true;
    }

    /** Khóa phòng của lịch trước rồi kiểm tra lại khả năng giữ lịch tại thời điểm xử lý. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void xuLyKhiKhongChotDuocDoiLich(Integer lichHopId) {
        LichHop lich = timLichHopVaKhoa(lichHopId);
        if (!doiLichCanTuXuLy(lich)) {
            return;
        }
        CuocHop cuocHop = lich.getCuocHop();
        LichHop lichCu = lich.getLichThayThe();
        YeuCauPheDuyet lanDuyet = phanCong.layLanTrinhMoiNhat(cuocHop.getCuocHopId());
        NguoiDung nguoiDuyet = lanDuyet == null ? null : lanDuyet.getNguoiDuyet();
        khoaPhongLichCu(lichCu);
        if (ThaoTacLichHop.coTheGiuLichCu(cuocHop, lichCu, LocalDateTime.now())) {
            String lyDo = "Hết hạn phản hồi và lịch mới chưa đủ điều kiện chốt. Hệ thống giữ lịch cũ.";
            // Giữ lại lý do đề xuất ban đầu. Kết quả xử lý được lưu trong lịch sử.
            ThaoTacLichHop.tuChoi(lich, null, lich.getLyDoThayDoi());
            lichSuPheDuyetService
                    .ghiNhan(cuocHop.getCuocHopId(),
                            lichHopId,
                            null,
                            null,
                            "LICH_HOP",
                            "TU_GIU_LICH_CU",
                            lyDo);
            thongBaoEmail.giuLichCu(lichCu, lyDo);
            thongBao
                    .guiTheoId(cuocHop,
                            null,
                            "DOI_LICH_KET_QUA",
                            "Hệ thống đã giữ lịch họp cũ",
                            lyDo,
                            capNhatRealtime.nguoiNhanCapNhatLich(cuocHop, lich, true));
        } else if (lichCu != null && ThaoTacLichHop.daXacNhan(lichCu)) {
            // Không giữ lịch cũ không sử dụng được; đóng đề xuất thất bại để thư ký có thể lập lịch khác.
            String lyDo = "Hết hạn phản hồi hoặc lịch mới không đủ điều kiện chốt; lịch cũ không còn sử dụng được.";
            ThaoTacLichHop.tuChoi(lich, null, lich.getLyDoThayDoi());
            baoDeXuatLaiDoiLich(lich, null, "TU_DE_XUAT_LAI", lyDo);
        } else {
            lich.setDaBaoDoiLichHetHan(LocalDateTime.now());
            thongBao.gui(cuocHop,
                            null,
                            "DOI_LICH_CAN_XU_LY",
                            "Cần xử lý dời lịch quá hạn",
                            "Không thể chốt lịch mới hoặc giữ lịch cũ. Mở hồ sơ để kiểm tra và quyết định.",
                            nguoiDuyet,
                            cuocHop.getNguoiChuTri(),
                            lich.getNguoiDeXuat(),
                            cuocHop.getNguoiDeXuat());
        }
        capNhatRealtime.baoCuocHop(cuocHop, null);
    }

    private void khoaPhongLichCu(LichHop lichCu) {
        if (lichCu != null && lichCu.getPhongHop() != null) {
            lichHopRepository.khoaPhongHop(lichCu.getPhongHop());
        }
    }

    private void baoDeXuatLaiDoiLich(
            LichHop lich,
            Integer nguoiXuLyId,
            String hanhDong,
            String lyDo) {
        CuocHop hop = lich.getCuocHop();
        lichSuPheDuyetService
                .ghiNhan(hop.getCuocHopId(),
                        lich.getLichHopId(),
                        null,
                        nguoiXuLyId,
                        "LICH_HOP",
                        hanhDong,
                        lyDo);
        thongBao
                .guiTheoId(hop,
                        nguoiXuLyId,
                        "DOI_LICH_CAN_XU_LY",
                        "Cần đề xuất lại lịch họp",
                        lyDo + " Thư ký có thể đề xuất lịch khác. Vui lòng chờ lịch mới.",
                        capNhatRealtime.nguoiNhanCapNhatLich(hop, lich, true));
        thongBaoEmail.deXuatDoiLichKhongThanhCong(lich.getLichThayThe(), lyDo);
    }

    // =====================================================
    // TỪ CHỐI LỊCH HỌP
    // Người duyệt kế hoạch mới nhất được xác nhận/từ chối lịch.
    // =====================================================

    /** Giữ tương thích với controller cũ; hàm này thực hiện từ chối lịch. */
    @Deprecated
    public LichHopResponse timLichHopVaKhoa(
            Integer lichHopId,
            Integer nguoiXacNhanId,
            String lyDoTuChoi) {
        return tuChoiLichHop(lichHopId, nguoiXacNhanId, lyDoTuChoi);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public LichHopResponse tuChoiLichHop(
            Integer lichHopId,
            Integer nguoiXacNhanId,
            String lyDoTuChoi) {
        return xuLyLichKhongDuyet(lichHopId, nguoiXacNhanId, lyDoTuChoi, "TU_CHOI");
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public LichHopResponse traLaiLichHop(Integer lichHopId, Integer nguoiXacNhanId, String lyDo) {
        return xuLyLichKhongDuyet(lichHopId, nguoiXacNhanId, lyDo, "YEU_CAU_CHINH_SUA");
    }

    private LichHopResponse xuLyLichKhongDuyet(
            Integer lichHopId,
            Integer nguoiXacNhanId,
            String lyDoTuChoi,
            String hanhDong) {
        kiemTraTaiKhoanHoatDong(nguoiXacNhanId);
        LichHop lich = timLichHopVaKhoa(lichHopId);
        if (!lich.isLaLichDoi() && !ThaoTacCuocHop.coTheLapLich(lich.getCuocHop())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cuộc họp không ở bước tổ chức lịch");
        }
        kiemTraQuyenXacNhanLich(lich.getCuocHop(), nguoiXacNhanId);
        kiemTraLichKhongChoDuyetKeHoach(lichHopId);
        if (!ThaoTacLichHop.coTheTuChoi(lich)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ được xử lý lịch đang đề xuất");
        }
        if (lyDoTuChoi == null || lyDoTuChoi.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập lý do xử lý lịch");
        }
        if (lich.isLaLichDoi()) {
            if (!ThaoTacCuocHop.coTheLapLich(lich.getCuocHop())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Cuộc họp không ở bước tổ chức lịch");
            }
            LichHop lichCu = lich.getLichThayThe();
            khoaPhongLichCu(lichCu);
            boolean giuDuoc = ThaoTacLichHop
                    .coTheGiuLichCu(lich.getCuocHop(), lichCu, LocalDateTime.now());
            if ("YEU_CAU_CHINH_SUA".equals(hanhDong)
                    && !giuDuoc
                    && lichCu != null
                    && ThaoTacLichHop.daXacNhan(lichCu)) {
                // Tra lại đề xuất dời lịch, không gửi thông báo giữ lịch cũ.
                ThaoTacLichHop.tuChoi(lich, timNguoiDung(nguoiXacNhanId), lich.getLyDoThayDoi());
                LichHop daLuu = lichHopRepository.save(lich);
                baoDeXuatLaiDoiLich(lich, nguoiXacNhanId, hanhDong, lyDoTuChoi.strip());
                capNhatRealtime.baoCuocHop(lich.getCuocHop(), nguoiXacNhanId);
                return chuyenDoiResponse(daLuu);
            }
            if (!"TU_CHOI".equals(hanhDong) || !giuDuoc) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        giuDuoc
                                ? "Chọn giữ lịch cũ hoặc hủy cuộc họp"
                                : "Lịch cũ đã qua hoặc phòng không sẵn sàng. Hãy yêu cầu đề xuất lại lịch hoặc hủy cuộc họp.");
            }
            thongBaoEmail.giuLichCu(lichCu, lyDoTuChoi.strip());
            thongBao
                    .guiTheoId(lich.getCuocHop(),
                            nguoiXacNhanId,
                            "DOI_LICH_KET_QUA",
                            "Giữ lịch họp cũ",
                            lyDoTuChoi.strip(),
                            capNhatRealtime.nguoiNhanCapNhatLich(lich.getCuocHop(), lich, true));
        }
        NguoiDung nguoiTuChoi = timNguoiDung(nguoiXacNhanId);
        ThaoTacCuocHop.thucHien(() -> ThaoTacLichHop.tuChoi(lich, nguoiTuChoi, lyDoTuChoi.trim()));
        LichHop daLuu = lichHopRepository.save(lich);
        lichSuPheDuyetService
                .ghiNhan(
                        lich.getCuocHop().getCuocHopId(),
                        lichHopId,
                        null,
                        nguoiXacNhanId,
                        "LICH_HOP",
                        hanhDong,
                        lyDoTuChoi.trim());
        if (lich.isLaLichDoi()) {
            capNhatRealtime.baoCuocHop(lich.getCuocHop(), nguoiXacNhanId);
        } else {
            capNhatRealtime.baoNguoiPhuTrach(lich.getCuocHop(), nguoiXacNhanId);
        }
        return chuyenDoiResponse(daLuu);
    }

    // =====================================================
    // ĐỀ XUẤT THAY THẾ LỊCH HỌP
    // Người có quyền đề xuất lịch được đề xuất thay thế.
    // =====================================================
    // =====================================================
    // HỦY LỊCH HỌP
    //
    // Lịch DE_XUAT:
    // - Người đề xuất được hủy nếu còn thẩm quyền.
    //
    // Lịch DA_XAC_NHAN:
    // - Trưởng phòng hủy lịch NOI_BO.
    // - Lãnh đạo hủy lịch thuộc phạm vi còn lại.
    // =====================================================
    //=====================================================
    //HỦY LỊCH HỌP
    //
    //Lịch DE_XUAT:
    //- Người đề xuất được hủy nếu còn thẩm quyền.
    //
    //Lịch DA_XAC_NHAN:
    //- Trưởng phòng hủy lịch NOI_BO.
    //- Lãnh đạo hủy lịch thuộc phạm vi còn lại.
    //
    //Ghi nhận lịch sử hủy lịch.
    //=====================================================
    /** Kiểm tra quyền theo trạng thái lịch trước khi hủy và báo cho người liên quan. */
    public LichHopResponse huyLichHop(
            Integer lichHopId,
            String lyDoHuy,
            Integer nguoiDungId) {

        kiemTraTaiKhoanHoatDong(nguoiDungId);
        // 1. Tìm và khóa cuộc họp, lịch họp.
        LichHop lichHop = timLichHopVaKhoa(lichHopId);
        CuocHop cuocHop = lichHop.getCuocHop();
        if (duocLamLaiLichBiTuChoi(
                lichHop,
                phanCong.layLanTrinhMoiNhat(cuocHop.getCuocHopId()),
                nguoiDungId)) {
            if (lyDoHuy == null || lyDoHuy.isBlank() || lyDoHuy.strip().length() > 500) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Nhập lý do bỏ lịch tối đa 500 ký tự");
            }
            kiemTraLichKhongChoDuyetKeHoach(lichHopId);
            boolean moiHuy = !ThaoTacLichHop.daHuy(lichHop);
            if (moiHuy) {
                ThaoTacLichHop.boLichBiTuChoi(lichHop, lyDoHuy.strip());
            }
            ThaoTacCuocHop.moLaiKeHoachBiTuChoi(cuocHop);
            lichSuPheDuyetService
                    .ghiNhan(cuocHop.getCuocHopId(),
                            lichHopId,
                            null,
                            nguoiDungId,
                            "LICH_HOP",
                            "HUY",
                            lyDoHuy.strip());
            if (moiHuy) {
                baoHuyLich(lichHop, nguoiDungId, lyDoHuy.strip(), false);
            }
            capNhatRealtime.baoNguoiPhuTrach(cuocHop, nguoiDungId);
            return chuyenDoiResponse(lichHop);
        }
        if (ThaoTacCuocHop.daBatDau(cuocHop)
                || ThaoTacCuocHop.daKetThuc(cuocHop)
                || !ThaoTacCuocHop.coTheTiepTucXuLy(cuocHop)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ hủy lịch trước khi cuộc họp bắt đầu và còn được phép xử lý");
        }

        // 2. Kiểm tra lý do hủy

        if (lyDoHuy == null || lyDoHuy.isBlank() || lyDoHuy.strip().length() > 500) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập lý do hủy lịch tối đa 500 ký tự");
        }
        // 3. Kiểm tra trạng thái lịch
        if (ThaoTacCuocHop.choXacNhanDoiLich(cuocHop)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Xử lý yêu cầu dời lịch đang chờ xác nhận");
        }
        String trangThai = lichHop.getTrangThai();
        if ("DE_XUAT".equals(trangThai)) {
            // Người đề xuất được hủy lịch chưa xác nhận
            kiemTraQuyenDeXuatLich(lichHop.getCuocHop(),
                    nguoiDungId);
            // Chỉ người tạo lịch mới được hủy
            kiemTraNguoiTaoLich(lichHop,
                    nguoiDungId);
        } else if ("DA_XAC_NHAN".equals(trangThai)) {
            // Người phê duyệt cuối cùng đã xác nhận lịch được hủy lịch.
            quyTrinhKeHoachService.kiemTraQuyenHuyLichDaXacNhan(cuocHop, nguoiDungId);
        } else {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ có thể hủy lịch đang đề xuất hoặc đã xác nhận");
        }
        //4. Kiểm tra lịch có đang được trình duyệt rồi mới hủy
        kiemTraLichKhongChoDuyetKeHoach(lichHopId);
        ThaoTacCuocHop.thucHien(() -> ThaoTacLichHop.huyLich(lichHop, lyDoHuy.trim()));
        //5. Lưu lịch họp
        LichHop saved = lichHopRepository.save(lichHop);
        // 6. Ghi nhận lịch sử hủy lịch
        lichSuPheDuyetService
                .ghiNhan(
                        saved.getCuocHop().getCuocHopId(),
                        saved.getLichHopId(),
                        null,
                        nguoiDungId,
                        "LICH_HOP",
                        "HUY",
                        lyDoHuy.trim());
        boolean daCongBo = "DA_XAC_NHAN".equals(trangThai);
        baoHuyLich(saved, nguoiDungId, lyDoHuy.strip(), daCongBo);
        if (daCongBo) {
            capNhatRealtime.baoCuocHop(cuocHop, nguoiDungId);
            thongBaoEmail.huyLich(saved, lyDoHuy.trim());
        } else {
            capNhatRealtime.baoNguoiPhuTrach(cuocHop, nguoiDungId);
        }
        return chuyenDoiResponse(saved);
    }

    private void baoHuyLich(LichHop lich, Integer nguoiDungId, String lyDo, boolean daCongBo) {
        CuocHop cuocHop = lich.getCuocHop();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy");
        String thoiGian = lich.getThoiGianBatDau() == null
                ? ""
                : "\nLịch bị hủy: " + lich.getThoiGianBatDau().format(fmt)
                        + (lich.getThoiGianKetThuc() == null
                                ? ""
                                : " – " + lich.getThoiGianKetThuc().format(fmt));
        String noiDung = cuocHop.getTieuDe() + thoiGian + "\nLý do: " + lyDo
                + (daCongBo
                        ? "\nLịch này không còn hiệu lực. Cuộc họp chưa bị hủy; vui lòng chờ lịch mới."
                        : "\nLịch đề xuất đã bị bỏ.");
        thongBao
                .guiTheoId(cuocHop,
                        nguoiDungId,
                        daCongBo ? "LICH_HOP_HUY" : "LICH_DE_XUAT_HUY",
                        daCongBo ? "Lịch họp đã bị hủy" : "Lịch đề xuất đã bị hủy",
                        noiDung,
                        capNhatRealtime.nguoiNhanCapNhatLich(cuocHop, lich, daCongBo));
    }

    // =====================================================
    // KIỂM TRA QUYỀN ĐỀ XEM CUỘC HỌP
    // =====================================================
    private void kiemTraQuyenXemCuocHop(
            Integer cuocHopId,
            Integer nguoiDungId) {
        if (nguoiDungId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Người dùng chưa đăng nhập");
        }
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        if (phanQuyenCuocHopService.coVaiTro(nguoiDungId, "ADMIN")) {
            return;
        }
        boolean laNguoiDeXuat = cuocHop.getNguoiDeXuat() != null
                && nguoiDungId
                        .equals(
                                cuocHop.getNguoiDeXuat().getNguoiDungId());
        boolean laNguoiChuTri = cuocHop.getNguoiChuTri() != null
                && nguoiDungId
                        .equals(
                                cuocHop.getNguoiChuTri().getNguoiDungId());
        boolean laThanhVien = thanhVienCuocHopRepository
                .existsByCuocHop_CuocHopIdAndNguoiDung_NguoiDungIdAndTrangThaiMoiNot(cuocHopId,
                        nguoiDungId,
                        "DA_HUY");
        if (!laNguoiDeXuat
                && !laNguoiChuTri
                && !laThanhVien
                && !phanQuyenCuocHopService.coQuyenXemChiTietDeXuat(cuocHop, nguoiDungId)
                && !phanQuyenCuocHopService.laLanhDao(cuocHopId, nguoiDungId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền xem lịch của cuộc họp này");
        }
    }
    // =====================================================
    // KIỂM TRA QUYỀN ĐỀ XUẤT LỊCH
    // =====================================================

    void kiemTraQuyenDeXuatLich(CuocHop cuocHop, Integer nguoiDungId) {
        kiemTraTaiKhoanHoatDong(nguoiDungId);
        if (!phanQuyenCuocHopService.laThuKyDuocPhanCong(cuocHop.getCuocHopId(), nguoiDungId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ thư ký đang phụ trách được lập lịch");
        }
    }

    // =====================================================
    // KIỂM TRA QUYỀN XÁC NHẬN LỊCH
    // =====================================================

    private void kiemTraQuyenXacNhanLich(CuocHop cuocHop, Integer nguoiDungId) {
        quyTrinhKeHoachService.kiemTraQuyenXacNhanLich(cuocHop, nguoiDungId);
    }

    // =====================================================
    // KIỂM TRA TRƯỞNG PHÒNG CỦA PHÒNG BAN CHỦ TRÌ
    // =====================================================
    private void kiemTraTruongPhongChuTri(
            CuocHop cuocHop,
            Integer nguoiDungId) {
        if (cuocHop.getPhongBanChuTri() == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cuộc họp nội bộ chưa xác định phòng ban chủ trì");
        }
        Integer phongBanChuTriId = cuocHop
                .getPhongBanChuTri()
                .getPhongBanId();
        phanQuyenCuocHopService.kiemTraLaTruongPhong(nguoiDungId);
        phanQuyenCuocHopService.kiemTraCungPhongBan(nguoiDungId,
                        phongBanChuTriId);
    }

    // =====================================================
    // LẤY PHẠM VI CUỘC HỌP
    // =====================================================
    private String layPhamViCuocHop(CuocHop cuocHop) {
        if (cuocHop == null
                || cuocHop.getPhamViCuocHop() == null
                || cuocHop.getPhamViCuocHop().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cuộc họp chưa xác định phạm vi");
        }
        return cuocHop.getPhamViCuocHop()
                .trim()
                .toUpperCase();
    }

    // =====================================================
    // KIỂM TRA NGƯỜI TẠO LỊCH
    // =====================================================
    void kiemTraNguoiTaoLich(
            LichHop lichHop,
            Integer nguoiDungId) {
        if (lichHop.getNguoiDeXuat() == null
                || !lichHop
                        .getNguoiDeXuat()
                        .getNguoiDungId()
                        .equals(nguoiDungId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn chỉ được thao tác với lịch do chính mình đề xuất");
        }
    }

    // =====================================================
    // TÌM NGƯỜI DÙNG
    // =====================================================
    NguoiDung timNguoiDung(Integer nguoiDungId) {
        kiemTraMaHopLe(nguoiDungId, "người dùng");
        return nguoiDungRepository
                .findById(nguoiDungId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy người dùng"));
    }

    // =====================================================
    // KIỂM TRA THỜI GIAN
    // =====================================================
    void kiemTraThoiGian(LocalDateTime batDau, LocalDateTime ketThuc) {
        if (batDau == null || ketThuc == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Thời gian bắt đầu và kết thúc không được để trống");
        }
        if (!ketThuc.isAfter(batDau)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Thời gian kết thúc phải sau thời gian bắt đầu");
        }
    }

    // =====================================================
    // KIỂM TRA TRÙNG LỊCH PHÒNG
    // =====================================================
    void kiemTraTrungLichDeXuat(
            Integer cuocHopId,
            Integer phongHopId,
            Integer lichHopId,
            LocalDateTime batDau,
            LocalDateTime ketThuc) {
        LichHop lichDangDung = xacNhanLichHopService.layLichDaXacNhan(cuocHopId);
        Integer lichDangDungId = lichDangDung == null ? -1 : lichDangDung.getLichHopId();
        kiemTraTrungLichKhiThayThe(phongHopId, lichDangDungId, lichHopId, batDau, ketThuc);
    }

    // =====================================================
    // KIỂM TRA TRÙNG LỊCH KHI THAY THẾ
    // =====================================================
    void kiemTraTrungLichKhiThayThe(
            Integer phongHopId,
            Integer lichHopCuId,
            Integer lichHopMoiId,
            LocalDateTime batDau,
            LocalDateTime ketThuc) {
        boolean biTrung = lichHopRepository
                .existsLichHopTrungKhiThayThe(phongHopId,
                        lichHopCuId,
                        lichHopMoiId,
                        batDau,
                        ketThuc);
        if (biTrung) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phòng họp đã có lịch khác trong khoảng thời gian này");
        }
    }

    // =====================================================
    // TÌM LỊCH HỌP
    // =====================================================
    LichHop timLichHop(Integer lichHopId) {
        kiemTraMaHopLe(lichHopId, "lịch họp");
        return lichHopRepository
                .findById(lichHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy lịch họp"));
    }

    // =====================================================
    // TÌM PHÒNG HỌP
    // =====================================================
    PhongHop timPhongHop(Integer phongHopId) {
        kiemTraMaHopLe(phongHopId, "phòng họp");
        PhongHop phongHop = phongHopRepository
                .findById(phongHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy phòng họp"));
        lichHopRepository.khoaPhongHop(phongHop);
        if (!"SAN_SANG".equals(phongHop.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phòng họp hiện không ở trạng thái sẵn sàng");
        }
        return phongHop;
    }

    // =====================================================
    // CHUYỂN ENTITY SANG RESPONSE
    // =====================================================
    LichHopResponse chuyenDoiResponse(LichHop lichHop) {
        CuocHop cuocHop = lichHop.getCuocHop();
        PhongHop phongHop = lichHop.getPhongHop();
        NguoiDung nguoiDeXuat = lichHop.getNguoiDeXuat();
        NguoiDung nguoiXacNhan = lichHop.getNguoiXacNhan();
        LichHop lichThayThe = lichHop.getLichThayThe();
        return new LichHopResponse(
                lichHop.getLichHopId(),
                cuocHop != null
                        ? cuocHop.getCuocHopId()
                        : null,
                cuocHop != null
                        ? cuocHop.getTieuDe()
                        : null,
                phongHop != null
                        ? phongHop.getPhongHopId()
                        : null,
                phongHop != null
                        ? phongHop.getTenPhongHop()
                        : null,
                nguoiDeXuat != null
                        ? nguoiDeXuat.getNguoiDungId()
                        : null,
                nguoiDeXuat != null
                        ? nguoiDeXuat.getHoTen()
                        : null,
                nguoiXacNhan != null
                        ? nguoiXacNhan.getNguoiDungId()
                        : null,
                nguoiXacNhan != null
                        ? nguoiXacNhan.getHoTen()
                        : null,
                lichHop.getThoiGianBatDau(),
                lichHop.getThoiGianKetThuc(),
                lichHop.getDiemPhuHop(),
                ThaoTacLichHop.dangDeXuat(lichHop)
                        && "TU_CHOI".equals(lichHop.getCuocHop().getTrangThai())
                                ? "TU_CHOI"
                                : lichHop.getTrangThai(),
                lichHop.getLyDoThayDoi(),
                lichHop.getThoiGianXacNhan(),
                lichThayThe != null
                        ? lichThayThe.getLichHopId()
                        : null,
                lichHop.getNgayTao(),
                lichHop.isLaLichDoi(),
                phongHop == null
                        || cuocHop != null
                                && (ThaoTacCuocHop.daKetThuc(cuocHop)
                                        || !ThaoTacCuocHop.coTheTiepTucXuLy(cuocHop))
                                                ? null
                                                : phongHop.getTrangThai());
    }

    private boolean duocHuyLich(LichHop lich, Integer nguoiDungId) {
        CuocHop cuocHop = lich.getCuocHop();
        if (ThaoTacCuocHop.choXacNhanDoiLich(cuocHop)
                || ThaoTacCuocHop.daBatDau(cuocHop)
                || ThaoTacCuocHop.daKetThuc(cuocHop)
                || !ThaoTacCuocHop.coTheTiepTucXuLy(cuocHop)
                || !ThaoTacLichHop.coTheHuy(lich)
                || dangChoDuyetKeHoach(lich.getLichHopId())) {
            return false;
        }
        if (ThaoTacLichHop.daXacNhan(lich)) {
            return quyTrinhKeHoachService.coQuyenHuyLichDaXacNhan(cuocHop, nguoiDungId);
        }
        return lich.getNguoiDeXuat() != null
                && nguoiDungId.equals(lich.getNguoiDeXuat().getNguoiDungId())
                && phanQuyenCuocHopService.laThuKyDuocPhanCong(cuocHop.getCuocHopId(), nguoiDungId);
    }

    // Dùng cùng tiêu chí cho quyền hiển thị và lúc người dùng thực hiện thao tác.
    private boolean dangChoDuyetKeHoach(Integer lichHopId) {
        return yeuCauPheDuyetRepository.existsByLichHop_LichHopIdAndLoaiYeuCauAndTrangThai(
                lichHopId, LoaiYeuCau.KE_HOACH_CUOC_HOP, TrangThai.CHO_DUYET);
    }

    void kiemTraLichKhongChoDuyetKeHoach(Integer lichHopId) {
        if (dangChoDuyetKeHoach(lichHopId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Lịch đang được trình cùng kế hoạch. "
                            + "Hãy xử lý yêu cầu phê duyệt kế hoạch trước.");
        }
    }

    LichHop timLichHopVaKhoa(Integer lichHopId) {
        kiemTraMaHopLe(lichHopId, "lịch họp");
        LichHop lich = timLichHop(lichHopId);
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(lich.getCuocHop().getCuocHopId())
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        // Đọc lại dữ liệu sau khi lấy khóa cuộc họp.
        lichHopRepository.lamMoiCuocHopVaLich(cuocHop, lich);
        return lich;
    }

    private void kiemTraMaHopLe(Integer id, String doiTuong) {
        if (id == null || id <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mã " + doiTuong + " không hợp lệ");
        }
    }

    private void kiemTraTaiKhoanHoatDong(Integer nguoiDungId) {
        if (nguoiDungId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Bạn cần đăng nhập");
        }
        NguoiDung nguoiDung = timNguoiDung(nguoiDungId);
        if (!NguoiDungHienTaiService.dangHoatDong(nguoiDung)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tài khoản không hoạt động");
        }
    }

    private List<BoXepHangLichHop.Phong> layPhongSanSang() {
        List<BoXepHangLichHop.Phong> ketQua = new ArrayList<>();
        for (PhongHop phongHop :
                phongHopRepository.findByTrangThaiAndSucChuaIsNotNull("SAN_SANG")) {
            BoXepHangLichHop.Phong phong =
                    new BoXepHangLichHop.Phong(
                            phongHop.getPhongHopId(),
                            phongHop.getTenPhongHop(),
                            phongHop.getSucChua());
            ketQua.add(phong);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private List<BoXepHangLichHop.BanPhong> layLichBanPhong(
            int lichDangDungId, LocalDateTime dau, LocalDateTime cuoi) {
        List<BoXepHangLichHop.BanPhong> ketQua = new ArrayList<>();
        for (GoiYLichHopRepository.LichBan lichBan :
                goiYLichHopRepository.layLichBanPhong(lichDangDungId, dau, cuoi)) {
            BoXepHangLichHop.BanPhong lichPhong =
                    new BoXepHangLichHop.BanPhong(
                            lichBan.getId(), lichBan.getBatDau(), lichBan.getKetThuc());
            ketQua.add(lichPhong);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private YeuCauPheDuyet timKeHoachHopLe(CuocHop cuocHop) {
        YeuCauPheDuyet yeuCauPheDuyet =
                yeuCauPheDuyetRepository
                        .findFirstByCuocHop_CuocHopIdAndLoaiYeuCauOrderByYeuCauPheDuyetIdDesc(
                                cuocHop.getCuocHopId(), LoaiYeuCau.KE_HOACH_CUOC_HOP)
                        .orElse(null);
        if (yeuCauPheDuyet == null || yeuCauPheDuyet.getTrangThai() != TrangThai.DA_DUYET) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cần kế hoạch đã duyệt");
        }
        return yeuCauPheDuyet;
    }

    private List<NguoiDung> layNguoiNhanBatBuoc(List<NguoiNhanDoiLich> nguoiNhan) {
        List<NguoiDung> ketQua = new ArrayList<>();
        for (NguoiDung nguoiDung : nguoiDungRepository.findAllById(layIdBatBuoc(nguoiNhan))) {
            if (!NguoiDungHienTaiService.dangHoatDong(nguoiDung)) {
                continue;
            }
            ketQua.add(nguoiDung);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private List<Integer> layIdBatBuoc(List<NguoiNhanDoiLich> nguoiNhan) {
        List<Integer> ketQua = new ArrayList<>();
        for (NguoiNhanDoiLich nguoiNhanDoiLich : nguoiNhan) {
            if (!nguoiNhanDoiLich.batBuoc()) {
                continue;
            }
            Integer ma = nguoiNhanDoiLich.nguoiDungId();
            ketQua.add(ma);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private List<NguoiDung> layNguoiChiThongBao(List<NguoiNhanDoiLich> nguoiNhan) {
        List<NguoiDung> ketQua = new ArrayList<>();
        for (NguoiDung nguoiDung : nguoiDungRepository.findAllById(layIdChiThongBao(nguoiNhan))) {
            if (!NguoiDungHienTaiService.dangHoatDong(nguoiDung)) {
                continue;
            }
            ketQua.add(nguoiDung);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private List<Integer> layIdChiThongBao(List<NguoiNhanDoiLich> nguoiNhan) {
        List<Integer> ketQua = new ArrayList<>();
        for (NguoiNhanDoiLich nguoiNhanDoiLich : nguoiNhan) {
            if (nguoiNhanDoiLich.batBuoc()) {
                continue;
            }
            Integer ma = nguoiNhanDoiLich.nguoiDungId();
            ketQua.add(ma);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private long demDongY(List<LichHopResponses.PhanHoiDoiLich> phanHoi) {
        long soLuong = 0;
        for (LichHopResponses.PhanHoiDoiLich phanHoiDoiLich : phanHoi) {
            if (!Boolean.TRUE.equals(phanHoiDoiLich.dongY())) {
                continue;
            }
            soLuong++;
        }
        return soLuong;
    }

    private long demTuChoi(List<LichHopResponses.PhanHoiDoiLich> phanHoi) {
        long soLuong = 0;
        for (LichHopResponses.PhanHoiDoiLich phanHoiDoiLich : phanHoi) {
            if (!Boolean.FALSE.equals(phanHoiDoiLich.dongY())) {
                continue;
            }
            soLuong++;
        }
        return soLuong;
    }
}
