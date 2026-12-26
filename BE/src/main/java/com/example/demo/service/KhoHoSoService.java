package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.dto.response.KhoHoSoResponses.LanTai;
import com.example.demo.repository.KhoHoSoRepository;

import lombok.RequiredArgsConstructor;

/** Ghi riêng lượt xem trước và tải xuống, tra cứu lịch sử của người đang xem hồ sơ. */
@Service
@RequiredArgsConstructor
public class KhoHoSoService {
    private final ThanhVienCuocHopService thanhVien;
    private final KhoHoSoRepository truyVanKhoHoSo;

    public void ghi(int hop, int nd, String ten, boolean xem) {
        String thaoTac = xem ? "XEM_TRUOC" : "TAI_XUONG";
        truyVanKhoHoSo.ghiNhatKy(nd, thaoTac, hop, ten);
    }

    /** Kiểm tra quyền vào phòng trước khi đọc các lần xem hoặc tải của tài khoản. */
    public List<LanTai> lichSu(int hop, int nd) {
        thanhVien.layPhongHop(hop, nd);
        return truyVanKhoHoSo.lichSuTai(hop, nd);
    }

}
