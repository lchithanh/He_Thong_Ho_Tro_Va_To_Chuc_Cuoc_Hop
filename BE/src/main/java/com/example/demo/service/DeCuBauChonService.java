package com.example.demo.service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.BauChonResponses.DeCu;
import com.example.demo.dto.response.BauChonResponses.Nguoi;
import com.example.demo.model.BauChonModel.UngVienVong;
import com.example.demo.repository.DeCuBauChonRepository;
import com.example.demo.repository.NguoiDungRepository;
import com.example.demo.repository.UngVienBauRepository;

import lombok.RequiredArgsConstructor;

/** Quản lý người được quyền đề cử và chuyển các ứng viên đã duyệt sang bước lập vòng bầu. */
@Service
@RequiredArgsConstructor
public class DeCuBauChonService {
    private final DeCuBauChonRepository truyVanDeCuBauChon;
    private final UngVienBauRepository ungVienBauRepository;
    private final NguoiDungRepository nguoiDungRepository;

    boolean laCuTriDeCu(int bauId, int nguoiId) {
        return ungVienBauRepository.laCuTriDeCu(bauId, nguoiId);
    }

    List<DeCu> deCu(int bauId, int nguoiId, boolean chuTri) {
        return ungVienBauRepository.layDeCu(bauId, nguoiId, chuTri);
    }

    int taoUngVien(
            int bauId,
            Integer nguoiId,
            String ten,
            String donVi,
            String chucVu,
            String trangThai) {
        GeneratedKeyHolder key = new GeneratedKeyHolder();
        truyVanDeCuBauChon.taoUngVien(bauId, nguoiId, ten, donVi, chucVu, trangThai, key);
        return Objects.requireNonNull(key.getKey()).intValue();
    }

    List<UngVienVong> ungVienDaDuyet(int bauId) {
        return ungVienBauRepository.ungVienDaDuyet(bauId);
    }

    String sach(String value, boolean required) {
        String s = value == null ? "" : value.strip().replaceAll("\\s+", " ");
        if ((required && s.isBlank()) || s.length() > 255) {
            throw loi(HttpStatus.BAD_REQUEST, "Kiểm tra họ tên, đơn vị và chức vụ");
        }
        return s;
    }

    List<Nguoi> danhSachUngVien() {
        return nguoiDungRepository.layNguoiHoatDong();
    }

    List<Nguoi> chonUngVien(List<Integer> ids) {
        if (ids == null
                || ids.isEmpty()
                || coMaRong(ids)
                || new HashSet<>(ids).size() != ids.size()) {
            throw loi(HttpStatus.BAD_REQUEST, "Chọn danh sách ứng viên không trùng");
        }
        List<Nguoi> daChonTam = new ArrayList<>();
        for (Nguoi nguoi : danhSachUngVien()) {
            if (!(ids.contains(nguoi.nguoiDungId()))) {
                continue;
            }
            daChonTam.add(nguoi);
        }
        List<Nguoi> daChon = Collections.unmodifiableList(daChonTam);
        if (daChon.size() != ids.size()) {
            throw loi(HttpStatus.BAD_REQUEST, "Ứng viên phải là tài khoản hoạt động");
        }
        return daChon;
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }

    private boolean coMaRong(List<Integer> ids) {
        for (Integer ma : ids) {
            if (ma == null) {
                return true;
            }
        }
        return false;
    }
}
