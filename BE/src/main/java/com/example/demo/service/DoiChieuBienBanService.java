package com.example.demo.service;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.DoiChieuBienBanResponses.BaoCao;
import com.example.demo.dto.response.DoiChieuBienBanResponses.Muc;
import com.example.demo.dto.response.GoiYKetQuaBienBanResponses;
import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.repository.BienBanCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Đối chiếu nội dung biên bản với dữ liệu cuộc họp và phiên bản đã trình. */
@Service
@RequiredArgsConstructor
public class DoiChieuBienBanService {
    private static final Pattern SO_NGUOI_BO_PHIEU = Pattern
            .compile(
                    "^(?:(?:Số người (?:tham gia bỏ phiếu|đã bỏ phiếu|bỏ phiếu))\\s*:?\\s*)?(\\d+)\\s*/\\s*(\\d+)\\s*(?:người|cử tri)?(?:\\s+đã bỏ phiếu)?\\.?$",
                    Pattern.CASE_INSENSITIVE);
    private static final Pattern PHUONG_AN_CO_DAU_HAI_CHAM = Pattern
            .compile(
                    "^(.+?):\\s*(\\d+)\\s+(phiếu|lượt chọn)(.*)$",
                    Pattern.CASE_INSENSITIVE);
    private static final Pattern PHUONG_AN_DIEN_GIAI = Pattern
            .compile(
                    "^(?:có|ghi nhận)\\s+(\\d+)\\s+(phiếu|lượt chọn)\\s+(.+)$",
                    Pattern.CASE_INSENSITIVE);
    private static final Pattern PHUONG_AN_DAO_CAU = Pattern
            .compile(
                    "^(.+?)\\s+(?:có|đạt)\\s+(\\d+)\\s+(phiếu|lượt chọn)(.*)$",
                    Pattern.CASE_INSENSITIVE);

    private final BienBanCuocHopRepository bienBanRepository;
    private final GoiYKetQuaBienBanService goiYKetQuaBienBanService;

    @Transactional(readOnly = true)
    public BaoCao kiemTraBanDaLuu(Integer bienBanId, Integer nguoiDungId) {
        BienBanCuocHop bienBan = bienBanRepository
                .findById(bienBanId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy biên bản"));
        return doiChieu(
                bienBan.getCuocHop().getCuocHopId(),
                nguoiDungId,
                LichSuVanBanPhatHanh
                        .xem(bienBan.getTieuDe(), bienBan.getNoiDungChinhThuc(), bienBan.getLichSuSauPhatHanh())
                        .noiDung());
    }

    // Dùng cùng nguồn dữ liệu với gợi ý. Không gửi dữ liệu sang AI/dịch vụ ngoài.
    BaoCao doiChieu(Integer cuocHopId, Integer nguoiDungId, String noiDung) {
        return soSanh(noiDung, goiYKetQuaBienBanService.layGoiY(cuocHopId, nguoiDungId));
    }

    // Chỉ dùng sau khi QuyTrinhBienBanService đã xác minh quyền chủ trì và phiên bản đang chờ duyệt.
    BaoCao doiChieuPhienBanDaTrinh(Integer cuocHopId, String noiDung) {
        return soSanh(noiDung, goiYKetQuaBienBanService.tongHopKetQua(cuocHopId));
    }

    static BaoCao soSanh(String noiDung, List<GoiYKetQuaBienBanResponses.GoiY> nguon) {
        String vanBan = chuanHoaBoMaNguon(noiDung);
        List<Muc> danhSach = new ArrayList<>();
        for (GoiYKetQuaBienBanResponses.GoiY muc : nguon) {
            String chuan = chuanHoa(muc.noiDung());
            String dau = chuan.split("\\n", 2)[0];
            // Mã nguồn ổn định: không phụ thuộc tiêu đề do người dùng sửa.
            String tienTo = dau.split(":", 2)[0] + ":";
            Matcher dong = Pattern.compile("(?m)^" + Pattern.quote(tienTo)).matcher(vanBan);
            int dem = 0;
            while (dong.find())
                dem++;
            String trangThai;
            if (muc.batThuong()) {
                trangThai = "NGUON_BAT_THUONG";
            } else if (dem == 0)
                trangThai = "THIEU";
            else if (dem != 1)
                trangThai = "TRUNG";
            else if (!coDuDuLieuCoCauTruc(vanBan, chuan, tienTo))
                trangThai = "KHONG_KHOP";
            else
                trangThai = "KHOP";
            danhSach.add(
                            new Muc(
                                    muc.ma(),
                                    muc.loai(),
                                    muc.tieuDe(),
                                    trangThai,
                                    muc.noiDung(),
                                    muc.canhBao()));
        }
        Set<String> maNguonTam = new HashSet<>();
        for (GoiYKetQuaBienBanResponses.GoiY goiY : nguon) {
            maNguonTam.add(goiY.ma());
        }
        Set<String> maNguon = maNguonTam;
        Matcher thamChieu = Pattern.compile("(?m)^(Biểu quyết|Bầu chọn) #([0-9]+):").matcher(vanBan);
        HashSet<String> daBao = new HashSet<String>();
        while (thamChieu.find()) {
            String loai = "Biểu quyết".equals(thamChieu.group(1)) ? "BIEU_QUYET" : "BAU_CHON";
            String ma = ("BIEU_QUYET".equals(loai) ? "BQ-" : "BC-") + thamChieu.group(2);
            if (!maNguon.contains(ma) && daBao.add(ma)) {
                danhSach.add(
                                new Muc(
                                        ma,
                                        loai,
                                        thamChieu.group(),
                                        "KHONG_CO_NGUON",
                                        "",
                                        List.of(
                                                        "Không có kết quả đã chốt tương ứng trong cuộc họp này.")));
            }
        }
        // Sau khi bỏ mã hợp lệ, mã còn gắn với tiêu đề là mã sai hoặc không đúng loại.
        Matcher maSai = Pattern
                .compile("(?m)^\\[(BQ|BC)-([0-9]+)\\] +(?:Biểu quyết|Bầu chọn) #[0-9]+:")
                .matcher(vanBan);
        while (maSai.find()) {
            String ma = maSai.group(1) + "-" + maSai.group(2);
            danhSach.add(
                            new Muc(
                                    ma,
                                    "BQ".equals(maSai.group(1)) ? "BIEU_QUYET" : "BAU_CHON",
                                    maSai.group(),
                                    "MA_NGUON_SAI",
                                    "",
                                    List.of(
                                                    "Mã nguồn không khớp loại hoặc ID của tiêu đề kết quả.")));
        }
        return new BaoCao(
                "DOI_CHIEU_KHOI_KET_QUA_V3", tatCaDeuKhop(danhSach), List.copyOf(danhSach));
    }

    // So sánh dữ kiện đã chuẩn hóa, không bắt thư ký phải giữ nguyên câu chữ của nguồn.
    private static boolean coDuDuLieuCoCauTruc(String vanBan, String chuan, String tienTo) {
        Matcher dauKhoi = Pattern.compile("(?m)^" + Pattern.quote(tienTo) + ".*$").matcher(vanBan);
        if (!dauKhoi.find()) {
            return false;
        }
        int batDau = dauKhoi.start();
        int ketThuc = vanBan.length();
        Matcher dauKhoiKeTiep = Pattern.compile("(?m)^(Biểu quyết|Bầu chọn) #[0-9]+:").matcher(vanBan);
        if (dauKhoiKeTiep.find(batDau + 1)) {
            ketThuc = dauKhoiKeTiep.start();
        }

        List<String> duLieuNguon = layDuLieuCoCauTruc(chuan);
        List<String> duLieuThucTe = layDuLieuCoCauTruc(vanBan.substring(batDau, ketThuc));
        return !duLieuNguon.isEmpty() && duLieuNguon.equals(duLieuThucTe);
    }

    private static List<String> layDuLieuCoCauTruc(String noiDung) {
        List<String> daSapXep = new ArrayList<>();
        for (String giaTri : noiDung.split("\\r\\n|\\r|\\n")) {
            String giaTriChuan = DoiChieuBienBanService.chuanHoaDongDuLieu(giaTri);
            if (giaTriChuan == null) {
                continue;
            }
            daSapXep.add(giaTriChuan);
        }
        daSapXep.sort(null);
        return Collections.unmodifiableList(daSapXep);
    }

    private static String chuanHoaDongDuLieu(String dong) {
        String s = dong == null ? "" : dong.strip().replaceFirst("^[-+•*]\\s*", "").strip();
        if (s.isEmpty()) {
            return null;
        }

        Matcher thamGia = SO_NGUOI_BO_PHIEU.matcher(s);
        if (thamGia.matches()) {
            return "THAM_GIA:" + thamGia.group(1) + "/" + thamGia.group(2);
        }

        Matcher phuongAn = PHUONG_AN_CO_DAU_HAI_CHAM.matcher(s);
        if (phuongAn.matches()) {
            return duLieuPhuongAn(
                    phuongAn.group(1),
                    phuongAn.group(2),
                    phuongAn.group(3),
                    phuongAn.group(4));
        }

        phuongAn = PHUONG_AN_DIEN_GIAI.matcher(s);
        if (phuongAn.matches()) {
            String[] tenVaNhan = phuongAn.group(3).split("\\s+—\\s+", 2);
            return duLieuPhuongAn(
                    tenVaNhan[0],
                    phuongAn.group(1),
                    phuongAn.group(2),
                    tenVaNhan.length == 2 ? tenVaNhan[1] : "");
        }

        phuongAn = PHUONG_AN_DAO_CAU.matcher(s);
        if (phuongAn.matches()) {
            return duLieuPhuongAn(
                    phuongAn.group(1),
                    phuongAn.group(2),
                    phuongAn.group(3),
                    phuongAn.group(4));
        }

        String ketQua = chuanHoaChu(s);
        if (ketQua.startsWith("hình thức bỏ phiếu:")) {
            return "HINH_THUC:" + khoaPhuongAn(s.substring(s.indexOf(':') + 1));
        }
        if (ketQua.startsWith("lý do dừng:")) {
            return "LY_DO_DUNG:" + khoaPhuongAn(s.substring(s.indexOf(':') + 1));
        }
        if (ketQua.equals("dừng khi chưa hoàn tất; không công bố kết quả vòng")) {
            return "BAU_DA_DUNG";
        }
        if (ketQua.startsWith("kết quả chung cuộc:")
                || ketQua.startsWith("kết quả vòng sau phân định:")) {
            return ketQua;
        }
        if (ketQua.startsWith("phương án dẫn đầu:")) {
            return "DAN_DAU:" + khoaPhuongAn(s.substring(s.indexOf(':') + 1));
        }
        if (ketQua.startsWith("kết quả nghị quyết:")) {
            return "NGHI_QUYET:" + khoaPhuongAn(s.substring(s.indexOf(':') + 1));
        }
        if (ketQua.startsWith("kết quả biểu quyết:")) {
            return "KET_QUA_BQ:" + khoaPhuongAn(s.substring(s.indexOf(':') + 1));
        }
        if (ketQua.startsWith("hiệu lực phiên:")) {
            return "HIEU_LUC_BQ:" + khoaPhuongAn(s.substring(s.indexOf(':') + 1));
        }
        if (ketQua.startsWith("biểu quyết lại từ phiên #")) {
            return ketQua;
        }
        if (ketQua.startsWith("phương án được chọn:")) {
            return "DAN_DAU:" + khoaPhuongAn(s.substring(s.indexOf(':') + 1));
        }
        if (ketQua.startsWith("đồng phiếu")) {
            return "DONG_PHIEU";
        }
        if (ketQua.equals("kết quả cuối đã chốt")) {
            return "KET_QUA_CUOI_DA_CHOT";
        }
        if (ketQua.startsWith("kết quả vòng đã chốt")) {
            return "KET_QUA_VONG_DA_CHOT";
        }
        if (ketQua.equals("vòng phân định đã chốt")) {
            return "VONG_PHAN_DINH_DA_CHOT";
        }
        return null;
    }

    private static String duLieuPhuongAn(String ten, String so, String dv, String hauTo) {
        String kq = khoaPhuongAn(ten) + ":" + so + ":" + donVi(dv);
        if (!"LUOT_CHON".equals(donVi(dv))) {
            return kq;
        }
        // Giữ nhãn kết quả, kể cả nhãn lạ; số phiếu đúng không đủ chứng minh người trúng vòng.
        String nhan = chuanHoaChu(hauTo)
                .replaceFirst("^[-—–]\\s*", "")
                .replaceAll("[.!;,:]+$", "")
                .replaceAll("\\s+", " ")
                .strip();
        return kq + ":NHAN:" + nhan;
    }

    private static String donVi(String s) {
        return chuanHoaChu(s).startsWith("lượt") ? "LUOT_CHON" : "PHIEU";
    }

    private static String khoaPhuongAn(String s) {
        return chuanHoaChu(s).replaceAll("[.!;,:]+$", "").replaceAll("\\s+", " ").strip();
    }

    private static String chuanHoaChu(String s) {
        return Normalizer
                .normalize(s == null ? "" : s, Normalizer.Form.NFC)
                .toLowerCase(Locale.ROOT)
                .strip();
    }

    // Tương thích với nguồn trợ lý đợt 2: chỉ bỏ mã nếu đúng loại và đúng ID.
    static String chuanHoaBoMaNguon(String s) {
        return chuanHoa(s)
                .replaceAll("(?m)^\\[BQ-([0-9]+)\\] (Biểu quyết #\\1:)", "$2")
                .replaceAll("(?m)^\\[BC-([0-9]+)\\] (Bầu chọn #\\1:)", "$2");
    }

    private static String chuanHoa(String s) {
        return s == null ? "" : s.replace("\r\n", "\n").replace('\r', '\n').strip();
    }

    private static boolean tatCaDeuKhop(List<Muc> danhSach) {
        for (Muc muc : danhSach) {
            if (!"KHOP".equals(muc.trangThai())) {
                return false;
            }
        }
        return true;
    }
}
