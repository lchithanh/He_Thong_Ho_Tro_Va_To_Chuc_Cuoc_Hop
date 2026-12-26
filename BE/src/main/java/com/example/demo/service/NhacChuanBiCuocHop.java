package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.entity.CuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.NhacChuanBiCuocHopRepository;
import com.example.demo.repository.projection.NhacChuanBiCuocHopProjection.Nhac;

import lombok.RequiredArgsConstructor;

/** Chạy định kỳ để nhắc người liên quan chuẩn bị cho cuộc họp sắp diễn ra. */
@Service
@RequiredArgsConstructor
public class NhacChuanBiCuocHop {
    private final NhacChuanBiCuocHopRepository truyVanNhacChuanBiCuocHop;
    private final CuocHopRepository cuocHopRepository;
    private final ThongBaoService thongBao;

    @Scheduled(fixedDelayString = "${app.nhac-hop.delay-ms:300000}")
    @Transactional
    public void nhac() {
        LocalDateTime thoiDiemHienTai = QuyTacThoiHanHop.bayGio();
        List<Nhac> danhSach = truyVanNhacChuanBiCuocHop.sapHop(thoiDiemHienTai, thoiDiemHienTai.plusDays(2));
        List<Nhac> quaHan = truyVanNhacChuanBiCuocHop.quaHan(thoiDiemHienTai, thoiDiemHienTai.minusDays(7));
        ArrayList<Nhac> canNhac = new java.util.ArrayList<>(danhSach);
        canNhac.addAll(quaHan);
        for (Nhac n : canNhac) {
            boolean tre = "NHAC_QUA_HAN_DUYET".equals(n.loai());
            int ngay = tre ? 0 : n.mocHop().isAfter(thoiDiemHienTai.plusDays(1)) ? 2 : 1;
            int inserted = truyVanNhacChuanBiCuocHop
                    .ghiNhanGui(n.cuocHopId(), n.nguoiDungId(), n.mocHop(), ngay, n.loai());
            if (inserted == 0) {
                continue;
            }
            CuocHop hop = cuocHopRepository.getReferenceById(n.cuocHopId());
            String title = switch (n.loai()) {
            case "NHAC_QUA_HAN_DUYET" -> "Hồ sơ đã quá giờ dự kiến họp, chưa duyệt";
            case "NHAC_DUYET_HOP" -> "Nhắc xử lý hồ sơ chờ duyệt";
            case "NHAC_LOI_MOI" -> "Nhắc phản hồi lời mời họp";
            default -> "Nhắc chuẩn bị cuộc họp";
            };
            thongBao
                    .guiTheoId(hop,
                            null,
                            n.loai(),
                            title,
                            hop.getTieuDe() + (tre
                                    ? " · Đã qua giờ dự kiến tổ chức. Kiểm tra hồ sơ và thống nhất lại lịch nếu cần."
                                    : " · Còn không quá " + ngay
                                            + " ngày đến giờ họp. Vui lòng hoàn tất công việc."),
                            List.of(n.nguoiDungId()));
        }
    }
}
