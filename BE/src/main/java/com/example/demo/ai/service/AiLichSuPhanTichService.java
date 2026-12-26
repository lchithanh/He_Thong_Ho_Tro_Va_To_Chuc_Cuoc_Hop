package com.example.demo.ai.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import com.example.demo.ai.dto.response.AiLichSuPhanTichResponses.ChiTiet;
import com.example.demo.ai.repository.AiKetQuaPhanTichRepository;

/** Cung cấp danh sách và chi tiết lịch sử phân tích AI của cuộc họp. */
@Service
public class AiLichSuPhanTichService {
    private final AiQuyenCuocHopService permissions;
    private final AiKetQuaPhanTichRepository repository;
    private final ObjectMapper mapper = new ObjectMapper();

    public AiLichSuPhanTichService(
            AiQuyenCuocHopService permissions,
            AiKetQuaPhanTichRepository repository) {
        this.permissions = permissions;
        this.repository = repository;
    }

    /** Lấy một trang lịch sử phân tích sau khi kiểm tra quyền. */
    @Transactional(readOnly = true)
    public List<AiKetQuaPhanTichRepository.LichSu> danhSach(int hopId, int userId, int page) {
        permissions.kiemTra(hopId, userId);
        if (page < 0 || page > 10000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trang khong hop le");
        }
        return repository.danhSach(hopId, page * 20);
    }

    /** Lấy chi tiết một kết quả phân tích và giải mã dữ liệu JSON. */
    @Transactional(readOnly = true)
    public ChiTiet chiTiet(int hopId, int userId, int id) {
        permissions.kiemTra(hopId, userId);
        AiKetQuaPhanTichRepository.ChiTiet row = repository
                .chiTiet(hopId, id)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Khong tim thay ho so AI"));
        try {
            JsonNode node = mapper.readTree(row.ketQuaDauRa());
            if (node == null || !node.isObject()) {
                throw new IllegalStateException();
            }
            return new ChiTiet(row.ketQuaAiId(), row.thoiGianKetThuc(), node);
        } catch (RuntimeException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Ho so AI khong hop le");
        }
    }
}
