package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dto.response.MoRongKetLuanResponses.PhienBan;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.repository.PhienBanKetLuanRepository;

import lombok.RequiredArgsConstructor;

/** Tra cứu lịch sử phiên bản kết luận theo cuộc họp và quyền người dùng. */
@Service
@RequiredArgsConstructor
public class MoRongKetLuanService {
    private final PhienBanKetLuanRepository phienBanKetLuanRepository;
    private final KetLuanCuocHopService ketLuanService;
    private final QuyenKetLuanService quyen;

    @Transactional(readOnly = true)
    public List<PhienBan> lichSu(Integer hop, Integer nd) {
        KetLuanCuocHop ketLuan = ketLuanService.timKetLuanDuocXem(hop, nd);
        quyen.kiemTraQuyenDoiChieu(ketLuan.getCuocHop(), nd);
        return phienBanKetLuanRepository.layPhienBan(ketLuan.getKetLuanId());
    }
}
