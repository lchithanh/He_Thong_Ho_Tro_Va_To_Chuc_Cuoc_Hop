package com.example.demo.ai.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.ai.dto.AiNguCanhCuocHop;
import com.example.demo.dto.response.DieuKienBatDauResponses;
import com.example.demo.dto.response.GoiYKetQuaBienBanResponses;
import com.example.demo.entity.CuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.service.DieuKienBatDauService;
import com.example.demo.service.GoiYKetQuaBienBanService;

/** Tập hợp ngữ cảnh cuộc họp và số liệu tham dự cho các prompt AI. */
@Service
public class AiNguCanhCuocHopService {
    private final AiQuyenCuocHopService permissions;
    private final CuocHopRepository meetings;
    private final DieuKienBatDauService attendance;
    private final GoiYKetQuaBienBanService results;

    public AiNguCanhCuocHopService(
            AiQuyenCuocHopService permissions,
            CuocHopRepository meetings,
            DieuKienBatDauService attendance,
            GoiYKetQuaBienBanService results) {
        this.permissions = permissions;
        this.meetings = meetings;
        this.attendance = attendance;
        this.results = results;
    }

    /** Tải ngữ cảnh cuộc họp sau khi kiểm tra quyền người dùng. */
    @Transactional(readOnly = true)
    public AiNguCanhCuocHop lay(int hopId, int userId) {
        permissions.kiemTra(hopId, userId);
        CuocHop hop = meetings
                .findById(hopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Khong tim thay cuoc hop"));
        // Read-only source, independent of minutes publication.
        List<GoiYKetQuaBienBanResponses.GoiY> finalized = results.layNguonChoAi(hopId, userId);
        DieuKienBatDauResponses.TongHopThamDu counts = attendance.tongHopChoAi(hop, userId);
        return new AiNguCanhCuocHop(
                hopId,
                hop.getTieuDe(),
                hop.getTrangThai(),
                hop.getThoiGianBatDauThucTe(),
                hop.getThoiGianKetThucThucTe(),
                hop.getTongMoiKhiBatDau(),
                hop.getCoMatKhiBatDau(),
                counts.tongMoi(),
                counts.coMatHienTai(),
                counts.khachNgoai(),
                counts.khachNgoaiCoMat(),
                java.util.List.copyOf(finalized));
    }
}
