package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.LanCap;
import com.example.demo.dto.response.PhanPhoiHoSoResponses.TheoDoi;
import com.example.demo.entity.PhanPhoiHoSo;
import com.example.demo.repository.PhanPhoiHoSoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Đọc và ghi quyền phân phối từ bảng phan_phoi_ho_so. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class QuyenPhanPhoiService {
    private static final String DA_CAP = "DA_CAP";
    private static final String DA_THU_HOI = "DA_THU_HOI";
    private static final String HET_HIEU_LUC = "HET_HIEU_LUC";
    private final PhanPhoiHoSoRepository repository;

    private boolean daCap(PhanPhoiHoSo quyen) {
        return DA_CAP.equals(quyen.getTrangThai());
    }

    public Map<Integer, List<PhanPhoiHoSo>> theoCacCuocHop(List<Integer> ids) {
        Map<Integer, List<PhanPhoiHoSo>> ketQua = new LinkedHashMap<>();
        if (ids.isEmpty()) return ketQua;
        for (PhanPhoiHoSo quyen : repository.findByCuocHopIdInAndTrangThai(ids, DA_CAP)) {
            ketQua.computeIfAbsent(quyen.getCuocHopId(), id -> new java.util.ArrayList<>()).add(quyen);
        }
        return ketQua;
    }

    public Set<Integer> nguoiNhanNoiBo(int hopId, String loai, int ban) {
        Set<Integer> ids = new HashSet<>();
        if (ban <= 0) return ids;
        for (PhanPhoiHoSo quyen : repository.findByCuocHopIdAndLoaiVanBanAndPhienBan(hopId, loai, ban)) {
            if (daCap(quyen) && quyen.getNguoiDungId() != null) ids.add(quyen.getNguoiDungId());
        }
        return ids;
    }

    public boolean duocNhanKhach(int hopId, int khachId, String loai, int ban) {
        Optional<PhanPhoiHoSo> quyen = repository.findByCuocHopIdAndLoaiVanBanAndPhienBanAndKhachMoiCuocHopId(
                hopId, loai, ban, khachId);
        return quyen.isPresent() && daCap(quyen.get());
    }

    public boolean duocNhanNoiBo(int hopId, int nguoiDungId, String loai, int ban) {
        Optional<PhanPhoiHoSo> quyen = repository.findByCuocHopIdAndLoaiVanBanAndPhienBanAndNguoiDungId(
                hopId, loai, ban, nguoiDungId);
        return quyen.isPresent() && daCap(quyen.get());
    }

    public List<PhanPhoiHoSo> quyenCuaKhach(int hopId, int khachId) {
        return repository.findByCuocHopIdAndKhachMoiCuocHopIdAndTrangThai(hopId, khachId, DA_CAP);
    }

    public LichSuVanBanPhatHanh.HieuLuc banChoThanhVien(int hopId, String loai,
            LichSuVanBanPhatHanh.HieuLuc ban, Integer nguoiDungId) {
        if (ban == null || !"HIEN_HANH".equals(ban.trangThai())) return null;
        boolean duocTaiZip = nguoiDungId != null && duocNhanNoiBo(hopId, nguoiDungId, loai, ban.phienBan());
        return new LichSuVanBanPhatHanh.HieuLuc(ban.tieuDe(), ban.noiDung(), ban.trangThai(),
                ban.phienBan(), List.of(), duocTaiZip);
    }

    public TheoDoi theoDoi(int hopId, String loai, int ban) {
        Map<String, LanCap> daCap = new LinkedHashMap<>();
        Set<Integer> lanTruoc = new HashSet<>();
        if (ban <= 0) return new TheoDoi(daCap, lanTruoc);
        for (PhanPhoiHoSo quyen : repository.findByCuocHopIdAndLoaiVanBanAndPhienBan(hopId, loai, ban)) {
            if (!daCap(quyen)) continue;
            String ngay = quyen.getNgayCap() == null ? null : quyen.getNgayCap().toString();
            daCap.put(quyen.maNguoiNhan(), new LanCap(ngay, quyen.getTrangThaiEmail(), null));
        }
        int banTruoc = 0;
        for (PhanPhoiHoSo quyen : repository.findByCuocHopIdAndLoaiVanBanAndPhienBanLessThanOrderByPhienBanDesc(
                hopId, loai, ban)) {
            if (quyen.getNguoiDungId() == null || DA_THU_HOI.equals(quyen.getTrangThai())) continue;
            if (banTruoc == 0) banTruoc = quyen.getPhienBan();
            if (banTruoc != quyen.getPhienBan()) break;
            lanTruoc.add(quyen.getNguoiDungId());
        }
        return new TheoDoi(daCap, lanTruoc);
    }

    /** Chỉ gọi sau khi luồng nghiệp vụ đã khóa cuộc họp và xác thực người nhận, phiên bản. */
    @Transactional
    public void capNhat(int hopId, String loai, int ban, Integer noiBo, Integer khach,
            boolean thuHoi, String dot) {
        Optional<PhanPhoiHoSo> tim;
        if ((noiBo == null) == (khach == null)) throw new IllegalArgumentException("Chọn đúng một người nhận");
        if (noiBo != null) {
            tim = repository.findByCuocHopIdAndLoaiVanBanAndPhienBanAndNguoiDungId(hopId, loai, ban, noiBo);
        } else {
            tim = repository.findByCuocHopIdAndLoaiVanBanAndPhienBanAndKhachMoiCuocHopId(hopId, loai, ban, khach);
        }

        if (thuHoi) {
            if (tim.isEmpty() || !daCap(tim.get())) return;
            PhanPhoiHoSo quyen = tim.get();
            quyen.setTrangThai(DA_THU_HOI);
            quyen.setNgayThuHoi(LocalDateTime.now());
            if ("DANG_GUI".equals(quyen.getTrangThaiEmail())) quyen.setTrangThaiEmail("LOI");
            quyen.setDotGuiEmail(null);
            repository.save(quyen);
            return;
        }

        PhanPhoiHoSo quyen = tim.orElseGet(PhanPhoiHoSo::new);
        if (!daCap(quyen)) {
            quyen.setCuocHopId(hopId);
            quyen.setNguoiDungId(noiBo);
            quyen.setKhachMoiCuocHopId(khach);
            quyen.setLoaiVanBan(loai);
            quyen.setPhienBan(ban);
            quyen.setTrangThai(DA_CAP);
            quyen.setNgayCap(LocalDateTime.now());
            quyen.setNgayThuHoi(null);
            quyen.setTrangThaiEmail("KHONG_GUI");
            quyen.setDotGuiEmail(null);
        }
        if (dot != null) {
            quyen.setTrangThaiEmail("DANG_GUI");
            quyen.setDotGuiEmail(dot);
        }
        repository.save(quyen);
    }

    @Transactional
    public void ghiEmail(int hopId, String dot, Map<String, Boolean> ketQua) {
        if (dot == null || ketQua.isEmpty()) return;
        for (PhanPhoiHoSo quyen : repository.findByCuocHopIdAndDotGuiEmail(hopId, dot)) {
            if (!daCap(quyen) || !ketQua.containsKey(quyen.maNguoiNhan())) continue;
            quyen.setTrangThaiEmail(Boolean.TRUE.equals(ketQua.get(quyen.maNguoiNhan())) ? "DA_GUI" : "LOI");
            quyen.setDotGuiEmail(null);
            repository.save(quyen);
        }
    }

    @Transactional
    public void hetHieuLuc(int hopId, String loai, int ban) {
        for (PhanPhoiHoSo quyen : repository.findByCuocHopIdAndLoaiVanBanAndPhienBan(hopId, loai, ban)) {
            if (!daCap(quyen)) continue;
            quyen.setTrangThai(HET_HIEU_LUC);
            if ("DANG_GUI".equals(quyen.getTrangThaiEmail())) quyen.setTrangThaiEmail("LOI");
            quyen.setDotGuiEmail(null);
            repository.save(quyen);
        }
    }
}
