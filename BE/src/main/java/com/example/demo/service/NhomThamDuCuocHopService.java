package com.example.demo.service;

import java.util.List;
import java.util.Set;
import com.example.demo.dto.response.ChiTietKeHoachPheDuyetResponse.ThanhPhanHopNhom;
import com.example.demo.entity.CuocHop;
import org.springframework.stereotype.Service;

/**
 * Compatibility boundary for the former group workflow. V2 has no group tables.
 * Existing request/response shapes remain readable while ordinary meeting flows
 * use their existing department/leadership approval rules.
 */
@Service
public class NhomThamDuCuocHopService {
    static final String CHU_TICH_CHU_TRI = "CHU_TICH_CHU_TRI";
    record TuyenDuyet(Integer nhomId, String mucDichHop, Integer nguoiDuyetId,
            String thanhVienMoiThem, String emailKhachNgoai, Integer toTruongKhiGuiId) {}
    public record LanhDaoPhuTrach(Integer nguoiDungId, String hoTen, String chucVu, boolean chuTich) {}

    boolean laDeXuatTuNhom(Integer id) { return false; }
    TuyenDuyet layTuyenDuyet(Integer id) { return null; }
    ThanhPhanHopNhom layThanhPhanTrinh(Integer id) { return null; }
    Set<Integer> layThanhVienDaChon(Integer id) { return Set.of(); }
    boolean duocMoi(CuocHop hop, TuyenDuyet tuyen, Integer id) { return tuyen == null; }
    boolean duocMoiKhachNgoai(TuyenDuyet tuyen, String email) { return tuyen == null; }
    boolean duocMoiThem(TuyenDuyet tuyen, Integer id) { return false; }
    boolean canLanhDao(TuyenDuyet tuyen, boolean coKhachNgoai) { return false; }
    static boolean canChuTich(String mucDichHop) { return false; }
    List<LanhDaoPhuTrach> layLanhDaoDuyetNhom(Integer id, boolean canChuTich) { return List.of(); }
    List<Integer> layTruongPhongPhoiHop(Integer id, Integer phongId) { return List.of(); }
    void ganNguoiDuyetCuoi(Integer id, Integer nguoiId, String cap) {
        throw new IllegalStateException("Module nhóm đã ngừng sử dụng");
    }
}
