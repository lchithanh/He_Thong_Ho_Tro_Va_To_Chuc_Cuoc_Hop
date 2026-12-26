package com.example.demo.service;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.BauChonResponses.PhieuCongKhai;
import com.example.demo.dto.response.BauChonResponses.ThongKeVong;
import com.example.demo.dto.response.BauChonResponses.UngVien;
import com.example.demo.repository.PhieuBauChonRepository;
import com.example.demo.repository.PhieuBauRepository;

import lombok.RequiredArgsConstructor;

/** Gán cử tri và ghi nhận lựa chọn theo chế độ công khai hoặc ẩn danh của cuộc bầu. */
@Service
@RequiredArgsConstructor
public class PhieuBauChonService {
    private final PhieuBauChonRepository truyVanPhieuBauChon;
    private final PhieuBauRepository phieuBauRepository;

    ThongKeVong thongKeVong(Integer vongId) {
        return truyVanPhieuBauChon.thongKeVong(vongId);
    }

    void ganCuTri(int vongId, List<Integer> cuTriIds) {
        for (Integer id : cuTriIds) {
            truyVanPhieuBauChon.ganCuTri(vongId, id);
        }
    }

    /** Ghi lựa chọn theo chế độ của cuộc bầu và kiểm tra quyền nhận phiếu kín. */
    @Transactional(propagation = Propagation.MANDATORY)
    public void luuPhieu(int vongId, int nguoiDungId, List<Integer> luaChon, String cheDo) {
        if ("AN_DANH".equals(cheDo)) {
            luuPhieuKin(vongId, nguoiDungId, luaChon);
            return;
        }
        if (!"CONG_KHAI".equals(cheDo) && !"LICH_SU".equals(cheDo)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Hình thức cuộc bầu không hợp lệ");
        }
        luuPhieuCongKhai(vongId, nguoiDungId, luaChon);
    }

    private void luuPhieuKin(int vongId, int nguoiDungId, List<Integer> luaChon) {
        // Biên nhận chỉ xác nhận đã gửi. Phiếu chứa mã ngẫu nhiên, không có khóa nối đến cử tri.
        int daNhan = truyVanPhieuBauChon.danhDauDaBoPhieuKin(vongId, nguoiDungId);
        // Chỉ tiếp tục khi thao tác ghi nhận quyền bỏ phiếu tác động đúng một dòng.
        if (daNhan != 1) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Đã gửi phiếu hoặc không thuộc danh sách cử tri");
        }
        String maPhieu = UUID.randomUUID().toString();
        truyVanPhieuBauChon.luuPhieuKin(vongId, maPhieu);
        for (Integer id : luaChon) {
            truyVanPhieuBauChon.luuLuaChonKin(vongId, maPhieu, id);
        }
    }

    private void luuPhieuCongKhai(int vongId, int nguoiDungId, List<Integer> luaChon) {
        String maPhieu = UUID.randomUUID().toString();
        truyVanPhieuBauChon.luuPhieuCongKhai(vongId, maPhieu, nguoiDungId);
        for (Integer id : luaChon) {
            truyVanPhieuBauChon.luuLuaChonCongKhai(vongId, maPhieu, nguoiDungId, id);
        }
    }

    boolean coQuyenBoPhieu(Integer vongId, Integer nguoiDungId) {
        return phieuBauRepository.coQuyenBoPhieu(vongId, nguoiDungId);
    }

    boolean daBoPhieu(Integer vongId, Integer nguoiDungId) {
        return phieuBauRepository.daBoPhieu(vongId, nguoiDungId);
    }

    List<UngVien> xepHang(int vongId) {
        return phieuBauRepository.xepHang(vongId);
    }

    boolean phieuKinNhatQuan(int vongId) {
        return truyVanPhieuBauChon.phieuKinNhatQuan(vongId);
    }

    List<PhieuCongKhai> phieuCongKhai(int vongId) {
        // Điều kiện chế độ/trạng thái cũng được áp dụng trong SQL để không lộ phiếu cũ/kín.
        return phieuBauRepository.phieuCongKhai(vongId);
    }

    void ghiKetQua(int vongId, UngVien ungVien, String ketQua) {
        truyVanPhieuBauChon.ghiKetQua(ungVien.soLuotChon(), ketQua, vongId, ungVien.ungVienId());
    }

}
