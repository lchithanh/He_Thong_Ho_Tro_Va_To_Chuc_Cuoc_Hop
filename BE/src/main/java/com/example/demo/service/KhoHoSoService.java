package com.example.demo.service;

import com.example.demo.dto.response.KhoHoSoResponses.LanTai;

import java.util.List;
import lombok.RequiredArgsConstructor;
import com.example.demo.repository.KhoHoSoRepository;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class KhoHoSoService {
    private final ThanhVienCuocHopService thanhVien;
    private final KhoHoSoRepository truyVanKhoHoSo;

    public void ghi(int hop, int nd, String ten, boolean xem) {
        truyVanKhoHoSo.ghiNhatKy(nd, xem ? "XEM_TRUOC" : "TAI_XUONG", hop, ten);
    }

    public List<LanTai> lichSu(int hop, int nd) {
        thanhVien.layPhongHop(hop, nd);
        return truyVanKhoHoSo.lichSuTai(hop, nd);
    }

}
