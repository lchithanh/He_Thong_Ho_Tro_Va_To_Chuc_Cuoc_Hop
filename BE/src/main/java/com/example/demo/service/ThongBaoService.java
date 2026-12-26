package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThongBao;
import com.example.demo.repository.NguoiDungRepository;
import com.example.demo.repository.ThongBaoRepository;

import lombok.RequiredArgsConstructor;

/** Tập hợp người nhận thông báo theo tài khoản, vai trò và sự kiện của cuộc họp. */
@Service
@RequiredArgsConstructor
public class ThongBaoService {

    private final ThongBaoRepository thongBaoRepository;
    private final CapNhatHoSoRealtime capNhatRealtime;
    private final NguoiDungRepository nguoiDungRepository;

    public record DeNghiVanBan(
            Integer id,
            String tieuDe,
            String noiDung,
            LocalDateTime ngayTao,
            Boolean daDoc) {
    }

    @Transactional(readOnly = true)
    public List<DeNghiVanBan> deNghiVanBan(
            Integer hopId,
            Integer nguoiNhanId,
            String loaiThongBao) {
        return thongBaoRepository
                .findTop50ByCuocHop_CuocHopIdAndNguoiDung_NguoiDungIdAndLoaiThongBaoOrderByThongBaoIdDesc(
                        hopId,
                        nguoiNhanId,
                        loaiThongBao)
                .stream()
                .map(
                        tb -> new DeNghiVanBan(
                                tb.getThongBaoId(),
                                tb.getTieuDe(),
                                tb.getNoiDung(),
                                tb.getNgayTao(),
                                tb.getDaDoc()))
                .toList();
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void guiTheoId(
            CuocHop cuocHop,
            Integer nguoiThaoTacId,
            String loai,
            String tieuDe,
            String noiDung,
            Collection<Integer> ids) {
        NguoiDung[] nguoiNhan = nguoiDungRepository
                .findAllById(ids.stream().filter(Objects::nonNull).distinct().toList())
                .stream()
                .filter(NguoiDungHienTaiService::dangHoatDong)
                .toArray(NguoiDung[]::new);
        gui(cuocHop, nguoiThaoTacId, loai, tieuDe, noiDung, nguoiNhan);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void gui(
            CuocHop cuocHop,
            Integer nguoiThaoTacId,
            String loai,
            String tieuDe,
            String noiDung,
            NguoiDung... nguoiNhan) {

        guiNoiBo(cuocHop, null, null, nguoiThaoTacId, loai, tieuDe, noiDung, nguoiNhan);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void guiNhom(
            Integer nhomId,
            Integer yeuCauId,
            Integer nguoiThaoTacId,
            String loai,
            String tieuDe,
            String noiDung,
            NguoiDung... nguoiNhan) {
        guiNoiBo(null, nhomId, yeuCauId, nguoiThaoTacId, loai, tieuDe, noiDung, nguoiNhan);
    }

    private void guiNoiBo(
            CuocHop cuocHop,
            Integer nhomId,
            Integer yeuCauId,
            Integer nguoiThaoTacId,
            String loai,
            String tieuDe,
            String noiDung,
            NguoiDung... nguoiNhan) {
        Set<Integer> daThem = new HashSet<>();
        daThem.add(nguoiThaoTacId);

        for (NguoiDung nguoi : nguoiNhan) {
            if (nguoi == null || !daThem.add(nguoi.getNguoiDungId())) {
                continue;
            }

            ThongBao thongBao = new ThongBao();
            thongBao.setCuocHop(cuocHop);
            thongBao.setNhomId(nhomId);
            thongBao.setBauLaiYeuCauId(yeuCauId);
            thongBao.setNguoiDung(nguoi);
            thongBao.setLoaiThongBao(loai);
            thongBao.setTieuDe(tieuDe);
            thongBao.setNoiDung(noiDung);
            thongBaoRepository.save(thongBao);
        }

        if (loai != null && loai.startsWith("KE_HOACH_")) {
            capNhatRealtime.baoBuocDeXuat(daThem);
        } else {
            capNhatRealtime.baoCho(daThem, false);
        }
    }
}
