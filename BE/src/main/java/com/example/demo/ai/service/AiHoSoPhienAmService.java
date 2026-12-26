package com.example.demo.ai.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.ai.repository.AiPhienAmRepository;
import com.example.demo.entity.CuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.service.QuyenBienBanService;

/** Quản lý danh sách và hiệu chỉnh phiên âm đã lưu của cuộc họp. */
@Service
public class AiHoSoPhienAmService {
    private final AiPhienAmRepository repository;
    private final CuocHopRepository meetings;
    private final QuyenBienBanService permissions;

    public AiHoSoPhienAmService(
            AiPhienAmRepository repository,
            CuocHopRepository meetings,
            QuyenBienBanService permissions) {
        this.repository = repository;
        this.meetings = meetings;
        this.permissions = permissions;
    }

    /** Lấy toàn bộ phiên âm của cuộc họp mà người dùng được phép xem. */
    @Transactional(readOnly = true)
    public List<AiPhienAmRepository.PhienAm> danhSach(int hopId, int userId) {
        kiemTra(hopId, userId);
        return repository.danhSach(hopId);
    }

    /** Cập nhật nội dung phiên âm theo optimistic version được cung cấp. */
    @Transactional
    public void hieuChinh(int hopId, int id, int userId, int version, String text) {
        kiemTra(hopId, userId);
        if (version < 1 || text == null || text.isBlank() || text.length() > 200_000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Phiên âm hiệu chỉnh không hợp lệ");
        }
        if (repository.hieuChinh(hopId, id, userId, version, text) != 1) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phiên âm không tồn tại hoặc đã thay đổi");
        }
    }

    private void kiemTra(int hopId, int userId) {
        CuocHop hop = meetings
                .findById(hopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        permissions.kiemTraQuyenHoSoAi(hop, userId);
        if (!List.of("DANG_DIEN_RA", "DA_KET_THUC").contains(hop.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cuộc họp chưa diễn ra hoặc đã hủy");
        }
    }
}
