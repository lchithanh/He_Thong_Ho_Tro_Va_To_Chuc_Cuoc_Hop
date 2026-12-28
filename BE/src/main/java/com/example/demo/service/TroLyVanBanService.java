package com.example.demo.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import com.example.demo.ai.prompt.AiBienBanPrompt;
import com.example.demo.ai.prompt.AiKetLuanPrompt;
import com.example.demo.ai.service.DuThaoKetLuan;
import com.example.demo.entity.KetLuanCuocHop;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

import com.example.demo.ai.client.AiGeminiClient;
import com.example.demo.ai.config.AiGeminiConfig;
import com.example.demo.ai.dto.AiGeminiResult;
import com.example.demo.dto.response.GhiChuCuocHopResponses;
import com.example.demo.dto.response.GoiYKetQuaBienBanResponses;
import com.example.demo.dto.response.TroLyVanBanResponses.GoiY;
import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.entity.CuocHop;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Xây dựng gợi ý soạn văn bản từ nội dung và kết quả có trong hồ sơ. */
@Service
@RequiredArgsConstructor
public class TroLyVanBanService {
    private final CuocHopRepository hopRepository;
    private final KetLuanCuocHopRepository ketLuanRepository;
    private final QuyenKetLuanService quyen;
    private final GhiChuCuocHopService ghiChu;
    private final GoiYKetQuaBienBanService ketQua;
    private final BienBanCuocHopRepository bienBan;
    private final AiGeminiClient gemini;
    private final AiGeminiConfig cauHinh;
    private final LichSuTroLyService lichSu;
    @Value("${EMEETING_AI_URL:}")
    private String url;
    @Value("${EMEETING_AI_KEY:}")
    private String key;
    @Value("${EMEETING_AI_MODEL:}")
    private String model;
    @Transactional
    public GoiY tao(Integer hopId, Integer nguoiDungId, String loai, boolean dungAi, String maNguon) {
        CuocHop hop = hopRepository
                .findById(hopId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (!"DA_KET_THUC".equals(hop.getTrangThai()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cuộc họp chưa kết thúc");
        // Bước 1. Kiểm tra quyền trước khi đọc dữ liệu gửi cho AI.
        NguonVanBan taiLieu = docNguon(hop, hopId, nguoiDungId, loai);
        boolean ketLuan = "ket-luan".equals(loai);
        String bienBanGoc = taiLieu.bienBan();
        String noiDungNguon = taiLieu.noiDung();
        List<GoiYKetQuaBienBanResponses.GoiY> cacKetQua = taiLieu.ketQua();

        // Bước 2. Cho thư ký xem trước nguồn, chưa gọi dịch vụ AI.
        String dichVu = chonDichVu();
        String duLieu = noiDungNguon;
        String chiDan = AiBienBanPrompt.taoChiDan();
        if (ketLuan) {
            duLieu = NguonKetLuanService.duLieuGuiAi(bienBanGoc, noiDungNguon, cacKetQua);
            chiDan = AiKetLuanPrompt.taoChiDan();
        }
        // Đối chiếu toàn bộ dữ liệu trước khi gửi, kể cả phần trùng đã rút gọn.
        String maHienTai = maNguon(hopId + "|" + nguoiDungId + "|" + loai + "|" + dichVu
                + "\n" + bienBanGoc + "\n" + noiDungNguon);
        String chan = lyDoChan(taiLieu.ghiChuBatThuong(), ketLuan && bienBanGoc.isBlank(),
                duLieu.length(), dichVu);
        String canhBao = chan.isEmpty() ? "Cần đối chiếu nguồn trước khi trình duyệt." : chan;
        if (!dungAi)
            return new GoiY(
                    "TONG_HOP_NGUON",
                    noiDungNguon,
                    taiLieu.thamChieu(),
                    canhBao,
                    maHienTai,
                    chan.isEmpty(),
                    bienBanGoc,
                    dichVu,
                    lichSu.xem(hopId, nguoiDungId, loai));

        // Bước 3. Chỉ gửi khi dữ liệu vẫn khớp với bản thư ký vừa xem.
        if (!maHienTai.equals(maNguon))
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Nguồn đã thay đổi. Hãy tổng hợp lại trước khi gửi AI.");
        if (!chan.isEmpty())
            throw new ResponseStatusException(HttpStatus.CONFLICT, chan);

        String banThao;
        try {
            banThao = goiAi(dichVu, chiDan, duLieu);
            if (banThao == null || banThao.isBlank() || banThao.length() > 40000) {
                throw new IllegalArgumentException("Phản hồi AI không hợp lệ");
            }
            if (ketLuan) {
                DuThaoKetLuan duThao = DuThaoKetLuan.doc(banThao);
                banThao = NguonKetLuanService.themKetQuaGoc(duThao.noiDung(), cacKetQua);
                List<String> canhBaoNguon = new ArrayList<>(taiLieu.canhBao());
                canhBaoNguon.addAll(duThao.canhBao());
                if (!canhBaoNguon.isEmpty()) {
                    canhBao = String.join("\n", canhBaoNguon);
                }
                if (banThao.length() > 40000) {
                    throw new IllegalArgumentException("Dự thảo vượt giới hạn");
                }
            }
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Đã gián đoạn yêu cầu AI");
        } catch (Exception ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Không nhận được gợi ý AI; hãy thử tổng hợp nội bộ.");
        }
        // Bước 4. Chỉ lưu bản đã kiểm tra, không chèn cảnh báo vào văn bản.
        lichSu.ghi(hopId, nguoiDungId, loai, maHienTai, banThao);
        return new GoiY(
                "AI",
                banThao,
                taiLieu.thamChieu(),
                canhBao,
                maHienTai,
                true,
                bienBanGoc,
                dichVu,
                lichSu.xem(hopId, nguoiDungId, loai));
    }

    private record NguonVanBan(
            String noiDung,
            String bienBan,
            List<GoiYKetQuaBienBanResponses.GoiY> ketQua,
            List<String> thamChieu,
            List<String> canhBao,
            boolean ghiChuBatThuong) {
    }

    private NguonVanBan docNguon(CuocHop hop, Integer hopId, Integer nguoiDungId, String loai) {
        String nguon;
        List<GhiChuCuocHopResponses.GhiChu> ghiChuKetLuan = List.of();
        List<String> thamChieu = new ArrayList<>();
        if ("bien-ban".equals(loai)) {
            nguon = ghiChu.taoDuLieuBanNhap(hopId, nguoiDungId, false).noiDungChinhThuc();
            thamChieu.add("Điểm danh nội bộ; nội dung thảo luận và kết luận cần chọn riêng từ Sổ thư ký");
            // Đã kiểm tra quyền soạn và tình trạng bản nháp trong service.
        } else if ("ket-luan".equals(loai)) {
            quyen.kiemTraThuKy(hop, nguoiDungId);
            KetLuanCuocHop banNhap = ketLuanRepository.findByCuocHop_CuocHopId(hopId).orElse(null);
            if (banNhap != null && !List.of("NHAP", "BI_TRA_LAI").contains(banNhap.getTrangThai())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Kết luận không còn được sửa");
            }
            ghiChuKetLuan = ghiChu.xem(hopId, nguoiDungId);
            nguon = NguonKetLuanService.layGhiChuDaChot(ghiChuKetLuan);
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loại văn bản không hợp lệ");
        }

        List<GoiYKetQuaBienBanResponses.GoiY> cacKetQua = ketQua.tongHopKetQua(hopId);
        List<String> canhBaoNguon = new ArrayList<>();
        for (GoiYKetQuaBienBanResponses.GoiY muc : cacKetQua) {
            thamChieu.add(muc.ma() + " – " + muc.tieuDe());
            if (muc.batThuong() && muc.canhBao().isEmpty()) {
                canhBaoNguon.add(muc.ma() + " – Có số liệu bất thường, cần đối chiếu trước khi trình.");
            }
            for (String loi : muc.canhBao()) {
                canhBaoNguon.add(muc.ma() + " – " + loi);
            }
        }
        String noiDungNguon = NguonKetLuanService.ghepNguon(nguon, cacKetQua);
        boolean ketLuan = "ket-luan".equals(loai);
        boolean ghiChuBatThuong = NguonKetLuanService.coGhiChuBatThuong(ghiChuKetLuan);
        if (ghiChuBatThuong)
            thamChieu.add("Có ghi chú chứa chuỗi ký tự lặp bất thường; cần chỉnh sửa trước khi gửi AI");
        if (ketLuan && !nguon.isBlank())
            thamChieu.add("Ghi chú kết luận đã chốt (mã GC trong nội dung)");
        String bienBanGoc = ketLuan ? bienBanHienHanh(hopId) : "";
        if (noiDungNguon.isBlank() && bienBanGoc.isBlank()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chưa có dữ liệu đủ căn cứ");
        }

        return new NguonVanBan(noiDungNguon, bienBanGoc, cacKetQua, thamChieu, canhBaoNguon, ghiChuBatThuong);
    }

    private String chonDichVu() {
        if (aiSanSang()) {
            return "AI của đơn vị";
        }
        if (cauHinh.enabled() && !cauHinh.apiKey().isBlank()) {
            return "Gemini";
        }
        return "";
    }

    private String lyDoChan(boolean ghiChuBatThuong, boolean thieuBienBan, int doDai, String dichVu) {
        if (ghiChuBatThuong) {
            return "Có ghi chú chứa chuỗi ký tự lặp bất thường. Hãy chỉnh sửa hoặc loại bỏ ghi chú không có nội dung thực chất trước khi gửi dữ liệu cho AI.";
        }
        if (thieuBienBan) {
            return "Cần biên bản đã duyệt, còn hiệu lực và có nội dung để AI soạn kết luận.";
        }
        if (doDai > 24000) {
            return "Nguồn vượt 24.000 ký tự. Hãy dùng tổng hợp nội bộ.";
        }
        if (dichVu.isEmpty()) {
            return "Chưa cấu hình dịch vụ AI. Có thể dùng tổng hợp nội bộ.";
        }
        return "";
    }

    private String goiAi(String dichVu, String chiDan, String duLieu)
            throws InterruptedException, java.io.IOException {
        if ("Gemini".equals(dichVu)) {
            // Gemini nhận từng phần nội dung theo cấu trúc {"text": "..."}.
            AiGeminiResult result = gemini.generate(cauHinh.analysisModel(),
                    List.of(Map.of("text", chiDan), Map.of("text", duLieu)));
            return result.text();
        }
        ObjectMapper mapper = new ObjectMapper();
        List<TinNhan> messages = List.of(new TinNhan("system", chiDan), new TinNhan("user", duLieu));
        YeuCauAi payload = new YeuCauAi(model, messages);
        HttpRequest request = HttpRequest.newBuilder(URI.create(url))
                .timeout(Duration.ofSeconds(25))
                .header("Authorization", "Bearer " + key)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(payload)))
                .build();
        HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(8)).build();
        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() / 100 != 2) {
            throw new IllegalStateException("Dịch vụ AI trả lỗi");
        }
        return mapper.readTree(response.body()).path("choices").path(0).path("message")
                .path("content").asString();
    }

    private record TinNhan(String role, String content) {
    }

    private record YeuCauAi(String model, List<TinNhan> messages) {
    }

    private String bienBanHienHanh(Integer hopId) {
        BienBanCuocHop bb = bienBan.findByCuocHop_CuocHopId(hopId).orElse(null);
        if (bb == null || !DoiChieuKetLuanService.daDuyet(bb.getTrangThai())) {
            return "";
        }
        LichSuVanBanPhatHanh.HieuLuc hl = LichSuVanBanPhatHanh
                .xem(bb.getTieuDe(), bb.getNoiDungChinhThuc(), bb.getLichSuSauPhatHanh());
        if (!"HIEN_HANH".equals(hl.trangThai()) || hl.noiDung() == null || hl.noiDung().isBlank()) {
            return "";
        }
        return "[BB-" + bb.getBienBanId() + "] Bản " + hl.phienBan() + " · " + hl.tieuDe() + "\n"
                + hl.noiDung();
    }

    private boolean aiSanSang() {
        if (url.isBlank() || key.isBlank() || model.isBlank()) {
            return false;
        }
        try {
            URI uri = URI.create(url);
            return "https".equalsIgnoreCase(uri.getScheme())
                    && uri.getHost() != null
                    && uri.getUserInfo() == null;
        } catch (IllegalArgumentException ex) {
            return false;
        }
    }

    static String maNguon(String noiDung) {
        try {
            return HexFormat.of()
                    .formatHex(
                            MessageDigest.getInstance("SHA-256")
                                    .digest(noiDung.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
    }

}
