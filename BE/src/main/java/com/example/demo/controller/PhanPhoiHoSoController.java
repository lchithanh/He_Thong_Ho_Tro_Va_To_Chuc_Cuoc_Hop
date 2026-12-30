package com.example.demo.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.example.demo.dto.request.PhanPhoiHoSoRequest;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.KetQua;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.TuyChon;
import com.example.demo.service.EmailHoSoService;
import com.example.demo.service.NguoiDungHienTaiService;
import com.example.demo.service.PhanPhoiHoSoService;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/cuoc-hop/{cuocHopId}/ho-so-phong-hop/phan-phoi")
public class PhanPhoiHoSoController {
    private final PhanPhoiHoSoService phanPhoi;
    private final EmailHoSoService email;
    private final NguoiDungHienTaiService hienTai;

    @GetMapping
    public TuyChon xem(@PathVariable Integer cuocHopId, Authentication auth) {
        return phanPhoi.xem(cuocHopId, hienTai.layNguoiDungId(auth));
    }

    @PostMapping
    public KetQua gui(@PathVariable Integer cuocHopId, Authentication auth,
            @RequestBody PhanPhoiHoSoRequest lenh) {
        var dot = phanPhoi.chuanBi(cuocHopId, hienTai.layNguoiDungId(auth), lenh);
        // Gửi thư sau khi giao dịch lưu thông báo đã hoàn tất.
        return email.guiTungNguoi(dot);
    }
}
