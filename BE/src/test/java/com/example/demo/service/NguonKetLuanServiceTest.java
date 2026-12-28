package com.example.demo.service;

import static org.junit.jupiter.api.Assertions.*;

import com.example.demo.ai.service.DuThaoKetLuan;
import com.example.demo.dto.response.GoiYKetQuaBienBanResponses.GoiY;
import java.util.List;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;

class NguonKetLuanServiceTest {
    private static final ObjectMapper JSON = new ObjectMapper();

    @Test
    void tachCanhBaoVaBoTieuDeLap() {
        var mau = new DuThaoKetLuan("""
                **CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM**
                Độc lập - Tự do - Hạnh phúc
                ### KẾT LUẬN CUỘC HỌP
                ---
                **1. Về tổ công tác**
                [BC-67] Nguyễn Quốc Bảo được chọn.
                [CẦN THƯ KÝ BỔ SUNG] Địa điểm
                """, List.of("Kiểm tra nguồn"));
        var ketQua = DuThaoKetLuan.doc(JSON.writeValueAsString(mau));
        assertEquals("1. Về tổ công tác\nNguyễn Quốc Bảo được chọn.", ketQua.noiDung());
        assertEquals(2, ketQua.canhBao().size());
    }

    @Test
    void tuChoiAiTuGhiSoPhieuVaPhanHoiKhongDuTruong() {
        var sai = new DuThaoKetLuan("Đồng ý 9 phiếu", List.of());
        assertThrows(IllegalArgumentException.class, () -> DuThaoKetLuan.doc(JSON.writeValueAsString(sai)));
        assertThrows(IllegalArgumentException.class, () -> DuThaoKetLuan.doc("{}"));
    }

    @Test
    void haiPhienTrungTenKhongTuDongThayTheNhau() {
        var ds = List.of(bieuQuyet(787, 2), bieuQuyet(788, 5));
        String nguon = NguonKetLuanService.ghepNguon("", ds);
        String duLieu = NguonKetLuanService.duLieuGuiAi(ds.getFirst().noiDung(), nguon, ds);
        assertEquals(duLieu.indexOf("Biểu quyết #787"), duLieu.lastIndexOf("Biểu quyết #787"));
        assertTrue(duLieu.contains("Đồng ý: 2 phiếu"));
        assertTrue(duLieu.contains("Đồng ý: 5 phiếu"));
        assertFalse(duLieu.contains("Lịch sử"));
    }

    @Test
    void cuocHop182GiuDungDuLieuHaiVongVaCacPhienBieuQuyet() {
        var ds = List.of(bieuQuyet(786, 4), bieuQuyet(787, 2), bieuQuyet(788, 5),
                bauChon(67, "2 lượt chọn — đồng phiếu\nKết quả cuối đã chốt\nKết quả chung cuộc: Nguyễn Quốc Bảo"),
                bauChon(68, "3 lượt chọn — được chọn\nVòng phân định đã chốt"));
        String banNhap = NguonKetLuanService.themKetQuaGoc("Nguyễn Quốc Bảo được chọn.", ds);
        var doiChieu = DoiChieuKetLuanService.soSanh(banNhap, ds);
        assertEquals(5, doiChieu.size());
        for (var muc : doiChieu) {
            assertFalse(muc.chan(), muc.ma());
        }
        String biSua = banNhap.replace("3 lượt chọn", "4 lượt chọn");
        assertTrue(DoiChieuKetLuanService.soSanh(biSua, ds).getLast().chan());
    }

    private GoiY bieuQuyet(int id, int dongY) {
        String ten = id == 786 ? "Triển khai hệ thống" : "Đầu tư thiết bị";
        String noiDung = "Biểu quyết #" + id + ": " + ten + "\n5/5 người đã bỏ phiếu"
                + "\n- Đồng ý: " + dongY + " phiếu\n- Không đồng ý: " + (5 - dongY) + " phiếu";
        return new GoiY("BQ-" + id, "BIEU_QUYET", ten, "", "", noiDung, List.of(), false);
    }

    private GoiY bauChon(int id, String ketQua) {
        String noiDung = "Bầu chọn #" + id + ": Tổ trưởng\n5/5 cử tri đã bỏ phiếu"
                + "\n- Nguyễn Quốc Bảo: " + ketQua;
        return new GoiY("BC-" + id, "BAU_CHON", "Tổ trưởng", "", "", noiDung, List.of(), false);
    }
}
