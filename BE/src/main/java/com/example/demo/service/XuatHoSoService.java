package com.example.demo.service;

import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;
import com.example.demo.dto.request.XuatVanBanRequest;
import com.example.demo.dto.response.HoSoPhongHopResponses.HoSo;
import com.example.demo.dto.response.HoSoPhongHopResponses.VanBan;
import com.example.demo.dto.response.TepPhatHanhResponses.DanhSach;
import com.example.demo.dto.response.TepPhatHanhResponses.Tep;
import com.example.demo.entity.CuocHop;
import com.example.demo.repository.CuocHopRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** Tạo ZIP ở máy chủ sau khi kiểm tra quyền và phiên bản đang có hiệu lực. */
@Service
@RequiredArgsConstructor
public class XuatHoSoService {
    private final CuocHopRepository cuocHop;
    private final HoSoPhongHopService hoSoPhongHop;
    private final TepPhatHanhService tepPhatHanh;
    private final XuatVanBanService xuatVanBan;
    private final DiemDanhPhanPhoiService diemDanh;

    @Transactional
    public byte[] tai(int hopId, int nguoiDungId, String kieu) {
        // Dùng cùng khóa cuộc họp với thao tác cấp/thu hồi quyền phân phối.
        CuocHop hop = cuocHop.findByIdForUpdate(hopId).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp."));
        HoSo hoSo = hoSoPhongHop.xem(hopId, nguoiDungId);
        boolean quanLy = hoSo.duocQuanLyHoSo();

        if ("xlsx".equals(kieu)) {
            if (!quanLy) throw khongCoQuyen();
            return diemDanh.taoExcelQuanLy(hopId, hop.getTieuDe());
        }
        if (!"zip".equals(kieu) && !"van-ban".equals(kieu)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không hỗ trợ loại hồ sơ.");
        }
        if ("zip".equals(kieu) && !quanLy) throw khongCoQuyen();

        Map<String, byte[]> danhSach = new LinkedHashMap<>();
        themVanBan(danhSach, hopId, nguoiDungId, "bien-ban", hoSo.bienBan(), quanLy);
        themVanBan(danhSach, hopId, nguoiDungId, "ket-luan", hoSo.ketLuan(), quanLy);
        if (danhSach.isEmpty()) throw khongCoQuyen();
        if ("zip".equals(kieu)) {
            if (danhSach.size() != 2) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Cần đủ biên bản và kết luận còn hiệu lực.");
            }
            danhSach.put("DanhSachDiemDanh.xlsx", diemDanh.taoExcelQuanLy(hopId, hop.getTieuDe()));
        } else if (!quanLy) {
            danhSach.put("DanhSachDiemDanh.xlsx", diemDanh.taoExcel(hopId, hop.getTieuDe()));
        }
        return TepPhanPhoi.nen(danhSach);
    }

    private void themVanBan(Map<String, byte[]> danhSach, int hopId, int nguoiDungId,
            String loai, VanBan vb, boolean quanLy) {
        if (!ChiaSeHoSoService.hienHanh(vb)) return;
        if (!quanLy && !vb.hieuLuc().duocTaiZip()) return;

        int ban = vb.hieuLuc().phienBan();
        String ten = "bien-ban".equals(loai) ? "BienBan" : "KetLuan";
        DanhSach kho = tepPhatHanh.danhSach(hopId, loai, nguoiDungId);
        if (kho.phienBan() != ban) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Phiên bản đã thay đổi.");
        }
        for (Tep tep : kho.tep()) {
            if (tep.phienBan() == ban) {
                byte[] pdf = tepPhatHanh.tai(hopId, loai, nguoiDungId, ban);
                if (pdf.length < 5 || !"%PDF-".equals(new String(pdf, 0, 5, StandardCharsets.US_ASCII))) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Tệp PDF không hợp lệ.");
                }
                danhSach.put(ten + "-v" + ban + ".pdf", pdf);
                return;
            }
        }
        String noiDung = vb.hieuLuc().noiDung() != null ? vb.hieuLuc().noiDung() : vb.noiDung();
        if (noiDung == null || noiDung.isBlank()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Thiếu nội dung văn bản.");
        }
        String tenLoai = "bien-ban".equals(loai) ? "Biên bản cuộc họp" : "Kết luận cuộc họp";
        XuatVanBanRequest mau = new XuatVanBanRequest(tenLoai, vb.hieuLuc().tieuDe(),
                noiDung, "Đã phát hành · Phiên bản " + ban, null, null, null, null);
        danhSach.put(ten + "-BanSao-v" + ban + ".pdf", xuatVanBan.taoBanSao(mau, "pdf"));
    }

    private ResponseStatusException khongCoQuyen() {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền tải hồ sơ này.");
    }
}
