package com.example.demo.service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;
import java.util.zip.ZipFile;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.TaiLieuKeHoachResponse;
import com.example.demo.dto.response.TaiLieuKeHoachResponses.TepTaiXuong;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.TaiLieuCuocHop;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.entity.YeuCauPheDuyetTaiLieu;
import com.example.demo.entity.YeuCauPheDuyetTaiLieuId;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.TaiLieuCuocHopRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;
import com.example.demo.repository.YeuCauPheDuyetTaiLieuRepository;

import lombok.RequiredArgsConstructor;

/** Tách tài liệu đang soạn khỏi bộ tài liệu của từng lần trình và bản đã duyệt. */
@Service
@RequiredArgsConstructor
public class TaiLieuKeHoachService {
    private static final String LOAI_KE_HOACH = "KE_HOACH_CUOC_HOP";
    private static final long TOI_DA = 10L * 1024 * 1024;
    private static final int SO_TEP_TOI_DA_MOI_LAN_TRINH = 20;
    private static final int SO_BYTE_KIEM_TRA_PDF = 1024;
    private static final Pattern DAU_TEP_PDF = Pattern
            .compile(
                    "(?:\\xEF\\xBB\\xBF)?[ \\t\\r\\n\\f]*%PDF-[0-9]\\.[0-9](?=[\\r\\n])");
    private static final Set<String> DINH_DANG = Set.of("pdf", "doc", "docx", "xls", "xlsx");
    private final CapNhatHoSoRealtime capNhatRealtime;
    private final CuocHopRepository cuocHopRepository;
    private final TaiLieuCuocHopRepository taiLieuCuocHopRepository;
    private final YeuCauPheDuyetRepository yeuCauPheDuyetRepository;
    private final YeuCauPheDuyetTaiLieuRepository yeuCauPheDuyetTaiLieuRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final PhanQuyenCuocHopService phanQuyenCuocHopService;
    private final PhanCongXuLyKeHoachService phanCongXuLyKeHoachService;
    private final QuanLyDuongDanTepService duongDanTep;

    @Value("${app.upload.ke-hoach-dir:uploads/ke-hoach-cuoc-hop}")
    private String thuMucUpload;

    @Transactional
    public Integer taiLen(Integer cuocHopId, Integer nguoiId, MultipartFile file) {
        NguoiDung nguoi = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiId);
        CuocHop cuocHop = timCuocHop(cuocHopId, true);
        kiemTraQuyenSua(cuocHop, nguoiId);
        if (file == null || file.isEmpty()) {
            throw loi(HttpStatus.BAD_REQUEST, "Vui lòng chọn tệp");
        }
        if (file.getSize() > TOI_DA) {
            throw loi(HttpStatus.PAYLOAD_TOO_LARGE, "Tệp không được vượt quá 10 MB");
        }
        String ten = tenAnToan(file.getOriginalFilename());
        String duoi;
        if (ten.contains(".")) {
            duoi = ten.substring(ten.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        } else {
            duoi = "";
        }
        if (!DINH_DANG.contains(duoi)) {
            throw loi(HttpStatus.BAD_REQUEST, "Chỉ hỗ trợ PDF, Word và Excel");
        }
        Path daTao = null;
        try {
            Path root = thuMuc();
            Files.createDirectories(root);
            // Tạo tên mới, không ghi đè tệp đã có.
            Path fileMoi = Files.createTempFile(root, UUID.randomUUID().toString(), "." + duoi);
            daTao = fileMoi;
            TransactionSynchronizationManager
                    .registerSynchronization(new TransactionSynchronization() {
                        @Override
                        public void afterCompletion(int status) {
                            if (status == STATUS_ROLLED_BACK) {
                                donTep(fileMoi);
                            }
                        }
                    });
            try (InputStream in = file.getInputStream()) {
                // Chỉ ghi đè tệp rỗng vừa được tạo riêng bởi thao tác này.
                Files.copy(in, fileMoi, StandardCopyOption.REPLACE_EXISTING);
            }
            if (Files.size(fileMoi) > TOI_DA) {
                throw loi(HttpStatus.PAYLOAD_TOO_LARGE, "Tệp vượt quá 10 MB");
            }
            kiemTraDinhDangThucTe(fileMoi, duoi);
            TaiLieuCuocHop taiLieuCuocHop = new TaiLieuCuocHop();
            taiLieuCuocHop.setCuocHop(cuocHop);
            taiLieuCuocHop.setNguoiTaiLen(nguoi);
            taiLieuCuocHop.setTenTaiLieu(ten);
            taiLieuCuocHop.setTenFileGoc(ten);
            taiLieuCuocHop.setLoaiTaiLieu(LOAI_KE_HOACH);
            taiLieuCuocHop.setDuongDanFile(duongDanTep.taoDuongDanLuu(root, fileMoi));
            taiLieuCuocHop.setDinhDangFile(duoi);
            taiLieuCuocHop.setDungLuongByte(Files.size(fileMoi));
            taiLieuCuocHop.setTrangThaiXuLy("CHUA_XU_LY");
            Integer taiLieuId = taiLieuCuocHopRepository.saveAndFlush(taiLieuCuocHop).getTaiLieuId();
            capNhatRealtime.baoCho(nguoiId);
            return taiLieuId;
        } catch (ResponseStatusException ex) {
            donTep(daTao);
            throw ex;
        } catch (IOException | RuntimeException ex) {
            donTep(daTao);
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Không thể lưu tài liệu kế hoạch",
                    ex);
        }
    }

    @Transactional(readOnly = true)
    public List<TaiLieuKeHoachResponse> layDanhSachSoanThao(Integer cuocHopId, Integer nguoiId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiId);
        CuocHop cuocHop = timCuocHop(cuocHopId, false);
        kiemTraQuyenXemSoanThao(cuocHop, nguoiId);
        Set<Integer> daTrinh = Set
                .copyOf(
                        yeuCauPheDuyetTaiLieuRepository.timIdTaiLieuDaTrinh(cuocHopId));
        List<TaiLieuKeHoachResponse> ketQua = new ArrayList<>();
        for (TaiLieuCuocHop taiLieuCuocHop : taiLieuCuocHopRepository.findByCuocHop_CuocHopId(cuocHopId)) {
            if (!(LOAI_KE_HOACH.equals(taiLieuCuocHop.getLoaiTaiLieu()))) {
                continue;
            }
            ketQua.add(response(taiLieuCuocHop, daTrinh.contains(taiLieuCuocHop.getTaiLieuId())));
        }
        return Collections.unmodifiableList(ketQua);
    }

    @Transactional(readOnly = true)
    public List<TaiLieuKeHoachResponse> layTheoLanTrinh(Integer yeuCauId, Integer nguoiId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiId);
        YeuCauPheDuyet yeuCauPheDuyet = timYeuCau(yeuCauId);
        kiemTraQuyenXemLanTrinh(yeuCauPheDuyet, nguoiId);
        return layTepTheoLanTrinh(yeuCauId, yeuCauPheDuyet);
    }

    // Hồ sơ phòng họp đã kiểm tra quyền tham dự trước khi đọc bản được duyệt.
    List<TaiLieuCuocHop> taiLieuDaDuyetCuaPhongHop(Integer cuocHopId) {
        YeuCauPheDuyet yeuCauPheDuyet =
                yeuCauPheDuyetRepository
                        .findFirstByCuocHop_CuocHopIdAndLoaiYeuCauAndTrangThaiOrderByYeuCauPheDuyetIdDesc(
                                cuocHopId,
                                LoaiYeuCau.KE_HOACH_CUOC_HOP,
                                YeuCauPheDuyet.TrangThai.DA_DUYET)
                        .orElse(null);
        if (yeuCauPheDuyet == null) {
            return List.of();
        }
        return timTaiLieuTheoId(yeuCauPheDuyet, cuocHopId);
    }

    TepTaiXuong docTepDaDuyetCuaPhongHop(Integer cuocHopId, Integer taiLieuId) {
        for (TaiLieuCuocHop taiLieu : taiLieuDaDuyetCuaPhongHop(cuocHopId)) {
            if (!taiLieuId.equals(taiLieu.getTaiLieuId())) {
                continue;
            }
            TepTaiXuong tepTaiXuong = this.docTep(taiLieu);
            if (tepTaiXuong == null) {
                throw loi(HttpStatus.NOT_FOUND, "Tệp không thuộc kế hoạch đã duyệt của cuộc họp");
            }
            return tepTaiXuong;
        }
        throw loi(HttpStatus.NOT_FOUND, "Tệp không thuộc kế hoạch đã duyệt của cuộc họp");
    }

    @Transactional(readOnly = true)
    public TepTaiXuong taiXuongSoanThao(Integer cuocHopId, Integer taiLieuId, Integer nguoiId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiId);
        kiemTraQuyenXemSoanThao(timCuocHop(cuocHopId, false), nguoiId);
        return docTep(timTaiLieu(cuocHopId, taiLieuId));
    }

    @Transactional(readOnly = true)
    public TepTaiXuong taiXuongTheoLanTrinh(Integer yeuCauId, Integer taiLieuId, Integer nguoiId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiId);
        YeuCauPheDuyet yeuCauPheDuyet = timYeuCau(yeuCauId);
        kiemTraQuyenXemLanTrinh(yeuCauPheDuyet, nguoiId);
        if (taiLieuId == null
                || !yeuCauPheDuyetTaiLieuRepository
                        .existsById(
                                new YeuCauPheDuyetTaiLieuId(yeuCauId, taiLieuId))) {
            throw loi(HttpStatus.NOT_FOUND, "Tài liệu không thuộc lần trình này");
        }
        return docTep(timTaiLieu(yeuCauPheDuyet.getCuocHop().getCuocHopId(), taiLieuId));
    }

    @Transactional
    public void xoa(Integer cuocHopId, Integer taiLieuId, Integer nguoiId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiId);
        CuocHop cuocHop = timCuocHop(cuocHopId, true);
        kiemTraQuyenSua(cuocHop, nguoiId);
        TaiLieuCuocHop taiLieuCuocHop = timTaiLieu(cuocHopId, taiLieuId);
        if (yeuCauPheDuyetTaiLieuRepository.existsById_TaiLieuId(taiLieuId)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Tài liệu đã trình phải được giữ nguyên; hãy tải bản mới để chỉnh sửa");
        }
        Path file = duongDanTrongThuMuc(taiLieuCuocHop, false);
        taiLieuCuocHopRepository.delete(taiLieuCuocHop);
        taiLieuCuocHopRepository.flush();
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                donTep(file);
            }
        });
        capNhatRealtime.baoCho(nguoiId);
    }

    /** Caller QuyTrinhKeHoachService đã khóa cuộc họp; không mở transaction độc lập. */
    @Transactional(propagation = Propagation.MANDATORY)
    public List<TaiLieuCuocHop> kiemTraTruocKhiTrinh(
            CuocHop ch,
            Integer nguoiId,
            List<Integer> ids) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiId);
        kiemTraQuyenSua(ch, nguoiId);
        if (ids == null || ids.isEmpty()) {
            return List.of();
        }
        if (ids.size() > SO_TEP_TOI_DA_MOI_LAN_TRINH) {
            throw loi(HttpStatus.BAD_REQUEST, "Mỗi lần trình tối đa 20 tài liệu");
        }
        LinkedHashSet<Integer> duyNhat = new LinkedHashSet<>(ids);
        if (duyNhat.size() != ids.size() || duyNhat.contains(null)) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Danh sách tài liệu không được trùng ID hoặc chứa null");
        }
        List<TaiLieuCuocHop> ketQua = new ArrayList<>();
        for (Integer id : duyNhat) {
            TaiLieuCuocHop taiLieuCuocHop = timTaiLieu(ch.getCuocHopId(), id);
            Path path = duongDanTrongThuMuc(taiLieuCuocHop, true);
            try {
                if (Files.size(path) > TOI_DA) {
                    throw loi(HttpStatus.PAYLOAD_TOO_LARGE, "Tài liệu đính kèm vượt quá 10 MB");
                }
            } catch (IOException ex) {
                throw new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "Không thể kiểm tra tài liệu",
                        ex);
            }
            ketQua.add(taiLieuCuocHop);
        }
        return ketQua;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void ganVaoLanTrinh(
            YeuCauPheDuyet yc,
            List<TaiLieuCuocHop> taiLieu) {

        Integer cuocHopId = yc.getCuocHop().getCuocHopId();
        List<YeuCauPheDuyetTaiLieu> danhSachLienKet = new ArrayList<>();

        for (TaiLieuCuocHop taiLieuCuocHop : taiLieu) {
            if (!cuocHopId.equals(taiLieuCuocHop.getCuocHop().getCuocHopId())) {
                throw loi(
                        HttpStatus.BAD_REQUEST,
                        "Tài liệu không thuộc cuộc họp được trình");
            }

            YeuCauPheDuyetTaiLieu lienKet = new YeuCauPheDuyetTaiLieu();
            lienKet.setId(
                            new YeuCauPheDuyetTaiLieuId(
                                    yc.getYeuCauPheDuyetId(),
                                    taiLieuCuocHop.getTaiLieuId()));
            lienKet.setYeuCauPheDuyet(yc);
            lienKet.setTaiLieu(taiLieuCuocHop);
            danhSachLienKet.add(lienKet);
        }

        if (!danhSachLienKet.isEmpty()) {
            yeuCauPheDuyetTaiLieuRepository.saveAllAndFlush(danhSachLienKet);
        }
    }

    public List<Integer> layIdTepLanTrinh(YeuCauPheDuyet lanTrinh) {
        return yeuCauPheDuyetTaiLieuRepository
                .timIdTaiLieuTheoLanTrinh(lanTrinh.getYeuCauPheDuyetId());
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void saoChepTepLanTrinh(YeuCauPheDuyet lanTrinhCu, YeuCauPheDuyet lanTrinhMoi) {
        List<TaiLieuCuocHop> taiLieuTam = new ArrayList<>();
        for (Integer ma : yeuCauPheDuyetTaiLieuRepository
                .timIdTaiLieuTheoLanTrinh(lanTrinhCu.getYeuCauPheDuyetId())) {
            taiLieuTam.add(timTaiLieu(lanTrinhCu.getCuocHop().getCuocHopId(), ma));
        }
        List<TaiLieuCuocHop> taiLieu = Collections.unmodifiableList(taiLieuTam);
        ganVaoLanTrinh(lanTrinhMoi, taiLieu);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void kiemTraTepCuaLanTrinh(YeuCauPheDuyet yc) {
        Integer cuocHopId = yc.getCuocHop().getCuocHopId();
        List<Integer> ids = yeuCauPheDuyetTaiLieuRepository
                .timIdTaiLieuTheoLanTrinh(yc.getYeuCauPheDuyetId());

        for (Integer id : ids) {
            duongDanTrongThuMuc(timTaiLieu(cuocHopId, id), true);
        }
    }

    private void kiemTraQuyenSua(CuocHop cuocHop, Integer nguoiId) {
        if (!phanCongXuLyKeHoachService.laThuKyDangXuLy(cuocHop.getCuocHopId(), nguoiId)) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Chỉ thư ký đang phụ trách được thay đổi tài liệu kế hoạch");
        }
        if (!ThaoTacCuocHop.dangLapKeHoach(cuocHop)
                || ThaoTacCuocHop.daBatDau(cuocHop)
                || ThaoTacCuocHop.daKetThuc(cuocHop)) {
            throw loi(HttpStatus.CONFLICT, "Chỉ được thay đổi tài liệu khi đang lập kế hoạch");
        }
    }

    private void kiemTraQuyenXemSoanThao(CuocHop cuocHop, Integer nguoiId) {
        if (!ThaoTacCuocHop.laNguoiDeXuat(cuocHop, nguoiId)
                && !phanQuyenCuocHopService.coVaiTro(nguoiId, "ADMIN")
                && !phanCongXuLyKeHoachService.laThuKyThamGia(cuocHop.getCuocHopId(), nguoiId)) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Bạn không được xem kho tài liệu soạn thảo của cuộc họp này");
        }
    }

    private void kiemTraQuyenXemLanTrinh(YeuCauPheDuyet yeuCauPheDuyet, Integer nguoiId) {
        boolean duocXem = phanCongXuLyKeHoachService.laThuKyDaNhanBanGiao(yeuCauPheDuyet, nguoiId)
                || phanQuyenCuocHopService.coVaiTro(nguoiId, "ADMIN")
                || ThaoTacCuocHop.laNguoiDeXuat(yeuCauPheDuyet.getCuocHop(), nguoiId)
                || (yeuCauPheDuyet.getNguoiTrinh() != null
                        && nguoiId.equals(yeuCauPheDuyet.getNguoiTrinh().getNguoiDungId()))
                || (yeuCauPheDuyet.getNguoiDuyet() != null
                        && nguoiId.equals(yeuCauPheDuyet.getNguoiDuyet().getNguoiDungId()))
                || (yeuCauPheDuyet.getThuKyTiepNhan() != null
                        && nguoiId.equals(yeuCauPheDuyet.getThuKyTiepNhan().getNguoiDungId()));
        if (!duocXem) {
            throw loi(HttpStatus.FORBIDDEN, "Bạn không có quyền xem tài liệu của lần trình này");
        }
    }

    private CuocHop timCuocHop(Integer id, boolean khoa) {
        if (id == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Thiếu mã cuộc họp");
        }

        return (khoa ? cuocHopRepository.findByIdForUpdate(id) : cuocHopRepository.findById(id))
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
    }

    private YeuCauPheDuyet timYeuCau(Integer id) {
        if (id == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Thiếu mã yêu cầu");
        }

        return timYeuCauKeHoach(id);
    }

    private TaiLieuCuocHop timTaiLieu(Integer cuocHopId, Integer id) {
        if (id == null || id <= 0) {
            throw loi(HttpStatus.BAD_REQUEST, "ID tài liệu không hợp lệ");
        }
        TaiLieuCuocHop taiLieuCuocHop = taiLieuCuocHopRepository
                .findById(id)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy tài liệu"));
        if (!cuocHopId.equals(taiLieuCuocHop.getCuocHop().getCuocHopId())
                || !LOAI_KE_HOACH.equals(taiLieuCuocHop.getLoaiTaiLieu())) {
            throw loi(HttpStatus.NOT_FOUND, "Không tìm thấy tài liệu kế hoạch thuộc cuộc họp này");
        }
        return taiLieuCuocHop;
    }

    private TaiLieuKeHoachResponse response(TaiLieuCuocHop taiLieuCuocHop, boolean daTrinh) {
        return new TaiLieuKeHoachResponse(
                taiLieuCuocHop.getTaiLieuId(),
                taiLieuCuocHop.getTenTaiLieu(),
                taiLieuCuocHop.getTenFileGoc(),
                taiLieuCuocHop.getDinhDangFile(),
                taiLieuCuocHop.getDungLuongByte(),
                taiLieuCuocHop.getNgayTaiLen(),
                daTrinh);
    }

    private Path thuMuc() {
        return Path.of(thuMucUpload).toAbsolutePath().normalize();
    }

    private Path duongDanTrongThuMuc(TaiLieuCuocHop taiLieuCuocHop, boolean batBuocTonTai) {
        return duongDanTep.resolve(thuMuc(), taiLieuCuocHop.getDuongDanFile(), batBuocTonTai);
    }

    private TepTaiXuong docTep(TaiLieuCuocHop taiLieuCuocHop) {
        Path path = duongDanTrongThuMuc(taiLieuCuocHop, true);
        try {
            if (Files.size(path) > TOI_DA) {
                throw loi(HttpStatus.PAYLOAD_TOO_LARGE, "Tệp vượt quá 10 MB");
            }
            return new TepTaiXuong(
                    Files.readAllBytes(path),
                    tenAnToan(taiLieuCuocHop.getTenFileGoc()),
                    taiLieuCuocHop.getDinhDangFile());
        } catch (IOException ex) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Không thể đọc tài liệu",
                    ex);
        }
    }

    private String tenAnToan(String ten) {
        if (ten == null) {
            throw loi(HttpStatus.BAD_REQUEST, "Thiếu tên tệp");
        }
        ten = ten.replace('\\', '/');
        ten = ten.substring(ten.lastIndexOf('/') + 1).replaceAll("[\\p{Cntrl}]", "").trim();
        if (ten.isBlank() || ten.length() > 255) {
            throw loi(HttpStatus.BAD_REQUEST, "Tên tệp phải dài từ 1 đến 255 ký tự");
        }
        return ten;
    }

    private void kiemTraDinhDangThucTe(Path path, String duoi) throws IOException {
        if ("pdf".equals(duoi)) {
            if (!coDauTepPdf(path)) {
                throw loi(
                        HttpStatus.BAD_REQUEST,
                        "Không nhận diện được đầu tệp PDF. Hãy mở tài liệu gốc và xuất lại dưới dạng PDF.");
            }
        } else if ("doc".equals(duoi) || "xls".equals(duoi)) {
            byte[] dau;
            try (InputStream in = Files.newInputStream(path)) {
                dau = in.readNBytes(8);
            }
            boolean ole = java.util.Arrays
                    .equals(dau,
                            new byte[] {
                                    (byte) 0xD0, (byte) 0xCF, 0x11, (byte) 0xE0, (byte) 0xA1,
                                    (byte) 0xB1, 0x1A, (byte) 0xE1 });
            if (!ole) {
                throw loi(
                        HttpStatus.BAD_REQUEST,
                        "Tệp DOC/XLS phải dùng định dạng Office nhị phân");
            }
        } else {
            try (ZipFile zip = new ZipFile(path.toFile())) {
                String entry = "docx".equals(duoi) ? "word/document.xml" : "xl/workbook.xml";
                if (zip.getEntry("[Content_Types].xml") == null || zip.getEntry(entry) == null) {
                    throw loi(
                            HttpStatus.BAD_REQUEST,
                            "Nội dung không khớp định dạng Word/Excel được chọn");
                }
            } catch (java.util.zip.ZipException ex) {
                throw loi(HttpStatus.BAD_REQUEST, "Tệp Word/Excel không hợp lệ");
            }
        }
    }

    private static boolean coDauTepPdf(Path path) throws IOException {
        // Một số tệp có xuống dòng hoặc BOM trước dòng khai báo phiên bản PDF.
        try (InputStream in = Files.newInputStream(path)) {
            String dauTep = new String(
                    in.readNBytes(SO_BYTE_KIEM_TRA_PDF),
                    StandardCharsets.ISO_8859_1);
            return DAU_TEP_PDF.matcher(dauTep).lookingAt();
        }
    }

    private void donTep(Path path) {
        if (path == null) {
            return;
        }
        try {
            Files.deleteIfExists(path);
        } catch (IOException ex) {
            System.getLogger(getClass().getName())
                    .log(System.Logger.Level.ERROR, "Không thể dọn tệp " + path, ex);
        }
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }

    private List<TaiLieuKeHoachResponse> layTepTheoLanTrinh(
            Integer yeuCauId, YeuCauPheDuyet yeuCauPheDuyet) {
        List<TaiLieuKeHoachResponse> ketQua = new ArrayList<>();
        for (Integer ma : yeuCauPheDuyetTaiLieuRepository.timIdTaiLieuTheoLanTrinh(yeuCauId)) {
            TaiLieuCuocHop taiLieu = timTaiLieu(yeuCauPheDuyet.getCuocHop().getCuocHopId(), ma);
            TaiLieuKeHoachResponse taiLieuKeHoachResponse = response(taiLieu, true);
            ketQua.add(taiLieuKeHoachResponse);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private List<TaiLieuCuocHop> timTaiLieuTheoId(YeuCauPheDuyet yeuCau, Integer cuocHopId) {
        List<TaiLieuCuocHop> ketQua = new ArrayList<>();
        for (Integer ma : layIdTepLanTrinh(yeuCau)) {
            TaiLieuCuocHop taiLieu = timTaiLieu(cuocHopId, ma);
            ketQua.add(taiLieu);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private YeuCauPheDuyet timYeuCauKeHoach(Integer id) {
        YeuCauPheDuyet yeuCauPheDuyet = yeuCauPheDuyetRepository.findById(id).orElse(null);
        if (yeuCauPheDuyet == null
                || yeuCauPheDuyet.getLoaiYeuCau() != LoaiYeuCau.KE_HOACH_CUOC_HOP) {
            throw loi(HttpStatus.NOT_FOUND, "Không tìm thấy yêu cầu duyệt kế hoạch");
        }
        return yeuCauPheDuyet;
    }
}
