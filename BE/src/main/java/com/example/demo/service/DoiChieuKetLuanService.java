package com.example.demo.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.DoiChieuKetLuanResponses.BaoCao;
import com.example.demo.dto.response.DoiChieuKetLuanResponses.Muc;
import com.example.demo.dto.response.DoiChieuKetLuanResponses.NguonBienBan;
import com.example.demo.dto.response.GoiYKetQuaBienBanResponses;
import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Kiểm tra dữ liệu đã chốt; không suy diễn kết quả từ văn bản tự do. */
@Service
@RequiredArgsConstructor
public class DoiChieuKetLuanService {
    private final CuocHopRepository cuocHopRepository;
    private final BienBanCuocHopRepository bienBanRepository;
    private final KetLuanCuocHopRepository ketLuanRepository;
    private final QuyenKetLuanService quyenKetLuanService;
    private final GoiYKetQuaBienBanService goiYKetQuaBienBanService;

    private static final Pattern DAU_KHOI = Pattern.compile("^(Biểu quyết|Bầu chọn) #(\\d+):.*$");
    private static final Pattern SO_PHIEU = Pattern
            .compile("^(.+:)\\s*(\\d+)\\s+(phiếu|lượt chọn)(.*)$");
    private static final Pattern THAM_GIA = Pattern
            .compile("^(\\d+)\\s*/\\s*(\\d+)\\s+(người|cử tri) đã bỏ phiếu$");
    private static final Pattern NOI_DUNG_LAP_BAT_THUONG = Pattern.compile("(?iu)(.)\\1{7,}");

    @Transactional(readOnly = true)
    public BaoCao kiemTra(
            Integer cuocHopId,
            Integer nguoiDungId,
            String noiDung,
            boolean dungBanDaLuu) {
        CuocHop hop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        quyenKetLuanService.kiemTraQuyenDoiChieu(hop, nguoiDungId);
        if (!"DA_KET_THUC".equals(hop.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ đối chiếu sau khi cuộc họp kết thúc");
        }
        if (dungBanDaLuu) {
            noiDung = layNoiDungKetLuan(cuocHopId);
        }
        return taoBaoCao(hop, noiDung);
    }

    void kiemTraBatBuoc(CuocHop cuocHop, String noiDung) {
        BaoCao baoCao = taoBaoCao(cuocHop, noiDung);
        if (!baoCao.duocTrinh()) {
            String lyDo = baoCao.bienBan() == null
                    || !daDuyet(baoCao.bienBan().trangThai())
                            ? "Biên bản phải được duyệt trước khi xử lý kết luận."
                            : "Kết luận có nội dung bất thường, kết quả sai lệch hoặc tham chiếu chưa được xác minh. Vui lòng kiểm tra lại.";
            throw new ResponseStatusException(HttpStatus.CONFLICT, lyDo);
        }
    }

    private BaoCao taoBaoCao(CuocHop cuocHop, String noiDung) {
        BienBanCuocHop bienBan = bienBanRepository.findByCuocHop_CuocHopId(cuocHop.getCuocHopId()).orElse(null);
        LichSuVanBanPhatHanh.HieuLuc hieuLuc = bienBan == null
                ? null
                : LichSuVanBanPhatHanh
                        .xem(bienBan.getTieuDe(), bienBan.getNoiDungChinhThuc(), bienBan.getLichSuSauPhatHanh());
        boolean bienBanDaDuyet = bienBan != null
                && daDuyet(bienBan.getTrangThai())
                && !"DA_THU_HOI".equals(hieuLuc.trangThai());
        NguonBienBan nguon = bienBan == null
                ? null
                : new NguonBienBan(
                        bienBan.getBienBanId(),
                        hieuLuc.tieuDe(),
                        "DA_THU_HOI".equals(hieuLuc.trangThai()) ? "DA_THU_HOI" : bienBan.getTrangThai(),
                        hieuLuc.phienBan(),
                        bienBanDaDuyet ? hieuLuc.noiDung() : null);
        List<Muc> cacMuc = soSanh(noiDung, goiYKetQuaBienBanService.tongHopKetQua(cuocHop.getCuocHopId()));
        List<String> canhBao = new ArrayList<>();
        if (!bienBanDaDuyet) {
            canhBao.add("Biên bản chưa được duyệt; vẫn có thể lưu nháp kết luận.");
        }
        canhBao.add(
                        "Nội dung tự do và tệp đính kèm chưa được phân tích tự động. Chủ trì cần kiểm tra ngữ nghĩa trước khi phát hành.");
        boolean noiDungLapBatThuong = NOI_DUNG_LAP_BAT_THUONG.matcher(chuanHoa(noiDung)).find();
        if (noiDungLapBatThuong) {
            canhBao.add(
                            "Nội dung kết luận chứa chuỗi ký tự lặp bất thường; hãy kiểm tra hoặc sửa ghi chú trước khi trình.");
        }
        return new BaoCao(
                "DOI_CHIEU_KET_LUAN_V3",
                bienBanDaDuyet && !noiDungLapBatThuong && tatCaKhoiHopLe(cacMuc),
                nguon,
                cacMuc,
                List.copyOf(canhBao));
    }

    static boolean daDuyet(String trangThai) {
        return "DA_PHE_DUYET".equals(trangThai) || "DA_PHAT_HANH".equals(trangThai);
    }

    static List<Muc> soSanh(String noiDung, List<GoiYKetQuaBienBanResponses.GoiY> nguon) {
        Map<String, List<List<String>>> khoi = new HashMap<>();
        List<String> hienTai = null;
        for (String dongGoc : DoiChieuBienBanService.chuanHoaBoMaNguon(noiDung).split("\\n")) {
            String dong = dongGoc.strip();
            Matcher dau = DAU_KHOI.matcher(dong);
            if (dau.matches()) {
                String ma = ("Biểu quyết".equals(dau.group(1)) ? "BQ-" : "BC-") + dau.group(2);
                hienTai = new ArrayList<>();
                khoi.computeIfAbsent(ma, k -> new ArrayList<>()).add(hienTai);
            }
            // Trình soạn thảo có thể tạo dòng trống giữa các dòng/đoạn.
            // Không kết thúc khối nguồn chỉ vì xuống đoạn; khối tiếp theo bắt đầu bằng mã BQ/BC mới.
            if (hienTai != null && !dong.isBlank()) {
                hienTai.add(dong);
            }
        }
        List<Muc> danhSach = new ArrayList<>();
        Set<String> maNguon = new HashSet<>();
        for (GoiYKetQuaBienBanResponses.GoiY muc : nguon) {
            maNguon.add(muc.ma());
            List<List<String>> cacKhoi = khoi.getOrDefault(muc.ma(), List.of());
            List<String> canhBao = new ArrayList<>(muc.canhBao());
            String trangThai;
            boolean chan = muc.batThuong();
            if (chan) {
                trangThai = "NGUON_BAT_THUONG";
            } else if (cacKhoi.isEmpty()) {
                trangThai = "CAN_XAC_MINH";
                chan = true;
                canhBao.add(
                                "Chưa có khối tham chiếu chuẩn. Cần bổ sung hoặc đối chiếu chính xác với nguồn đã chốt trước khi trình.");
            } else {
                List<String> chuan = tachDongChuan(muc);
                List<String> dongCauTrucChuan = layDongCauTruc(chuan);
                chan = coKhoiSaiDuLieu(cacKhoi, chuan, dongCauTrucChuan);
                if (chan) {
                    trangThai = "KHONG_KHOP";
                    canhBao.add(
                                    "Số liệu hoặc kết quả ghi trong khối tham chiếu khác dữ liệu đã chốt.");
                } else if (cacKhoi.size() == 1
                        && !dongCauTrucChuan.isEmpty()
                        && dongCauTrucChuan.equals(layDongCauTruc(cacKhoi.getFirst()))) {
                    trangThai = "KHOP";
                } else {
                    trangThai = "CAN_XAC_MINH";
                    chan = true;
                    canhBao.add(
                                    "Khối kết quả được diễn đạt khác, thiếu dòng hoặc lặp. Cần chuẩn hóa theo nguồn đã chốt trước khi trình.");
                }
            }
            danhSach.add(
                            new Muc(
                                    muc.ma(),
                                    muc.loai(),
                                    muc.tieuDe(),
                                    muc.noiDung(),
                                    trangThai,
                                    chan,
                                    List.copyOf(canhBao)));
        }
        themMaKhongCoNguon(khoi, maNguon, danhSach);
        return List.copyOf(danhSach);
    }

    // Chỉ đối chiếu các dòng dữ liệu có cấu trúc; câu dẫn/diễn giải do thư ký bổ sung được phép.
    private static boolean laDongDuLieuCoCauTruc(String dong) {
        String s = dong == null ? "" : dong.strip();
        return THAM_GIA.matcher(s).matches()
                || SO_PHIEU.matcher(s).matches()
                || s.startsWith("Phương án dẫn đầu: ")
                || s.startsWith("Kết quả nghị quyết: ")
                || s.startsWith("Kết quả biểu quyết: ")
                || s.startsWith("Hiệu lực phiên: ")
                || s.startsWith("Biểu quyết lại từ phiên #")
                || s.equals("Đồng phiếu")
                || s.startsWith("Kết quả chung cuộc: ")
                || s.startsWith("Kết quả vòng sau phân định: ")
                || s.equals("Kết quả cuối đã chốt")
                || s.startsWith("Kết quả vòng đã chốt")
                || s.equals("Vòng phân định đã chốt");
    }

    private static boolean saiDuLieu(List<String> khoi, List<String> chuan) {
        for (String dong : khoi) {
            Matcher thamGia = THAM_GIA.matcher(dong);
            Matcher phieu = SO_PHIEU.matcher(dong);
            for (String goc : chuan) {
                Matcher thamGiaGoc = THAM_GIA.matcher(goc);
                Matcher phieuGoc = SO_PHIEU.matcher(goc);
                if (thamGia.matches()
                        && thamGiaGoc.matches()
                        && (!thamGia.group(1).equals(thamGiaGoc.group(1))
                                || !thamGia.group(2).equals(thamGiaGoc.group(2)))) {
                    return true;
                }
                if (phieu.matches()
                        && phieuGoc.matches()
                        && phieu.group(1).equals(phieuGoc.group(1))
                        && phieu.group(3).equals(phieuGoc.group(3))
                        && (!phieu.group(2).equals(phieuGoc.group(2))
                                || phieu.group(4).contains("được chọn")
                                        && !phieuGoc.group(4).contains("được chọn"))) {
                    return true;
                }
                if ("Kết quả cuối đã chốt".equals(dong)
                        && (goc.startsWith("Kết quả vòng đã chốt")
                                || "Vòng phân định đã chốt".equals(goc))) {
                    return true;
                }
                for (String tienTo : List
                        .of(
                                "Kết quả nghị quyết: ",
                                "Phương án dẫn đầu: ",
                                "Kết quả chung cuộc: ",
                                "Kết quả vòng sau phân định: ")) {
                    if (dong.startsWith(tienTo) && goc.startsWith(tienTo) && !dong.equals(goc)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    private static String chuanHoa(String s) {
        return s == null ? "" : s.replace("\r\n", "\n").replace('\r', '\n').strip();
    }

    private String layNoiDungKetLuan(Integer cuocHopId) {
        KetLuanCuocHop ketLuanCuocHop =
                ketLuanRepository.findByCuocHop_CuocHopId(cuocHopId).orElse(null);
        if (ketLuanCuocHop == null) {
            return null;
        }
        return LichSuVanBanPhatHanh.xem(
                        ketLuanCuocHop.getTieuDe(),
                        ketLuanCuocHop.getNoiDung(),
                        ketLuanCuocHop.getLichSuSauPhatHanh())
                .noiDung();
    }

    private boolean tatCaKhoiHopLe(List<Muc> cacMuc) {
        for (Muc muc : cacMuc) {
            if (!"KHOP".equals(muc.trangThai()) || muc.chan()) {
                return false;
            }
        }
        return true;
    }

    private static List<String> tachDongChuan(GoiYKetQuaBienBanResponses.GoiY muc) {
        List<String> ketQua = new ArrayList<>();
        for (String giaTri : chuanHoa(muc.noiDung()).split("\\r\\n|\\r|\\n")) {
            String giaTriChuan = giaTri.strip();
            ketQua.add(giaTriChuan);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private static boolean coKhoiSaiDuLieu(
            List<List<String>> cacKhoi, List<String> chuan, List<String> dongCauTrucChuan) {
        for (List<String> phanTu : cacKhoi) {
            if (saiDuLieu(phanTu, chuan) || !dongCauTrucChuan.equals(layDongCauTruc(phanTu))) {
                return true;
            }
        }
        return false;
    }

    private static List<String> layDongCauTruc(List<String> cacDong) {
        List<String> ketQua = new ArrayList<>();
        for (String giaTri : cacDong) {
            String giaTriChuan = giaTri.strip();
            if (!DoiChieuKetLuanService.laDongDuLieuCoCauTruc(giaTriChuan)) {
                continue;
            }
            ketQua.add(giaTriChuan);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private static void themMaKhongCoNguon(
            Map<String, List<List<String>>> khoi, Set<String> maNguon, List<Muc> danhSach) {
        List<String> daSapXep = new ArrayList<>();
        for (String giaTri : khoi.keySet()) {
            if (maNguon.contains(giaTri)) {
                continue;
            }
            daSapXep.add(giaTri);
        }
        daSapXep.sort(null);
        for (String giaTri : daSapXep) {
            danhSach.add(
                    new Muc(
                            giaTri,
                            giaTri.startsWith("BQ-") ? "BIEU_QUYET" : "BAU_CHON",
                            giaTri,
                            "",
                            "KHONG_CO_NGUON",
                            true,
                            List.of("Không có kết quả đã chốt mang mã này trong cuộc họp.")));
        }
    }
}
