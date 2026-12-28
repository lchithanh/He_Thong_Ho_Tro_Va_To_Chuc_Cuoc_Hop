package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;

import com.example.demo.dto.request.BieuQuyetLaiRequests.YeuCau;
import com.example.demo.dto.request.TaoBieuQuyetRequest;
import com.example.demo.dto.response.BieuQuyetLaiResponses.Lan;
import com.example.demo.dto.response.ChiTietBieuQuyetResponse;
import com.example.demo.dto.response.KetQuaBieuQuyetResponse;
import com.example.demo.entity.*;
import com.example.demo.entity.BieuQuyet;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.NhatKyHeThong;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.*;
import com.example.demo.repository.NhatKyHeThongRepository;

import lombok.RequiredArgsConstructor;

/** Liên kết lần biểu quyết mới với phiên gốc để tra cứu được kết quả từng lần. */
@Service
@RequiredArgsConstructor
public class BieuQuyetLaiService {
    private static final String DOI_TUONG = "BIEU_QUYET_LAI";
    private static final JsonMapper JSON = JsonMapper.builder().build();
    private final BieuQuyetService bieuQuyet;
    private final NghiQuyetService nghiQuyet;
    private final CuocHopRepository cuocHop;
    private final BieuQuyetRepository repository;
    private final ThanhVienBieuQuyetRepository cuTri;
    private final ThanhVienCuocHopRepository thanhVien;
    private final NhatKyHeThongRepository nhatKy;
    private final NguoiDungHienTaiService nguoiDung;

    @Transactional(readOnly = true)
    public List<Lan> lichSu(Integer hopId, Integer actor) {
        nguoiDung.layTaiKhoanHoatDong(actor);
        CuocHop hop = cuocHop
                .findById(hopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        kiemTraChuTri(hop, actor);
        return danhSach(hopId);
    }

    /** Kiểm tra phiên gốc trong cùng cuộc họp trước khi tạo lần biểu quyết tiếp theo. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Integer tao(Integer hopId, Integer gocId, Integer actor, YeuCau request) {
        NguoiDung nd = nguoiDung.layTaiKhoanHoatDong(actor);
        CuocHop hop = cuocHop
                .findByIdForUpdate(hopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        kiemTraChuTri(hop, actor);
        // Chỉ cho phép biểu quyết lại trong cuộc họp đang diễn ra.
        if (!ThaoTacCuocHop.dangDienRa(hop)) {
            throw loi(HttpStatus.CONFLICT, "Cuộc họp không còn đang diễn ra");
        }
        if (request == null
                || request.thoiLuongPhut() == null
                || request.thoiLuongPhut() < 1
                || request.thoiLuongPhut() > 120
                || request.lyDo() == null
                || request.lyDo().isBlank()
                || request.lyDo().strip().length() > 500) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Nhập thời lượng 1–120 phút và lý do tối đa 500 ký tự");
        }
        BieuQuyet goc = repository
                .findByIdAndCuocHopIdForUpdate(gocId, hopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy biểu quyết gốc"));
        if (!List
                .of("TAN_THANH", "CHON_MOT")
                .contains(Objects.toString(goc.getPhuongThuc(), "TAN_THANH"))) {
            throw loi(HttpStatus.CONFLICT, "Kiểu biểu quyết cũ không được hỗ trợ khi tạo lại");
        }
        KetQuaBieuQuyetResponse ketQua = bieuQuyet.layKetQuaBieuQuyet(hopId, gocId, actor);
        if (!coTheBieuQuyetLai(ketQua, goc.getNghiQuyetId() != null)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Phiên đã có kết quả hợp lệ; không được biểu quyết lại nội dung cũ");
        }
        if (daCoPhienThayThe(hopId, gocId)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Phiên này đã có lần biểu quyết lại. Hãy xử lý phiên mới.");
        }
        if (goc.getNghiQuyetId() != null) {
            if (khongPhaiPhienMoiNhat(hopId, goc, gocId)) {
                throw loi(
                        HttpStatus.CONFLICT,
                        "Chỉ biểu quyết lại từ phiên mới nhất của nghị quyết");
            }
            nghiQuyet.chuanBiBieuQuyetLai(hopId, goc);
        }
        ChiTietBieuQuyetResponse chiTiet = bieuQuyet.layChiTietBieuQuyet(hopId, gocId, actor);
        HashSet<Integer> thanhVienHopLe = new HashSet<>(layIdThanhVien(hopId));
        List<Integer> idsTam = new ArrayList<>();
        for (Integer ma : cuTri.timNguoiDuocBieuQuyet(gocId)) {
            if (!thanhVienHopLe.contains(ma)) {
                continue;
            }
            idsTam.add(ma);
        }
        List<Integer> ids = Collections.unmodifiableList(idsTam);
        if (ids.isEmpty()) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Không còn cử tri của phiên gốc; cần xem lại thành phần tham dự");
        }
        Integer moi =
                bieuQuyet.taoBieuQuyetLai(
                        hopId,
                        new TaoBieuQuyetRequest(
                                goc.getTieuDe(),
                                goc.getNoiDung(),
                                goc.getCheDoBieuQuyet(),
                                goc.getTyLeThamGiaToiThieu(),
                                null,
                                null,
                                ids,
                                goc.getNghiQuyetId(),
                                goc.getPhuongThuc(),
                                layNoiDungLuaChon(chiTiet),
                                request.thoiLuongPhut(),
                                false,
                                goc.isChoPhepSuaPhieu()),
                        actor);
        NhatKyHeThong row = new NhatKyHeThong();
        row.setNguoiDung(nd);
        row.setDoiTuong(DOI_TUONG);
        row.setDoiTuongId(hopId);
        row.setHanhDong("BIEU_QUYET_LAI");
        row.setChiTiet(JSON
                                .writeValueAsString(
                                        new Lan(
                                                gocId,
                                                moi,
                                                request.lyDo().strip(),
                                                LocalDateTime.now().toString())));
        nhatKy.save(row);
        return moi;
    }

    static boolean coTheBieuQuyetLai(KetQuaBieuQuyetResponse k, boolean ganNghiQuyet) {
        if (!"DA_DONG".equals(k.trangThai())) {
            return false;
        }
        if (ganNghiQuyet) {
            return "KHONG_DU_DIEU_KIEN".equals(k.ketQuaNghiQuyet())
                    || "CHUA_DAT_DA_SO".equals(k.ketQuaNghiQuyet());
        }
        return !k.datTyLeThamGia()
                || k.hoaPhieu()
                || k.tongSoPhieu() == 0
                || k.luaChonThangId() == null;
    }

    private List<Lan> danhSach(Integer hopId) {
        return docLichSu(nhatKy, hopId);
    }

    static List<Lan> docLichSu(NhatKyHeThongRepository nhatKy, Integer hopId) {
        List<Lan> ketQua = new ArrayList<>();
        for (NhatKyHeThong nhatKyHeThong :
                nhatKy.findByDoiTuongAndDoiTuongIdOrderByNhatKyIdDesc(DOI_TUONG, hopId)) {
            Lan lan = JSON.readValue(nhatKyHeThong.getChiTiet(), Lan.class);
            ketQua.add(lan);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private void kiemTraChuTri(CuocHop hop, Integer actor) {
        if (!ThaoTacCuocHop.laNguoiChuTri(hop, actor)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ chủ trì được quản lý biểu quyết lại");
        }
    }

    private static ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }

    private boolean daCoPhienThayThe(Integer hopId, Integer gocId) {
        for (Lan lan : danhSach(hopId)) {
            if (gocId.equals(lan.phienGocId()) && repository.existsById(lan.phienMoiId())) {
                return true;
            }
        }
        return false;
    }

    private boolean khongPhaiPhienMoiNhat(Integer hopId, BieuQuyet goc, Integer gocId) {
        for (BieuQuyet bieuQuyet :
                repository.findByCuocHop_CuocHopIdOrderByBieuQuyetIdDesc(hopId)) {
            if (!Objects.equals(bieuQuyet.getNghiQuyetId(), goc.getNghiQuyetId())) {
                continue;
            }
            return !gocId.equals(bieuQuyet.getBieuQuyetId());
        }
        return true;
    }

    private List<Integer> layIdThanhVien(Integer hopId) {
        List<Integer> ketQua = new ArrayList<>();
        for (ThanhVienCuocHop thanhVien :
                thanhVien.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(hopId)) {
            Integer ma = thanhVien.getId().getNguoiDungId();
            ketQua.add(ma);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private List<String> layNoiDungLuaChon(ChiTietBieuQuyetResponse chiTiet) {
        List<String> ketQua = new ArrayList<>();
        for (ChiTietBieuQuyetResponse.LuaChonResponse luaChonResponse : chiTiet.luaChon()) {
            String giaTri = luaChonResponse.noiDung();
            ketQua.add(giaTri);
        }
        return Collections.unmodifiableList(ketQua);
    }
}
