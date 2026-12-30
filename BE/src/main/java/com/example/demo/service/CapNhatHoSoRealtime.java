package com.example.demo.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.user.SimpUser;
import org.springframework.messaging.simp.user.SimpUserRegistry;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.NguoiDungVaiTroRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/** Xác định người nhận theo hồ sơ và gửi tín hiệu tải lại dữ liệu sau khi giao dịch hoàn tất. */
@Slf4j
@Component
@RequiredArgsConstructor
public class CapNhatHoSoRealtime {

    private final SimpMessagingTemplate kenhGui;
    private final ApplicationEventPublisher suKien;
    private final ThanhVienCuocHopRepository thanhVienRepository;
    private final YeuCauPheDuyetRepository yeuCauRepository;
    private final SimpUserRegistry nguoiDungDangKetNoi;
    private final NguoiDungVaiTroRepository vaiTroRepository;

    public void baoCho(Integer... nguoiNhanIds) {
        baoCho(Arrays.asList(nguoiNhanIds), false);
    }

    void baoCho(Collection<Integer> nguoiNhanIds, boolean laKeHoach) {
        Set<Integer> ids = new HashSet<>(nguoiNhanIds);
        ids.remove(null);
        if (!ids.isEmpty()) {
            suKien.publishEvent(new DuLieuThayDoi(Set.copyOf(ids), laKeHoach));
        }
    }

    public void baoNguoiPhuTrach(CuocHop cuocHop, Integer... nguoiNhanThem) {
        Set<Integer> ids = nguoiPhuTrach(cuocHop);
        ids.addAll(Arrays.asList(nguoiNhanThem));
        baoCho(ids, false);
    }

    public void baoBuocDeXuat(CuocHop cuocHop, Integer nguoiThaoTacId) {
        Set<Integer> ids = nguoiPhuTrach(cuocHop);
        ids.add(nguoiThaoTacId);
        baoBuocDeXuat(ids);
    }

    void baoBuocDeXuat(Collection<Integer> nguoiNhanIds) {
        List<Integer> ketNoi = layIdDangKetNoi();
        Set<Integer> ids = new HashSet<>(nguoiNhanIds);
        if (!ketNoi.isEmpty()) {
            ids.addAll(vaiTroRepository.locQuanTriVienHoatDong(ketNoi));
        }
        baoCho(ids, true);
    }

    public void baoCuocHop(CuocHop cuocHop, Integer nguoiThaoTacId) {
        Set<Integer> ids = nguoiPhuTrach(cuocHop);
        ids.add(nguoiThaoTacId);
        suKien.publishEvent(new DongBoKhach.Hop(cuocHop.getCuocHopId()));
        for (ThanhVienCuocHop thanhVien : thanhVienRepository
                .findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHop.getCuocHopId())) {
            if ("CHO_PHAN_HOI".equals(thanhVien.getTrangThaiMoi())
                    || "DA_XAC_NHAN".equals(thanhVien.getTrangThaiMoi())) {
                ids.add(thanhVien.getId().getNguoiDungId());
            }
        }
        baoCho(ids, false);
    }

    NguoiDung[] nguoiQuanLyVanBan(CuocHop hop) {
        NguoiDung thuKy = yeuCauRepository
                .findFirstByCuocHop_CuocHopIdAndLoaiYeuCauAndTrangThaiOrderByYeuCauPheDuyetIdDesc(
                        hop.getCuocHopId(), LoaiYeuCau.KE_HOACH_CUOC_HOP, TrangThai.DA_DUYET)
                .map(YeuCauPheDuyet::getThuKyBanGiao)
                .orElse(hop.getThuKyCuocHop());
        return new NguoiDung[] {hop.getNguoiChuTri(), thuKy};
    }

    NguoiDung[] nguoiDocVanBan(CuocHop cuocHop) {
        ArrayList<NguoiDung> nguoiNhan = new ArrayList<>(layNguoiNhanConHieuLuc(cuocHop));
        nguoiNhan.add(cuocHop.getThuKyCuocHop());
        nguoiNhan.add(cuocHop.getNguoiChuTri());
        yeuCauRepository.findFirstByCuocHop_CuocHopIdAndLoaiYeuCauAndTrangThaiOrderByYeuCauPheDuyetIdDesc(
                        cuocHop.getCuocHopId(),
                        LoaiYeuCau.KE_HOACH_CUOC_HOP,
                        TrangThai.DA_DUYET)
                .ifPresent(yeuCau -> nguoiNhan.add(yeuCau.getThuKyBanGiao()));
        return nguoiNhan.toArray(NguoiDung[]::new);
    }

    /**
     * Người liên quan trực tiếp đến lịch. Bản nháp chưa công bố chỉ báo cho
     * người phụ trách; lịch đã công bố còn báo cho lời mời đang có hiệu lực.
     */
    Set<Integer> nguoiNhanCapNhatLich(CuocHop cuocHop, LichHop lich, boolean daCongBo) {
        Set<Integer> ids = nguoiPhuTrach(cuocHop);
        if (lich != null) {
            themId(ids, lich.getNguoiDeXuat());
            themId(ids, lich.getNguoiXacNhan());
        }
        List<YeuCauPheDuyet> cacLan = yeuCauRepository
                .findByCuocHop_CuocHopIdAndLoaiYeuCauOrderByThoiGianTrinhDescYeuCauPheDuyetIdDesc(
                        cuocHop.getCuocHopId(),
                        LoaiYeuCau.KE_HOACH_CUOC_HOP);
        if (!cacLan.isEmpty()) {
            YeuCauPheDuyet yeuCau = cacLan.getFirst();
            themId(ids, yeuCau.getNguoiTrinh());
            themId(ids, yeuCau.getNguoiDuyet());
            themId(ids, yeuCau.getThuKyTiepNhan());
            themId(ids, yeuCau.getThuKyBanGiao());
        }
        if (daCongBo) {
            for (ThanhVienCuocHop thanhVien : thanhVienRepository
                    .findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHop.getCuocHopId())) {
                if ("CHO_PHAN_HOI".equals(thanhVien.getTrangThaiMoi())
                        || "DA_XAC_NHAN".equals(thanhVien.getTrangThaiMoi())
                        || "CHU_TRI".equals(thanhVien.getVaiTroTaiCuocHop())
                        || "THU_KY".equals(thanhVien.getVaiTroTaiCuocHop())
                        || "THU_KY_CUOC_HOP".equals(thanhVien.getVaiTroTaiCuocHop())) {
                    ids.add(thanhVien.getId().getNguoiDungId());
                }
            }
        }
        return ids;
    }

    private Set<Integer> nguoiPhuTrach(CuocHop cuocHop) {
        Set<Integer> ids = new HashSet<>();
        themId(ids, cuocHop.getNguoiDeXuat());
        themId(ids, cuocHop.getNguoiChuTri());
        themId(ids, cuocHop.getThuKyCuocHop());
        for (ThanhVienCuocHop thuKy : thanhVienRepository
                .findByCuocHop_CuocHopIdAndVaiTroTaiCuocHop(cuocHop.getCuocHopId(),
                        "THU_KY")) {
            ids.add(thuKy.getId().getNguoiDungId());
        }
        return ids;
    }

    private void themId(Set<Integer> ids, NguoiDung nguoiDung) {
        if (nguoiDung != null) {
            ids.add(nguoiDung.getNguoiDungId());
        }
    }

    public record DuLieuThayDoi(Set<Integer> nguoiNhanIds, boolean laKeHoach) {
    }

    // Chỉ báo cho giao diện tải lại dữ liệu khi giao dịch đã lưu thành công.
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void guiTinHieu(DuLieuThayDoi thayDoi) {
        String tinHieu = thayDoi.laKeHoach() ? "KE_HOACH_CAP_NHAT" : "DU_LIEU_CAP_NHAT";
        for (Integer nguoiNhanId : thayDoi.nguoiNhanIds()) {
            try {
                kenhGui.convertAndSendToUser(nguoiNhanId.toString(), "/queue/cap-nhat", tinHieu);
            } catch (MessagingException ex) {
                log.warn("Không gửi được tín hiệu cập nhật cho tài khoản {}", nguoiNhanId, ex);
            }
        }
    }

    public void baoDanhMucPhongVaThietBiThayDoi() {
        baoCho(layIdDangKetNoi(), false);
    }

    public void baoDanhMucNhomThayDoi() {
        baoCho(layIdDangKetNoi(), false);
    }

    private List<Integer> layIdDangKetNoi() {
        List<Integer> ketQua = new ArrayList<>();
        for (SimpUser simpUser : nguoiDungDangKetNoi.getUsers()) {
            if (!simpUser.getName().matches("[0-9]+")) {
                continue;
            }
            Integer ma = Integer.valueOf(simpUser.getName());
            ketQua.add(ma);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private List<NguoiDung> layNguoiNhanConHieuLuc(CuocHop cuocHop) {
        List<NguoiDung> ketQua = new ArrayList<>();
        for (ThanhVienCuocHop thanhVien :
                thanhVienRepository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(
                        cuocHop.getCuocHopId())) {
            if ("DA_HUY".equals(thanhVien.getTrangThaiMoi())) {
                continue;
            }
            NguoiDung nguoiDung = thanhVien.getNguoiDung();
            ketQua.add(nguoiDung);
        }
        return Collections.unmodifiableList(ketQua);
    }
}
