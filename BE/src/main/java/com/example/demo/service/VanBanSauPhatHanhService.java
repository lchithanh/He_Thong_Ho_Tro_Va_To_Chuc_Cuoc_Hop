package com.example.demo.service;

import com.example.demo.dto.response.LuuTaiLieuCuocHopResponses;
import com.example.demo.dto.request.VanBanSauPhatHanhRequests.YeuCau;
import com.example.demo.dto.request.VanBanSauPhatHanhRequests.DeNghi;
import com.example.demo.dto.response.VanBanSauPhatHanhResponses.Quyen;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.repository.*;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import org.springframework.web.multipart.MultipartFile;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VanBanSauPhatHanhService {
    private final CuocHopRepository cuocHopRepository;
    private final BienBanCuocHopRepository bienBanRepository;
    private final KetLuanCuocHopRepository ketLuanRepository;
    private final NguoiDungHienTaiService nguoiDungService;
    private final ThongBaoService thongBao;
    private final CapNhatHoSoRealtime realtime;
    private final DoiChieuKetLuanService doiChieuKetLuan;
    private final GoiYKetQuaBienBanService goiYKetQua;
    private final PhanCongXuLyKeHoachService phanCong;
    private final TepDieuChinhVanBanService tepDieuChinh;

    @Transactional(readOnly = true)
    public Quyen quyen(Integer cuocHopId, Integer nguoiId) {
        nguoiDungService.layTaiKhoanHoatDong(nguoiId);
        var hop = cuocHopRepository.findById(cuocHopId).orElse(null);
        if (hop == null) {
            return new Quyen(false, false);
        }
        boolean chuTri = ThaoTacCuocHop.laNguoiChuTri(hop, nguoiId);
        return new Quyen(chuTri, !chuTri && phanCong.laThuKyDuocBanGiaoHoSo(hop, nguoiId));
    }

    /** Chỉ chủ trì được đọc các đề nghị riêng gửi cho mình, đúng cuộc họp và loại văn bản. */
    @Transactional(readOnly = true)
    public List<ThongBaoService.DeNghiVanBan> danhSachDeNghi(
            Integer cuocHopId,
            String loai,
            Integer nguoiId) {
        if (!quyen(cuocHopId, nguoiId).dieuChinh()) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ chủ trì được xem các đề nghị gửi riêng cho mình");
        }
        String loaiThongBao = switch (loai) {
        case "bien-ban" -> "BIEN_BAN_DE_NGHI_DIEU_CHINH";
        case "ket-luan" -> "KET_LUAN_DE_NGHI_DIEU_CHINH";
        default -> throw loi(HttpStatus.BAD_REQUEST, "Loại văn bản không hợp lệ");
        };
        return thongBao.deNghiVanBan(cuocHopId, nguoiId, loaiThongBao);
    }

    /** Đề nghị chỉ gửi thông báo riêng cho chủ trì, không sửa bản đã phát hành. */
    @Transactional
    public void deNghi(Integer cuocHopId, String loai, Integer nguoiId, DeNghi yc) {
        var nguoi = nguoiDungService.layTaiKhoanHoatDong(nguoiId);
        var hop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (ThaoTacCuocHop.laNguoiChuTri(hop, nguoiId)
                || !phanCong.laThuKyDuocBanGiaoHoSo(hop, nguoiId)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ thư ký được bàn giao hồ sơ mới được gửi đề nghị");
        }
        if (hop.getNguoiChuTri() == null) {
            throw loi(HttpStatus.CONFLICT, "Cuộc họp chưa có chủ trì");
        }
        nguoiDungService.layTaiKhoanHoatDong(hop.getNguoiChuTri().getNguoiDungId());
        if (yc == null
                || yc.thaoTac() == null
                || !Set.of("DINH_CHINH", "THU_HOI", "THAY_THE").contains(yc.thaoTac())
                || yc.lyDo() == null
                || yc.lyDo().isBlank()
                || yc.lyDo().strip().length() > 1000) {
            throw loi(HttpStatus.BAD_REQUEST, "Chọn thao tác và nhập lý do tối đa 1000 ký tự");
        }
        LichSuVanBanPhatHanh.HieuLuc hl;
        if ("bien-ban".equals(loai)) {
            var bb = bienBanRepository
                    .findByCuocHop_CuocHopId(cuocHopId)
                    .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Chưa có biên bản"));
            kiemTraDaPhatHanh(bb.getTrangThai());
            hl = LichSuVanBanPhatHanh
                    .xem(bb.getTieuDe(), bb.getNoiDungChinhThuc(), bb.getLichSuSauPhatHanh());
        } else if ("ket-luan".equals(loai)) {
            var kl = ketLuanRepository
                    .findByCuocHop_CuocHopId(cuocHopId)
                    .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Chưa có kết luận"));
            kiemTraDaPhatHanh(kl.getTrangThai());
            hl = LichSuVanBanPhatHanh
                    .xem(kl.getTieuDe(), kl.getNoiDung(), kl.getLichSuSauPhatHanh());
        } else
            throw loi(HttpStatus.BAD_REQUEST, "Loại văn bản không hợp lệ");
        kiemTraPhienBan(hl, new YeuCau(yc.thaoTac(), yc.lyDo(), null, null, yc.phienBan()));
        String ten = "bien-ban".equals(loai) ? "biên bản" : "kết luận";
        String thaoTac = switch (yc.thaoTac()) {
        case "DINH_CHINH" -> "đính chính";
        case "THU_HOI" -> "thu hồi";
        default -> "thay thế";
        };
        thongBao
                .gui(
                        hop,
                        nguoiId,
                        "bien-ban".equals(loai)
                                ? "BIEN_BAN_DE_NGHI_DIEU_CHINH"
                                : "KET_LUAN_DE_NGHI_DIEU_CHINH",
                        "Đề nghị " + thaoTac + " " + ten,
                        nguoi.getHoTen() + " · Bản " + hl.phienBan() + " · " + hl.tieuDe()
                                + "\nLý do: " + yc.lyDo().strip()
                                + "\nChưa thay đổi hiệu lực. Chủ trì kiểm tra trước khi quyết định.",
                        hop.getNguoiChuTri());
    }

    @Transactional
    LichSuVanBanPhatHanh.HieuLuc xuLy(Integer cuocHopId, String loai, Integer nguoiId, YeuCau yc) {
        return xuLy(cuocHopId, loai, nguoiId, yc, null);
    }

    @Transactional
    LichSuVanBanPhatHanh.HieuLuc xuLy(
            Integer cuocHopId,
            String loai,
            Integer nguoiId,
            YeuCau yc,
            MultipartFile tep) {
        return apDung(cuocHopId, loai, nguoiId, yc, tep, null);
    }

    LichSuVanBanPhatHanh.HieuLuc apDung(
            Integer cuocHopId,
            String loai,
            Integer nguoiId,
            YeuCau yc,
            MultipartFile tep,
            LichSuVanBanPhatHanh.Tep tepDaTrinh) {
        var nguoi = nguoiDungService.layTaiKhoanHoatDong(nguoiId);
        var hop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (!ThaoTacCuocHop.laNguoiChuTri(hop, nguoiId)) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Chỉ chủ trì được quyết định điều chỉnh văn bản đã phát hành");
        }
        if (yc == null
                || yc.thaoTac() == null
                || !Set.of("DINH_CHINH", "THU_HOI", "THAY_THE").contains(yc.thaoTac())
                || yc.lyDo() == null
                || yc.lyDo().isBlank()
                || yc.lyDo().strip().length() > 1000) {
            throw loi(HttpStatus.BAD_REQUEST, "Chọn thao tác và nhập lý do tối đa 1000 ký tự");
        }
        boolean thuHoi = "THU_HOI".equals(yc.thaoTac());
        if (!thuHoi
                && (yc.tieuDe() == null
                        || yc.tieuDe().isBlank()
                        || yc.tieuDe().strip().length() > 255
                        || yc.noiDung() == null
                        || yc.noiDung().isBlank()
                        || yc.noiDung().length() > 200000)) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Nhập tiêu đề và toàn bộ nội dung hiệu lực mới (tối đa 200.000 ký tự)");
        }
        LichSuVanBanPhatHanh.HieuLuc kq;
        if ("bien-ban".equals(loai)) {
            var bb = bienBanRepository
                    .findByCuocHop_CuocHopId(cuocHopId)
                    .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Chưa có biên bản"));
            kiemTraDaPhatHanh(bb.getTrangThai());
            var cu = LichSuVanBanPhatHanh
                    .xem(bb.getTieuDe(), bb.getNoiDungChinhThuc(), bb.getLichSuSauPhatHanh());
            kiemTraPhienBan(cu, yc);
            if (!thuHoi
                    && !DoiChieuBienBanService
                            .soSanh(yc.noiDung(), goiYKetQua.tongHopKetQua(cuocHopId))
                            .duocTrinh()) {
                throw loi(
                        HttpStatus.CONFLICT,
                        "Nội dung biên bản mới chưa khớp kết quả biểu quyết/bầu chọn đã chốt");
            }
            var moi = new LichSuVanBanPhatHanh.Lan(
                    cu.phienBan() + 1,
                    yc.thaoTac(),
                    yc.lyDo().strip(),
                    thuHoi ? cu.tieuDe() : yc.tieuDe().strip(),
                    thuHoi ? null : yc.noiDung().strip(),
                    nguoiId,
                    nguoi.getHoTen(),
                    LocalDateTime.now().toString(),
                    tep == null ? tepDaTrinh : tepDieuChinh.luu(hop, nguoi, loai, tep));
            bb
                    .setLichSuSauPhatHanh(
                            LichSuVanBanPhatHanh
                                    .ghi(
                                            bb.getLichSuSauPhatHanh(),
                                            bb.getTieuDe(),
                                            bb.getNoiDungChinhThuc(),
                                            bb.getNgayPhatHanh(),
                                            null,
                                            null,
                                            moi));
            kq = LichSuVanBanPhatHanh
                    .xem(bb.getTieuDe(), bb.getNoiDungChinhThuc(), bb.getLichSuSauPhatHanh());
        } else if ("ket-luan".equals(loai)) {
            var kl = ketLuanRepository
                    .findByCuocHop_CuocHopId(cuocHopId)
                    .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Chưa có kết luận"));
            kiemTraDaPhatHanh(kl.getTrangThai());
            var cu = LichSuVanBanPhatHanh
                    .xem(kl.getTieuDe(), kl.getNoiDung(), kl.getLichSuSauPhatHanh());
            kiemTraPhienBan(cu, yc);
            if (!thuHoi) {
                doiChieuKetLuan.kiemTraBatBuoc(hop, yc.noiDung());
            }
            var moi = new LichSuVanBanPhatHanh.Lan(
                    cu.phienBan() + 1,
                    yc.thaoTac(),
                    yc.lyDo().strip(),
                    thuHoi ? cu.tieuDe() : yc.tieuDe().strip(),
                    thuHoi ? null : yc.noiDung().strip(),
                    nguoiId,
                    nguoi.getHoTen(),
                    LocalDateTime.now().toString(),
                    tep == null ? tepDaTrinh : tepDieuChinh.luu(hop, nguoi, loai, tep));
            var phatHanh = kl.getNguoiPhatHanh();
            kl
                    .setLichSuSauPhatHanh(
                            LichSuVanBanPhatHanh
                                    .ghi(
                                            kl.getLichSuSauPhatHanh(),
                                            kl.getTieuDe(),
                                            kl.getNoiDung(),
                                            kl.getNgayPhatHanh(),
                                            phatHanh == null ? null : phatHanh.getNguoiDungId(),
                                            phatHanh == null ? null : phatHanh.getHoTen(),
                                            moi));
            kq = LichSuVanBanPhatHanh
                    .xem(kl.getTieuDe(), kl.getNoiDung(), kl.getLichSuSauPhatHanh());
        } else
            throw loi(HttpStatus.BAD_REQUEST, "Loại văn bản không hợp lệ");
        String ten = "bien-ban".equals(loai) ? "Biên bản" : "Kết luận";
        String hanhDong = switch (yc.thaoTac()) {
        case "DINH_CHINH" -> "đính chính";
        case "THU_HOI" -> "thu hồi";
        default -> "thay thế";
        };
        thongBao
                .gui(
                        hop,
                        nguoiId,
                        "bien-ban".equals(loai) ? "BIEN_BAN_DIEU_CHINH" : "KET_LUAN_DIEU_CHINH",
                        ten + " đã được " + hanhDong,
                        kq.tieuDe() + " · Phiên bản " + kq.phienBan()
                                + " · Lý do: " + yc.lyDo().strip()
                                + (tep == null && tepDaTrinh == null
                                        ? ""
                                        : " · Có tệp đính kèm tại lịch sử phiên bản.")
                                + (thuHoi
                                        ? " · Không tiếp tục sử dụng văn bản đã thu hồi."
                                        : " · Vui lòng sử dụng bản có hiệu lực mới nhất.")
                                + " · Nếu hồ sơ đã đóng, chủ trì cần kiểm tra và xác nhận đóng lại.",
                        realtime.nguoiDocVanBan(hop));
        realtime.baoCuocHop(hop, nguoiId);
        return kq;
    }

    @Transactional(readOnly = true)
    public LuuTaiLieuCuocHopResponses.TepTaiLieu taiTep(
            Integer cuocHopId,
            String loai,
            Integer nguoiId,
            int phienBan) {
        nguoiDungService.layTaiKhoanHoatDong(nguoiId);
        if (!cuocHopRepository
                .coQuyenDocVanBanDaPhatHanh(
                        cuocHopId,
                        nguoiId,
                        LoaiYeuCau.KE_HOACH_CUOC_HOP,
                        TrangThai.DA_DUYET)) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn không có quyền đọc văn bản");
        }
        LichSuVanBanPhatHanh.HieuLuc hl;
        if ("bien-ban".equals(loai)) {
            var bb = bienBanRepository
                    .findByCuocHop_CuocHopId(cuocHopId)
                    .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Chưa có biên bản"));
            kiemTraDaPhatHanh(bb.getTrangThai());
            hl = LichSuVanBanPhatHanh
                    .xem(bb.getTieuDe(), bb.getNoiDungChinhThuc(), bb.getLichSuSauPhatHanh());
        } else if ("ket-luan".equals(loai)) {
            var kl = ketLuanRepository
                    .findByCuocHop_CuocHopId(cuocHopId)
                    .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Chưa có kết luận"));
            kiemTraDaPhatHanh(kl.getTrangThai());
            hl = LichSuVanBanPhatHanh
                    .xem(kl.getTieuDe(), kl.getNoiDung(), kl.getLichSuSauPhatHanh());
        } else
            throw loi(HttpStatus.BAD_REQUEST, "Loại văn bản không hợp lệ");
        var meta = hl
                .lichSu()
                .stream()
                .filter(m -> m.phienBan() == phienBan && m.tep() != null)
                .map(LichSuVanBanPhatHanh.Lan::tep)
                .findFirst()
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Phiên bản chưa có tệp đính kèm"));
        return tepDieuChinh.tai(cuocHopId, loai, meta);
    }

    private static void kiemTraDaPhatHanh(String trangThai) {
        if (!"DA_PHAT_HANH".equals(trangThai)) {
            throw loi(HttpStatus.CONFLICT, "Văn bản chưa phát hành");
        }
    }

    private static void kiemTraPhienBan(LichSuVanBanPhatHanh.HieuLuc cu, YeuCau yc) {
        if (yc.phienBan() == null || yc.phienBan() != cu.phienBan()) {
            throw loi(HttpStatus.CONFLICT, "Văn bản đã thay đổi, vui lòng tải lại");
        }
        if ("DA_THU_HOI".equals(cu.trangThai()) && !"THAY_THE".equals(yc.thaoTac())) {
            throw loi(HttpStatus.CONFLICT, "Văn bản đã thu hồi, chỉ có thể phát hành bản thay thế");
        }
    }

    private static ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
