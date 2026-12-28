package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.TrinhKeHoachRequest;
import com.example.demo.dto.response.QuyTrinhKeHoachResponses.ChuanBiTrinh;
import com.example.demo.dto.response.TrinhKeHoachResponse;
import com.example.demo.entity.*;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.LichHopRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;
import com.example.demo.service.QuyTacDuyetKeHoach.CapPheDuyet;

import lombok.RequiredArgsConstructor;

/** Điều phối việc trình kế hoạch, chuyển cấp và trình lại sau khi kế hoạch thay đổi. */
@Service
@RequiredArgsConstructor
@Transactional
public class QuyTrinhKeHoachService {
    private final ChuyenCapPheDuyetService chuyenCapPheDuyet;
    private final HoSoPheDuyetKeHoachService hoSoPheDuyet;
    private final PhanQuyenPheDuyetService phanQuyenPheDuyet;
    private final LienKetLoiMoiKhachService lienKetLoiMoiKhach;
    private final CuocHopRepository cuocHopRepository;
    private final LichHopRepository lichHopRepository;
    private final XacNhanLichHopService xacNhanLichHopService;
    private final PhanQuyenCuocHopService phanQuyenCuocHopService;
    private final PhanCongXuLyKeHoachService phanCongXuLyKeHoachService;
    private final YeuCauPheDuyetRepository yeuCauPheDuyetRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final LichSuPheDuyetService lichSuPheDuyetService;
    private final TaiLieuKeHoachService taiLieuKeHoachService;
    private final tools.jackson.databind.ObjectMapper objectMapper;
    private final ThongBaoService thongBaoService;

    @Transactional(readOnly = true)
    public ChuanBiTrinh layChuanBiTrinh(Integer cuocHopId, Integer nguoiId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiId);
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (!phanCongXuLyKeHoachService.laThuKyDangXuLy(cuocHopId, nguoiId)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ thư ký đang phụ trách được chuẩn bị lần trình");
        }
        if (!ThaoTacCuocHop.dangLapKeHoach(cuocHop)
                || ThaoTacCuocHop.daBatDau(cuocHop)
                || ThaoTacCuocHop.daKetThuc(cuocHop)) {
            throw loi(HttpStatus.CONFLICT, "Cuộc họp không còn ở bước lập kế hoạch");
        }
        YeuCauPheDuyet truoc = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId);
        return truoc == null
                ? new ChuanBiTrinh(null, null, null, List.of())
                : new ChuanBiTrinh(
                        truoc.getYeuCauPheDuyetId(),
                        trangThaiChuanBiTrinh(truoc),
                        truoc.getLichHop() == null ? null : truoc.getLichHop().getLichHopId(),
                        taiLieuKeHoachService.layIdTepLanTrinh(truoc));
    }

    // Trạng thái lịch sử của yêu cầu bị từ chối không bị sửa khi có quyết định mở lại.
    private String trangThaiChuanBiTrinh(YeuCauPheDuyet truoc) {
        // Kế hoạch bị từ chối chỉ được trình lại sau khi đã có quyết định cho phép mở lại.
        if (truoc.getTrangThai() == TrangThai.TU_CHOI) {
            if (!lichSuPheDuyetService.daChoPhepMoLai(truoc.getYeuCauPheDuyetId())) {
                throw loi(HttpStatus.CONFLICT, "Hồ sơ bị từ chối chưa được cho phép mở lại");
            }
            return "MO_LAI";
        }
        return truoc.getTrangThai().name();
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public TrinhKeHoachResponse trinhKeHoachVaLayKetQua(
            Integer cuocHopId,
            TrinhKeHoachRequest request,
            Integer nguoiTrinhId) {
        Integer yeuCauId = trinhKeHoachCuocHop(
                cuocHopId,
                request == null ? null : request.getLichHopId(),
                nguoiTrinhId,
                request == null ? null : request.getGhiChuTrinh(),
                request == null ? null : request.getLanhDaoDuyetId(),
                request == null ? null : request.getTaiLieuIds(),
                request == null ? null : request.getYeuCauTruocId());
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        return new TrinhKeHoachResponse(
                "Đã trình kế hoạch, lịch họp và tài liệu được chọn",
                yeuCauId,
                cuocHop.getTrangThai(),
                cuocHop.getBuocXuLyHienTai());
    }

    // Chữ ký cũ vẫn dùng khi trình lần đầu hoặc cập nhật không phải do trả lại.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Integer trinhKeHoachCuocHop(
            Integer cuocHopId,
            Integer lichHopId,
            Integer nguoiTrinhId,
            String ghiChuTrinh,
            Integer lanhDaoDuyetId) {
        return trinhKeHoachCuocHop(cuocHopId,
                lichHopId,
                nguoiTrinhId,
                ghiChuTrinh,
                lanhDaoDuyetId,
                List.of());
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Integer trinhKeHoachCuocHop(
            Integer cuocHopId,
            Integer lichHopId,
            Integer nguoiTrinhId,
            String ghiChuTrinh,
            Integer lanhDaoDuyetId,
            List<Integer> taiLieuIds) {
        return trinhKeHoachCuocHop(cuocHopId,
                lichHopId,
                nguoiTrinhId,
                ghiChuTrinh,
                lanhDaoDuyetId,
                taiLieuIds,
                null);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Integer trinhKeHoachCuocHop(
            Integer cuocHopId,
            Integer lichHopId,
            Integer nguoiTrinhId,
            String ghiChuTrinh,
            Integer lanhDaoDuyetId,
            List<Integer> taiLieuIds,
            Integer yeuCauTruocId) {
        NguoiDung nguoiTrinh = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiTrinhId);
        CuocHop cuocHop = hoSoPheDuyet.timVaKhoaCuocHop(cuocHopId);
        if (!phanCongXuLyKeHoachService.laThuKyDangXuLy(cuocHopId, nguoiTrinhId)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ thư ký đang phụ trách được trình kế hoạch");
        }
        if (!ThaoTacCuocHop.dangLapKeHoach(cuocHop)
                || ThaoTacCuocHop.daBatDau(cuocHop)
                || ThaoTacCuocHop.daKetThuc(cuocHop)) {
            throw loi(HttpStatus.CONFLICT, "Cuộc họp không còn ở bước lập kế hoạch");
        }
        YeuCauPheDuyet lanTrinhTruoc = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId);
        Integer idMoiNhat = lanTrinhTruoc == null ? null : lanTrinhTruoc.getYeuCauPheDuyetId();
        String trangThaiTruoc;
        if (lanTrinhTruoc == null) {
            trangThaiTruoc = null;
        } else {
            trangThaiTruoc = trangThaiChuanBiTrinh(lanTrinhTruoc);
        }
        boolean laLanChinhSua = "TRA_LAI".equals(trangThaiTruoc) || "MO_LAI".equals(trangThaiTruoc);
        kiemTraLanTrinhLai(ghiChuTrinh, yeuCauTruocId, idMoiNhat, laLanChinhSua);
        List<TaiLieuCuocHop> taiLieuDaChon = taiLieuKeHoachService
                .kiemTraTruocKhiTrinh(cuocHop, nguoiTrinhId, taiLieuIds);
        LichHop lich;
        if (lichHopId == null) {
            lich = null;
        } else {
            lich = lichHopRepository.findById(lichHopId).orElse(null);
        }
        if (ThaoTacCuocHop.choXacNhanDoiLich(cuocHop)) {
            throw loi(HttpStatus.CONFLICT, "Xử lý lịch đang dời trong mục Lịch họp");
        }
        YeuCauPheDuyet lanDaDuyet = phanCongXuLyKeHoachService.layLanDuyetCoLichDaXacNhan(cuocHopId);
        LichHop lichHienHanh = hoSoPheDuyet.lichHienHanhSauDuyet(cuocHop, lanDaDuyet);
        xacNhanLichHopService.kiemTraLichCuaLanTrinh(cuocHop, lich, lichHienHanh, HttpStatus.BAD_REQUEST);
        boolean giuLichDaDuyet = lichHienHanh != null
                && Objects.equals(lichHienHanh.getLichHopId(), lichHopId);
        kiemTraThayDoiLich(ghiChuTrinh, lich, lanDaDuyet, giuLichDaDuyet);
        if (cuocHop.getNguoiChuTri() == null
                || !NguoiDungHienTaiService.dangHoatDong(cuocHop.getNguoiChuTri())) {
            throw loi(HttpStatus.BAD_REQUEST, "Cần chọn người chủ trì đang hoạt động");
        }
        if (yeuCauPheDuyetRepository
                .existsByCuocHop_CuocHopIdAndLoaiYeuCauAndTrangThai(cuocHopId,
                        LoaiYeuCau.KE_HOACH_CUOC_HOP,
                        TrangThai.CHO_DUYET)) {
            throw loi(HttpStatus.CONFLICT, "Đã có kế hoạch đang chờ xử lý");
        }
        NguoiDung nguoiDeXuat = cuocHop.getNguoiDeXuat();
        if (nguoiDeXuat == null) {
            throw loi(HttpStatus.CONFLICT, "Thiếu người đề xuất");
        }
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDeXuat.getNguoiDungId());
        Integer nguoiDeXuatId = nguoiDeXuat.getNguoiDungId();
        NguoiDung nguoiDuyet = nguoiDeXuat;
        String cap;
        String buoc;
        {
            boolean doLanhDao = phanQuyenCuocHopService.coVaiTro(nguoiDeXuatId, "LANH_DAO");
            if (!doLanhDao && !phanQuyenCuocHopService.laTruongPhong(nguoiDeXuatId)) {
                throw loi(
                        HttpStatus.CONFLICT,
                        "Người đề xuất không còn là trưởng phòng hoặc lãnh đạo");
            }
            cap = doLanhDao ? CapPheDuyet.LANH_DAO.name() : CapPheDuyet.TRUONG_PHONG.name();
            buoc = doLanhDao ? "CHO_LANH_DAO" : "CHO_TRUONG_PHONG";
            boolean canTrinhCapTren;
            try {
                canTrinhCapTren = QuyTacDuyetKeHoach
                        .canTrinhCapTren(doLanhDao,
                                cuocHop.getPhamViCuocHop(),
                                phanQuyenPheDuyet.coKhachNgoai(cuocHop));
            } catch (IllegalArgumentException ex) {
                throw loi(HttpStatus.BAD_REQUEST, ex.getMessage());
            }
            if (doLanhDao && lanhDaoDuyetId != null && !lanhDaoDuyetId.equals(nguoiDeXuatId)) {
                throw loi(
                        HttpStatus.BAD_REQUEST,
                        "Đề xuất của lãnh đạo chỉ do chính lãnh đạo đó duyệt");
            }
            if (!doLanhDao && !canTrinhCapTren) {
                phanQuyenPheDuyet.kiemTraTruongPhongNoiBo(cuocHop, nguoiDeXuatId);
            }
        }
        if (Objects.equals(nguoiTrinhId, nguoiDuyet.getNguoiDungId())) {
            throw loi(HttpStatus.CONFLICT, "Người trình và người phê duyệt phải khác nhau");
        }
        hoSoPheDuyet.kiemTraDuLieuKeHoach(cuocHop);
        NguoiDung nguoiDuyetDaChon = nguoiDuyet;
        String buocNhanHoSo = buoc;
        YeuCauPheDuyet yeuCauPheDuyet = ThaoTacCuocHop
                .thucHien(
                        () -> ThaoTacYeuCauPheDuyet
                                .taoYeuCauKeHoach(cuocHop,
                                        nguoiTrinh,
                                        nguoiDuyetDaChon,
                                        null,
                                        cap,
                                        ghiChuTrinh));
        yeuCauPheDuyet.setYeuCauTruoc(lanTrinhTruoc);
        NguoiDung thuKyCuocHop = phanCongXuLyKeHoachService.layThuKyCuocHop(cuocHop);
        if (thuKyCuocHop == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Chưa chọn thư ký cuộc họp");
        }
        yeuCauPheDuyet.setThuKyBanGiao(phanCongXuLyKeHoachService
                                .chonThuKyCuocHop(cuocHop, thuKyCuocHop.getNguoiDungId()));
        yeuCauPheDuyet.setLichHop(lich);
        yeuCauPheDuyet.setKeHoachDaTrinh(
                        objectMapper.writeValueAsString(PheDuyetKeHoachService.taoBanChup(yeuCauPheDuyet)));
        ThaoTacCuocHop.thucHien(() -> ThaoTacCuocHop.trinhKeHoach(cuocHop, buocNhanHoSo));
        yeuCauPheDuyet.setThoiGianTrinh(LocalDateTime.now());
        YeuCauPheDuyet daLuu = yeuCauPheDuyetRepository.save(yeuCauPheDuyet);
        taiLieuKeHoachService.ganVaoLanTrinh(daLuu, taiLieuDaChon);
        lichSuPheDuyetService
                .ghiNhan(cuocHopId,
                        null,
                        null,
                        nguoiTrinhId,
                        "KE_HOACH",
                        "TRINH_DUYET",
                        ghiChuTrinh,
                        daLuu);
        thongBaoService.gui(cuocHop,
                        nguoiTrinhId,
                        "KE_HOACH_CHO_DUYET",
                        "Có kế hoạch cuộc họp cần bạn xem xét",
                        cuocHop.getTieuDe(),
                        nguoiDuyet);
        return daLuu.getYeuCauPheDuyetId();
    }

    /** So khớp lần trình trước khi ghi đè thông tin người dùng đang chỉnh sửa. */
    private void kiemTraLanTrinhLai(
            String ghiChuTrinh,
            Integer yeuCauTruocId,
            Integer idMoiNhat,
            boolean laLanChinhSua) {
        switch (QuyTacTrinhLaiKeHoach
                .kiemTra(idMoiNhat, yeuCauTruocId, laLanChinhSua, ghiChuTrinh)) {
        case SAI_LAN_TRINH -> throw loi(
                HttpStatus.CONFLICT,
                "Lần trình đã thay đổi. Hãy tải lại hồ sơ và xem yêu cầu chỉnh sửa mới nhất");
        case THIEU_GIAI_TRINH -> throw loi(
                HttpStatus.BAD_REQUEST,
                "Nhập nội dung đã chỉnh sửa hoặc giải trình yêu cầu trả lại");
        case HOP_LE -> {
        }
        }
    }

    private void kiemTraThayDoiLich(
            String ghiChuTrinh,
            LichHop lich,
            YeuCauPheDuyet lanDaDuyet,
            boolean giuLichDaDuyet) {
        if (giuLichDaDuyet && (ghiChuTrinh == null || ghiChuTrinh.isBlank())) {
            throw loi(HttpStatus.BAD_REQUEST, "Nhập lý do cập nhật kế hoạch trong ghi chú trình");
        }
        if (lanDaDuyet != null
                && !giuLichDaDuyet
                && (lich.getLyDoThayDoi() == null || lich.getLyDoThayDoi().isBlank())) {
            if (ghiChuTrinh == null || ghiChuTrinh.isBlank()) {
                throw loi(
                        HttpStatus.BAD_REQUEST,
                        "Nhập lý do đề xuất lịch thay thế trong ghi chú trình");
            }
            lich.setLyDoThayDoi(ghiChuTrinh.trim());
        }
    }

    public TrinhKeHoachResponse guiKeHoachLenCapTren(
            Integer cuocHopId,
            Integer yeuCauTruocId,
            Integer thuKyId,
            Integer lanhDaoId,
            String ghiChu) {
        return chuyenCapPheDuyet
                .guiKeHoachLenCapTren(cuocHopId, yeuCauTruocId, thuKyId, lanhDaoId, ghiChu);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public TrinhKeHoachResponse trinhLaiLichSauHuy(
            Integer cuocHopId,
            Integer lichHopMoiId,
            Integer nguoiDungId,
            String ghiChuTrinh) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = hoSoPheDuyet.timVaKhoaCuocHop(cuocHopId);
        YeuCauPheDuyet lanDaDuyet = phanCongXuLyKeHoachService
                .layLanDuyetCoLichDaXacNhan(cuocHopId);
        boolean lichDaHuy = lichGanNhatDaHuy(cuocHop);
        if (lanDaDuyet == null
                || !lichDaHuy
                || (!ThaoTacCuocHop.coTheLapLich(cuocHop)
                        && !ThaoTacCuocHop.dangLapKeHoach(cuocHop))) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ trình lại khi lịch đã xác nhận bị hủy và cuộc họp chưa bắt đầu");
        }
        boolean laThuKyToChuc = lanDaDuyet.getThuKyBanGiao() == null
                ? phanCongXuLyKeHoachService.laThuKyBanDau(cuocHopId, nguoiDungId)
                : phanCongXuLyKeHoachService.laThuKyDaNhanBanGiao(lanDaDuyet, nguoiDungId);
        if (!laThuKyToChuc) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Chỉ thư ký được bàn giao cuộc họp được trình lịch thay thế");
        }

        LichHop lichMoi;
        if (lichHopMoiId == null) {
            lichMoi = null;
        } else {
            lichMoi = lichHopRepository.findById(lichHopMoiId).orElse(null);
        }
        xacNhanLichHopService.kiemTraLichTruocKhiTrinh(cuocHop, lichMoi, HttpStatus.BAD_REQUEST);
        String lyDo;
        if (ghiChuTrinh == null || ghiChuTrinh.isBlank()) {
            lyDo = lichMoi.getLyDoThayDoi();
        } else {
            lyDo = ghiChuTrinh;
        }
        if (lyDo == null || lyDo.isBlank()) {
            throw loi(HttpStatus.BAD_REQUEST, "Nhập lý do đề xuất lịch thay thế");
        }
        if (ThaoTacCuocHop.coTheLapLich(cuocHop)) {
            ThaoTacCuocHop.thucHien(() -> ThaoTacCuocHop.moLaiDeCapNhatKeHoach(cuocHop));
        }
        List<Integer> taiLieuIds = taiLieuKeHoachService.layIdTepLanTrinh(lanDaDuyet);
        YeuCauPheDuyet lanMoiNhat = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId);
        if (lanMoiNhat != null
                && (lanMoiNhat.getTrangThai() == TrangThai.TRA_LAI
                        || lanMoiNhat.getTrangThai() == TrangThai.TU_CHOI)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Hồ sơ có yêu cầu chỉnh sửa. Mở hồ sơ kế hoạch để giải trình và trình lại");
        }
        Integer yeuCauId = trinhKeHoachCuocHop(
                cuocHopId,
                lichHopMoiId,
                nguoiDungId,
                lyDo.trim(),
                null,
                taiLieuIds,
                lanMoiNhat == null ? null : lanMoiNhat.getYeuCauPheDuyetId());
        return new TrinhKeHoachResponse(
                "Đã trình lịch thay thế",
                yeuCauId,
                cuocHop.getTrangThai(),
                cuocHop.getBuocXuLyHienTai());
    }

    public TrinhKeHoachResponse deXuatLaiLichKhiChoChuyenCap(
            Integer cuocHopId,
            Integer yeuCauId,
            Integer thuKyId) {
        return chuyenCapPheDuyet.deXuatLaiLichKhiChoChuyenCap(cuocHopId, yeuCauId, thuKyId);
    }

    public void tiepNhanHoSoLanhDao(Integer cuocHopId, Integer yeuCauId, Integer thuKyId) {
        chuyenCapPheDuyet.tiepNhanHoSoLanhDao(cuocHopId, yeuCauId, thuKyId);
    }

    public void trinhLanhDao(Integer cuocHopId, Integer yeuCauId, Integer thuKyId, String ghiChu) {
        chuyenCapPheDuyet.trinhLanhDao(cuocHopId, yeuCauId, thuKyId, ghiChu);
    }

    public boolean pheDuyetKeHoach(
            Integer cuocHopId,
            Integer yeuCauId,
            Integer nguoiDuyetId,
            String yKien) {
        NguoiDung nguoiDuyet = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDuyetId);
        CuocHop cuocHop = hoSoPheDuyet.timVaKhoaCuocHop(cuocHopId);
        YeuCauPheDuyet yeuCauPheDuyet = hoSoPheDuyet.timVaKhoaYeuCau(cuocHop, yeuCauId);
        phanQuyenPheDuyet.kiemTraNguoiDuyet(yeuCauPheDuyet, nguoiDuyetId);
        taiLieuKeHoachService.kiemTraTepCuaLanTrinh(yeuCauPheDuyet);
        if (yeuCauPheDuyet.getThuKyBanGiao() != null) {
            phanCongXuLyKeHoachService.chonThuKyCuocHop(cuocHop, yeuCauPheDuyet.getThuKyBanGiao().getNguoiDungId());
        }
        boolean dongYChuyenCap = ("TRUONG_PHONG".equals(yeuCauPheDuyet.getCapPheDuyet())
                && QuyTacDuyetKeHoach
                        .canTrinhCapTren(phanQuyenCuocHopService
                                        .coVaiTro(cuocHop.getNguoiDeXuat().getNguoiDungId(), "LANH_DAO"),
                                cuocHop.getPhamViCuocHop(),
                                phanQuyenPheDuyet.coKhachNgoai(cuocHop)));
        LichHop lich = yeuCauPheDuyet.getLichHop();
        LichHop lichDaDuyet = hoSoPheDuyet
                .lichHienHanhSauDuyet(cuocHop,
                        phanCongXuLyKeHoachService.layLanDuyetCoLichDaXacNhan(cuocHopId));
        if (dongYChuyenCap || (lich != null && ThaoTacLichHop.daXacNhan(lich))) {
            xacNhanLichHopService.kiemTraLichCuaLanTrinh(cuocHop, lich, lichDaDuyet, HttpStatus.CONFLICT);
        } else {
            xacNhanLichHopService.xacNhan(cuocHop, lich, nguoiDuyet, yeuCauPheDuyet);
        }
        ThaoTacCuocHop.thucHien(() -> {
            ThaoTacYeuCauPheDuyet.pheDuyet(yeuCauPheDuyet);
            if (dongYChuyenCap) {
                ThaoTacCuocHop.dongYTrinhCapTren(cuocHop);
            } else {
                ThaoTacCuocHop.pheDuyetKeHoach(cuocHop);
            }
        });
        if (dongYChuyenCap) {
            lichSuPheDuyetService
                    .ghiNhan(cuocHopId,
                            null,
                            null,
                            nguoiDuyetId,
                            "KE_HOACH",
                            "DONG_Y_TRINH_CAP_TREN",
                            yKien,
                            yeuCauPheDuyet);
            thongBaoService.gui(cuocHop,
                            nguoiDuyetId,
                            "KE_HOACH_DONG_Y_CAP_TREN",
                            "Đã đồng ý trình kế hoạch lên cấp duyệt tiếp theo",
                            cuocHop.getTieuDe(),
                            phanCongXuLyKeHoachService.layThuKyBanDau(cuocHopId),
                            yeuCauPheDuyet.getNguoiTrinh());
            return false;
        }
        lichSuPheDuyetService
                .ghiNhan(cuocHopId,
                        null,
                        null,
                        nguoiDuyetId,
                        "KE_HOACH",
                        "PHE_DUYET",
                        yKien,
                        yeuCauPheDuyet);
        if (lich != null
                && lichDaDuyet != null
                && Objects.equals(lich.getLichHopId(), lichDaDuyet.getLichHopId())) {
            lienKetLoiMoiKhach.baoCapNhat(cuocHop,
                            lich.getLichHopId(),
                            "Cập nhật hồ sơ cuộc họp",
                            "Kế hoạch cuộc họp đã được cập nhật và phê duyệt.");
        }
        thongBaoService.gui(cuocHop,
                        nguoiDuyetId,
                        "KE_HOACH_DA_DUYET",
                        "Kế hoạch và lịch họp đã được duyệt",
                        cuocHop.getTieuDe(),
                        cuocHop.getNguoiDeXuat(),
                        yeuCauPheDuyet.getNguoiTrinh(),
                        yeuCauPheDuyet.getThuKyBanGiao(),
                        yeuCauPheDuyet.getThuKyTiepNhan());
        return true;
    }

    public void tuChoiTiepNhan(Integer cuocHopId, Integer yeuCauId, Integer thuKyId, String lyDo) {
        chuyenCapPheDuyet.tuChoiTiepNhan(cuocHopId, yeuCauId, thuKyId, lyDo);
    }

    public void tuChoiKeHoach(
            Integer cuocHopId,
            Integer yeuCauId,
            Integer nguoiDuyetId,
            String lyDo) {
        xuLyKhongDuyet(cuocHopId, yeuCauId, nguoiDuyetId, lyDo, false);
    }

    public void traLaiKeHoach(
            Integer cuocHopId,
            Integer yeuCauId,
            Integer nguoiThucHienId,
            String lyDo) {
        xuLyKhongDuyet(cuocHopId, yeuCauId, nguoiThucHienId, lyDo, true);
    }

    private void xuLyKhongDuyet(
            Integer cuocHopId,
            Integer yeuCauId,
            Integer nguoiId,
            String lyDo,
            boolean traLai) {
        NguoiDung nguoiThucHien = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiId);
        if (lyDo == null || lyDo.isBlank()) {
            throw loi(HttpStatus.BAD_REQUEST, "Vui lòng nhập lý do");
        }
        CuocHop cuocHop = hoSoPheDuyet.timVaKhoaCuocHop(cuocHopId);
        YeuCauPheDuyet yeuCauPheDuyet = hoSoPheDuyet.timVaKhoaYeuCau(cuocHop, yeuCauId);
        boolean thuKyDuocTraLai = traLai
                && yeuCauPheDuyet.getThuKyTiepNhan() != null
                && nguoiId.equals(yeuCauPheDuyet.getThuKyTiepNhan().getNguoiDungId())
                && ("CHO_THU_KY_LANH_DAO".equals(cuocHop.getBuocXuLyHienTai())
                        || "THU_KY_LANH_DAO_XU_LY".equals(cuocHop.getBuocXuLyHienTai()));
        if (thuKyDuocTraLai) {
            phanQuyenPheDuyet.kiemTraThuKyNhan(yeuCauPheDuyet, nguoiId);
        } else {
            phanQuyenPheDuyet.kiemTraNguoiDuyet(yeuCauPheDuyet, nguoiId);
        }
        ThaoTacCuocHop.thucHien(() -> {
            if (traLai) {
                ThaoTacCuocHop.traLaiKeHoach(cuocHop);
                ThaoTacYeuCauPheDuyet.traLai(yeuCauPheDuyet);
            } else {
                ThaoTacCuocHop.tuChoiKeHoach(cuocHop);
                ThaoTacYeuCauPheDuyet.tuChoi(yeuCauPheDuyet);
                xacNhanLichHopService.dongLichKhiTuChoiKeHoach(cuocHop, yeuCauPheDuyet, nguoiThucHien, lyDo);
            }
        });
        lichSuPheDuyetService
                .ghiNhan(cuocHopId,
                        null,
                        null,
                        nguoiId,
                        "KE_HOACH",
                        traLai ? "YEU_CAU_CHINH_SUA" : "TU_CHOI",
                        lyDo.trim(),
                        yeuCauPheDuyet);
        thongBaoService.gui(cuocHop,
                        nguoiId,
                        traLai ? "KE_HOACH_YEU_CAU_CHINH_SUA" : "KE_HOACH_TU_CHOI",
                        traLai ? "Kế hoạch cần được chỉnh sửa" : "Kế hoạch đã bị từ chối",
                        lyDo.trim(),
                        yeuCauPheDuyet.getNguoiTrinh(),
                        cuocHop.getNguoiDeXuat(),
                        phanCongXuLyKeHoachService.layThuKyBanDau(cuocHopId),
                        yeuCauPheDuyet.getThuKyBanGiao());
    }

    @Transactional(readOnly = true)
    public void kiemTraQuyenXacNhanLich(CuocHop ch, Integer nguoiId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiId);
        // Xác nhận lịch phải dựa vào lần duyệt mới nhất.
        YeuCauPheDuyet yeuCauPheDuyet = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(ch.getCuocHopId());
        if (yeuCauPheDuyet == null || yeuCauPheDuyet.getTrangThai() != TrangThai.DA_DUYET) {
            throw loi(HttpStatus.CONFLICT, "Không tìm thấy kế hoạch đã duyệt theo luồng mới");
        }

        phanQuyenPheDuyet.kiemTraDanhTinhVaCapDuyet(yeuCauPheDuyet, nguoiId);
    }

    @Transactional(readOnly = true)
    public void kiemTraQuyenHuyLichDaXacNhan(CuocHop ch, Integer nguoiId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiId);
        // Khi hồ sơ trình lại bị trả về, quyền hủy lịch vẫn thuộc người duyệt cuối
        // đã công bố lịch, không phải người xử lý lần trình chưa được duyệt.
        YeuCauPheDuyet yeuCauPheDuyet = phanCongXuLyKeHoachService
                .layLanDuyetCoLichDaXacNhan(ch.getCuocHopId());
        if (yeuCauPheDuyet == null || yeuCauPheDuyet.getTrangThai() != TrangThai.DA_DUYET) {
            throw loi(HttpStatus.CONFLICT, "Không tìm thấy lần duyệt đã xác nhận lịch");
        }
        phanQuyenPheDuyet.kiemTraDanhTinhVaCapDuyet(yeuCauPheDuyet, nguoiId);
    }

    @Transactional(readOnly = true)
    public boolean coQuyenHuyLichDaXacNhan(CuocHop ch, Integer nguoiId) {
        try {
            kiemTraQuyenHuyLichDaXacNhan(ch, nguoiId);
            return true;
        } catch (ResponseStatusException ex) {
            int status = ex.getStatusCode().value();
            if (status == 403 || status == 409) {
                return false;
            }
            throw ex;
        }
    }

    @Transactional(readOnly = true)
    public boolean coQuyenXacNhanLich(CuocHop cuocHop, Integer nguoiDungId) {
        try {
            kiemTraQuyenXacNhanLich(cuocHop, nguoiDungId);
            return true;
        } catch (ResponseStatusException ex) {
            int status = ex.getStatusCode().value();
            if (status == 403 || status == 409) {
                return false;
            }
            throw ex;
        }
    }

    @Transactional(readOnly = true)
    public void kiemTraDuocMoiKhachNgoai(CuocHop ch, Integer thuKyId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        if (!phanCongXuLyKeHoachService.laThuKyDangXuLy(ch.getCuocHopId(), thuKyId)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ thư ký đang phụ trách được mời khách");
        }
        YeuCauPheDuyet yeuCauPheDuyet = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(ch.getCuocHopId());
        if (!ThaoTacCuocHop.coTheLapLich(ch)
                || !ThaoTacCuocHop.coLichDaXacNhan(ch)
                || !phanQuyenPheDuyet.coKhachNgoai(ch)
                || yeuCauPheDuyet == null
                || yeuCauPheDuyet.getTrangThai() != TrangThai.DA_DUYET
                || !"LANH_DAO".equals(yeuCauPheDuyet.getCapPheDuyet())) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Khách ngoài phải được khai báo và lãnh đạo duyệt kế hoạch trước khi gửi lời mời");
        }
    }

    /** Chỉ dùng trước khi có lịch còn hiệu lực; không sửa lịch sử quyết định cũ. */
    public void moLaiDeBoSungKhachNgoai(Integer cuocHopId, Integer nguoiId, String lyDo) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiId);
        CuocHop cuocHop = hoSoPheDuyet.timVaKhoaCuocHop(cuocHopId);
        if (!ThaoTacCuocHop.laNguoiDeXuat(cuocHop, nguoiId)
                && !phanCongXuLyKeHoachService.laThuKyDangXuLy(cuocHopId, nguoiId)) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn không phụ trách hồ sơ này");
        }
        if (!ThaoTacCuocHop.coTheLapLich(cuocHop) || lyDo == null || lyDo.isBlank()) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ mở lại kế hoạch đã duyệt, chưa bắt đầu và phải có lý do");
        }
        boolean coLichConHieuLuc = lichHopRepository
                .existsByCuocHop_CuocHopIdAndTrangThaiIn(cuocHopId,
                        List.of("DE_XUAT", "DA_XAC_NHAN"));
        if (coLichConHieuLuc) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Phải xử lý hủy lịch và thông báo người đã được mời trước khi mở lại kế hoạch");
        }
        ThaoTacCuocHop.thucHien(() -> ThaoTacCuocHop.moLaiDeBoSungKhachNgoai(cuocHop));
        lichSuPheDuyetService
                .ghiNhan(cuocHopId,
                        null,
                        null,
                        nguoiId,
                        "KE_HOACH",
                        "YEU_CAU_CHINH_SUA",
                        "Mở lại để bổ sung khách ngoài: " + lyDo.trim(),
                        phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId));
    }

    @Transactional(readOnly = true)
    public boolean coQuyenXuLyQuyetDinh(YeuCauPheDuyet yeuCau, Integer nguoiDungId) {
        if (yeuCau == null || nguoiDungId == null) {
            return false;
        }
        try {
            phanQuyenPheDuyet.kiemTraDanhTinhVaCapDuyet(yeuCau, nguoiDungId);
            return true;
        } catch (ResponseStatusException ex) {
            int trangThai = ex.getStatusCode().value();
            if (trangThai == 403 || trangThai == 409) {
                return false;
            }
            throw ex;
        }
    }

    boolean dangChoDungCapDuyet(YeuCauPheDuyet yeuCauPheDuyet) {
        return phanQuyenPheDuyet.dangChoDungCapDuyet(yeuCauPheDuyet);
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }

    private boolean lichGanNhatDaHuy(CuocHop cuocHop) {
        Comparator<LichHop> soSanh = Comparator.comparing(LichHop::getLichHopId);
        LichHop moiNhat = null;
        for (LichHop lich : cuocHop.getDanhSachLichHop()) {
            if (lich.getThoiGianXacNhan() == null || ThaoTacLichHop.daTuChoi(lich)) {
                continue;
            }
            if (moiNhat == null || soSanh.compare(lich, moiNhat) > 0) {
                moiNhat = lich;
            }
        }
        return moiNhat != null && ThaoTacLichHop.daHuy(moiNhat);
    }
}
