package com.example.demo.service;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.TaoBieuQuyetRequest;
import com.example.demo.dto.response.BieuQuyetLaiResponses;
import com.example.demo.dto.response.BieuQuyetThamDuResponse;
import com.example.demo.dto.response.BieuQuyetTomTatResponse;
import com.example.demo.dto.response.ChiTietBieuQuyetResponse.LuaChonResponse;
import com.example.demo.dto.response.ChiTietBieuQuyetResponse;
import com.example.demo.dto.response.KetQuaBieuQuyetResponse.KetQuaLuaChon;
import com.example.demo.dto.response.KetQuaBieuQuyetResponse;
import com.example.demo.dto.response.LuuTaiLieuCuocHopResponses;
import com.example.demo.dto.response.NghiQuyetResponses;
import com.example.demo.entity.BieuQuyet;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.LuaChonBieuQuyet;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.PhieuBieuQuyet;
import com.example.demo.entity.ThanhVienBieuQuyet;
import com.example.demo.entity.ThanhVienBieuQuyetId;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.ThanhVienCuocHopId;
import com.example.demo.model.BieuQuyetModel.TongHopDaDong;
import com.example.demo.repository.BieuQuyetRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.LuaChonBieuQuyetRepository;
import com.example.demo.repository.NhatKyHeThongRepository;
import com.example.demo.repository.PhieuBieuQuyetRepository;
import com.example.demo.repository.ThanhVienBieuQuyetRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;

import lombok.RequiredArgsConstructor;

/** Quản lý phiên lấy ý kiến, từ bản nháp đến lúc chốt phiếu và công bố kết quả theo quyền. */
@Service
@RequiredArgsConstructor
public class BieuQuyetService {

    private final CapNhatHoSoRealtime capNhatRealtime;
    private final NghiQuyetService nghiQuyetService;
    private final CuocHopRepository cuocHopRepository;
    private final BieuQuyetRepository bieuQuyetRepository;
    private final LuaChonBieuQuyetRepository luaChonBieuQuyetRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final PhieuBieuQuyetRepository phieuBieuQuyetRepository;
    private final ThanhVienCuocHopRepository thanhVienCuocHopRepository;
    private final ThanhVienBieuQuyetRepository thanhVienBieuQuyetRepository;
    private final ThongBaoService thongBao;
    private final NhatKyHeThongRepository nhatKy;

    @Value("${app.bieu-quyet.khoa-phieu:}")
    private String khoaPhieuBase64;

    /** Lập phiên theo cấu hình người dùng gửi lên và kiểm tra điều kiện nếu yêu cầu mở ngay. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Integer taoBieuQuyet(
            Integer cuocHopId,
            TaoBieuQuyetRequest request,
            Integer nguoiDangNhapId) {
        return luuBieuQuyet(cuocHopId, null, request, nguoiDangNhapId, false);
    }

    // Chỉ gọi từ luồng biểu quyết lại đã khóa cuộc họp, kiểm tra phiên gốc và ghi nhật ký.
    Integer taoBieuQuyetLai(
            Integer cuocHopId,
            TaoBieuQuyetRequest request,
            Integer nguoiDangNhapId) {
        return luuBieuQuyet(cuocHopId, null, request, nguoiDangNhapId, true);
    }

    /** Sửa cấu hình khi phiên còn là bản nháp. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void capNhatBieuQuyet(
            Integer cuocHopId,
            Integer id,
            TaoBieuQuyetRequest request,
            Integer nguoiDangNhapId) {
        luuBieuQuyet(cuocHopId, id, request, nguoiDangNhapId, false);
    }

    /** Kiểm tra quyền và trạng thái nháp trước khi xóa các dữ liệu phụ thuộc. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void xoaBieuQuyet(Integer cuocHopId, Integer id, Integer nguoiDangNhapId) {
        CuocHop cuocHop = khoaCuocHopDeLuu(cuocHopId, nguoiDangNhapId);
        kiemTraCuocHopChoPhepLuu(cuocHop);
        BieuQuyet bieuQuyet = khoaBanNhap(cuocHopId, id);
        BieuQuyetLaiResponses.Lan lanLai = timLanBieuQuyetLai(cuocHopId, id);
        String ketQuaGoc = lanLai == null ? null : layKetQuaNghiQuyetGoc(lanLai, cuocHopId);
        xoaCauHinh(id);
        bieuQuyetRepository.delete(bieuQuyet);
        if (bieuQuyet.getNghiQuyetId() != null) {
            nghiQuyetService.huyBanNhapBieuQuyet(cuocHopId, bieuQuyet.getNghiQuyetId(), ketQuaGoc);
            capNhatRealtime.baoCuocHop(cuocHop, nguoiDangNhapId);
        } else {
            capNhatRealtime.baoCho(nguoiDangNhapId);
        }
    }

    private CuocHop khoaCuocHopDeLuu(Integer cuocHopId, Integer nguoiDangNhapId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDangNhapId);
        if (cuocHopId == null || cuocHopId <= 0) {
            throw loi(HttpStatus.BAD_REQUEST, "Mã cuộc họp không hợp lệ");
        }
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));
        if (!ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDangNhapId)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ chủ trì được quản lý biểu quyết");
        }
        return cuocHop;
    }

    private void kiemTraCuocHopChoPhepLuu(CuocHop cuocHop) {
        if (!ThaoTacCuocHop.coTheLapLich(cuocHop) && !ThaoTacCuocHop.dangDienRa(cuocHop)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ được quản lý bản nháp sau khi kế hoạch đã duyệt và trước khi họp kết thúc");
        }
    }

    private BieuQuyet khoaBanNhap(Integer cuocHopId, Integer id) {
        BieuQuyet bieuQuyet = timVaKhoaBieuQuyet(cuocHopId, id);
        if (!"NHAP".equals(bieuQuyet.getTrangThai())) {
            throw loi(HttpStatus.CONFLICT, "Chỉ sửa hoặc xóa biểu quyết còn ở bản nháp");
        }
        return bieuQuyet;
    }

    private void xoaCauHinh(Integer id) {
        thanhVienBieuQuyetRepository.xoaTheoBieuQuyet(id);
        luaChonBieuQuyetRepository.xoaTheoBieuQuyet(id);
    }

    /** Dùng chung quy tắc kiểm tra phương án, thời gian và thành viên cho tạo mới và chỉnh sửa. */
    private Integer luuBieuQuyet(
            Integer cuocHopId,
            Integer id,
            TaoBieuQuyetRequest request,
            Integer nguoiDangNhapId,
            boolean laBieuQuyetLai) {
        kiemTraDuLieu(request);
        boolean moNgay = Boolean.TRUE.equals(request.moNgay());
        if (moNgay && (id != null || request.thoiLuongPhut() == null)) {
            throw loi(HttpStatus.BAD_REQUEST, "Tạo và mở cần một phiên mới có thời lượng");
        }
        CuocHop cuocHop = khoaCuocHopDeLuu(cuocHopId, nguoiDangNhapId);
        kiemTraCuocHopChoPhepLuu(cuocHop);
        if (moNgay && !ThaoTacCuocHop.dangDienRa(cuocHop)) {
            throw loi(HttpStatus.CONFLICT, "Chỉ mở biểu quyết khi cuộc họp đang diễn ra");
        }
        String phuongThuc = request.phuongThuc() == null ? "TAN_THANH" : request.phuongThuc();
        List<String> phuongAn = chuanHoaPhuongAn(request, phuongThuc);
        List<Integer> nguoiDuocBieuQuyetIds = request.nguoiDuocBieuQuyetIds();
        kiemTraDanhSachCuTri(cuocHopId, nguoiDuocBieuQuyetIds);
        if (id != null && laPhienBieuQuyetLai(cuocHopId, id)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Phiên biểu quyết lại phải giữ nguyên cấu hình. Xóa bản nháp và tạo lại nếu cần đổi thời lượng hoặc lý do.");
        }
        BieuQuyet bieuQuyet = id == null ? new BieuQuyet() : khoaBanNhap(cuocHopId, id);
        bieuQuyet.setCuocHop(cuocHop);
        if (id == null) {
            bieuQuyet.setNguoiTao(cuocHop.getNguoiChuTri());
        } else {
            if (!Objects.equals(bieuQuyet.getNghiQuyetId(), request.nghiQuyetId())) {
                throw loi(HttpStatus.CONFLICT, "Không đổi liên kết nghị quyết khi sửa bản nháp");
            }
            xoaCauHinh(id);
        }
        ganNoiDungBieuQuyet(cuocHopId, id, request, laBieuQuyetLai, bieuQuyet);
        cauHinhQuyTacBoPhieu(request, phuongThuc, bieuQuyet);
        bieuQuyet.setTrangThai("NHAP");
        BieuQuyet daLuu = bieuQuyetRepository.save(bieuQuyet);
        luuCuTriVaLuaChon(phuongThuc, phuongAn, nguoiDuocBieuQuyetIds, daLuu);

        if (moNgay) {
            moBanNhap(cuocHopId, daLuu, nguoiDangNhapId);
        } else if (bieuQuyet.getNghiQuyetId() != null) {
            capNhatRealtime.baoCuocHop(cuocHop, nguoiDangNhapId);
        } else {
            capNhatRealtime.baoCho(nguoiDangNhapId);
        }
        return daLuu.getBieuQuyetId();
    }

    private void kiemTraDanhSachCuTri(Integer cuocHopId, List<Integer> nguoiDuocBieuQuyetIds) {
        if (nguoiDuocBieuQuyetIds == null
                || nguoiDuocBieuQuyetIds.isEmpty()
                || coIdKhongHopLe(nguoiDuocBieuQuyetIds)
                || new HashSet<>(nguoiDuocBieuQuyetIds).size() != nguoiDuocBieuQuyetIds.size()) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Chọn ít nhất một thành viên, không chọn trùng người bỏ phiếu");
        }
        Set<Integer> thanhVienHopLe = new HashSet<>();
        for (ThanhVienCuocHop thanhVien : thanhVienCuocHopRepository
                .findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHopId)) {
            thanhVienHopLe.add(thanhVien.getId().getNguoiDungId());
        }
        if (!thanhVienHopLe.containsAll(nguoiDuocBieuQuyetIds)) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Danh sách người bỏ phiếu có tài khoản không thuộc cuộc họp");
        }
    }

    /** Chỉ gắn nghị quyết khi tạo mới. Khi sửa bản nháp phải giữ liên kết ban đầu. */
    private void ganNoiDungBieuQuyet(
            Integer cuocHopId,
            Integer id,
            TaoBieuQuyetRequest request,
            boolean laBieuQuyetLai,
            BieuQuyet bieuQuyet) {
        if (request.nghiQuyetId() == null) {
            bieuQuyet.setTieuDe(request.tieuDe().strip());
            bieuQuyet.setNoiDung(request.noiDung() == null ? null : request.noiDung().strip());
        } else if (id == null) {
            NghiQuyetResponses.Muc nghiQuyet = nghiQuyetService.ganVaoBieuQuyet(cuocHopId, request.nghiQuyetId());
            if (!laBieuQuyetLai) {
                BieuQuyet ganNhat = timPhienGanNhat(cuocHopId, nghiQuyet);
                if (ganNhat != null
                        && "DA_DONG".equals(ganNhat.getTrangThai())
                        && "KHONG_DU_DIEU_KIEN".equals(ganNhat.getKetQuaNghiQuyet())
                        && Objects.equals(ganNhat.getTaiLieuNghiQuyetId(), nghiQuyet.taiLieuId())
                        && Objects.equals(ganNhat.getTieuDe(), nghiQuyet.tieuDe())
                        && Objects.equals(ganNhat.getNoiDung(), nghiQuyet.noiDung())) {
                    throw loi(
                            HttpStatus.CONFLICT,
                            "Nghị quyết chưa đổi nội dung; sử dụng chức năng biểu quyết lại từ phiên gần nhất.");
                }
            }
            bieuQuyet.setNghiQuyetId(nghiQuyet.nghiQuyetId());
            bieuQuyet.setTaiLieuNghiQuyetId(nghiQuyet.taiLieuId());
            bieuQuyet.setTieuDe(nghiQuyet.tieuDe());
            bieuQuyet.setNoiDung(nghiQuyet.noiDung());
        }
    }

    private void cauHinhQuyTacBoPhieu(
            TaoBieuQuyetRequest request,
            String phuongThuc,
            BieuQuyet bieuQuyet) {
        bieuQuyet.setChoPhepSuaPhieu(Boolean.TRUE.equals(request.choPhepSuaPhieu()));
        bieuQuyet.setPhuongThuc(phuongThuc);
        bieuQuyet.setCheDoBieuQuyet(request.cheDoBieuQuyet());
        bieuQuyet.setChoPhepTrangThai("TAN_THANH".equals(phuongThuc));
        BigDecimal nguongThamGia = request.tyLeThamGiaToiThieu();
        if (nguongThamGia != null
                && (nguongThamGia.signum() < 0
                        || nguongThamGia.compareTo(java.math.BigDecimal.valueOf(100)) > 0
                        || nguongThamGia.stripTrailingZeros().scale() > 2)) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Tỷ lệ tham gia tối thiểu phải từ 0 đến 100%, tối đa 2 chữ số thập phân");
        }
        bieuQuyet.setTyLeThamGiaToiThieu(nguongThamGia);
        bieuQuyet.setThoiLuongPhut(request.thoiLuongPhut());
        if (request.thoiLuongPhut() == null) {
            bieuQuyet.setThoiGianBatDau(request.thoiGianBatDau());
            bieuQuyet.setThoiGianKetThuc(request.thoiGianKetThuc());
        } else {
            // Hai cột thời gian bắt buộc trong schema. Bản nháp được tính lại khi mở.
            capNhatKhoangGio(bieuQuyet, LocalDateTime.now());
        }
    }

    private void luuCuTriVaLuaChon(
            String phuongThuc,
            List<String> phuongAn,
            List<Integer> nguoiDuocBieuQuyetIds,
            BieuQuyet daLuu) {
        List<ThanhVienBieuQuyet> cuTri = new ArrayList<>();
        for (Integer nguoiDungId : nguoiDuocBieuQuyetIds) {
            ThanhVienBieuQuyetId maCuTri = new ThanhVienBieuQuyetId(daLuu.getBieuQuyetId(), nguoiDungId);
            cuTri.add(new ThanhVienBieuQuyet(maCuTri));
        }
        thanhVienBieuQuyetRepository.saveAll(cuTri);

        // Biểu quyết tán thành luôn xếp phiếu trắng ở vị trí thứ ba.
        List<LuaChonBieuQuyet> luaChon = new ArrayList<>();
        int thuTu = 1;
        for (String noiDung : phuongAn) {
            boolean laPhieuTrang = "TAN_THANH".equals(phuongThuc) && thuTu == 3;
            luaChon.add(taoLuaChon(daLuu, noiDung, thuTu, laPhieuTrang));
            thuTu++;
        }
        luaChonBieuQuyetRepository.saveAll(luaChon);
    }

    /** Khóa cuộc họp trước phiên, sau đó kiểm tra quyền chủ trì và trạng thái bản nháp. */
    @Transactional
    public void moBieuQuyet(
            Integer cuocHopId,
            Integer bieuQuyetId,
            Integer nguoiDangNhapId) {

        kiemTraDauVaoMoBieuQuyet(cuocHopId, bieuQuyetId, nguoiDangNhapId);
        khoaVaKiemTraCuocHopKhiMo(cuocHopId, nguoiDangNhapId);

        BieuQuyet banNhap = khoaBanNhap(cuocHopId, bieuQuyetId);
        moBanNhap(cuocHopId, banNhap, nguoiDangNhapId);
    }

    private void kiemTraDauVaoMoBieuQuyet(
            Integer cuocHopId, Integer bieuQuyetId, Integer nguoiDangNhapId) {
        if (nguoiDangNhapId == null) {
            throw loi(HttpStatus.UNAUTHORIZED, "Bạn cần đăng nhập");
        }
        if (cuocHopId == null || cuocHopId <= 0) {
            throw loi(HttpStatus.BAD_REQUEST, "Mã cuộc họp không hợp lệ");
        }
        if (bieuQuyetId == null || bieuQuyetId <= 0) {
            throw loi(HttpStatus.BAD_REQUEST, "Mã biểu quyết không hợp lệ");
        }
    }

    private void khoaVaKiemTraCuocHopKhiMo(Integer cuocHopId, Integer nguoiDangNhapId) {
        Optional<CuocHop> cuocHopDaKhoa = cuocHopRepository.findByIdForUpdate(cuocHopId);
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDangNhapId);
        CuocHop cuocHop = cuocHopDaKhoa
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));

        if (!ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDangNhapId)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ người chủ trì được mở biểu quyết");
        }
        if (!ThaoTacCuocHop.dangDienRa(cuocHop)) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ được mở biểu quyết khi cuộc họp đang diễn ra");
        }
    }

    /** Chốt người được bỏ phiếu trước khi mở phiên và gửi thông báo tới đúng danh sách. */
    private void moBanNhap(Integer cuocHopId, BieuQuyet bieuQuyet, Integer nguoiDangNhapId) {
        kiemTraCauHinhMoPhien(bieuQuyet);
        Integer bieuQuyetId = bieuQuyet.getBieuQuyetId();
        chotNguoiCoMatDuocBieuQuyet(cuocHopId, bieuQuyetId);

        if (bieuQuyet.getThoiLuongPhut() != null) {
            capNhatKhoangGio(bieuQuyet, LocalDateTime.now());
        }
        bieuQuyet.setTrangThai("DANG_MO");
        guiThongBaoMoBieuQuyet(bieuQuyet, bieuQuyetId, nguoiDangNhapId);
    }

    private void guiThongBaoMoBieuQuyet(BieuQuyet bieuQuyet, Integer bieuQuyetId, Integer nguoiDangNhapId) {
        Set<Integer> nguoiNhan = new HashSet<>(
                thanhVienBieuQuyetRepository.timNguoiDuocBieuQuyet(bieuQuyetId));
        thongBao
                .guiTheoId(bieuQuyet.getCuocHop(),
                        nguoiDangNhapId,
                        "BIEU_QUYET_MO",
                        "Đã mở phiên biểu quyết",
                        bieuQuyet.getTieuDe(),
                        nguoiNhan);
    }

    private void kiemTraCauHinhMoPhien(BieuQuyet bieuQuyet) {
        if ("AN_DANH".equals(bieuQuyet.getCheDoBieuQuyet()) && !khoaPhieuHopLe()) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chưa cấu hình khóa hợp lệ cho phiếu ẩn danh; liên hệ quản trị trước khi mở phiên");
        }
        LocalDateTime hienTai = LocalDateTime.now();
        if (bieuQuyet.getThoiLuongPhut() == null
                && (hienTai.isBefore(bieuQuyet.getThoiGianBatDau())
                        || !hienTai.isBefore(bieuQuyet.getThoiGianKetThuc()))) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chỉ được mở biểu quyết trong khung thời gian đã thiết lập");
        }
    }

    private void chotNguoiCoMatDuocBieuQuyet(Integer cuocHopId, Integer bieuQuyetId) {
        // Nếu đã chọn trước danh sách, chỉ loại người vắng để tránh cấp thêm quyền bỏ phiếu.
        long soThanhVienDaChon = thanhVienBieuQuyetRepository
                .demDanhSachBieuQuyet(bieuQuyetId);
        if (soThanhVienDaChon == 0) {
            soThanhVienDaChon = thanhVienBieuQuyetRepository
                    .chotDanhSachBieuQuyet(bieuQuyetId);
        } else {
            thanhVienBieuQuyetRepository
                    .loaiNguoiKhongCoMatKhoiDanhSach(bieuQuyetId,
                            cuocHopId);
            soThanhVienDaChon = thanhVienBieuQuyetRepository
                    .demDanhSachBieuQuyet(bieuQuyetId);
        }
        if (soThanhVienDaChon == 0) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Chưa có thành viên được điểm danh có mặt và còn ở cuộc họp");
        }
    }

    /** Kiểm tra tư cách thành viên, thời hạn và lựa chọn trước khi xử lý phiếu theo chế độ của phiên. */
    @Transactional
    public void guiPhieuBieuQuyet(
            Integer cuocHopId,
            Integer bieuQuyetId,
            Integer luaChonId,
            String lyDoKhongDongY,
            Integer nguoiDangNhapId) {
        if (nguoiDangNhapId == null) {
            throw loi(HttpStatus.UNAUTHORIZED, "Bạn cần đăng nhập");
        }
        if (cuocHopId == null
                || cuocHopId <= 0
                || bieuQuyetId == null
                || bieuQuyetId <= 0
                || luaChonId == null
                || luaChonId <= 0) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Mã cuộc họp, biểu quyết hoặc lựa chọn không hợp lệ");
        }

        Optional<CuocHop> cuocHopDaKhoa = cuocHopRepository.findByIdForUpdate(cuocHopId);
        NguoiDung nguoiBoPhieu = nguoiDungHienTaiService
                .layTaiKhoanHoatDong(nguoiDangNhapId);
        CuocHop cuocHop = cuocHopDaKhoa
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));

        if (!ThaoTacCuocHop.dangDienRa(cuocHop)) {
            throw loi(HttpStatus.CONFLICT, "Cuộc họp không còn diễn ra");
        }

        BieuQuyet bieuQuyet = timVaKhoaBieuQuyet(cuocHopId, bieuQuyetId);

        khoaVaKiemTraDiemDanh(cuocHopId, nguoiDangNhapId);

        kiemTraQuyenGuiPhieu(bieuQuyetId, nguoiDangNhapId, bieuQuyet);

        LuaChonBieuQuyet luaChon = luaChonBieuQuyetRepository
                .findByLuaChonIdAndBieuQuyet_BieuQuyetId(luaChonId, bieuQuyetId)
                .orElseThrow(
                        () -> loi(HttpStatus.BAD_REQUEST, "Lựa chọn không thuộc biểu quyết này"));
        boolean laPhieuCoKhong = "TAN_THANH".equals(bieuQuyet.getPhuongThuc());
        if (laPhieuCoKhong
                && !List
                        .of("Đồng ý", "Không đồng ý", "Phiếu trắng", "Không ý kiến")
                        .contains(luaChon.getNoiDungLuaChon())) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Phiếu này chỉ nhận Đồng ý, Không đồng ý hoặc Phiếu trắng");
        }
        String lyDo = null;
        if (bieuQuyet.getNghiQuyetId() != null
                && laPhieuCoKhong
                && "Không đồng ý".equals(luaChon.getNoiDungLuaChon())) {
            if (lyDoKhongDongY == null
                    || lyDoKhongDongY.isBlank()
                    || lyDoKhongDongY.strip().length() > 500) {
                throw loi(HttpStatus.BAD_REQUEST, "Nhập lý do không đồng ý tối đa 500 ký tự");
            }
            lyDo = lyDoKhongDongY.strip();
        }
        PhieuBieuQuyet phieu;
        switch (bieuQuyet.getCheDoBieuQuyet()) {
        case "CONG_KHAI" -> {
            phieu = phieuBieuQuyetRepository
                    .findFirstByBieuQuyet_BieuQuyetIdAndNguoiDung_NguoiDungId(bieuQuyetId,
                            nguoiDangNhapId)
                    .orElse(null);
            if (phieu == null) {
                phieu = new PhieuBieuQuyet();
                phieu.setNguoiDung(nguoiBoPhieu);
            } else if (!bieuQuyet.isChoPhepSuaPhieu()) {
                throw loi(HttpStatus.CONFLICT, "Bạn đã bỏ phiếu; phiên này không cho sửa phiếu");
            }
        }
        case "AN_DANH" -> {
            String maPhieu = taoMaPhieuAnDanh(bieuQuyetId, nguoiDangNhapId);
            phieu = phieuBieuQuyetRepository
                    .findFirstByBieuQuyet_BieuQuyetIdAndMaPhieu(bieuQuyetId, maPhieu)
                    .orElse(null);
            if (phieu == null) {
                phieu = new PhieuBieuQuyet();
                phieu.setMaPhieu(maPhieu);
            } else if (!bieuQuyet.isChoPhepSuaPhieu()) {
                throw loi(HttpStatus.CONFLICT, "Bạn đã bỏ phiếu; phiên này không cho sửa phiếu");
            }
        }
        default -> throw loi(HttpStatus.CONFLICT, "Chế độ biểu quyết không hợp lệ");
        }
        phieu.setBieuQuyet(bieuQuyet);
        phieu.setLuaChonId(luaChon.getLuaChonId());
        phieu.setLyDoKhongDongY(lyDo);

        phieuBieuQuyetRepository.save(phieu);
        capNhatRealtime.baoCuocHop(cuocHop, nguoiDangNhapId);
    }

    /** Khóa bản ghi tham dự trong lúc nhận phiếu. Thành viên đã rời họp không còn quyền bỏ phiếu. */
    private void khoaVaKiemTraDiemDanh(Integer cuocHopId, Integer nguoiDangNhapId) {
        ThanhVienCuocHopId thanhVienId = new ThanhVienCuocHopId();
        thanhVienId.setCuocHopId(cuocHopId);
        thanhVienId.setNguoiDungId(nguoiDangNhapId);

        ThanhVienCuocHop thanhVien = thanhVienCuocHopRepository
                .findByIdForUpdate(thanhVienId)
                .orElseThrow(
                        () -> loi(
                                HttpStatus.FORBIDDEN,
                                "Bạn không phải thành viên của cuộc họp"));

        if (!"CO_MAT".equals(thanhVien.getTrangThaiThamDu())) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Chỉ thành viên đã được điểm danh có mặt mới được bỏ phiếu");
        }
        if (thanhVien.getThoiGianRoiCuocHop() != null) {
            throw loi(
                    HttpStatus.CONFLICT,
                    "Thành viên đã rời cuộc họp và không thể gửi phiếu");
        }
    }

    private void kiemTraQuyenGuiPhieu(Integer bieuQuyetId, Integer nguoiDangNhapId, BieuQuyet bieuQuyet) {
        LocalDateTime hienTai = LocalDateTime.now();
        if (!"DANG_MO".equals(bieuQuyet.getTrangThai())
                || hienTai.isBefore(bieuQuyet.getThoiGianBatDau())
                || !hienTai.isBefore(bieuQuyet.getThoiGianKetThuc())) {
            throw loi(HttpStatus.CONFLICT, "Biểu quyết hiện không nhận phiếu");
        }

        // Lượt mở trước khi có bảng danh sách vẫn áp dụng điều kiện điểm danh.
        if (!duocThamGiaLuotBieuQuyet(bieuQuyetId, nguoiDangNhapId)) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có trong danh sách biểu quyết của lượt này");
        }
    }

    /** Chủ trì kết thúc phiên và nhận kết quả theo phạm vi công khai cho phép. */
    @Transactional
    public KetQuaBieuQuyetResponse dongBieuQuyet(
            Integer cuocHopId,
            Integer bieuQuyetId,
            Integer nguoiDangNhapId) {

        if (nguoiDangNhapId == null) {
            throw loi(HttpStatus.UNAUTHORIZED, "Bạn cần đăng nhập");
        }
        if (cuocHopId == null
                || cuocHopId <= 0
                || bieuQuyetId == null
                || bieuQuyetId <= 0) {
            throw loi(HttpStatus.BAD_REQUEST, "Mã cuộc họp hoặc mã biểu quyết không hợp lệ");
        }

        Optional<CuocHop> cuocHopDaKhoa = cuocHopRepository.findByIdForUpdate(cuocHopId);
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDangNhapId);
        CuocHop cuocHop = cuocHopDaKhoa
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));

        if (!ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDangNhapId)) {
            throw loi(HttpStatus.FORBIDDEN, "Chỉ người chủ trì được đóng biểu quyết");
        }

        if (!ThaoTacCuocHop.dangDienRa(cuocHop) || !"DANG_DIEN_RA".equals(cuocHop.getTrangThai())) {
            throw loi(HttpStatus.CONFLICT, "Cuộc họp không còn đang diễn ra");
        }
        BieuQuyet bieuQuyet = timVaKhoaBieuQuyet(cuocHopId, bieuQuyetId);
        if (!"DANG_MO".equals(bieuQuyet.getTrangThai())) {
            throw loi(HttpStatus.CONFLICT, "Chỉ được đóng biểu quyết đang mở");
        }

        chotBieuQuyet(cuocHopId, bieuQuyet);
        return taoKetQuaBieuQuyet(bieuQuyet, true, true);
    }

    /** Kiểm tra lại trạng thái sau khi khóa để tránh đóng lần nữa nếu chủ trì vừa kết thúc phiên. */
    @Transactional
    public void dongBieuQuyetHetHan(Integer cuocHopId, Integer bieuQuyetId) {
        CuocHop hop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(
                        () -> loi(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));

        BieuQuyet bieuQuyet = timVaKhoaBieuQuyet(cuocHopId, bieuQuyetId);

        if (ThaoTacCuocHop.dangDienRa(hop)
                && "DANG_DIEN_RA".equals(hop.getTrangThai())
                && "DANG_MO".equals(bieuQuyet.getTrangThai())
                && !LocalDateTime.now().isBefore(bieuQuyet.getThoiGianKetThuc())) {
            chotBieuQuyet(cuocHopId, bieuQuyet);
        }
    }

    private void chotBieuQuyet(Integer cuocHopId, BieuQuyet bieuQuyet) {
        long soThanhVienCoMat = thanhVienBieuQuyetRepository
                .demDanhSachBieuQuyet(bieuQuyet.getBieuQuyetId());

        if (soThanhVienCoMat == 0) {
            // Hỗ trợ phiên cũ chưa có danh sách thành viên biểu quyết.
            soThanhVienCoMat = thanhVienCuocHopRepository
                    .countByCuocHop_CuocHopIdAndTrangThaiThamDu(cuocHopId, "CO_MAT");
        }

        bieuQuyet.setSoThanhVienCoMatKhiDong(soThanhVienCoMat);
        bieuQuyet.setTrangThai("DA_DONG");
        long soPhieu = phieuBieuQuyetRepository
                .countByBieuQuyet_BieuQuyetId(bieuQuyet.getBieuQuyetId());
        bieuQuyet.setDatTyLeThamGiaKhiDong(
                        datNguongThamGia(soPhieu,
                                soThanhVienCoMat,
                                bieuQuyet.getTyLeThamGiaToiThieu()));
        if (bieuQuyet.getNghiQuyetId() != null) {
            KetQuaBieuQuyetResponse ketQua = taoKetQuaBieuQuyet(bieuQuyet, false, false);
            if (Boolean.FALSE.equals(bieuQuyet.getDatTyLeThamGiaKhiDong())) {
                // Phiên này được lưu nguyên vẹn. Trả nghị quyết về trạng thái cho phép tạo phiên mới.
                bieuQuyet.setKetQuaNghiQuyet("KHONG_DU_DIEU_KIEN");
                nghiQuyetService.goGanBieuQuyetNhap(cuocHopId, bieuQuyet.getNghiQuyetId());
            } else if ("TAN_THANH".equals(bieuQuyet.getPhuongThuc())) {
                bieuQuyet.setKetQuaNghiQuyet(nghiQuyetService
                                        .chotBieuQuyet(bieuQuyet.getNghiQuyetId(),
                                                ketQua.luaChon().get(0).soPhieu(),
                                                ketQua.luaChon().get(1).soPhieu(),
                                                soThanhVienCoMat));
            } else {
                long soPhieuDanDau = demPhieuDanDau(ketQua);
                bieuQuyet.setKetQuaNghiQuyet(nghiQuyetService
                                        .chotBieuQuyetPhuongAn(bieuQuyet.getNghiQuyetId(),
                                                soPhieuDanDau > soThanhVienCoMat / 2));
            }
        }
        Set<Integer> nguoiNhan = new HashSet<>();
        for (ThanhVienCuocHop thanhVien : thanhVienCuocHopRepository
                .findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHopId)) {
            nguoiNhan.add(thanhVien.getId().getNguoiDungId());
        }
        NguoiDung chuTri = bieuQuyet.getCuocHop().getNguoiChuTri();
        if (chuTri != null) {
            nguoiNhan.add(chuTri.getNguoiDungId());
        }
        capNhatRealtime.baoCho(nguoiNhan, false);
    }

    @Transactional(readOnly = true)
    public List<BieuQuyetThamDuResponse> layDanhSachBieuQuyetDaDongCuaToi(
            Integer nguoiDangNhapId,
            Integer cuocHopId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDangNhapId);

        List<BieuQuyetThamDuResponse> ketQua = new ArrayList<>();
        for (BieuQuyet bieuQuyet : bieuQuyetRepository
                .timBieuQuyetDaDongCuaThanhVien(cuocHopId, nguoiDangNhapId)) {
            ketQua.add(new BieuQuyetThamDuResponse(
                    bieuQuyet.getCuocHop().getCuocHopId(),
                    bieuQuyet.getCuocHop().getTieuDe(),
                    bieuQuyet.getBieuQuyetId(),
                    bieuQuyet.getTieuDe(),
                    bieuQuyet.getThoiGianBatDau(),
                    bieuQuyet.getThoiGianKetThuc(),
                    bieuQuyet.getNghiQuyetId(),
                    trangThaiPhieuCuaToi(bieuQuyet,
                    nguoiDangNhapId),
                    null,
                    null,
                    false,
                    bieuQuyet.getCheDoBieuQuyet()));
        }
        return Collections.unmodifiableList(ketQua);
    }

    @Transactional(readOnly = true)
    public List<BieuQuyetTomTatResponse> layDanhSachBieuQuyetCuaChuTri(
            Integer cuocHopId,
            Integer nguoiDangNhapId) {

        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDangNhapId);

        if (cuocHopId == null || cuocHopId <= 0) {
            throw loi(HttpStatus.BAD_REQUEST, "Mã cuộc họp không hợp lệ");
        }

        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(() -> loi(HttpStatus.NOT_FOUND, "Không tìm thấy cuộc họp"));

        if (!ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDangNhapId)) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Chỉ chủ trì được xem danh sách quản lý biểu quyết");
        }

        List<BieuQuyetTomTatResponse> ketQua = new ArrayList<>();
        for (BieuQuyet muc : bieuQuyetRepository.findByCuocHop_CuocHopIdOrderByBieuQuyetIdDesc(cuocHopId)) {
            ketQua.add(new BieuQuyetTomTatResponse(
                    muc.getBieuQuyetId(),
                    muc.getTieuDe(),
                    muc.getTrangThai(),
                    muc.getThoiGianBatDau(),
                    muc.getThoiGianKetThuc(),
                    muc.getNghiQuyetId(),
                    muc.getPhuongThuc(),
                    muc.getThoiLuongPhut(),
                    muc.getCheDoBieuQuyet()));
        }
        return Collections.unmodifiableList(ketQua);
    }

    @Transactional(readOnly = true)
    public ChiTietBieuQuyetResponse layChiTietBieuQuyet(
            Integer cuocHopId,
            Integer bieuQuyetId,
            Integer nguoiDangNhapId) {
        BieuQuyet bieuQuyet = timBieuQuyetDuocPhepXem(
                cuocHopId,
                bieuQuyetId,
                nguoiDangNhapId);

        List<LuaChonResponse> luaChonTam = new ArrayList<>();
        for (LuaChonBieuQuyet luaChonBieuQuyet : luaChonBieuQuyetRepository
                .findByBieuQuyet_BieuQuyetIdOrderByThuTuHienThiAsc(bieuQuyetId)) {
            luaChonTam.add(new LuaChonResponse(
                    luaChonBieuQuyet.getLuaChonId(),
                    luaChonBieuQuyet.getNoiDungLuaChon()));
        }
        List<LuaChonResponse> luaChon = Collections.unmodifiableList(luaChonTam);

        return new ChiTietBieuQuyetResponse(
                bieuQuyet.getBieuQuyetId(),
                bieuQuyet.getTieuDe(),
                bieuQuyet.getNoiDung(),
                bieuQuyet.getCheDoBieuQuyet(),
                bieuQuyet.getTrangThai(),
                bieuQuyet.getThoiGianBatDau(),
                bieuQuyet.getThoiGianKetThuc(),
                bieuQuyet.getNghiQuyetId(),
                bieuQuyet.getTaiLieuNghiQuyetId(),
                luaChon,
                bieuQuyet.getPhuongThuc(),
                "NHAP".equals(bieuQuyet.getTrangThai())
                        ? thanhVienBieuQuyetRepository.timNguoiDuocBieuQuyet(bieuQuyetId)
                        : List.of(),
                bieuQuyet.getThoiLuongPhut(),
                bieuQuyet.isChoPhepSuaPhieu(),
                bieuQuyet.getTyLeThamGiaToiThieu());
    }

    @Transactional(readOnly = true)
    public KetQuaBieuQuyetResponse layKetQuaBieuQuyet(
            Integer cuocHopId,
            Integer bieuQuyetId,
            Integer nguoiDangNhapId) {
        BieuQuyet bieuQuyet = timBieuQuyetDuocPhepXem(
                cuocHopId,
                bieuQuyetId,
                nguoiDangNhapId);

        if (!"DA_DONG".equals(bieuQuyet.getTrangThai())) {
            throw loi(HttpStatus.CONFLICT, "Chỉ được xem kết quả sau khi đóng biểu quyết");
        }

        return taoKetQuaBieuQuyet(bieuQuyet,
                ThaoTacCuocHop.laNguoiChuTri(bieuQuyet.getCuocHop(), nguoiDangNhapId),
                true);
    }

    @Transactional(readOnly = true)
    public List<BieuQuyetThamDuResponse> layDanhSachBieuQuyetThamDu(
            Integer nguoiDangNhapId,
            Integer cuocHopId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDangNhapId);

        List<BieuQuyetThamDuResponse> ketQua = new ArrayList<>();
        for (BieuQuyet bieuQuyet : bieuQuyetRepository
                .timBieuQuyetDangMoCuaThanhVien(cuocHopId, nguoiDangNhapId, LocalDateTime.now())) {
            if (!(ThaoTacCuocHop.dangDienRa(bieuQuyet.getCuocHop()))) {
                continue;
            }
            if (!(duocThamGiaLuotBieuQuyet(bieuQuyet.getBieuQuyetId(), nguoiDangNhapId))) {
                continue;
            }
            ketQua.add(new BieuQuyetThamDuResponse(
                    bieuQuyet.getCuocHop().getCuocHopId(),
                    bieuQuyet.getCuocHop().getTieuDe(),
                    bieuQuyet.getBieuQuyetId(),
                    bieuQuyet.getTieuDe(),
                    bieuQuyet.getThoiGianBatDau(),
                    bieuQuyet.getThoiGianKetThuc(),
                    bieuQuyet.getNghiQuyetId(),
                    trangThaiPhieuCuaToi(bieuQuyet,
                    nguoiDangNhapId),
                    phieuBieuQuyetRepository.countByBieuQuyet_BieuQuyetId(bieuQuyet.getBieuQuyetId()),
                    Math.toIntExact(thanhVienBieuQuyetRepository.demDanhSachBieuQuyet(bieuQuyet.getBieuQuyetId())),
                    bieuQuyet.isChoPhepSuaPhieu(),
                    bieuQuyet.getCheDoBieuQuyet()));
        }
        return Collections.unmodifiableList(ketQua);
    }

    // Historical results remain readable even when the anonymous-vote key is unavailable.
    // Null means unknown, not that the user did not vote. Voting still requires the key.
    private Boolean trangThaiPhieuCuaToi(BieuQuyet bieuQuyet, Integer nguoiDungId) {
        if ("AN_DANH".equals(bieuQuyet.getCheDoBieuQuyet()) && !khoaPhieuHopLe()) {
            return null;
        }
        return daBoPhieuCuaToi(bieuQuyet, nguoiDungId);
    }

    private boolean daBoPhieuCuaToi(BieuQuyet bieuQuyet, Integer nguoiDungId) {
        Integer id = bieuQuyet.getBieuQuyetId();
        if ("AN_DANH".equals(bieuQuyet.getCheDoBieuQuyet())) {
            return phieuBieuQuyetRepository.existsByBieuQuyet_BieuQuyetIdAndMaPhieu(id, taoMaPhieuAnDanh(id, nguoiDungId));
        } else {
            return phieuBieuQuyetRepository.existsByBieuQuyet_BieuQuyetIdAndNguoiDung_NguoiDungId(id, nguoiDungId);
        }
    }

    private boolean duocThamGiaLuotBieuQuyet(
            Integer bieuQuyetId,
            Integer nguoiDungId) {
        return thanhVienBieuQuyetRepository
                .demThanhVienTrongLuot(bieuQuyetId,
                        nguoiDungId) > 0
                || thanhVienBieuQuyetRepository.demDanhSachBieuQuyet(bieuQuyetId) == 0;
    }

    private void capNhatKhoangGio(BieuQuyet bieuQuyet, LocalDateTime batDau) {
        bieuQuyet.setThoiGianBatDau(batDau);
        bieuQuyet.setThoiGianKetThuc(batDau.plusMinutes(bieuQuyet.getThoiLuongPhut()));
    }

    private void kiemTraDuLieu(TaoBieuQuyetRequest request) {
        if (request == null
                || request.tieuDe() == null
                || request.tieuDe().isBlank()
                || request.tieuDe().strip().length() > 255) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Tiêu đề biểu quyết phải dài từ 1 đến 255 ký tự");
        }

        if (!"CONG_KHAI".equals(request.cheDoBieuQuyet())
                && !"AN_DANH".equals(request.cheDoBieuQuyet())) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Chế độ biểu quyết phải là CONG_KHAI hoặc AN_DANH");
        }

        if (request.thoiLuongPhut() != null) {
            if (request.thoiLuongPhut() <= 0) {
                throw loi(HttpStatus.BAD_REQUEST, "Thời lượng phải là số phút nguyên lớn hơn 0");
            }
            return;
        }
        if (request.thoiGianBatDau() == null
                || request.thoiGianKetThuc() == null
                || !request.thoiGianKetThuc().isAfter(request.thoiGianBatDau())) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Thời gian kết thúc phải sau thời gian bắt đầu");
        }
    }

    private List<String> chuanHoaPhuongAn(TaoBieuQuyetRequest request, String phuongThuc) {
        if ("TAN_THANH".equals(phuongThuc)) {
            return List.of("Đồng ý", "Không đồng ý", "Phiếu trắng");
        }
        if (!"CHON_MOT".equals(phuongThuc)) {
            throw loi(HttpStatus.BAD_REQUEST, "Chỉ hỗ trợ Có / Không hoặc chọn một phương án");
        }
        List<String> danhSach = request.phuongAn();
        if (danhSach == null
                || danhSach.size() < 2
                || danhSach.size() > 20
                || coPhuongAnNull(danhSach)) {
            throw loi(HttpStatus.BAD_REQUEST, "Nhập từ 2 đến 20 phương án");
        }
        List<String> phuongAnTam = new ArrayList<>();
        for (String chuoi : danhSach) {
            phuongAnTam.add(Normalizer.normalize(chuoi.strip(), Normalizer.Form.NFC));
        }
        List<String> phuongAn = Collections.unmodifiableList(phuongAnTam);
        if (coPhuongAnKhongHopLe(phuongAn)) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Mỗi phương án phải có nội dung trên một dòng, tối đa 255 ký tự");
        }
        if (demPhuongAnPhanBiet(phuongAn) != phuongAn.size()) {
            throw loi(HttpStatus.BAD_REQUEST, "Các phương án phải khác nhau");
        }
        return phuongAn;
    }

    private LuaChonBieuQuyet taoLuaChon(
            BieuQuyet bieuQuyet,
            String noiDung,
            int thuTu,
            boolean laPhieuTrang) {
        LuaChonBieuQuyet luaChon = new LuaChonBieuQuyet();
        luaChon.setBieuQuyet(bieuQuyet);
        luaChon.setNoiDungLuaChon(noiDung);
        luaChon.setThuTuHienThi(thuTu);
        luaChon.setLaLuaChonTrangThai(laPhieuTrang);
        return luaChon;
    }

    private ResponseStatusException loi(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }

    private boolean khoaPhieuHopLe() {
        try {
            return khoaPhieuBase64 != null
                    && Base64.getDecoder().decode(khoaPhieuBase64.strip()).length >= 32;
        } catch (IllegalArgumentException ex) {
            return false;
        }
    }

    private String taoMaPhieuAnDanh(Integer bieuQuyetId, Integer nguoiDungId) {
        if (!khoaPhieuHopLe()) {
            throw loi(HttpStatus.CONFLICT, "Chưa cấu hình khóa hợp lệ cho phiếu ẩn danh");
        }
        byte[] khoa;

        try {
            khoa = Base64.getDecoder().decode(khoaPhieuBase64.strip());
        } catch (IllegalArgumentException ex) {
            throw loi(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Khóa mã phiếu ẩn danh phải có định dạng Base64");
        }

        if (khoa.length < 32) {
            throw loi(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Chưa cấu hình khóa hợp lệ cho phiếu ẩn danh");
        }
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(khoa, "HmacSHA256"));
            String duLieu = "bieu-quyet:" + bieuQuyetId + ":" + nguoiDungId;
            byte[] ma = mac.doFinal(duLieu.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(ma);
        } catch (GeneralSecurityException ex) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Không thể tạo mã phiếu ẩn danh",
                    ex);
        }
    }

    private BieuQuyet timVaKhoaBieuQuyet(Integer cuocHopId, Integer bieuQuyetId) {
        return bieuQuyetRepository
                .findByIdAndCuocHopIdForUpdate(bieuQuyetId, cuocHopId)
                .orElseThrow(
                        () -> loi(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy biểu quyết thuộc cuộc họp này"));
    }

    private BieuQuyet timBieuQuyetDuocPhepXem(
            Integer cuocHopId,
            Integer bieuQuyetId,
            Integer nguoiDangNhapId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDangNhapId);

        if (cuocHopId == null
                || cuocHopId <= 0
                || bieuQuyetId == null
                || bieuQuyetId <= 0) {
            throw loi(
                    HttpStatus.BAD_REQUEST,
                    "Mã cuộc họp hoặc mã biểu quyết không hợp lệ");
        }
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(
                        () -> loi(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        boolean laChuTri = ThaoTacCuocHop
                .laNguoiChuTri(cuocHop,
                        nguoiDangNhapId);

        if (!laChuTri
                && !thanhVienCuocHopRepository
                        .existsByCuocHop_CuocHopIdAndNguoiDung_NguoiDungIdAndTrangThaiMoiNot(cuocHopId,
                                nguoiDangNhapId,
                                "DA_HUY")) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền xem biểu quyết của cuộc họp này");
        }
        BieuQuyet bieuQuyet = timBieuQuyetThuocCuocHop(bieuQuyetId, cuocHopId);

        if ("NHAP".equals(bieuQuyet.getTrangThai()) && !laChuTri) {
            throw loi(
                    HttpStatus.FORBIDDEN,
                    "Chỉ người chủ trì được xem biểu quyết nháp");
        }

        return bieuQuyet;
    }

    @Transactional(readOnly = true)
    public LuuTaiLieuCuocHopResponses.TepTaiLieu taiLieuNghiQuyet(
            Integer cuocHopId,
            Integer bieuQuyetId,
            Integer nguoiDungId) {
        BieuQuyet bieuQuyet = timBieuQuyetDuocPhepXem(cuocHopId, bieuQuyetId, nguoiDungId);
        return nghiQuyetService.docTep(cuocHopId, bieuQuyet.getTaiLieuNghiQuyetId());
    }

    // Chỉ dùng khi bên gọi đã kiểm tra quyền soạn biên bản.
    List<TongHopDaDong> layTongHopDaDong(Integer cuocHopId) {
        List<BieuQuyet> daDong = layPhienDaDong(cuocHopId);
        Set<Integer> idsDaDong = new HashSet<>();
        for (BieuQuyet bieuQuyet : daDong) {
            idsDaDong.add(bieuQuyet.getBieuQuyetId());
        }
        Map<Integer, Integer> phienGoc = new HashMap<>();
        Map<Integer, Integer> phienLai = new HashMap<>();
        for (BieuQuyetLaiResponses.Lan lan : BieuQuyetLaiService.docLichSu(nhatKy, cuocHopId)) {
            // Bản nháp chưa đóng hoặc đã xóa không thay thế kết quả lịch sử.
            if (idsDaDong.contains(lan.phienGocId()) && idsDaDong.contains(lan.phienMoiId())) {
                phienGoc.putIfAbsent(lan.phienMoiId(), lan.phienGocId());
                phienLai.putIfAbsent(lan.phienGocId(), lan.phienMoiId());
            }
        }
        List<TongHopDaDong> ketQua = new ArrayList<>();
        for (BieuQuyet bieuQuyet : daDong) {
            ketQua.add(new TongHopDaDong(
                    bieuQuyet.getTieuDe(),
                    bieuQuyet.getPhuongThuc(),
                    taoKetQuaBieuQuyet(bieuQuyet,
                    false,
                    false),
                    phienGoc.get(bieuQuyet.getBieuQuyetId()),
                    phienLai.get(bieuQuyet.getBieuQuyetId())));
        }
        return Collections.unmodifiableList(ketQua);
    }

    /** So sánh số phiếu và số cử tri theo ngưỡng của phiên, độc lập với tỷ lệ mở cuộc họp. */
    static boolean datNguongThamGia(long soPhieu, long soCuTri, java.math.BigDecimal nguong) {
        return nguong == null
                || nguong.signum() == 0
                || (soCuTri > 0
                        && java.math.BigDecimal
                                .valueOf(soPhieu)
                                .multiply(java.math.BigDecimal.valueOf(100))
                                .compareTo(nguong
                                                .multiply(
                                                        java.math.BigDecimal.valueOf(soCuTri))) >= 0);
    }

    private record KetQuaDanDau(Integer luaChonId, boolean hoaPhieu) {
    }

    /** Phiếu trắng và không ý kiến vẫn có trong thống kê, nhưng không thắng phiên tán thành. */
    private static KetQuaDanDau timLuaChonDanDau(List<KetQuaLuaChon> cacLuaChon, String phuongThuc) {
        long caoNhat = 0;
        Integer luaChonId = null;
        boolean hoaPhieu = false;
        for (KetQuaLuaChon muc : cacLuaChon) {
            if ("TAN_THANH".equals(phuongThuc)
                    && ("Phiếu trắng".equals(muc.noiDung()) || "Không ý kiến".equals(muc.noiDung()))) {
                continue;
            }
            if (muc.soPhieu() > caoNhat) {
                caoNhat = muc.soPhieu();
                luaChonId = muc.luaChonId();
                hoaPhieu = false;
            } else if (caoNhat > 0 && muc.soPhieu() == caoNhat) {
                hoaPhieu = true;
            }
        }
        return new KetQuaDanDau(hoaPhieu ? null : luaChonId, hoaPhieu);
    }

    /** Tách số phiếu của từng phương án khỏi điều kiện đủ tỷ lệ để công nhận kết quả. */
    private KetQuaBieuQuyetResponse taoKetQuaBieuQuyet(
            BieuQuyet bieuQuyet,
            boolean xemLyDo,
            boolean xemPhieuCongKhai) {
        Integer bieuQuyetId = bieuQuyet.getBieuQuyetId();
        Map<Integer, Long> soPhieuTheoLuaChon = new HashMap<>();
        for (PhieuBieuQuyetRepository.SoPhieuTheoLuaChon dong : phieuBieuQuyetRepository.demPhieuTheoLuaChon(bieuQuyetId)) {
            soPhieuTheoLuaChon.put(dong.getLuaChonId(), dong.getSoPhieu());
        }
        // Chỉ dùng để đọc dữ liệu nếu bản thử nghiệm chọn nhiều đã được cài trước đó.
        if ("CHON_NHIEU".equals(bieuQuyet.getPhuongThuc())) {
            for (PhieuBieuQuyetRepository.SoPhieuTheoLuaChon dong : phieuBieuQuyetRepository.demPhuongAnBoSung(bieuQuyetId)) {
                soPhieuTheoLuaChon.merge(dong.getLuaChonId(), dong.getSoPhieu(), Long::sum);
            }
        }
        List<KetQuaLuaChon> ketQuaLuaChonTam = new ArrayList<>();
        for (LuaChonBieuQuyet luaChon : luaChonBieuQuyetRepository
                .findByBieuQuyet_BieuQuyetIdOrderByThuTuHienThiAsc(bieuQuyetId)) {
            ketQuaLuaChonTam.add(new KetQuaLuaChon(
                    luaChon.getLuaChonId(),
                    luaChon.getNoiDungLuaChon(),
                    soPhieuTheoLuaChon.getOrDefault(luaChon.getLuaChonId(),
                    0L)));
        }
        List<KetQuaLuaChon> ketQuaLuaChon = Collections.unmodifiableList(ketQuaLuaChonTam);
        long tongSoPhieu = phieuBieuQuyetRepository.countByBieuQuyet_BieuQuyetId(bieuQuyetId);
        long soNguoiDuocBieuQuyet = thanhVienBieuQuyetRepository
                .demDanhSachBieuQuyet(bieuQuyetId);
        KetQuaDanDau danDau = timLuaChonDanDau(ketQuaLuaChon, bieuQuyet.getPhuongThuc());
        boolean datNguong = !Boolean.FALSE.equals(bieuQuyet.getDatTyLeThamGiaKhiDong());
        boolean congKhai = "CONG_KHAI".equals(bieuQuyet.getCheDoBieuQuyet());

        // Giữ null khi không công bố danh tính, kể cả trong báo cáo đối chiếu nội bộ.
        List<KetQuaBieuQuyetResponse.PhieuCongKhai> phieuCongKhai = null;
        if (congKhai && xemPhieuCongKhai && "DA_DONG".equals(bieuQuyet.getTrangThai())
                && !"CHON_NHIEU".equals(bieuQuyet.getPhuongThuc())) {
            phieuCongKhai = layPhieuCongKhai(bieuQuyetId);
        }
        return new KetQuaBieuQuyetResponse(
                bieuQuyetId,
                bieuQuyet.getTrangThai(),
                soNguoiDuocBieuQuyet,
                tongSoPhieu,
                datNguong ? danDau.luaChonId() : null,
                datNguong && danDau.hoaPhieu(),
                ketQuaLuaChon,
                bieuQuyet.getKetQuaNghiQuyet(),
                xemLyDo && congKhai && bieuQuyet.getNghiQuyetId() != null
                        ? phieuBieuQuyetRepository.layLyDoKhongDongY(bieuQuyetId)
                        : List.of(),
                bieuQuyet.getCheDoBieuQuyet(),
                phieuCongKhai,
                "DA_DONG".equals(bieuQuyet.getTrangThai())
                        && bieuQuyet.getDatTyLeThamGiaKhiDong() == null
                                ? null
                                : bieuQuyet.getTyLeThamGiaToiThieu(),
                "DA_DONG".equals(bieuQuyet.getTrangThai())
                        ? !Boolean.FALSE.equals(bieuQuyet.getDatTyLeThamGiaKhiDong())
                        : datNguongThamGia(
                                tongSoPhieu,
                                soNguoiDuocBieuQuyet,
                                bieuQuyet.getTyLeThamGiaToiThieu()));
    }

    private BieuQuyetLaiResponses.Lan timLanBieuQuyetLai(Integer cuocHopId, Integer id) {
        for (BieuQuyetLaiResponses.Lan lan : BieuQuyetLaiService.docLichSu(nhatKy, cuocHopId)) {
            if (!id.equals(lan.phienMoiId())) {
                continue;
            }
            return lan;
        }
        return null;
    }

    private String layKetQuaNghiQuyetGoc(BieuQuyetLaiResponses.Lan lanLai, Integer cuocHopId) {
        BieuQuyet bieuQuyet =
                bieuQuyetRepository
                        .findByIdAndCuocHopIdForUpdate(lanLai.phienGocId(), cuocHopId)
                        .orElse(null);
        if (bieuQuyet == null) {
            return null;
        }
        String giaTri = bieuQuyet.getKetQuaNghiQuyet();
        if (giaTri == null) {
            return null;
        }
        return giaTri;
    }

    private boolean laPhienBieuQuyetLai(Integer cuocHopId, Integer id) {
        for (BieuQuyetLaiResponses.Lan lan : BieuQuyetLaiService.docLichSu(nhatKy, cuocHopId)) {
            if (id.equals(lan.phienMoiId())) {
                return true;
            }
        }
        return false;
    }

    private boolean coIdKhongHopLe(List<Integer> nguoiDuocBieuQuyetIds) {
        for (Integer ma : nguoiDuocBieuQuyetIds) {
            if (ma == null || ma <= 0) {
                return true;
            }
        }
        return false;
    }

    private BieuQuyet timPhienGanNhat(Integer cuocHopId, NghiQuyetResponses.Muc nghiQuyet) {
        for (BieuQuyet bieuQuyet :
                bieuQuyetRepository.findByCuocHop_CuocHopIdOrderByBieuQuyetIdDesc(cuocHopId)) {
            if (!Objects.equals(bieuQuyet.getNghiQuyetId(), nghiQuyet.nghiQuyetId())) {
                continue;
            }
            return bieuQuyet;
        }
        return null;
    }

    private long demPhieuDanDau(KetQuaBieuQuyetResponse ketQua) {
        for (KetQuaLuaChon ketQuaLuaChon : ketQua.luaChon()) {
            if (!ketQuaLuaChon.luaChonId().equals(ketQua.luaChonThangId())) {
                continue;
            }
            long soPhieu = ketQuaLuaChon.soPhieu();
            return soPhieu;
        }
        return 0;
    }

    private boolean coPhuongAnNull(List<String> danhSach) {
        for (String giaTri : danhSach) {
            if (giaTri == null) {
                return true;
            }
        }
        return false;
    }

    private boolean coPhuongAnKhongHopLe(List<String> phuongAn) {
        for (String giaTri : phuongAn) {
            if (giaTri.isBlank()
                    || giaTri.length() > 255
                    || giaTri.indexOf('\n') >= 0
                    || giaTri.indexOf('\r') >= 0) {
                return true;
            }
        }
        return false;
    }

    private long demPhuongAnPhanBiet(List<String> phuongAn) {
        Set<String> daGap = new HashSet<>();
        long soLuong = 0;
        for (String giaTri : phuongAn) {
            String giaTriChuan = giaTri.toLowerCase(Locale.ROOT);
            if (!daGap.add(giaTriChuan)) {
                continue;
            }
            soLuong++;
        }
        return soLuong;
    }

    private BieuQuyet timBieuQuyetThuocCuocHop(Integer bieuQuyetId, Integer cuocHopId) {
        BieuQuyet bieuQuyet = bieuQuyetRepository.findById(bieuQuyetId).orElse(null);
        if (bieuQuyet == null || !cuocHopId.equals(bieuQuyet.getCuocHop().getCuocHopId())) {
            throw loi(HttpStatus.NOT_FOUND, "Không tìm thấy biểu quyết thuộc cuộc họp này");
        }
        return bieuQuyet;
    }

    private List<BieuQuyet> layPhienDaDong(Integer cuocHopId) {
        List<BieuQuyet> ketQua = new ArrayList<>();
        for (BieuQuyet bieuQuyet :
                bieuQuyetRepository.findByCuocHop_CuocHopIdOrderByBieuQuyetIdDesc(cuocHopId)) {
            if (!"DA_DONG".equals(bieuQuyet.getTrangThai())) {
                continue;
            }
            ketQua.add(bieuQuyet);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private List<KetQuaBieuQuyetResponse.PhieuCongKhai> layPhieuCongKhai(Integer bieuQuyetId) {
        List<KetQuaBieuQuyetResponse.PhieuCongKhai> ketQua = new ArrayList<>();
        for (PhieuBieuQuyetRepository.PhieuCongKhai phieu :
                phieuBieuQuyetRepository.layPhieuCongKhai(bieuQuyetId)) {
            KetQuaBieuQuyetResponse.PhieuCongKhai mucPhieu =
                    new KetQuaBieuQuyetResponse.PhieuCongKhai(
                            phieu.getHoTen(), phieu.getLuaChonId());
            ketQua.add(mucPhieu);
        }
        return Collections.unmodifiableList(ketQua);
    }
}
