package com.example.demo.service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import com.example.demo.dto.request.NoiDungThuMoi;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.ThanhVienCuocHopRepository;

/** Soạn thư cho từng tình huống mời họp, dời lịch và thay đổi tình trạng phòng. */
@Service
class ThongBaoEmailCuocHop {
    private static final Set<String> LOI_MOI_CON_HIEU_LUC = Set.of("CHO_PHAN_HOI", "DA_XAC_NHAN");
    private static final DateTimeFormatter DINH_DANG_GIO = DateTimeFormatter
            .ofPattern("HH:mm dd/MM/uuuu");

    private final boolean batGuiEmail;
    private final ApplicationEventPublisher suKien;
    private final TrangThaiEmailDoiLich trangThaiDoiLich;
    private final ThanhVienCuocHopRepository thanhVienRepository;

    private final ThongTinThuMoiDaDuyet thongTinThuMoi;
    private final LienKetLoiMoiKhachService lienKet;

    ThongBaoEmailCuocHop(
            @Value("${app.email.enabled:false}") boolean batGuiEmail,
            ApplicationEventPublisher suKien,
            ThanhVienCuocHopRepository thanhVienRepository,
            ThongTinThuMoiDaDuyet thongTinThuMoi,
            LienKetLoiMoiKhachService lienKet,
            TrangThaiEmailDoiLich trangThaiDoiLich) {
        this.batGuiEmail = batGuiEmail;
        this.suKien = suKien;
        this.thanhVienRepository = thanhVienRepository;
        this.thongTinThuMoi = thongTinThuMoi;
        this.lienKet = lienKet;
        this.trangThaiDoiLich = trangThaiDoiLich;
    }

    boolean moiHop(YeuCauPheDuyet keHoach, List<NguoiDung> nguoiDuocMoi, NoiDungThuMoi thuMoi) {
        return moiHop(keHoach, nguoiDuocMoi, thuMoi, null);
    }

    boolean moiHop(
            YeuCauPheDuyet keHoach,
            List<NguoiDung> nguoiDuocMoi,
            NoiDungThuMoi thuMoi,
            String loaiThamDu) {
        ThongTinThuMoiDaDuyet.DuLieu thongTin = thongTinThuMoi.doc(keHoach);
        TepThuMoi tep = TepThuMoi.doc(thuMoi.tepDinhKem(), thongTin.lichHopId());
        return gui(thongTin.lichHopId(),
                nguoiDuocMoi,
                thongTin.chuDe(thuMoi),
                thongTin.noiDungEmail(thuMoi, "anh/chị", thongTin.diaDiem())
                        + (loaiThamDu == null ? "" : "\nLoại tham dự: " + loaiThamDu)
                        + "\nMở mục Lời mời họp trong hệ thống để phản hồi.",
                tep);
    }

    void deXuatDoiLich(
            LichHop lich,
            List<NguoiDung> batBuoc,
            List<NguoiDung> chiThongBao,
            boolean guiLai) {
        String tieuDe = "Cuộc họp đang chờ dời lịch";
        String huongDan = "Bạn thuộc nhóm bắt buộc phản hồi. Mở mục Dời lịch họp để xác nhận; khách ngoài đăng nhập cổng khách mời để phản hồi. Lý do: "
                + lich.getLyDoThayDoi() + "\nHạn phản hồi: "
                + gio(ThaoTacLichHop.hanPhanHoiDoiLich(lich))
                + "\n" + huongDanLichCu(lich);
        String noiDung = noiDungLich(lich, tieuDe, huongDan);
        lienKet.baoDeXuatDoiLich(lich, tieuDe, noiDung, guiLai);
        if (!batGuiEmail) {
            return;
        }
        for (NguoiDung nd : batBuoc) {
            trangThaiDoiLich
                    .xepGui(lich.getLichHopId(),
                            "NOI_BO",
                            nd.getNguoiDungId(),
                            nd.getEmail(),
                            "[Họp hành chính] " + tieuDe,
                            noiDung,
                            guiLai);
        }
        String thongBao = noiDungLich(
                lich,
                "Có đề xuất dời lịch",
                "Bạn thuộc nhóm chỉ nắm bắt thông tin, không cần phản hồi. "
                        + huongDanLichCu(lich) + " Bạn sẽ nhận thông báo kết quả. Lý do: "
                        + lich.getLyDoThayDoi());
        for (NguoiDung nd : chiThongBao) {
            trangThaiDoiLich
                    .xepGui(lich.getLichHopId(),
                            "NOI_BO",
                            nd.getNguoiDungId(),
                            nd.getEmail(),
                            "[Họp hành chính] Có đề xuất dời lịch",
                            thongBao,
                            guiLai);
        }
    }

    static String huongDanLichCu(LichHop lich) {
        if (ThaoTacLichHop.coTheGiuLichCu(lich.getCuocHop(), lich.getLichThayThe(), LocalDateTime.now())) {
            return "Lịch cũ vẫn có hiệu lực cho tới khi có quyết định.";
        } else {
            return "Lịch cũ không đủ điều kiện sử dụng. Vui lòng chờ thông báo chính thức trước khi tham dự.";
        }
    }

    void baoTrangThaiPhong(LichHop lich, String tinhTrang, String huongDan, boolean sanSang) {
        bao(lich,
                nguoiDuocMoi(lich),
                sanSang ? "Phòng họp sẵn sàng trở lại" : "Phòng họp không sẵn sàng",
                "Phòng họp " + tinhTrang + ". " + huongDan);
    }

    void deXuatDoiLichKhongThanhCong(LichHop lich, String lyDo) {
        bao(lich,
                nguoiDuocMoi(lich),
                "Cần đề xuất lại lịch họp",
                "Đề xuất dời lịch chưa được thông qua. Lịch cũ không đủ điều kiện sử dụng. "
                        + "Vui lòng chờ thông báo mới. Lý do: " + lyDo);
    }

    void giaHanLich(LichHop lich, String lyDo) {
        bao(lich,
                nguoiDuocMoi(lich),
                "Gia hạn cuộc họp",
                "Giờ kết thúc đã được cập nhật. Lý do: " + lyDo);
    }

    void giuLichCu(LichHop lich, String lyDo) {
        bao(lich,
                nguoiDuocMoi(lich),
                "Giữ lịch họp cũ",
                "Tiếp tục dùng lịch đã xác nhận. Lý do: " + lyDo);
    }

    void xacNhanLich(LichHop lich, boolean coLichCu) {
        bao(lich,
                nguoiDuocMoi(lich),
                coLichCu ? "Thay đổi lịch họp" : "Xác nhận lịch họp",
                "Mở mục Lịch họp trong hệ thống để xem lịch đã xác nhận.");
    }

    void huyLich(LichHop lich, String lyDo) {
        bao(lich,
                nguoiDuocMoi(lich),
                "Hủy lịch họp",
                "Lịch ở trên đã bị hủy.\nLý do: " + lyDo
                        + "\nTheo dõi mục Lịch họp trong hệ thống để xem cập nhật tiếp theo.");
    }

    void huyCuocHop(LichHop lich, String lyDo) {
        bao(lich,
                nguoiDuocMoi(lich),
                "Hủy cuộc họp",
                "Cuộc họp đã bị hủy.\nLý do: " + lyDo);
    }

    private List<NguoiDung> nguoiDuocMoi(LichHop lich) {
        List<NguoiDung> ketQua = new ArrayList<>();
        for (ThanhVienCuocHop thanhVien :
                thanhVienRepository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(
                        lich.getCuocHop().getCuocHopId())) {
            if (!"THAM_DU".equals(thanhVien.getVaiTroTaiCuocHop())
                    || thanhVien.getTrangThaiMoi() == null
                    || !LOI_MOI_CON_HIEU_LUC.contains(thanhVien.getTrangThaiMoi())) {
                continue;
            }
            NguoiDung nguoiDung = thanhVien.getNguoiDung();
            if (!NguoiDungHienTaiService.dangHoatDong(nguoiDung)) {
                continue;
            }
            ketQua.add(nguoiDung);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private void bao(LichHop lich, List<NguoiDung> nguoiNhan, String suKienLich, String huongDan) {
        bao(lich, nguoiNhan, "[Họp hành chính] " + suKienLich, suKienLich, huongDan, null);
    }

    private boolean bao(
            LichHop lich,
            List<NguoiDung> nguoiNhan,
            String chuDe,
            String moDau,
            String huongDan,
            TepThuMoi tep) {
        String noiDung = noiDungLich(lich, moDau, huongDan);
        lienKet.baoCapNhat(lich.getCuocHop(), lich.getLichHopId(), moDau, noiDung);
        return gui(lich.getLichHopId(), nguoiNhan, chuDe, noiDung, tep);
    }

    private String noiDungLich(LichHop lich, String moDau, String huongDan) {
        CuocHop cuocHop = lich.getCuocHop();
        return """
                %s

                Cuộc họp: %s
                Bắt đầu: %s
                Kết thúc: %s
                Địa điểm: %s

                %s
                """
                .formatted(moDau,
                        cuocHop.getTieuDe(),
                        gio(lich.getThoiGianBatDau()),
                        gio(lich.getThoiGianKetThuc()),
                        lich.getPhongHop() == null
                                ? "Trực tuyến"
                                : lich.getPhongHop().getTenPhongHop(),
                        huongDan);
    }

    private boolean gui(
            Integer lichHopId,
            List<NguoiDung> nguoiNhan,
            String chuDe,
            String noiDung,
            TepThuMoi tep) {
        if (!batGuiEmail) {
            return false;
        }
        List<String> diaChi = layDiaChiKhongTrung(nguoiNhan);
        if (diaChi.isEmpty()) {
            return false;
        }

        suKien.publishEvent(new EmailCanGui(lichHopId, diaChi, chuDe, noiDung, tep));
        return true;
    }

    private String gio(LocalDateTime moc) {
        return moc == null ? "Chưa xác định" : DINH_DANG_GIO.format(moc);
    }

    private List<String> layDiaChiKhongTrung(List<NguoiDung> nguoiNhan) {
        Set<String> daGap = new HashSet<>();
        List<String> ketQua = new ArrayList<>();
        for (NguoiDung nguoiDung : nguoiNhan) {
            String emailGoc = nguoiDung.getEmail();
            if (emailGoc == null || emailGoc.isBlank()) {
                continue;
            }
            String emailChuan = emailGoc.strip();
            if (emailChuan.toLowerCase(Locale.ROOT).endsWith(".invalid")) {
                continue;
            }
            if (!daGap.add(emailChuan)) {
                continue;
            }
            ketQua.add(emailChuan);
        }
        return Collections.unmodifiableList(ketQua);
    }
}
