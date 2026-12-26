package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;
import com.example.demo.dto.response.TrinhKeHoachResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.entity.*;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.repository.PhanCongThuKyRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;
import com.example.demo.service.QuyTacDuyetKeHoach.CapPheDuyet;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(propagation = org.springframework.transaction.annotation.Propagation.MANDATORY)
public class ChuyenCapPheDuyetService {
    private final HoSoPheDuyetKeHoachService hoSoPheDuyet;
    private final PhanQuyenPheDuyetService phanQuyenPheDuyet;
    private final XacNhanLichHopService xacNhanLichHopService;
    private final PhanQuyenCuocHopService phanQuyenCuocHopService;
    private final PhanCongXuLyKeHoachService phanCongXuLyKeHoachService;
    private final PhanCongThuKyRepository phanCongThuKyRepository;
    private final ThanhVienCuocHopRepository thanhVienCuocHopRepository;
    private final YeuCauPheDuyetRepository yeuCauPheDuyetRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final LichSuPheDuyetService lichSuPheDuyetService;
    private final TaiLieuKeHoachService taiLieuKeHoachService;
    private final tools.jackson.databind.ObjectMapper objectMapper;
    private final ThongBaoService thongBaoService;

    public TrinhKeHoachResponse guiKeHoachLenCapTren(
            Integer cuocHopId,
            Integer yeuCauTruocId,
            Integer thuKyId,
            Integer lanhDaoId,
            String ghiChu) {
        if (yeuCauTruocId == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Thiếu mã lần duyệt trước");
        }
        NguoiDung thuKy = nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop ch = hoSoPheDuyet.timVaKhoaCuocHop(cuocHopId);
        if (!phanCongXuLyKeHoachService.laThuKyBanDau(cuocHopId, thuKyId)
                || !phanQuyenCuocHopService.coVaiTro(thuKyId, "THU_KY")) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ thư ký ban đầu được chuyển hồ sơ lên cấp trên");
        }
        if (!"DANG_CHUAN_BI".equals(ch.getTrangThai())
                || !"CHO_GUI_CAP_TREN".equals(ch.getBuocXuLyHienTai())) {
            throw loi(HttpStatus.CONFLICT, "Hồ sơ chưa ở bước chờ gửi cấp trên");
        }

        YeuCauPheDuyet yeuCauTruoc = yeuCauPheDuyetRepository
                .findByIdForUpdate(yeuCauTruocId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy lần duyệt trước"));
        var lanTrinhMoiNhat = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId);
        if (lanTrinhMoiNhat == null
                || !yeuCauTruocId.equals(lanTrinhMoiNhat.getYeuCauPheDuyetId())
                || yeuCauTruoc.getLoaiYeuCau() != LoaiYeuCau.KE_HOACH_CUOC_HOP
                || !cuocHopId.equals(yeuCauTruoc.getCuocHop().getCuocHopId())
                || yeuCauTruoc.getTrangThai() != TrangThai.DA_DUYET
                || !"TRUONG_PHONG".equals(yeuCauTruoc.getCapPheDuyet())) {
            throw loi(HttpStatus.CONFLICT, "Lần duyệt trước không thuộc hồ sơ đang chờ chuyển cấp");
        }
        boolean canChuyenCap = QuyTacDuyetKeHoach
                .canTrinhCapTren(
                        phanQuyenCuocHopService
                                .coVaiTro(ch.getNguoiDeXuat().getNguoiDungId(), "LANH_DAO"),
                        ch.getPhamViCuocHop(),
                        phanQuyenPheDuyet.coKhachNgoai(ch));
        if (!canChuyenCap) {
            throw loi(HttpStatus.CONFLICT, "Cuộc họp này không thuộc quy trình duyệt hai cấp");
        }

        if (lanhDaoId == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Vui lòng chọn lãnh đạo nhận hồ sơ");
        }
        if (yeuCauPheDuyetRepository.existsByYeuCauTruoc_YeuCauPheDuyetId(yeuCauTruocId)) {
            throw loi(HttpStatus.CONFLICT, "Lần duyệt này đã được chuyển lên cấp trên");
        }
        xacNhanLichHopService
                .kiemTraLichCuaLanTrinh(
                        ch,
                        yeuCauTruoc.getLichHop(),
                        hoSoPheDuyet
                                .lichHienHanhSauDuyet(
                                        ch,
                                        phanCongXuLyKeHoachService
                                                .layLanDuyetCoLichDaXacNhan(cuocHopId)),
                        HttpStatus.CONFLICT);

        NguoiDung lanhDao = nguoiDungHienTaiService.layTaiKhoanHoatDong(lanhDaoId);
        if (!phanQuyenCuocHopService.coVaiTro(lanhDaoId, "LANH_DAO")) {
            throw loi(HttpStatus.BAD_REQUEST, "Người được chọn phải có vai trò LANH_DAO");
        }
        var phanCong = phanCongThuKyRepository
                .findById(lanhDaoId)
                .orElseThrow(
                        () -> loi(
                                HttpStatus.CONFLICT,
                                "Lãnh đạo được chọn chưa có thư ký mặc định"));
        NguoiDung thuKyLanhDao = nguoiDungHienTaiService
                .layTaiKhoanHoatDong(phanCong.getThuKy().getNguoiDungId());
        if (!phanQuyenCuocHopService.coVaiTro(thuKyLanhDao.getNguoiDungId(), "THU_KY")) {
            throw loi(HttpStatus.CONFLICT, "Thư ký mặc định của lãnh đạo không còn vai trò THU_KY");
        }
        ganThuKyLanhDao(ch, thuKyLanhDao);

        taiLieuKeHoachService.kiemTraTepCuaLanTrinh(yeuCauTruoc);

        YeuCauPheDuyet yeuCauMoi = ThaoTacYeuCauPheDuyet
                .taoYeuCauKeHoach(
                        ch,
                        thuKy,
                        lanhDao,
                        thuKyLanhDao,
                        CapPheDuyet.LANH_DAO.name(),
                        ghiChu);
        yeuCauMoi.setYeuCauTruoc(yeuCauTruoc);
        yeuCauMoi.setThuKyBanGiao(yeuCauTruoc.getThuKyBanGiao());
        yeuCauMoi.setLichHop(yeuCauTruoc.getLichHop());
        yeuCauMoi.setThoiGianTrinh(LocalDateTime.now());
        YeuCauPheDuyet daLuu = yeuCauPheDuyetRepository.saveAndFlush(yeuCauMoi);
        daLuu
                .setKeHoachDaTrinh(
                        objectMapper
                                .writeValueAsString(
                                        PheDuyetKeHoachService.taoBanChup(daLuu)));
        taiLieuKeHoachService.saoChepTepLanTrinh(yeuCauTruoc, daLuu);
        ThaoTacCuocHop.thucHien(() -> ThaoTacCuocHop.guiKeHoachCapTren(ch));
        lichSuPheDuyetService
                .ghiNhan(
                        cuocHopId,
                        null,
                        null,
                        thuKyId,
                        "KE_HOACH",
                        "TRINH_CAP_TREN",
                        ghiChu,
                        daLuu);
        thongBaoService
                .gui(
                        ch,
                        thuKyId,
                        "KE_HOACH_CHUYEN_CAP_TREN",
                        "Hồ sơ cuộc họp đang chờ thư ký lãnh đạo tiếp nhận",
                        ch.getTieuDe(),
                        thuKyLanhDao,
                        ch.getNguoiDeXuat());
        return new TrinhKeHoachResponse(
                "Đã chuyển hồ sơ lên thư ký lãnh đạo; kế hoạch chưa được duyệt cuối",
                daLuu.getYeuCauPheDuyetId(),
                ch.getTrangThai(),
                ch.getBuocXuLyHienTai());
    }

    public TrinhKeHoachResponse deXuatLaiLichKhiChoChuyenCap(
            Integer cuocHopId,
            Integer yeuCauId,
            Integer thuKyId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop ch = hoSoPheDuyet.timVaKhoaCuocHop(cuocHopId);
        if (!phanCongXuLyKeHoachService.laThuKyBanDau(cuocHopId, thuKyId)
                || !phanQuyenCuocHopService.coVaiTro(thuKyId, "THU_KY")) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Chỉ thư ký ban đầu được đề xuất lại lịch ở bước chuyển cấp");
        }

        var yeuCau = phanCongXuLyKeHoachService.layLanTrinhMoiNhat(cuocHopId);
        if (!"CHO_GUI_CAP_TREN".equals(ch.getBuocXuLyHienTai())
                || yeuCau == null
                || !yeuCauId.equals(yeuCau.getYeuCauPheDuyetId())
                || yeuCau.getTrangThai() != TrangThai.DA_DUYET
                || !"TRUONG_PHONG".equals(yeuCau.getCapPheDuyet())) {
            throw loi(HttpStatus.CONFLICT, "Hồ sơ không còn ở lần trình chờ chuyển cấp");
        }

        // Bảo toàn quyết định đã có. Lần trình mới sẽ quay lại trưởng phòng.
        ThaoTacCuocHop.thucHien(() -> ThaoTacCuocHop.moLaiKeHoachChoChuyenCap(ch));
        lichSuPheDuyetService
                .ghiNhan(
                        cuocHopId,
                        null,
                        null,
                        thuKyId,
                        "KE_HOACH",
                        "YEU_CAU_CHINH_SUA",
                        "Thư ký mở lại hồ sơ để đề xuất lịch mới",
                        yeuCau);
        thongBaoService
                .gui(
                        ch,
                        thuKyId,
                        "KE_HOACH_MO_LAI",
                        "Kế hoạch đã được mở lại để đề xuất lịch mới",
                        ch.getTieuDe(),
                        ch.getNguoiDeXuat(),
                        yeuCau.getNguoiDuyet());
        return new TrinhKeHoachResponse(
                "Đã mở lại kế hoạch. Hãy chọn lịch mới và trình lại cấp duyệt đầu tiên.",
                yeuCauId,
                ch.getTrangThai(),
                ch.getBuocXuLyHienTai());
    }

    public void tiepNhanHoSoLanhDao(Integer cuocHopId, Integer yeuCauId, Integer thuKyId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop ch = hoSoPheDuyet.timVaKhoaCuocHop(cuocHopId);
        YeuCauPheDuyet yc = hoSoPheDuyet.timVaKhoaYeuCau(ch, yeuCauId);
        phanQuyenPheDuyet.kiemTraThuKyNhan(yc, thuKyId);
        if (!"CHO_THU_KY_LANH_DAO".equals(ch.getBuocXuLyHienTai())) {
            throw loi(HttpStatus.CONFLICT, "Hồ sơ không còn chờ tiếp nhận");
        }
        ThaoTacCuocHop.thucHien(() -> ThaoTacCuocHop.tiepNhanHoSoLanhDao(ch));
        lichSuPheDuyetService
                .ghiNhan(
                        cuocHopId,
                        null,
                        null,
                        thuKyId,
                        "KE_HOACH",
                        "TIEP_NHAN",
                        "Người rà soát tiếp nhận hồ sơ",
                        yc);
        thongBaoService
                .gui(
                        ch,
                        thuKyId,
                        "KE_HOACH_DA_TIEP_NHAN",
                        "Hồ sơ đã được tiếp nhận để rà soát",
                        ch.getTieuDe(),
                        ch.getNguoiDeXuat(),
                        yc.getNguoiTrinh(),
                        yc.getNguoiDuyet());
    }

    public void trinhLanhDao(Integer cuocHopId, Integer yeuCauId, Integer thuKyId, String ghiChu) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop ch = hoSoPheDuyet.timVaKhoaCuocHop(cuocHopId);
        YeuCauPheDuyet yc = hoSoPheDuyet.timVaKhoaYeuCau(ch, yeuCauId);
        phanQuyenPheDuyet.kiemTraThuKyNhan(yc, thuKyId);
        if (!"THU_KY_LANH_DAO_XU_LY".equals(ch.getBuocXuLyHienTai())) {
            throw loi(HttpStatus.CONFLICT, "Phải tiếp nhận hồ sơ trước khi trình duyệt");
        }
        xacNhanLichHopService
                .kiemTraLichCuaLanTrinh(
                        ch,
                        yc.getLichHop(),
                        hoSoPheDuyet
                                .lichHienHanhSauDuyet(
                                        ch,
                                        phanCongXuLyKeHoachService
                                                .layLanDuyetCoLichDaXacNhan(cuocHopId)),
                        HttpStatus.CONFLICT);
        ThaoTacCuocHop
                .thucHien(
                        () -> ThaoTacCuocHop
                                .trinhNguoiDuyetSauRaSoat(
                                        ch,
                                        phanQuyenPheDuyet.buocChoNguoiDuyet(yc)));
        lichSuPheDuyetService
                .ghiNhan(
                        cuocHopId,
                        null,
                        null,
                        thuKyId,
                        "KE_HOACH",
                        "TRINH_DUYET",
                        ghiChu,
                        yc);
        thongBaoService
                .gui(
                        ch,
                        thuKyId,
                        "KE_HOACH_CHO_LANH_DAO",
                        "Kế hoạch cuộc họp đang chờ phê duyệt",
                        ch.getTieuDe(),
                        yc.getNguoiDuyet(),
                        yc.getNguoiTrinh(),
                        ch.getNguoiDeXuat());
    }

    public void tuChoiTiepNhan(Integer cuocHopId, Integer yeuCauId, Integer thuKyId, String lyDo) {
        NguoiDung thuKy = nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop ch = hoSoPheDuyet.timVaKhoaCuocHop(cuocHopId);
        YeuCauPheDuyet yc = hoSoPheDuyet.timVaKhoaYeuCau(ch, yeuCauId);
        phanQuyenPheDuyet.kiemTraThuKyNhan(yc, thuKyId);
        if (!"CHO_THU_KY_LANH_DAO".equals(ch.getBuocXuLyHienTai())) {
            throw loi(HttpStatus.CONFLICT, "Hồ sơ không còn chờ tiếp nhận");
        }
        if (lyDo == null || lyDo.isBlank()) {
            throw loi(HttpStatus.BAD_REQUEST, "Vui lòng nhập lý do");
        }
        ThaoTacYeuCauPheDuyet.tuChoi(yc);
        ch.setTrangThai("TU_CHOI");
        ch.setBuocXuLyHienTai("KET_THUC");
        xacNhanLichHopService.dongLichKhiTuChoiKeHoach(ch, yc, thuKy, lyDo);
        lichSuPheDuyetService
                .ghiNhan(cuocHopId, null, null, thuKyId, "KE_HOACH", "TU_CHOI", lyDo.trim(), yc);
        thongBaoService
                .gui(
                        ch,
                        thuKyId,
                        "KE_HOACH_TU_CHOI_TIEP_NHAN",
                        "Người rà soát đã từ chối tiếp nhận hồ sơ",
                        lyDo.trim(),
                        yc.getNguoiTrinh(),
                        ch.getNguoiDeXuat(),
                        phanCongXuLyKeHoachService.layThuKyBanDau(cuocHopId),
                        yc.getThuKyBanGiao());
    }

    private void ganThuKyLanhDao(CuocHop ch, NguoiDung thuKy) {
        ThanhVienCuocHopId id = new ThanhVienCuocHopId();
        id.setCuocHopId(ch.getCuocHopId());
        id.setNguoiDungId(thuKy.getNguoiDungId());
        ThanhVienCuocHop tv = thanhVienCuocHopRepository.findById(id).orElse(null);
        if (tv != null) {
            if (!List.of("THU_KY", "THU_KY_LANH_DAO").contains(tv.getVaiTroTaiCuocHop())) {
                throw loi(
                        HttpStatus.CONFLICT,
                        "Thư ký lãnh đạo đang có vai trò khác trong cuộc họp");
            }
            return;
        }
        tv = new ThanhVienCuocHop();
        tv.setId(id);
        tv.setCuocHop(ch);
        tv.setNguoiDung(thuKy);
        tv.setVaiTroTaiCuocHop("THU_KY_LANH_DAO");
        tv.setTrangThaiMoi("CHO_PHAN_HOI");
        tv.setTrangThaiThamDu("CHUA_DIEM_DANH");
        thanhVienCuocHopRepository.save(tv);
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
