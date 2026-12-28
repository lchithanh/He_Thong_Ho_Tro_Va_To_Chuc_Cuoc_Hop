package com.example.demo.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.TheoDoiThongBaoHopResponses.Muc;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThongBao;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.ThongBaoRepository;

import lombok.RequiredArgsConstructor;

/** Tổng hợp trạng thái thông báo để người tổ chức theo dõi việc tiếp nhận thông tin. */
@Service
@RequiredArgsConstructor
public class TheoDoiThongBaoHopService {
    private final CuocHopRepository cuocHop;
    private final ThongBaoRepository repository;
    private final NguoiDungHienTaiService nguoiDung;
    private final DieuKienBatDauService dieuKien;

    @Transactional(readOnly = true)
    public List<Muc> xem(Integer id, Integer actor) {
        nguoiDung.layTaiKhoanHoatDong(actor);
        CuocHop hop = cuocHop
                .findById(id)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        NguoiDung thuKy = dieuKien.thuKyToChuc(hop);
        if (!ThaoTacCuocHop.laNguoiChuTri(hop, actor)
                && (thuKy == null || !Objects.equals(thuKy.getNguoiDungId(), actor))) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ chủ trì và thư ký tổ chức được theo dõi thông báo");
        }
        return layThongBaoQuanTrong(id);
    }

    static boolean quanTrong(String loai) {
        return loai != null
                && (loai.startsWith("LICH_")
                        || loai.startsWith("DOI_LICH")
                        || loai.startsWith("CUOC_HOP_HUY")
                        || loai.startsWith("BIEN_BAN_")
                        || loai.startsWith("KET_LUAN_")
                        || loai.equals("LOI_MOI_HOP")
                        || loai.startsWith("NHAC_QUA_HAN"));
    }

    private List<Muc> layThongBaoQuanTrong(Integer id) {
        List<ThongBao> daSapXep = new ArrayList<>();
        for (ThongBao thongBao : repository.findByCuocHop_CuocHopId(id)) {
            if (!quanTrong(thongBao.getLoaiThongBao())) {
                continue;
            }
            daSapXep.add(thongBao);
        }
        daSapXep.sort(Comparator.comparing(ThongBao::getThongBaoId).reversed());
        List<Muc> ketQua = new ArrayList<>();
        for (ThongBao thongBao : daSapXep) {
            Muc muc =
                    new Muc(
                            thongBao.getThongBaoId(),
                            thongBao.getNguoiDung().getHoTen(),
                            thongBao.getTieuDe(),
                            thongBao.getLoaiThongBao(),
                            thongBao.getNgayTao(),
                            Boolean.TRUE.equals(thongBao.getDaDoc()),
                            thongBao.getThoiGianDoc());
            ketQua.add(muc);
        }
        return Collections.unmodifiableList(ketQua);
    }
}
