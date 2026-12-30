package com.example.demo.controller;

import com.example.demo.dto.response.PhanPhoiHoSoResponses.TienDoHoSo;
import com.example.demo.service.TienDoPhanPhoiService;
import java.util.HashMap;
import java.util.List;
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
@RequestMapping("/api/cuoc-hop")
public class PhanPhoiHoSoController {
    private final PhanPhoiHoSoService phanPhoi;
    private final EmailHoSoService email;
    private final NguoiDungHienTaiService hienTai;

    private final TienDoPhanPhoiService tienDo;

    @GetMapping("/tien-do-phan-phoi")
    public List<TienDoHoSo> tienDo(Authentication auth) {
        return tienDo.cuaToi(hienTai.layNguoiDungId(auth));
    }

    @GetMapping("/{cuocHopId}/ho-so-phong-hop/phan-phoi")
    public TuyChon xem(@PathVariable Integer cuocHopId, Authentication auth) {
        return phanPhoi.xem(cuocHopId, hienTai.layNguoiDungId(auth));
    }

    @PostMapping("/{cuocHopId}/ho-so-phong-hop/phan-phoi")
    public KetQua gui(@PathVariable Integer cuocHopId, Authentication auth,
            @RequestBody PhanPhoiHoSoRequest lenh) {
        var dot = phanPhoi.chuanBi(cuocHopId, hienTai.layNguoiDungId(auth), lenh);
        // Gửi thư sau khi giao dịch lưu thông báo đã hoàn tất.
        var daGui = new HashMap<String, Boolean>();
        KetQua ketQua = email.guiTungNguoi(dot, daGui);
        phanPhoi.ghiEmail(dot, daGui);
        return ketQua;
    }
}
