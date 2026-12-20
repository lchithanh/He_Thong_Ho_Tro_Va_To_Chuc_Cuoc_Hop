package com.example.demo.service;

import com.example.demo.dto.response.MoRongKetLuanResponses.PhienBan;

import java.util.List;
import com.example.demo.repository.MoRongKetLuanRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MoRongKetLuanService {
    private final MoRongKetLuanRepository truyVanMoRongKetLuan;
    private final KetLuanCuocHopService ketLuanService;
    private final QuyenKetLuanService quyen;

    @Transactional(readOnly = true)
    public List<PhienBan> lichSu(Integer hop, Integer nd) {
        var kl = ketLuanService.timKetLuanDuocXem(hop, nd);
        quyen.kiemTraQuyenDoiChieu(kl.getCuocHop(), nd);
        return truyVanMoRongKetLuan.layPhienBan(kl.getKetLuanId());
    }
}
