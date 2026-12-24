package com.example.demo.controller;

import com.example.demo.dto.response.BauChonResponses;
import com.example.demo.dto.request.BauChonRequests;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.service.BauChonService;
import com.example.demo.service.NguoiDungHienTaiService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class BauChonController {
    private final BauChonService bauChon;
    private final NguoiDungHienTaiService nguoiDung;

    public record Tao(
            String tieuDe,
            List<Integer> ungVienIds,
            List<BauChonRequests.CauHinhVong> cacVong,
            BauChonRequests.CauHinhDeCu cauHinhDeCu,
            String cheDoBauChon) {
    }

    public record Mo(List<Integer> cuTriIds) {
    }

    public record Gui(List<Integer> ungVienIds) {
    }

    @GetMapping("/bau-chon/can-bo-phieu")
    public List<BauChonResponses.LuotCanBau> layLuotCanBau(Authentication auth) {
        return bauChon.layLuotCanBau(nguoiDung.layNguoiDungId(auth));
    }

    @GetMapping("/cuoc-hop/{cuocHopId}/bau-chon")
    public BauChonResponses.DuLieu xem(
            @PathVariable("cuocHopId") Integer cuocHopId,
            Authentication auth) {
        return bauChon.xem(cuocHopId, nguoiDung.layNguoiDungId(auth));
    }

    @PostMapping("/cuoc-hop/{cuocHopId}/bau-chon")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Integer> tao(
            @PathVariable("cuocHopId") Integer cuocHopId,
            @RequestBody Tao request,
            Authentication auth) {
        return Map
                .of(
                        "cuocBauId",
                        bauChon
                                .tao(
                                        cuocHopId,
                                        nguoiDung.layNguoiDungId(auth),
                                        request.tieuDe(),
                                        request.ungVienIds(),
                                        request.cacVong(),
                                        request.cauHinhDeCu(),
                                        request.cheDoBauChon()));
    }

    public record Duyet(boolean dongY, String lyDo) {
    }

    @PostMapping("/cuoc-hop/{cuocHopId}/bau-chon/{bauId}/de-cu")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deCu(
            @PathVariable("cuocHopId") int hopId,
            @PathVariable("bauId") int bauId,
            @RequestBody BauChonRequests.NguoiDeCu request,
            Authentication auth) {
        bauChon.guiDeCu(hopId, bauId, nguoiDung.layNguoiDungId(auth), request);
    }

    @PostMapping("/cuoc-hop/{cuocHopId}/bau-chon/{bauId}/de-cu/{ungVienId}/duyet")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void duyet(
            @PathVariable("cuocHopId") int hopId,
            @PathVariable("bauId") int bauId,
            @PathVariable("ungVienId") int ungVienId,
            @RequestBody Duyet request,
            Authentication auth) {
        bauChon
                .duyetDeCu(
                        hopId,
                        bauId,
                        ungVienId,
                        nguoiDung.layNguoiDungId(auth),
                        request.dongY(),
                        request.lyDo());
    }

    @PostMapping("/cuoc-hop/{cuocHopId}/bau-chon/{bauId}/chot-de-cu")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void chot(
            @PathVariable("cuocHopId") int hopId,
            @PathVariable("bauId") int bauId,
            Authentication auth) {
        bauChon.chotDeCu(hopId, bauId, nguoiDung.layNguoiDungId(auth));
    }

    public record Huy(String lyDo) {
    }

    @PostMapping("/cuoc-hop/{cuocHopId}/bau-chon/{bauId}/huy-de-cu")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void huy(
            @PathVariable("cuocHopId") int hopId,
            @PathVariable("bauId") int bauId,
            @RequestBody Huy request,
            Authentication auth) {
        bauChon.huyDeCu(hopId, bauId, nguoiDung.layNguoiDungId(auth), request.lyDo());
    }

    @PostMapping("/cuoc-hop/{cuocHopId}/bau-chon/vong/{vongId}/mo")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void mo(
            @PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("vongId") Integer vongId,
            @RequestBody Mo request,
            Authentication auth) {
        bauChon.mo(cuocHopId, vongId, nguoiDung.layNguoiDungId(auth), request.cuTriIds());
    }

    @PostMapping("/cuoc-hop/{cuocHopId}/bau-chon/vong/{vongId}/phieu")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void gui(
            @PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("vongId") Integer vongId,
            @RequestBody Gui request,
            Authentication auth) {
        bauChon.boPhieu(cuocHopId, vongId, nguoiDung.layNguoiDungId(auth), request.ungVienIds());
    }

    @PostMapping("/cuoc-hop/{cuocHopId}/bau-chon/vong/{vongId}/dung")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void dung(
            @PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("vongId") Integer vongId,
            @RequestBody Huy request,
            Authentication auth) {
        bauChon.dungChuaHoanTat(cuocHopId, vongId, nguoiDung.layNguoiDungId(auth), request.lyDo());
    }

    @PostMapping("/cuoc-hop/{cuocHopId}/bau-chon/vong/{vongId}/dong")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void dong(
            @PathVariable("cuocHopId") Integer cuocHopId,
            @PathVariable("vongId") Integer vongId,
            Authentication auth) {
        bauChon.dong(cuocHopId, vongId, nguoiDung.layNguoiDungId(auth));
    }
}
