package com.example.demo.service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Set;
import java.util.StringJoiner;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionalEventListener;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.PhongHop;
import com.example.demo.model.TrangThaiPhongHopThayDoi;
import com.example.demo.repository.LichHopRepository;
import com.example.demo.repository.PhongHopRepository;

import lombok.RequiredArgsConstructor;

/** Tìm các lịch chịu ảnh hưởng khi phòng thay đổi trạng thái và thông báo cho người liên quan. */
@Service
@RequiredArgsConstructor
public class ThongBaoSuCoPhongHopService {
    private final PhongHopRepository phongHopRepository;
    private final LichHopRepository lichHopRepository;
    private final CapNhatHoSoRealtime capNhatRealtime;
    private final ThongBaoService thongBao;
    private final ThongBaoEmailCuocHop thongBaoEmail;

    // Sau khi giao dịch đổi trạng thái phòng đã commit và giải phóng khóa phòng.
    // Không giữ khóa phòng trong lúc ghi thông báo cho các cuộc họp.
    @TransactionalEventListener
    @Transactional(propagation = Propagation.REQUIRES_NEW, isolation = Isolation.READ_COMMITTED)
    public void xuLy(TrangThaiPhongHopThayDoi suKien) {
        baoNeuTrangThaiConDung(suKien);
    }

    private void baoLichBiAnhHuong(PhongHop phong) {
        LinkedHashMap<Integer, List<LichHop>> theoCuocHop = nhomLichTheoCuocHop(phong);
        boolean sanSang = "SAN_SANG".equals(phong.getTrangThai());
        String tinhTrang;
        if (sanSang) {
            tinhTrang = "sẵn sàng trở lại";
        } else if ("BAO_TRI".equals(phong.getTrangThai())) {
                tinhTrang = "đang bảo trì";
            } else {
                tinhTrang = "đã ngừng sử dụng";
            }
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy");
        for (List<LichHop> lichCuaHop : theoCuocHop.values()) {
            CuocHop hop = lichCuaHop.getFirst().getCuocHop();
            HashSet<Integer> ids = new HashSet<Integer>();
            for (LichHop lich : lichCuaHop) {
                ids
                        .addAll(capNhatRealtime
                                        .nguoiNhanCapNhatLich(hop,
                                                lich,
                                                ThaoTacLichHop.daXacNhan(lich)));
            }
            String khungGio = ghepKhungGio(lichCuaHop, fmt);
            String huongDan = sanSang
                    ? "Kiểm tra lịch còn hiệu lực và các điều kiện tổ chức. Lịch đã hủy hoặc hết giờ không được khôi phục."
                    : "Không tổ chức tại phòng này khi chưa sẵn sàng. Người phụ trách cần kiểm tra, đổi phòng hoặc dời lịch.";
            thongBao
                    .guiTheoId(hop,
                            null,
                            sanSang ? "PHONG_HOP_SAN_SANG" : "PHONG_HOP_SU_CO",
                            sanSang ? "Phòng họp sẵn sàng trở lại" : "Phòng họp không sẵn sàng",
                            "Phòng " + phong.getTenPhongHop() + " " + tinhTrang
                                    + ". Lịch liên quan: " + khungGio
                                    + ". " + huongDan,
                            ids);
            // Chỉ thông báo email/khách ngoài về lịch đã công bố, không phát tán lịch nháp.
            baoLichMoiNhat(lichCuaHop, tinhTrang, huongDan, sanSang);
        }
    }

    private void baoNeuTrangThaiConDung(TrangThaiPhongHopThayDoi suKien) {
        PhongHop phongHop = phongHopRepository.findById(suKien.phongHopId()).orElse(null);
        if (phongHop != null && suKien.trangThai().equals(phongHop.getTrangThai())) {
            this.baoLichBiAnhHuong(phongHop);
        }
    }

    private LinkedHashMap<Integer, List<LichHop>> nhomLichTheoCuocHop(PhongHop phong) {
        LinkedHashMap<Integer, List<LichHop>> nhom = new LinkedHashMap<>();
        for (LichHop lich :
                lichHopRepository.timLichBiAnhHuongBoiPhong(
                        phong.getPhongHopId(), LocalDateTime.now())) {
            Integer maNhom = lich.getCuocHop().getCuocHopId();
            if (!nhom.containsKey(maNhom)) {
                nhom.put(maNhom, new ArrayList<>());
            }
            nhom.get(maNhom).add(lich);
        }
        return nhom;
    }

    private String ghepKhungGio(List<LichHop> lichCuaHop, DateTimeFormatter fmt) {
        Set<String> daGap = new HashSet<>();
        StringJoiner ketQua = new StringJoiner(", ");
        for (LichHop lich : lichCuaHop) {
            String giaTri =
                    lich.getThoiGianBatDau().format(fmt)
                            + " – "
                            + lich.getThoiGianKetThuc().format(fmt);
            if (!daGap.add(giaTri)) {
                continue;
            }
            ketQua.add(giaTri);
        }
        return ketQua.toString();
    }

    private void baoLichMoiNhat(
            List<LichHop> lichCuaHop, String tinhTrang, String huongDan, boolean sanSang) {
        Comparator<LichHop> soSanh = Comparator.comparing(LichHop::getLichHopId);
        LichHop moiNhat = null;
        for (LichHop lich : lichCuaHop) {
            if (!ThaoTacLichHop.daXacNhan(lich)) {
                continue;
            }
            if (moiNhat == null || soSanh.compare(lich, moiNhat) > 0) {
                moiNhat = lich;
            }
        }
        if (moiNhat != null) {
            thongBaoEmail.baoTrangThaiPhong(moiNhat, tinhTrang, huongDan, sanSang);
        }
    }
}
