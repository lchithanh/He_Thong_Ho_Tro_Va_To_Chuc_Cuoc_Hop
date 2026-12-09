package com.example.demo.service;

import java.util.List;
import java.util.ArrayList;
import java.util.regex.Pattern;

import com.example.demo.repository.BienBanCuocHopRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class DoiChieuBienBanService {
    private final BienBanCuocHopRepository bienBanRepository;
    private final GoiYKetQuaBienBanService goiYKetQuaBienBanService;

    public record Muc(String ma, String loai, String tieuDe, String trangThai,
            String noiDungNguon, List<String> canhBao) {}
    public record BaoCao(String phuongPhap, boolean duocTrinh, List<Muc> cacMuc) {}

    @Transactional(readOnly = true)
    public BaoCao kiemTraBanDaLuu(Integer bienBanId, Integer nguoiDungId) {
        var bb = bienBanRepository.findById(bienBanId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy biên bản"));
        return doiChieu(bb.getCuocHop().getCuocHopId(), nguoiDungId, LichSuVanBanPhatHanh.xem(bb.getTieuDe(), bb.getNoiDungChinhThuc(), bb.getLichSuSauPhatHanh()).noiDung());
    }

    // Dùng cùng nguồn dữ liệu với gợi ý. Không gửi dữ liệu sang AI/dịch vụ ngoài.
    BaoCao doiChieu(Integer cuocHopId, Integer nguoiDungId, String noiDung) {
        return soSanh(noiDung, goiYKetQuaBienBanService.layGoiY(cuocHopId, nguoiDungId));
    }

    static BaoCao soSanh(String noiDung, List<GoiYKetQuaBienBanService.GoiY> nguon) {
        String vanBan = chuanHoaBoMaNguon(noiDung);
        List<Muc> ds = new ArrayList<>();
        for (var muc : nguon) {
            String chuan = chuanHoa(muc.noiDung());
            String dau = chuan.split("\\n", 2)[0];
            // Mã nguồn ổn định: không phụ thuộc tiêu đề do người dùng sửa.
            String tienTo = dau.split(":", 2)[0] + ":";
            var dong = Pattern.compile("(?m)^" + Pattern.quote(tienTo)).matcher(vanBan);
            int dem = 0;
            while (dong.find()) dem++;
            String trangThai;
            if (muc.batThuong()) trangThai = "NGUON_BAT_THUONG";
            else if (dem == 0) trangThai = "THIEU";
            else if (dem != 1) trangThai = "TRUNG";
            else if (!Pattern.compile("(?m)^" + Pattern.quote(chuan) + "$").matcher(vanBan).find())
                trangThai = "KHONG_KHOP";
            else trangThai = "KHOP";
            ds.add(new Muc(muc.ma(), muc.loai(), muc.tieuDe(), trangThai, muc.noiDung(), muc.canhBao()));
        }
        var maNguon = nguon.stream().map(GoiYKetQuaBienBanService.GoiY::ma)
                .collect(java.util.stream.Collectors.toSet());
        var thamChieu = Pattern.compile("(?m)^(Biểu quyết|Bầu chọn) #([0-9]+):").matcher(vanBan);
        var daBao = new java.util.HashSet<String>();
        while (thamChieu.find()) {
            String loai = "Biểu quyết".equals(thamChieu.group(1)) ? "BIEU_QUYET" : "BAU_CHON";
            String ma = ("BIEU_QUYET".equals(loai) ? "BQ-" : "BC-") + thamChieu.group(2);
            if (!maNguon.contains(ma) && daBao.add(ma)) {
                ds.add(new Muc(ma, loai, thamChieu.group(), "KHONG_CO_NGUON", "",
                        List.of("Không có kết quả đã chốt tương ứng trong cuộc họp này.")));
            }
        }
        return new BaoCao("DOI_CHIEU_KHOI_KET_QUA_V1", ds.stream().allMatch(m -> "KHOP".equals(m.trangThai())), List.copyOf(ds));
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
}
