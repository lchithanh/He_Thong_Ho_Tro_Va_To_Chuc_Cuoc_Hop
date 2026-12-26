package com.example.demo.service;

import java.io.IOException;

import jakarta.persistence.EntityManager;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import lombok.RequiredArgsConstructor;

/** Dùng lại quyền phát hành và kho tài liệu cuộc họp, không tạo bảng mới. */
@Service
@RequiredArgsConstructor
public class PhatHanhKemTepService {
    private final BienBanService bienBan;
    private final KetLuanCuocHopService ketLuan;
    private final TepPhatHanhService kho;
    private final EntityManager entityManager;

    /** Ghi trạng thái phát hành và tệp đầu tiên trong cùng giao dịch. */
    @Transactional(rollbackFor = IOException.class)
    public Object phatHanh(int hop, String loai, int nd, MultipartFile tep) throws IOException {
        // Kiểm tra tệp trước khi cập nhật nghiệp vụ. Tệp lỗi không được phát hành.
        TepPhatHanhService.kiemTraPdf(tep);
        Object ketQua = switch (loai) {
        case "bien-ban" -> bienBan.phatHanhBienBan(hop, nd);
        case "ket-luan" -> ketLuan.phatHanhKetLuan(hop, nd);
        default -> throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Không hỗ trợ loại văn bản này");
        };
        // Kho kiểm tra trạng thái đã phát hành; bảo đảm dữ liệu được flush cùng giao dịch.
        entityManager.flush();
        kho.luu(hop, loai, nd, 1, tep);
        return ketQua;
    }
}
