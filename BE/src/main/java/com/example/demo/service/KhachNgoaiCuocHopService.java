package com.example.demo.service;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.StringJoiner;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.request.MoiKhachNgoaiRequest;
import com.example.demo.dto.request.NoiDungThuMoi;
import com.example.demo.dto.response.ChiTietKeHoachPheDuyetResponse;
import com.example.demo.dto.response.KhachNgoaiCuocHopResponse;
import com.example.demo.dto.response.KhachNgoaiCuocHopResponses.LoiMoiKhach;
import com.example.demo.dto.response.KhachNgoaiCuocHopResponses.TaiLieuCongBo;
import com.example.demo.dto.response.KhachNgoaiCuocHopResponses.TepCoTheChiaSe;
import com.example.demo.dto.response.KhachNgoaiCuocHopResponses.TepCongBo;
import com.example.demo.dto.response.LuuTaiLieuCuocHopResponses;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KhachMoi;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.PhongHop;
import com.example.demo.entity.TaiLieuCuocHop;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.model.LienKetLoiMoiKhachModel;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import com.example.demo.repository.KhachMoiRepository;
import com.example.demo.repository.KhachNgoaiCuocHopRepository;
import com.example.demo.repository.NguoiDungRepository;
import com.example.demo.repository.TaiLieuCuocHopRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;
import com.example.demo.repository.projection.KhachNgoaiCuocHopProjection;

import lombok.RequiredArgsConstructor;

/** Quản lý lời mời ngoài cơ quan, phản hồi của khách và tài liệu được chia sẻ. */
@Service
@RequiredArgsConstructor
public class KhachNgoaiCuocHopService {
    private static final String TAI_LIEU_BO_SUNG = "CHIA_SE_KHACH_NGOAI";
    @Value("${app.upload.root:uploads}")
    private String thuMucUploadRoot;

    private Path thuMucKhach() {
        return Path.of(thuMucUploadRoot, "chia-se-khach-ngoai").toAbsolutePath().normalize();
    }

    private final TaiKhoanKhachService taiKhoan;
    private final com.example.demo.repository.LichHopRepository lichRepo;
    private final LienKetLoiMoiKhachService lienKet;
    private final KhachNgoaiCuocHopRepository truyVanKhachNgoaiCuocHop;
    private final NoiDungLoiMoiKhachService noiDungLoiMoi;
    private final LuuTaiLieuCuocHopService luuTaiLieu;
    private final TaiLieuCuocHopRepository taiLieuRepository;
    @Value("${app.upload.ke-hoach-dir:uploads/ke-hoach-cuoc-hop}")
    private String thuMucKeHoach;
    @Value("${app.upload.de-xuat-dir:uploads/de-xuat-cuoc-hop}")
    private String thuMucDeXuat;

    private final CuocHopRepository cuocHopRepository;
    private final YeuCauPheDuyetRepository yeuCauPheDuyetRepository;
    private final KhachMoiRepository khachMoiRepository;
    private final KhachMoiCuocHopRepository khachMoiCuocHopRepository;
    private final NguoiDungRepository nguoiDungRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final PhanCongXuLyKeHoachService phanCongXuLyKeHoachService;
    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final Environment environment;
    private final ThongTinThuMoiDaDuyet thongTinThuMoi;
    private final CapNhatHoSoRealtime capNhatRealtime;
    @PersistenceContext
    private EntityManager entityManager;

    @Transactional(readOnly = true)
    public List<KhachNgoaiCuocHopResponse> layDanhSach(Integer cuocHopId, Integer nguoiDungId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        CuocHop cuocHop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        if (!phanCongXuLyKeHoachService.laThuKyThamGia(cuocHopId, nguoiDungId)
                && !phanCongXuLyKeHoachService.laThuKyDuocBanGiaoHoSo(cuocHop, nguoiDungId)
                && !ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền xem danh sách khách ngoài");
        }
        List<KhachNgoaiCuocHopResponse> ketQua = new ArrayList<>();
        for (KhachMoiCuocHop khachMoiCuocHop : khachMoiCuocHopRepository
                .findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(cuocHopId)) {
            ketQua.add(KhachNgoaiCuocHopService.chuyenResponse(khachMoiCuocHop));
        }
        return Collections.unmodifiableList(ketQua);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public KhachNgoaiCuocHopResponse moiQuaEmail(
            Integer cuocHopId,
            Integer thuKyId,
            MoiKhachNgoaiRequest request) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy cuộc họp"));
        if (!phanCongXuLyKeHoachService.laThuKyToChuc(cuocHop, thuKyId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ thư ký tổ chức được mời khách ngoài");
        }

        YeuCauPheDuyet keHoach = yeuCauPheDuyetRepository
                .findFirstByCuocHop_CuocHopIdAndLoaiYeuCauOrderByYeuCauPheDuyetIdDesc(cuocHopId,
                        LoaiYeuCau.KE_HOACH_CUOC_HOP)
                .orElse(null);
        // Kiểm tra lịch hiện hành trước khi gửi lời mời để khách nhận đúng thông tin đã duyệt.
        if (!ThaoTacCuocHop.coLichMoiThamDu(cuocHop, keHoach)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cần kế hoạch đã duyệt và lịch đã xác nhận còn hiệu lực để mời khách ngoài");
        }
        if (!(Boolean.TRUE.equals(cuocHop.getCoKhachMoiBenNgoai())
                || "BEN_NGOAI".equals(cuocHop.getPhamViCuocHop()))
                || !"LANH_DAO".equals(keHoach.getCapPheDuyet())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cần bổ sung khách ngoài vào kế hoạch và trình lãnh đạo duyệt trước khi gửi thư");
        }

        String email = request.email().strip().toLowerCase(Locale.ROOT);

        if (nguoiDungRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email này thuộc tài khoản nội bộ. Hãy mời qua mục Thành viên");
        }
        KhachMoiCuocHop loiMoi = khachMoiCuocHopRepository
                .findFirstByCuocHop_CuocHopIdAndKhachMoi_EmailIgnoreCaseOrderByKhachMoiCuocHopIdAsc(
                        cuocHopId,
                        email)
                .orElseGet(KhachMoiCuocHop::new);
        boolean moiLai = "DA_HUY".equals(loiMoi.getTrangThaiMoi());
        if (moiLai || loiMoi.getKhachMoiCuocHopId() == null) {
            kiemTraCho(cuocHop, ThaoTacCuocHop.lichHienHanh(cuocHop));
        }
        datLaiLoiMoiDaHuy(request, loiMoi, moiLai);
        if (chuanHoa(request.loaiKhach()) != null) {
            if (!List.of("BAT_BUOC", "THONG_THUONG", "DU_THINH").contains(request.loaiKhach())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Loại khách không hợp lệ");
            }
            loiMoi.setLoaiKhach(request.loaiKhach());
        }

        LichHop lich = ThaoTacCuocHop.lichHienHanh(cuocHop);
        String diaDiemHop = layDiaDiemHop(cuocHop, lich, request.duongDanHop());
        LienKetLoiMoiKhachModel.MaMoi maMoi = lienKet.taoMa();
        boolean capNhat = loiMoi.getKhachMoiCuocHopId() != null;
        KhachMoi khachMoi;
        if (loiMoi.getKhachMoi() != null) {
            khachMoi = loiMoi.getKhachMoi();
        } else {
            khachMoi = khachMoiRepository.findFirstByEmailIgnoreCaseOrderByKhachMoiIdAsc(email).orElseGet(KhachMoi::new);
        }
        if (!"HOAT_DONG".equals(khachMoi.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Hồ sơ khách mời này đã ngừng hoạt động");
        }
        if (khachMoi.getKhachMoiId() == null) {
            khachMoi.setHoTen(request.hoTen().strip());
            khachMoi.setEmail(email);
            khachMoi.setDonViCongTac(chuanHoa(request.donViCongTac()));
            khachMoi.setChucVu(chuanHoa(request.chucVu()));
            khachMoiRepository.save(khachMoi);
        }

        loiMoi.setKhachMoi(khachMoi);
        loiMoi.setCuocHop(cuocHop);
        loiMoi
                .capMaTruyCap(maMoi.bam(),
                        ThaoTacCuocHop.laCuocHopTrucTuyen(cuocHop)
                                ? request.duongDanHop().strip()
                                : null,
                        lich.getThoiGianKetThuc().plusDays(7));
        // Ghi và kiểm tra ràng buộc trước khi gửi. Lỗi SMTP làm giao dịch quay lui.
        khachMoiCuocHopRepository.saveAndFlush(loiMoi);
        ThongTinThuMoiDaDuyet.DuLieu thongTin = thongTinThuMoi.doc(keHoach);
        TepThuMoi tep = TepThuMoi.doc(request.thuMoi().tepDinhKem(), thongTin.lichHopId());
        lienKet
                .ghiNhan(loiMoi,
                        maMoi,
                        moiLai
                                ? "Mời lại: " + request.lyDoMoiLai().strip()
                                : capNhat ? "Cập nhật thư mời" : "Phát hành thư mời");
        noiDungLoiMoi
                .luuNoiDungThuMoi(loiMoi, thongTin.chuDe(request.thuMoi()), request.thuMoi(), tep);
        String tam = taiKhoan.capTam(khachMoi.getEmail());
        String huongDan = maMoi.duongDan() + "\nTài khoản: " + khachMoi.getEmail()
                + (tam == null
                        ? "\nDùng mật khẩu bạn đã đặt."
                        : "\nMật khẩu tạm: " + tam
                                + "\nCó hiệu lực 24 giờ. Dùng thư mới nhất và đổi mật khẩu khi đăng nhập lần đầu.");
        guiThuMoi(khachMoi,
                thongTin,
                ThaoTacCuocHop.laCuocHopTrucTuyen(cuocHop)
                        ? "Trực tuyến · đăng nhập và xác nhận để xem phòng họp"
                        : diaDiemHop,
                request,
                huongDan,
                tep);
        capNhatRealtime.baoNguoiPhuTrach(cuocHop);
        return chuyenResponse(loiMoi);
    }

    /** Khi mời lại, thu hồi liên kết cũ và yêu cầu khách phản hồi, điểm danh lại. */
    private void datLaiLoiMoiDaHuy(MoiKhachNgoaiRequest request, KhachMoiCuocHop loiMoi, boolean moiLai) {
        if (moiLai) {
            if (chuanHoa(request.lyDoMoiLai()) == null) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Nhập lý do mời lại khách đã thu hồi");
            }
            truyVanKhachNgoaiCuocHop.thuHoiHet(loiMoi.getKhachMoiCuocHopId());
            loiMoi.setTrangThaiMoi("CHO_PHAN_HOI");
            loiMoi.setTrangThaiThamDu("CHUA_DIEM_DANH");
            loiMoi.setThoiGianDiemDanh(null);
            loiMoi.setNgayMoi(LocalDateTime.now());
            loiMoi.setTuongTacKhach(null);
            loiMoi.setNhanDoiLich(false);
        }
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void thuHoiLoiMoi(Integer cuocHopId, Integer thuKyId, Integer khachId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop cuocHop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(KhachNgoaiCuocHopService::khongTimThayLoiMoi);
        if (!phanCongXuLyKeHoachService.laThuKyToChuc(cuocHop, thuKyId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ thư ký tổ chức được thu hồi lời mời khách ngoài");
        }
        KhachMoiCuocHop loiMoi = timLoiMoiCuaKhach(khachId, cuocHopId);
        if ("DA_HUY".equals(loiMoi.getTrangThaiMoi())) {
            return;
        }
        if (!ThaoTacCuocHop.coTheThuHoiLoiMoi(cuocHop)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ thu hồi lời mời còn hiệu lực trước khi cuộc họp bắt đầu và khi không chờ chốt dời lịch");
        }
        loiMoi.setTrangThaiMoi("DA_HUY");
        loiMoi.setTuongTacKhach(null);
        capNhatRealtime.baoCuocHop(loiMoi.getCuocHop(), null);
        truyVanKhachNgoaiCuocHop.thuHoiHet(khachId);
        lienKet.ghiNhan(loiMoi, lienKet.taoMa(), "Đã thu hồi lời mời");
        capNhatRealtime.baoNguoiPhuTrach(cuocHop);
    }

    @Transactional(readOnly = true)
    public LoiMoiKhach xemLoiMoi(String ma) {
        return taoLoiMoiKhach(timLoiMoi(ma));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public LoiMoiKhach phanHoi(String ma, boolean thamDu, boolean nhanDoiLich, String trangThaiCu) {
        KhachMoiCuocHop loiMoi = timLoiMoi(ma);
        cuocHopRepository.findByIdForUpdate(loiMoi.getCuocHop().getCuocHopId())
                .orElseThrow(KhachNgoaiCuocHopService::khongTimThayLoiMoi);
        // Đọc lại trạng thái sau khi khóa để hai phản hồi đồng thời không ghi đè nhau.
        entityManager.refresh(loiMoi);
        entityManager.refresh(loiMoi.getCuocHop());
        if (!taoLoiMoiKhach(loiMoi).duocPhanHoi()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Lời mời hiện không nhận phản hồi");
        }
        if (!loiMoi.getTrangThaiMoi().equals(trangThaiCu)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phản hồi đã thay đổi. Vui lòng tải lại.");
        }
        if (thamDu && "TU_CHOI".equals(trangThaiCu)) {
            kiemTraCho(loiMoi.getCuocHop(), ThaoTacCuocHop.lichHienHanh(loiMoi.getCuocHop()));
        }
        loiMoi.setTrangThaiMoi(thamDu ? "DONG_Y" : "TU_CHOI");
        if (!thamDu) {
            loiMoi.setTuongTacKhach(null);
        }
        loiMoi.setNhanDoiLich(!thamDu && nhanDoiLich);
        lienKet
                .ghiNhan(loiMoi,
                        lienKet.taoMa(),
                        thamDu
                                ? "Đã xác nhận tham dự"
                                : nhanDoiLich ? "Từ chối, muốn nhận lịch mới" : "Từ chối tham dự");
        capNhatRealtime.baoCuocHop(loiMoi.getCuocHop(), null);
        return taoLoiMoiKhach(loiMoi);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public LoiMoiKhach phanHoiLichMoi(String ma, Integer lichHopId, boolean dongY) {
        KhachMoiCuocHop loiMoi = timLoiMoi(ma);
        cuocHopRepository.findByIdForUpdate(loiMoi.getCuocHop().getCuocHopId())
                .orElseThrow(KhachNgoaiCuocHopService::khongTimThayLoiMoi);
        entityManager.refresh(loiMoi);
        entityManager.refresh(loiMoi.getCuocHop());
        LoiMoiKhach hienTai = taoLoiMoiKhach(loiMoi);
        if (!hienTai.duocPhanHoiLichMoi()
                || !java.util.Objects.equals(lichHopId, hienTai.lichDoiId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Lịch này đã ngừng nhận phản hồi");
        }
        if (truyVanKhachNgoaiCuocHop
                .phanHoiDoiLich(dongY, lichHopId, loiMoi.getKhachMoiCuocHopId()) != 1) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể lưu phản hồi lịch này");
        }
        lienKet
                .ghiNhan(loiMoi,
                        lienKet.taoMa(),
                        dongY ? "Đã đồng ý lịch đề xuất" : "Không đồng ý lịch đề xuất");
        capNhatRealtime.baoCuocHop(loiMoi.getCuocHop(), null);
        return taoLoiMoiKhach(loiMoi);
    }

    public record MucMoi(
            int id,
            String tieuDe,
            String trangThai,
            String loaiKhach,
            DeXuatKhach deXuat,
            String giaiDoan,
            String diemDanh) {
    }

    public record DeXuatKhach(
            Integer lichHopId,
            String tieuDe,
            LocalDateTime batDauCu,
            LocalDateTime ketThucCu,
            String tenPhongCu,
            LocalDateTime batDauMoi,
            LocalDateTime ketThucMoi,
            String tenPhongMoi,
            String lyDo,
            LocalDateTime hanPhanHoi,
            Boolean dongY,
            boolean conHan) {
    }

    private String tenPhong(LichHop lichHop) {
        if (lichHop == null) {
            return null;
        }
        PhongHop p = lichHop.getPhongHop();
        if (p == null) {
            return "Trực tuyến";
        }
        return p.getTenPhongHop() + (chuanHoa(p.getViTri()) == null ? "" : " · " + p.getViTri());
    }

    /** Chọn đề xuất dời lịch mới nhất còn phù hợp với phản hồi của khách. */
    private DeXuatKhach deXuatKhach(KhachMoiCuocHop khachMoi) {
        CuocHop cuocHop = khachMoi.getCuocHop();
        if (!ThaoTacCuocHop.choXacNhanDoiLich(cuocHop)
                || "DA_HUY".equals(cuocHop.getTrangThai())
                || ("TU_CHOI".equals(khachMoi.getTrangThaiMoi()) && !khachMoi.isNhanDoiLich())) {
            return null;
        }
        LichHop lichDeXuat = timLichDangDeXuat(cuocHop);
        if (lichDeXuat == null || lichDeXuat.getLichThayThe() == null) {
            return null;
        }
        LichHop lichCu = lichDeXuat.getLichThayThe();
        LocalDateTime hanPhanHoi = ThaoTacLichHop.hanPhanHoiDoiLich(lichDeXuat);
        return taoDeXuatChoKhach(lichDeXuat, khachMoi, cuocHop, lichCu, hanPhanHoi);
    }

    @Transactional(readOnly = true)
    public List<MucMoi> danhSachCuaToi(String token) {
        int id = taiKhoan.chuPhien(token);
        return layDanhSachLoiMoi(id);
    }

    KhachMoiCuocHop timLoiMoi(String ma) {
        if (ma == null || !ma.matches("[A-Za-z0-9_-]{43}:[1-9][0-9]{0,9}")) {
            throw TaiKhoanKhachService.tuChoi();
        }
        int id = taiKhoan.chuPhien(ma.substring(0, 43));
        long khach = Long.parseLong(ma.substring(44));
        if (khach > Integer.MAX_VALUE) {
            throw khongTimThayLoiMoi();
        }
        KhachMoiCuocHop loiMoi = timKhachDangHoatDong(khach, id);
        if (!conHan(loiMoi)) {
            throw khongTimThayLoiMoi();
        }
        return loiMoi;
    }

    private boolean conHan(KhachMoiCuocHop loiMoi) {
        LichHop lich = ThaoTacCuocHop.lichHienHanh(loiMoi.getCuocHop());
        LocalDateTime han = loiMoi.getHanTruyCap();
        if (han == null) {
            return false;
        }
        if (lich != null && lich.getThoiGianKetThuc().plusDays(7).isAfter(han)) {
            han = lich.getThoiGianKetThuc().plusDays(7);
        }
        return han.isAfter(LocalDateTime.now());
    }

    private LoiMoiKhach taoLoiMoiKhach(KhachMoiCuocHop loiMoi) {
        CuocHop cuocHop = loiMoi.getCuocHop();
        LichHop lich = ThaoTacCuocHop.lichHienHanh(cuocHop);
        boolean choDoi = ThaoTacCuocHop.choXacNhanDoiLich(cuocHop);
        LichHop lichDeXuat = choDoi ? timLichDangDeXuat(cuocHop) : null;
        KhachNgoaiCuocHopProjection.PhanHoiLichMoi phanHoiLich = lichDeXuat == null
                ? null
                : truyVanKhachNgoaiCuocHop
                        .layPhanHoi(lichDeXuat.getLichHopId(), loiMoi.getKhachMoiCuocHopId())
                        .orElse(null);
        boolean lichHieuLuc = lich != null && !choDoi && !"DA_HUY".equals(cuocHop.getTrangThai());
        YeuCauPheDuyet hoSo = keHoachDaDuyet(cuocHop.getCuocHopId());
        ChiTietKeHoachPheDuyetResponse banChup;
        if (hoSo == null) {
            banChup = null;
        } else {
            banChup = thongTinThuMoi.docBanChup(hoSo);
        }
        ThongTinThuMoiDaDuyet.DuLieu duLieu;
        if (lich != null && hoSo != null) {
            duLieu = thongTinThuMoi.doc(hoSo);
        } else {
            duLieu = null;
        }
        boolean duocPhanHoi = lichHieuLuc
                && duLieu != null
                && duLieu.thoiGianBatDau().isAfter(LocalDateTime.now())
                && !ThaoTacCuocHop.daBatDau(cuocHop)
                && !ThaoTacCuocHop.daKetThuc(cuocHop)
                && loiMoi.getThoiGianDiemDanh() == null
                && List.of("CHO_PHAN_HOI", "DONG_Y", "TU_CHOI").contains(loiMoi.getTrangThaiMoi());
        return new LoiMoiKhach(
                loiMoi.getKhachMoi().getHoTen(),
                banChup == null ? cuocHop.getTieuDe() : banChup.tieuDe(),
                banChup == null ? null : banChup.noiDungDuKien(),
                banChup == null ? null : banChup.tenChuTri(),
                cuocHop.getLoaiHinh(),
                duLieu == null ? null : duLieu.diaDiem(),
                lichHieuLuc
                                && !ThaoTacCuocHop.daKetThuc(cuocHop)
                                && duLieu != null
                                && "DONG_Y".equals(loiMoi.getTrangThaiMoi())
                        ? loiMoi.getDuongDanHop()
                        : null,
                duLieu == null ? null : duLieu.thoiGianBatDau(),
                duLieu == null ? null : duLieu.thoiGianKetThuc(),
                choDoi ? "CHO_DOI_LICH" : duLieu == null ? "DA_HUY" : "DA_XAC_NHAN",
                loiMoi.getTrangThaiMoi(),
                duocPhanHoi,
                loiMoi.isNhanDoiLich(),
                loiMoi.getLoaiKhach(),
                cuocHop.getMaCuocHop(),
                banChup == null ? null : banChup.mucTieu(),
                lichDeXuat == null ? null : lichDeXuat.getThoiGianBatDau(),
                lichDeXuat == null ? null : lichDeXuat.getThoiGianKetThuc(),
                lichDeXuat == null ? null : lichDeXuat.getLichHopId(),
                lichDeXuat == null ? null : lichDeXuat.getLyDoThayDoi(),
                lichDeXuat == null ? null : ThaoTacLichHop.hanPhanHoiDoiLich(lichDeXuat),
                phanHoiLich == null ? null : phanHoiLich.dongY(),
                phanHoiLich != null
                        && ThaoTacLichHop.hanPhanHoiDoiLich(lichDeXuat).isAfter(LocalDateTime.now())
                        && (!"TU_CHOI".equals(loiMoi.getTrangThaiMoi()) || loiMoi.isNhanDoiLich())
                        && !"DA_HUY".equals(loiMoi.getTrangThaiMoi())
                        && !"DA_HUY".equals(cuocHop.getTrangThai()),
                noiDungLoiMoi.thuMoi(loiMoi),
                layTaiLieuChoKhach(loiMoi),
                lienKet.lichSu(loiMoi));
    }

    @Transactional(readOnly = true)
    public TepCongBo taiTaiLieu(String ma, Integer taiLieuId) {
        KhachMoiCuocHop loiMoi = timLoiMoi(ma);
        TaiLieuCuocHop taiLieu = timTaiLieuCongBo(loiMoi, taiLieuId);
        Path thuMuc = switch (taiLieu.getLoaiTaiLieu()) {
        case TAI_LIEU_BO_SUNG -> thuMucKhach();
        case "KE_HOACH_CUOC_HOP" -> Path.of(thuMucKeHoach);
        default -> Path.of(thuMucDeXuat);
        };
        LuuTaiLieuCuocHopResponses.TepTaiLieu tep = luuTaiLieu.docTep(taiLieu, thuMuc);
        return new TepCongBo(
                "pdf".equals(taiLieu.getDinhDangFile()) ? "application/pdf" : "application/octet-stream",
                tep.noiDung());
    }

    @Transactional(readOnly = true)
    public TepCongBo taiGiayMoi(String ma) {
        KhachMoiCuocHop loiMoi = timLoiMoi(ma);
        return noiDungLoiMoi.taiGiayMoi(loiMoi);
    }

    @Transactional(readOnly = true)
    public List<TepCoTheChiaSe> taiLieuCoTheChiaSe(
            Integer cuocHopId,
            Integer thuKyId,
            Integer khachId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop hop = cuocHopRepository
                .findById(cuocHopId)
                .orElseThrow(KhachNgoaiCuocHopService::khongTimThayLoiMoi);
        KhachMoiCuocHop loiMoi = kiemTraChiaSe(hop, thuKyId, khachId);
        Set<Integer> daChiaSe = new HashSet<>();
        for (TaiLieuCuocHop taiLieuCuocHop : taiLieuCongBo(loiMoi)) {
            daChiaSe.add(taiLieuCuocHop.getTaiLieuId());
        }
        return layTepCongBo(cuocHopId, daChiaSe);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void chiaSeTepCoSan(
            Integer cuocHopId,
            Integer thuKyId,
            Integer khachId,
            Integer taiLieuId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop hop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(KhachNgoaiCuocHopService::khongTimThayLoiMoi);
        KhachMoiCuocHop loiMoi = kiemTraChiaSe(hop, thuKyId, khachId);
        TaiLieuCuocHop tep = timTepThuocCuocHop(taiLieuId, cuocHopId);
        if (daCongBoTep(loiMoi, tep)) {
            return;
        }
        capQuyenTaiLieu(loiMoi, taiLieuId);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void thuHoiTep(Integer cuocHopId, Integer thuKyId, Integer khachId, Integer taiLieuId) {
        nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop hop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(KhachNgoaiCuocHopService::khongTimThayLoiMoi);
        KhachMoiCuocHop loiMoi = kiemTraChiaSe(hop, thuKyId, khachId);
        truyVanKhachNgoaiCuocHop.thuHoiTep(loiMoi.getKhachMoiCuocHopId(), taiLieuId);
        capNhatRealtime.baoCuocHop(hop, thuKyId);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void chiaSeTaiLieu(
            Integer cuocHopId,
            Integer thuKyId,
            Integer khachId,
            MultipartFile tep) {
        NguoiDung nguoiTaiLen = nguoiDungHienTaiService.layTaiKhoanHoatDong(thuKyId);
        CuocHop hop = cuocHopRepository
                .findByIdForUpdate(cuocHopId)
                .orElseThrow(KhachNgoaiCuocHopService::khongTimThayLoiMoi);
        KhachMoiCuocHop loiMoi = kiemTraChiaSe(hop, thuKyId, khachId);
        Integer taiLieuId = luuTaiLieu
                .luuTaiLieu(hop, nguoiTaiLen, tep, TAI_LIEU_BO_SUNG, thuMucKhach());
        capQuyenTaiLieu(loiMoi, taiLieuId);
    }

    private KhachMoiCuocHop kiemTraChiaSe(CuocHop cuocHop, Integer thuKyId, Integer khachId) {
        if (!phanCongXuLyKeHoachService.laThuKyToChuc(cuocHop, thuKyId)
                || keHoachDaDuyet(cuocHop.getCuocHopId()) == null) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ thư ký tổ chức của cuộc họp đã duyệt được chia sẻ");
        }
        return timLoiMoiTrongCuocHop(khachId, cuocHop);
    }

    private void capQuyenTaiLieu(KhachMoiCuocHop loiMoi, Integer taiLieuId) {
        if (!conQuyenNhanTaiLieu(loiMoi)) {
            throw khongTimThayLoiMoi();
        }
        truyVanKhachNgoaiCuocHop.capQuyenTaiLieu(loiMoi.getKhachMoiCuocHopId(), taiLieuId);
        LichHop lich = ThaoTacCuocHop.lichHienHanh(loiMoi.getCuocHop());
        lienKet.baoCapNhatChoKhach(loiMoi,
                        lich == null ? null : lich.getLichHopId(),
                        "Bổ sung tài liệu cuộc họp",
                        "Hồ sơ cuộc họp đã có tài liệu được chia sẻ cho bạn.");
    }

    private boolean coTheChiaSe(TaiLieuCuocHop taiLieuCuocHop) {
        return TAI_LIEU_BO_SUNG.equals(taiLieuCuocHop.getLoaiTaiLieu())
                || "KE_HOACH_CUOC_HOP".equals(taiLieuCuocHop.getLoaiTaiLieu())
                || "DE_XUAT_CUOC_HOP".equals(taiLieuCuocHop.getLoaiTaiLieu());
    }

    private boolean conQuyenNhanTaiLieu(KhachMoiCuocHop loiMoi) {
        return !"DA_HUY".equals(loiMoi.getCuocHop().getTrangThai())
                && List.of("CHO_PHAN_HOI", "DONG_Y").contains(loiMoi.getTrangThaiMoi())
                && "HOAT_DONG".equals(loiMoi.getKhachMoi().getTrangThai());
    }

    private List<TaiLieuCuocHop> taiLieuCongBo(KhachMoiCuocHop loiMoi) {
        if (!conQuyenNhanTaiLieu(loiMoi)) {
            return List.of();
        }
        Integer cuocHopId = loiMoi.getCuocHop().getCuocHopId();
        Set<Integer> daChiaSe = truyVanKhachNgoaiCuocHop
                .layTaiLieuDaChiaSe(loiMoi.getKhachMoiCuocHopId(), cuocHopId);
        return layTepDuocChiaSe(daChiaSe);
    }

    private YeuCauPheDuyet keHoachDaDuyet(Integer cuocHopId) {
        return yeuCauPheDuyetRepository
                .findFirstByCuocHop_CuocHopIdAndLoaiYeuCauAndTrangThaiOrderByYeuCauPheDuyetIdDesc(cuocHopId,
                        LoaiYeuCau.KE_HOACH_CUOC_HOP,
                        YeuCauPheDuyet.TrangThai.DA_DUYET)
                .orElse(null);
    }

    private static ResponseStatusException khongTimThayLoiMoi() {
        return new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Lời mời hoặc tài liệu không còn hiệu lực");
    }

    private void kiemTraCho(CuocHop cuocHop, LichHop lich) {
        if (ThaoTacCuocHop.laCuocHopTrucTuyen(cuocHop)) {
            return;
        }
        Integer cho = lich == null || lich.getPhongHop() == null
                ? null
                : lich.getPhongHop().getSucChua();
        if (cho == null || lichRepo.demNguoiDuKien(cuocHop.getCuocHopId()) >= cho) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phòng không còn đủ chỗ. Vui lòng liên hệ thư ký.");
        }
    }

    private String layDiaDiemHop(CuocHop cuocHop, LichHop lichHop, String duongDan) {
        if (ThaoTacCuocHop.laCuocHopTrucTuyen(cuocHop)) {
            try {
                URI uri = URI.create(duongDan == null ? "" : duongDan.strip());
                if (uri.toASCIIString().length() <= 2048
                        && "https".equalsIgnoreCase(uri.getScheme())
                        && uri.getHost() != null
                        && uri.getUserInfo() == null) {
                    return "Link họp trực tuyến: " + uri;
                }
            } catch (IllegalArgumentException ignored) {
                // Thông báo giống nhau cho đường dẫn sai định dạng hoặc sai giao thức.
            }
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập link họp trực tuyến HTTPS hợp lệ");
        }

        PhongHop phongHop = lichHop.getPhongHop();
        if (phongHop == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Lịch họp trực tiếp cần có phòng họp");
        }
        return phongHop.getTenPhongHop()
                + (chuanHoa(phongHop.getViTri()) == null
                        ? ""
                        : " – " + phongHop.getViTri().strip());
    }

    private void guiThuMoi(
            KhachMoi khachMoi,
            ThongTinThuMoiDaDuyet.DuLieu thongTin,
            String diaDiemHop,
            MoiKhachNgoaiRequest request,
            String lienKetLoiMoi,
            TepThuMoi tep) {
        NoiDungThuMoi thuMoi = request.thuMoi();
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        String diaChiGui = chuanHoa(
                environment.getProperty(
                                "app.mail.from",
                                environment.getProperty("spring.mail.username", "")));
        if (mailSender == null || diaChiGui == null) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Backend chưa được cấu hình gửi email");
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, tep != null, StandardCharsets.UTF_8.name());
            helper.setValidateAddresses(true);
            helper.setFrom(diaChiGui);
            helper.setTo(khachMoi.getEmail());
            helper.setSubject(thongTin.chuDe(thuMoi));
            String nguoiNhan = ghepThongTinNguoiNhan(request);
            helper.setText(
                            thongTin.noiDungEmail(thuMoi, nguoiNhan, diaDiemHop)
                                    + "\nĐăng nhập cổng khách mời eMeeting:\n" + lienKetLoiMoi);
            if (tep != null) {
                tep.dinhKem(helper);
            }
            mailSender.send(message);
        } catch (MailException | MessagingException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Không gửi được thư mời. Vui lòng kiểm tra cấu hình SMTP và thử lại",
                    ex);
        }
    }

    private static String chuanHoa(String giaTri) {
        return giaTri == null || giaTri.isBlank() ? null : giaTri.strip();
    }

    private static KhachNgoaiCuocHopResponse chuyenResponse(KhachMoiCuocHop loiMoi) {
        KhachMoi khachMoi = loiMoi.getKhachMoi();
        return new KhachNgoaiCuocHopResponse(
                loiMoi.getKhachMoiCuocHopId(),
                khachMoi.getHoTen(),
                khachMoi.getEmail(),
                khachMoi.getDonViCongTac(),
                khachMoi.getChucVu(),
                loiMoi.getTrangThaiMoi(),
                loiMoi.getNgayMoi(),
                loiMoi.getTrangThaiThamDu(),
                loiMoi.getThoiGianDiemDanh(),
                loiMoi.getLoaiKhach());
    }

    private KhachMoiCuocHop timLoiMoiCuaKhach(Integer khachId, Integer cuocHopId) {
        KhachMoiCuocHop khach = khachMoiCuocHopRepository.findById(khachId).orElse(null);
        if (khach == null || !cuocHopId.equals(khach.getCuocHop().getCuocHopId())) {
            throw KhachNgoaiCuocHopService.khongTimThayLoiMoi();
        }
        return khach;
    }

    private LichHop timLichDangDeXuat(CuocHop cuocHop) {
        Comparator<LichHop> soSanh = Comparator.comparing(LichHop::getLichHopId);
        LichHop moiNhat = null;
        for (LichHop lich : cuocHop.getDanhSachLichHop()) {
            if (!lich.isLaLichDoi() || !ThaoTacLichHop.dangDeXuat(lich)) {
                continue;
            }
            if (moiNhat == null || soSanh.compare(lich, moiNhat) > 0) {
                moiNhat = lich;
            }
        }
        return moiNhat;
    }

    private DeXuatKhach taoDeXuatChoKhach(
            LichHop lichDeXuat,
            KhachMoiCuocHop khachMoi,
            CuocHop cuocHop,
            LichHop lichCu,
            LocalDateTime hanPhanHoi) {
        KhachNgoaiCuocHopProjection.PhanHoiLichMoi phanHoiLichMoi =
                truyVanKhachNgoaiCuocHop
                        .layPhanHoi(lichDeXuat.getLichHopId(), khachMoi.getKhachMoiCuocHopId())
                        .orElse(null);
        if (phanHoiLichMoi == null) {
            return null;
        }
        return new DeXuatKhach(
                lichDeXuat.getLichHopId(),
                cuocHop.getTieuDe(),
                lichCu.getThoiGianBatDau(),
                lichCu.getThoiGianKetThuc(),
                tenPhong(lichCu),
                lichDeXuat.getThoiGianBatDau(),
                lichDeXuat.getThoiGianKetThuc(),
                tenPhong(lichDeXuat),
                lichDeXuat.getLyDoThayDoi(),
                hanPhanHoi,
                phanHoiLichMoi.dongY(),
                hanPhanHoi.isAfter(LocalDateTime.now()));
    }

    private List<MucMoi> layDanhSachLoiMoi(int id) {
        List<MucMoi> ketQua = new ArrayList<>();
        for (KhachMoiCuocHop khach :
                khachMoiCuocHopRepository.findByKhachMoi_KhachMoiIdOrderByNgayMoiDesc(id)) {
            if ("DA_HUY".equals(khach.getTrangThaiMoi()) || !conHan(khach)) {
                continue;
            }
            MucMoi mucMoi =
                    new MucMoi(
                            khach.getKhachMoiCuocHopId(),
                            khach.getCuocHop().getTieuDe(),
                            khach.getTrangThaiMoi(),
                            khach.getLoaiKhach(),
                            deXuatKhach(khach),
                            PhongKhachService.giaiDoan(khach.getCuocHop()),
                            khach.getTrangThaiThamDu());
            ketQua.add(mucMoi);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private KhachMoiCuocHop timKhachDangHoatDong(long khach, int id) {
        KhachMoiCuocHop mucKhach = khachMoiCuocHopRepository.findById((int) khach).orElse(null);
        if (mucKhach == null
                || mucKhach.getKhachMoi().getKhachMoiId() != id
                || "DA_HUY".equals(mucKhach.getTrangThaiMoi())
                || !"HOAT_DONG".equals(mucKhach.getKhachMoi().getTrangThai())) {
            throw KhachNgoaiCuocHopService.khongTimThayLoiMoi();
        }
        return mucKhach;
    }

    private List<TaiLieuCongBo> layTaiLieuChoKhach(KhachMoiCuocHop loiMoi) {
        List<TaiLieuCongBo> ketQua = new ArrayList<>();
        for (TaiLieuCuocHop taiLieu : taiLieuCongBo(loiMoi)) {
            TaiLieuCongBo taiLieuCongBo =
                    new TaiLieuCongBo(
                            taiLieu.getTaiLieuId(),
                            taiLieu.getTenTaiLieu(),
                            taiLieu.getDinhDangFile(),
                            TAI_LIEU_BO_SUNG.equals(taiLieu.getLoaiTaiLieu())
                                    ? "Tài liệu bổ sung"
                                    : "Tệp hồ sơ cuộc họp");
            ketQua.add(taiLieuCongBo);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private TaiLieuCuocHop timTaiLieuCongBo(KhachMoiCuocHop loiMoi, Integer taiLieuId) {
        for (TaiLieuCuocHop taiLieu : taiLieuCongBo(loiMoi)) {
            if (!taiLieuId.equals(taiLieu.getTaiLieuId())) {
                continue;
            }
            return taiLieu;
        }
        throw KhachNgoaiCuocHopService.khongTimThayLoiMoi();
    }

    private List<TepCoTheChiaSe> layTepCongBo(Integer cuocHopId, Set<Integer> daChiaSe) {
        List<TaiLieuCuocHop> daSapXep = new ArrayList<>();
        for (TaiLieuCuocHop taiLieu : taiLieuRepository.findByCuocHop_CuocHopId(cuocHopId)) {
            if (!coTheChiaSe(taiLieu)) {
                continue;
            }
            daSapXep.add(taiLieu);
        }
        daSapXep.sort(Comparator.comparing(TaiLieuCuocHop::getTaiLieuId));
        List<TepCoTheChiaSe> ketQua = new ArrayList<>();
        for (TaiLieuCuocHop taiLieu : daSapXep) {
            TepCoTheChiaSe tepCoTheChiaSe =
                    new TepCoTheChiaSe(
                            taiLieu.getTaiLieuId(),
                            taiLieu.getTenTaiLieu(),
                            daChiaSe.contains(taiLieu.getTaiLieuId()));
            ketQua.add(tepCoTheChiaSe);
        }
        return Collections.unmodifiableList(ketQua);
    }

    private TaiLieuCuocHop timTepThuocCuocHop(Integer taiLieuId, Integer cuocHopId) {
        TaiLieuCuocHop taiLieu = taiLieuRepository.findById(taiLieuId).orElse(null);
        if (taiLieu == null
                || !cuocHopId.equals(taiLieu.getCuocHop().getCuocHopId())
                || !coTheChiaSe(taiLieu)) {
            throw KhachNgoaiCuocHopService.khongTimThayLoiMoi();
        }
        return taiLieu;
    }

    private boolean daCongBoTep(KhachMoiCuocHop loiMoi, TaiLieuCuocHop tep) {
        for (TaiLieuCuocHop taiLieu : taiLieuCongBo(loiMoi)) {
            if (tep.getTaiLieuId().equals(taiLieu.getTaiLieuId())) {
                return true;
            }
        }
        return false;
    }

    private KhachMoiCuocHop timLoiMoiTrongCuocHop(Integer khachId, CuocHop cuocHop) {
        KhachMoiCuocHop khach = khachMoiCuocHopRepository.findById(khachId).orElse(null);
        if (khach == null || !cuocHop.getCuocHopId().equals(khach.getCuocHop().getCuocHopId())) {
            throw KhachNgoaiCuocHopService.khongTimThayLoiMoi();
        }
        return khach;
    }

    private List<TaiLieuCuocHop> layTepDuocChiaSe(Set<Integer> daChiaSe) {
        List<TaiLieuCuocHop> daSapXep = new ArrayList<>();
        for (TaiLieuCuocHop taiLieu : taiLieuRepository.findAllById(daChiaSe)) {
            if (!this.coTheChiaSe(taiLieu)) {
                continue;
            }
            daSapXep.add(taiLieu);
        }
        daSapXep.sort(Comparator.comparing(TaiLieuCuocHop::getTaiLieuId));
        return Collections.unmodifiableList(daSapXep);
    }

    private String ghepThongTinNguoiNhan(MoiKhachNgoaiRequest request) {
        StringJoiner ketQua = new StringJoiner(", ");
        for (String giaTri :
                java.util.Arrays.asList(
                        request.hoTen(),
                        request.chucVu(),
                        request.donViCongTac(),
                        request.truSo())) {
            String giaTriChuan = KhachNgoaiCuocHopService.chuanHoa(giaTri);
            if (giaTriChuan == null) {
                continue;
            }
            ketQua.add(giaTriChuan);
        }
        return ketQua.toString();
    }
}
