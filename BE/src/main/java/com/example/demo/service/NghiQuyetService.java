package com.example.demo.service;

import java.io.InputStream;
import java.nio.file.Path;
import java.util.List;
import java.util.Locale;
import java.util.Objects;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.NghiQuyetRequests.NoiDung;
import com.example.demo.dto.response.LuuTaiLieuCuocHopResponses;
import com.example.demo.dto.response.NghiQuyetResponses.CuocHopCoNghiQuyet;
import com.example.demo.dto.response.NghiQuyetResponses.Muc;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.TaiLieuCuocHop;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.NghiQuyetRepository;
import com.example.demo.repository.TaiLieuCuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import com.example.demo.repository.XuLyNghiQuyetRepository;

import lombok.RequiredArgsConstructor;

/** Cung cấp nghị quyết, tệp liên quan và nội dung công bố cho người tham dự. */
@Service
@RequiredArgsConstructor
public class NghiQuyetService {
    @Value("${app.upload.nghi-quyet-dir:uploads/nghi-quyet}")
    private String thuMucNghiQuyet;
    private final NghiQuyetRepository truyVanNghiQuyet;
    private final XuLyNghiQuyetRepository xuLyNghiQuyetRepository;
    private final PhanCongXuLyKeHoachService phanCong;
    private final LuuTaiLieuCuocHopService luuTaiLieu;
    private final TaiLieuCuocHopRepository taiLieuRepository;
    private final CuocHopRepository cuocHopRepository;
    private final ThanhVienCuocHopRepository thanhVienRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final CapNhatHoSoRealtime realtime;
    private final ThongBaoService thongBao;

    @Transactional(readOnly = true)
    public List<CuocHopCoNghiQuyet> cuaToi(Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        return xuLyNghiQuyetRepository.layCuocHop(nguoiDungId);
    }

    @Transactional(readOnly = true)
    public List<Muc> xem(Integer cuocHopId, Integer nguoiDungId) {
        CuocHop cuocHop = xemCuocHop(cuocHopId, nguoiDungId);
        return xuLyNghiQuyetRepository.layDanhSach(cuocHopId, duocQuanLy(cuocHop, nguoiDungId));
    }

    private CuocHop xemCuocHop(Integer cuocHopId, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop hop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (!duocQuanLy(hop, nguoiDungId) && khongCoQuyenThanhVien(cuocHopId, nguoiDungId)) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn chưa có quyền xem nghị quyết của cuộc họp");
        }
        return hop;
    }

    private boolean duocQuanLy(CuocHop cuocHop, Integer nguoiDungId) {
        return ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId)
                || phanCong.laThuKyToChuc(cuocHop, nguoiDungId);
    }

    @Transactional(readOnly = true)
    public LuuTaiLieuCuocHopResponses.TepTaiLieu taiTep(
            Integer cuocHopId,
            Integer id,
            Integer nguoiDungId) {
        CuocHop hop = xemCuocHop(cuocHopId, nguoiDungId);
        Muc muc = tim(cuocHopId, id);
        if (muc.ngayCongBo() == null && !duocQuanLy(hop, nguoiDungId)) {
            throw loi(HttpStatus.NOT_FOUND, "Nghị quyết chưa được công bố");
        }
        return docTep(cuocHopId, muc.taiLieuId());
    }

    LuuTaiLieuCuocHopResponses.TepTaiLieu docTep(Integer cuocHopId, Integer taiLieuId) {
        if (taiLieuId == null) {
            throw loi(HttpStatus.NOT_FOUND, "Nghị quyết chưa có tệp");
        }
        TaiLieuCuocHop taiLieu = timTepNghiQuyet(taiLieuId, cuocHopId);
        return luuTaiLieu.docTep(taiLieu, Path.of(thuMucNghiQuyet).toAbsolutePath().normalize());
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void congBo(Integer cuocHopId, Integer id, Integer nguoiDungId) {
        CuocHop hop = khoaHop(cuocHopId, nguoiDungId);
        Muc muc = tim(cuocHopId, id);
        if (!"NHAP".equals(muc.trangThai())
                || muc.ngayCongBo() != null
                || muc.taiLieuId() == null) {
            throw loi(HttpStatus.CONFLICT, "Chỉ công bố nghị quyết nháp đã có tệp");
        }
        xuLyNghiQuyetRepository.congBo(id);
        thongBao.gui(hop,
                        nguoiDungId,
                        "NGHI_QUYET_CONG_BO",
                        "Đã công bố nghị quyết",
                        muc.tieuDe(),
                        realtime.nguoiDocVanBan(hop));
        realtime.baoCuocHop(hop, nguoiDungId);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Integer tao(Integer cuocHopId, Integer nguoiDungId, NoiDung request, MultipartFile tep) {
        CuocHop cuocHop = khoaHop(cuocHopId, nguoiDungId);
        kiemTraNoiDung(request);
        Integer chaId = request.nghiQuyetChaId();
        int cap = chaId == null ? 1 : tim(cuocHopId, chaId).cap() + 1;
        if (cap > 4) {
            throw loi(HttpStatus.BAD_REQUEST, "Chỉ hỗ trợ đến cấp nghị quyết chắt");
        }
        Integer taiLieuId = luuTep(cuocHop, nguoiDungId, tep);
        GeneratedKeyHolder khoa = new GeneratedKeyHolder();
        truyVanNghiQuyet.tao(cuocHopId, chaId, cap, request.tieuDe().strip(), taiLieuId, khoa);
        realtime.baoCuocHop(cuocHop, nguoiDungId);
        return Objects.requireNonNull(khoa.getKey()).intValue();
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void sua(
            Integer cuocHopId,
            Integer id,
            Integer nguoiDungId,
            NoiDung request,
            MultipartFile tep) {
        CuocHop cuocHop = khoaHop(cuocHopId, nguoiDungId);
        kiemTraNoiDung(request);
        Muc muc = tim(cuocHopId, id);
        boolean coTheSua = ("NHAP".equals(muc.trangThai()) && muc.ngayCongBo() == null)
                || "YEU_CAU_CHINH_SUA".equals(muc.trangThai());
        if (!coTheSua || !Objects.equals(request.nghiQuyetChaId(), muc.nghiQuyetChaId())) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ sửa bản nháp chưa công bố hoặc nghị quyết được yêu cầu chỉnh sửa");
        }
        Integer taiLieuId = tep == null || tep.isEmpty()
                ? muc.taiLieuId()
                : luuTep(cuocHop, nguoiDungId, tep);
        if (taiLieuId == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Chọn tệp nghị quyết PDF");
        }
        xuLyNghiQuyetRepository.capNhat(request.tieuDe().strip(), taiLieuId, id);
        realtime.baoCuocHop(cuocHop, nguoiDungId);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void xoa(Integer cuocHopId, Integer id, Integer nguoiDungId) {
        CuocHop cuocHop = khoaHop(cuocHopId, nguoiDungId);
        Muc muc = tim(cuocHopId, id);
        if (!"NHAP".equals(muc.trangThai()) || muc.ngayCongBo() != null) {
            throw loi(HttpStatus.CONFLICT, "Chỉ xóa nghị quyết nháp chưa công bố");
        }
        if (!muc.coTheXoa()) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Không thể xóa nghị quyết có mục cấp dưới hoặc lịch sử biểu quyết");
        }
        xuLyNghiQuyetRepository.xoa(cuocHopId, id);
        realtime.baoCuocHop(cuocHop, nguoiDungId);
    }

    void goGanBieuQuyetNhap(Integer cuocHopId, Integer id) {
        huyBanNhapBieuQuyet(cuocHopId, id, null);
    }

    void huyBanNhapBieuQuyet(Integer cuocHopId, Integer id, String ketQuaGoc) {
        String trangThai = "CHUA_DAT_DA_SO".equals(ketQuaGoc) ? "CHUA_DAT_DA_SO" : "NHAP";
        xuLyNghiQuyetRepository.datTrangThaiTheoCuocHop(trangThai, cuocHopId, id);
    }

    void chuanBiBieuQuyetLai(Integer cuocHopId, com.example.demo.entity.BieuQuyet bieuQuyet) {
        Muc muc = tim(cuocHopId, bieuQuyet.getNghiQuyetId());
        if (muc.ngayCongBo() == null
                || !Objects.equals(muc.taiLieuId(), bieuQuyet.getTaiLieuNghiQuyetId())
                || !Objects.equals(muc.tieuDe(), bieuQuyet.getTieuDe())
                || !Objects.equals(muc.noiDung(), bieuQuyet.getNoiDung())) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Nghị quyết đã thay đổi; cần tạo biểu quyết cho nội dung mới");
        }
        String can;
        if ("KHONG_DU_DIEU_KIEN".equals(bieuQuyet.getKetQuaNghiQuyet())) {
            can = "NHAP";
        } else {
            can = "CHUA_DAT_DA_SO";
        }
        if (!can.equals(muc.trangThai())) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Nghị quyết không còn ở trạng thái cho phép biểu quyết lại");
        }
        if ("CHUA_DAT_DA_SO".equals(can)) {
            capNhatTrangThai(muc.nghiQuyetId(), "NHAP");
        }
    }

    String chotBieuQuyetPhuongAn(Integer id, boolean datDaSo) {
        String ketQua = datDaSo ? "THONG_QUA" : "CHUA_DAT_DA_SO";
        capNhatTrangThai(id, ketQua);
        return ketQua;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void yeuCauSua(Integer cuocHopId, Integer id, Integer nguoiDungId, String lyDo) {
        CuocHop cuocHop = khoaHop(cuocHopId, nguoiDungId);
        Muc muc = tim(cuocHopId, id);
        if (!List.of("KHONG_THONG_QUA", "CHUA_DAT_DA_SO").contains(muc.trangThai())) {
            throw loi(HttpStatus.CONFLICT, "Chỉ yêu cầu sửa nghị quyết chưa được thông qua");
        }
        if (lyDo == null || lyDo.isBlank() || lyDo.strip().length() > 500) {
            throw loi(HttpStatus.BAD_REQUEST, "Nhập lý do chỉnh sửa tối đa 500 ký tự");
        }
        xuLyNghiQuyetRepository.yeuCauChinhSua(lyDo.strip(), id);
        realtime.baoCuocHop(cuocHop, nguoiDungId);
    }

    // Bên gọi giữ khóa cuộc họp để nghị quyết và phiên biểu quyết được ghi cùng giao dịch.
    Muc ganVaoBieuQuyet(Integer cuocHopId, Integer id) {
        Muc muc = tim(cuocHopId, id);
        int daGan = xuLyNghiQuyetRepository.ganBieuQuyet(id, cuocHopId);
        if (daGan != 1) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Cần công bố tệp nghị quyết trước khi tạo phiên biểu quyết");
        }
        return muc;
    }

    String chotBieuQuyet(Integer id, long soDongY, long soKhongDongY, long coQuyenBoPhieu) {
        String ketQua;
        if (soDongY > coQuyenBoPhieu / 2) {
            ketQua = "THONG_QUA";
        } else if (soKhongDongY > coQuyenBoPhieu / 2) {
                ketQua = "KHONG_THONG_QUA";
            } else {
                ketQua = "CHUA_DAT_DA_SO";
            }
        capNhatTrangThai(id, ketQua);
        return ketQua;
    }

    private Muc tim(Integer cuocHopId, Integer id) {
        return xuLyNghiQuyetRepository
                .tim(cuocHopId, id)
                .orElseThrow(
                        () -> loi(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy nghị quyết trong cuộc họp"));
    }

    private void capNhatTrangThai(Integer id, String trangThai) {
        xuLyNghiQuyetRepository.capNhatTrangThai(trangThai, id);
    }

    private CuocHop khoaHop(Integer cuocHopId, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop hop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (!duocQuanLy(hop, nguoiDungId)) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Chỉ chủ trì hoặc thư ký tổ chức được quản lý nghị quyết");
        }
        if (!ThaoTacCuocHop.coTheLapLich(hop) && !ThaoTacCuocHop.dangDienRa(hop)) {
            throw loi(HttpStatus.CONFLICT, "Cần cuộc họp đã duyệt hoặc đang diễn ra");
        }
        return hop;
    }

    private Integer luuTep(CuocHop cuocHop, Integer nguoiDungId, MultipartFile tep) {
        String ten = tep == null ? null : tep.getOriginalFilename();
        if (ten == null || !ten.toLowerCase(Locale.ROOT).endsWith(".pdf") || tep.isEmpty()) {
            throw loi(HttpStatus.BAD_REQUEST, "Chọn tệp nghị quyết PDF");
        }
        try (InputStream input = tep.getInputStream()) {
            if (!"%PDF-"
                    .equals(
                            new String(
                                    input.readNBytes(5),
                                    java.nio.charset.StandardCharsets.US_ASCII))) {
                throw loi(HttpStatus.BAD_REQUEST, "Tệp nghị quyết phải là PDF hợp lệ");
            }
        } catch (java.io.IOException ex) {
            throw loi(HttpStatus.BAD_REQUEST, "Không thể đọc tệp nghị quyết");
        }
        return luuTaiLieu
                .luuTaiLieu(cuocHop,
                        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId),
                        tep,
                        "NGHI_QUYET",
                        Path.of(thuMucNghiQuyet).toAbsolutePath().normalize());
    }

    private void kiemTraNoiDung(NoiDung request) {
        if (request.tieuDe() == null
                || request.tieuDe().isBlank()
                || request.tieuDe().strip().length() > 255) {
            throw loi(HttpStatus.BAD_REQUEST, "Nhập tiêu đề tối đa 255 ký tự");
        }
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }

    private boolean khongCoQuyenThanhVien(Integer cuocHopId, Integer nguoiDungId) {
        for (ThanhVienCuocHop thanhVien :
                thanhVienRepository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHopId)) {
            if (nguoiDungId.equals(thanhVien.getId().getNguoiDungId())
                    && ("CO_MAT".equals(thanhVien.getTrangThaiThamDu())
                            || "CHO_PHAN_HOI".equals(thanhVien.getTrangThaiMoi())
                            || "DA_XAC_NHAN".equals(thanhVien.getTrangThaiMoi()))) {
                return false;
            }
        }
        return true;
    }

    private TaiLieuCuocHop timTepNghiQuyet(Integer taiLieuId, Integer cuocHopId) {
        TaiLieuCuocHop taiLieu = taiLieuRepository.findById(taiLieuId).orElse(null);
        if (taiLieu == null
                || !cuocHopId.equals(taiLieu.getCuocHop().getCuocHopId())
                || !"NGHI_QUYET".equals(taiLieu.getLoaiTaiLieu())) {
            throw loi(HttpStatus.NOT_FOUND, "Không tìm thấy tệp nghị quyết");
        }
        return taiLieu;
    }
}
