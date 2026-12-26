package com.example.demo.ai.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.entity.CuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.service.QuyenBienBanService;

/** Kiểm tra quyền của người dùng trước khi truy cập dữ liệu AI của cuộc họp. */
@Service
public class AiQuyenCuocHopService {
    private final CuocHopRepository meetings;
    private final QuyenBienBanService permissions;

    public AiQuyenCuocHopService(CuocHopRepository meetings, QuyenBienBanService permissions) {
        this.meetings = meetings;
        this.permissions = permissions;
    }

    /** Từ chối truy cập nếu người dùng không có quyền xem biên bản cuộc họp. */
    @Transactional(readOnly = true)
    public void kiemTra(int hop, int user) {
        CuocHop meeting = meetings
                .findById(hop)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        permissions.kiemTraQuyenHoSoAi(meeting, user);
        if (!List.of("DANG_DIEN_RA", "DA_KET_THUC").contains(meeting.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cuộc họp chưa diễn ra hoặc đã hủy");
        }
    }
}
