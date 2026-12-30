package com.example.demo.controller;

import com.example.demo.dto.request.XuatVanBanRequest;
import com.example.demo.service.NguoiDungHienTaiService;
import com.example.demo.service.XuatHoSoService;
import com.example.demo.service.XuatVanBanService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class XuatHoSoController {
    private final XuatVanBanService xuatVanBan;
    private final XuatHoSoService xuatHoSo;
    private final NguoiDungHienTaiService hienTai;

    // Chỉ định dạng nội dung đã có ở trình duyệt, không đọc dữ liệu từ hồ sơ khác.
    @PostMapping("/api/xuat-van-ban/{kieu}")
    public ResponseEntity<byte[]> banSao(@PathVariable String kieu,
            @Valid @RequestBody XuatVanBanRequest mau) {
        return traTep(xuatVanBan.taoBanSao(mau, kieu), kieu);
    }

    @GetMapping("/api/cuoc-hop/{id}/xuat-ho-so/{kieu}")
    public ResponseEntity<byte[]> hoSo(@PathVariable int id, @PathVariable String kieu, Authentication auth) {
        return traTep(xuatHoSo.tai(id, hienTai.layNguoiDungId(auth), kieu), kieu);
    }

    private ResponseEntity<byte[]> traTep(byte[] file, String kieu) {
        String mime = switch (kieu) {
            case "docx" -> "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            case "pdf" -> "application/pdf";
            case "xlsx" -> "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            default -> "application/zip";
        };
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .contentType(MediaType.parseMediaType(mime)).body(file);
    }
}
