package com.example.demo.controller;

import com.example.demo.dto.request.VanBanSauPhatHanhRequests;
import com.example.demo.dto.response.VanBanSauPhatHanhResponses;

import com.example.demo.service.VanBanSauPhatHanhService;
import com.example.demo.service.LichSuVanBanPhatHanh;
import com.example.demo.service.NguoiDungHienTaiService;
import com.example.demo.service.KhoHoSoService;
import org.springframework.http.*;
import org.springframework.web.multipart.MultipartFile;
import java.nio.charset.StandardCharsets;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/cuoc-hop/{cuocHopId}/van-ban/{loai}/sau-phat-hanh")
public class VanBanSauPhatHanhController {
    private final VanBanSauPhatHanhService service;
    private final NguoiDungHienTaiService nguoiDungService;
    private final KhoHoSoService kho;

    @GetMapping("/quyen")
    public VanBanSauPhatHanhResponses.Quyen quyen(@PathVariable("cuocHopId") Integer cuocHopId, Authentication auth) {
        return service.quyen(cuocHopId, nguoiDungService.layNguoiDungId(auth));
    }

    @GetMapping("/de-nghi")
    public java.util.List<com.example.demo.service.ThongBaoService.DeNghiVanBan> danhSachDeNghi(
            @PathVariable("cuocHopId") Integer cuocHopId, @PathVariable("loai") String loai, Authentication auth) {
        return service.danhSachDeNghi(cuocHopId, loai, nguoiDungService.layNguoiDungId(auth));
    }

    @PostMapping("/de-nghi")
    @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT)
    public void deNghi(@PathVariable("cuocHopId") Integer cuocHopId, @PathVariable("loai") String loai,
            @RequestBody VanBanSauPhatHanhRequests.DeNghi yc, Authentication auth) {
        service.deNghi(cuocHopId, loai, nguoiDungService.layNguoiDungId(auth), yc);
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public LichSuVanBanPhatHanh.HieuLuc xuLy(@PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("loai") String loai, @RequestBody VanBanSauPhatHanhRequests.YeuCau yc, Authentication auth) {
        return service.xuLy(cuocHopId, loai, nguoiDungService.layNguoiDungId(auth), yc);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public LichSuVanBanPhatHanh.HieuLuc xuLyKemTep(@PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("loai") String loai, @RequestPart("yeuCau") VanBanSauPhatHanhRequests.YeuCau yc,
            @RequestPart("tep") MultipartFile tep, Authentication auth) {
        return service.xuLy(cuocHopId, loai, nguoiDungService.layNguoiDungId(auth), yc, tep);
    }

    @GetMapping("/tep/{phienBan}")
    public ResponseEntity<byte[]> taiTep(@PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("loai") String loai, @PathVariable("phienBan") int phienBan,
            @RequestParam(defaultValue = "false") boolean xemTruoc, Authentication auth) {
        int nd = nguoiDungService.layNguoiDungId(auth);
        var tep = service.taiTep(cuocHopId, loai, nd, phienBan);
        kho.ghi(cuocHopId, nd, loai + "-v" + phienBan + "-" + tep.tenFile(), xemTruoc);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_OCTET_STREAM).cacheControl(CacheControl.noStore())
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(tep.tenFile(), StandardCharsets.UTF_8).build().toString())
                .body(tep.noiDung());
    }
}
