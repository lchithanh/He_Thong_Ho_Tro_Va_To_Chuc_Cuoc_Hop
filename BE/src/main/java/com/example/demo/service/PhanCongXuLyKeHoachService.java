package com.example.demo.service;

import java.util.Objects;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.Set;

import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.entity.BienBanCuocHop;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.KetLuanCuocHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.NguoiDungVaiTro;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.YeuCauPheDuyet.LoaiYeuCau;
import com.example.demo.entity.YeuCauPheDuyet.TrangThai;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.model.PhanCongXuLyKeHoachModel.TrangThaiVanBan;
import com.example.demo.repository.BienBanCuocHopRepository;
import com.example.demo.repository.CuocHopRepository;
import com.example.demo.repository.KetLuanCuocHopRepository;
import com.example.demo.repository.NguoiDungVaiTroRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;
import com.example.demo.repository.YeuCauPheDuyetRepository;

import lombok.RequiredArgsConstructor;

/** Xác định thư ký phụ trách theo phân công ban đầu và lần bàn giao gần nhất. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PhanCongXuLyKeHoachService {

    private final CuocHopRepository cuocHopRepository;
    private final YeuCauPheDuyetRepository yeuCauPheDuyetRepository;
    private final ThanhVienCuocHopRepository thanhVienCuocHopRepository;
    private final NguoiDungHienTaiService nguoiDungHienTaiService;
    private final NguoiDungVaiTroRepository nguoiDungVaiTroRepository;
    private final BienBanCuocHopRepository bienBanCuocHopRepository;
    private final KetLuanCuocHopRepository ketLuanCuocHopRepository;

    public boolean laNguoiCoTheLamThuKy(NguoiDung nguoiDung) {
        if (nguoiDung == null || !NguoiDungHienTaiService.dangHoatDong(nguoiDung)) {
            return false;
        }
        return coVaiTroPhuHop(nguoiDung);
    }

    public NguoiDung chonThuKyCuocHop(CuocHop cuocHop, Integer nguoiDungId) {
        if (nguoiDungId == null) {
            return null;
        }

        NguoiDung nguoiDung = nguoiDungHienTaiService.layTaiKhoanHoatDong(nguoiDungId);
        if (!laNguoiCoTheLamThuKy(nguoiDung)
                || ThaoTacCuocHop.laNguoiChuTri(cuocHop, nguoiDungId)
                || ThaoTacCuocHop.laNguoiDeXuat(cuocHop, nguoiDungId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Chọn cán bộ hoặc thư ký đang hoạt động, khác chủ trì và người đề xuất");
        }

        return nguoiDung;
    }

    public NguoiDung layThuKyCuocHop(CuocHop cuocHop) {
        if (cuocHop.getThuKyCuocHop() != null) {
            return cuocHop.getThuKyCuocHop();
        }
        return layThuKyBanDau(cuocHop.getCuocHopId());
    }

    public NguoiDung layThuKyBanDau(Integer cuocHopId) {
        for (ThanhVienCuocHop thanhVien :
                thanhVienCuocHopRepository.findByCuocHop_CuocHopIdAndVaiTroTaiCuocHop(
                        cuocHopId, "THU_KY")) {
            NguoiDung nguoiDung = thanhVien.getNguoiDung();
            return nguoiDung;
        }
        return null;
    }

    /** Dùng lần trình gần nhất làm căn cứ xác định người đang phụ trách. */
    public YeuCauPheDuyet layLanTrinhMoiNhat(Integer cuocHopId) {
        if (cuocHopId == null) {
            return null;
        }

        return yeuCauPheDuyetRepository
                .findFirstByCuocHop_CuocHopIdAndLoaiYeuCauOrderByYeuCauPheDuyetIdDesc(cuocHopId,
                        LoaiYeuCau.KE_HOACH_CUOC_HOP)
                .orElse(null);
    }

    public Map<Integer, YeuCauPheDuyet> layLanTrinhTheoCuocHop(List<Integer> ids) {
        Map<Integer, YeuCauPheDuyet> ketQua = new HashMap<>();
        if (ids.isEmpty()) return ketQua;
        for (YeuCauPheDuyet yc : yeuCauPheDuyetRepository.timLanTrinhMoiNhatTheoCuocHop(
                ids, LoaiYeuCau.KE_HOACH_CUOC_HOP)) {
            ketQua.put(yc.getCuocHop().getCuocHopId(), yc);
        }
        return ketQua;
    }

    public YeuCauPheDuyet layLanDuyetCoLichDaXacNhan(Integer cuocHopId) {
        for (YeuCauPheDuyet yeuCauPheDuyet :
                yeuCauPheDuyetRepository.timLanDuyetCoLichDaXacNhan(
                        cuocHopId,
                        LoaiYeuCau.KE_HOACH_CUOC_HOP,
                        TrangThai.DA_DUYET,
                        PageRequest.of(0, 1))) {
            return yeuCauPheDuyet;
        }
        return null;
    }

    public YeuCauPheDuyet layBanGiaoHoSo(CuocHop cuocHop, YeuCauPheDuyet lanMoiNhat) {
        if (daDenGiaiDoanToChuc(cuocHop)) {
            return lanMoiNhat;
        } else {
            return layLanDuyetCoLichDaXacNhan(cuocHop.getCuocHopId());
        }
    }

    public boolean daDenGiaiDoanToChuc(CuocHop cuocHop) {
        String trangThai = cuocHop.getTrangThai();
        return "DA_DUYET".equals(trangThai)
                || "DANG_DIEN_RA".equals(trangThai)
                || "DA_KET_THUC".equals(trangThai);
    }

    public boolean laThuKyDaNhanBanGiao(YeuCauPheDuyet yeuCau, Integer nguoiDungId) {
        return yeuCau != null
                && yeuCau.getTrangThai() == TrangThai.DA_DUYET
                && yeuCau.getThuKyBanGiao() != null
                && Objects.equals(yeuCau.getThuKyBanGiao().getNguoiDungId(), nguoiDungId);
    }

    public TrangThaiVanBan layTrangThaiVanBan(CuocHop cuocHop) {
        if (!ThaoTacCuocHop.daKetThuc(cuocHop)) {
            return new TrangThaiVanBan(null, null);
        }
        Integer cuocHopId = cuocHop.getCuocHopId();
        return new TrangThaiVanBan(trangThaiBienBan(cuocHopId), trangThaiKetLuan(cuocHopId));
    }

    public boolean daHoanTatHoSo(CuocHop cuocHop) {
        return layTrangThaiVanBan(cuocHop).daHoanTat();
    }

    // Quyền quản lý hồ sơ còn hiệu lực sau khi kết thúc nhiệm vụ điều hành.
    public boolean quanLyHoSo(CuocHop hop, Integer id) {
        return ThaoTacCuocHop.laNguoiChuTri(hop, id) || laThuKyDuocBanGiaoHoSo(hop, id);
    }

    public boolean duocXemCaHai(CuocHop hop, Integer id) {
        if (quanLyHoSo(hop, id)) return true;
        if (!laThanhVienNoiBo(hop, id)) return false;

        Integer ma = hop.getCuocHopId();
        BienBanCuocHop bienBan = bienBanCuocHopRepository.findByCuocHop_CuocHopId(ma).orElse(null);
        if (bienBan == null || !"DA_PHAT_HANH".equals(bienBan.getTrangThai())) return false;
        if (!LichSuVanBanPhatHanh.conHieuLuc(bienBan.getLichSuSauPhatHanh())) return false;

        KetLuanCuocHop ketLuan = ketLuanCuocHopRepository.findByCuocHop_CuocHopId(ma).orElse(null);
        if (ketLuan == null || !"DA_PHAT_HANH".equals(ketLuan.getTrangThai())) return false;
        return LichSuVanBanPhatHanh.conHieuLuc(ketLuan.getLichSuSauPhatHanh());
    }

    /** Chỉ gọi cho văn bản đã phát hành. Thành viên xem theo lời mời, không theo danh sách phân phối. */
    public boolean duocXemVanBanNoiBo(CuocHop hop, Integer nguoiDungId, String lichSu) {
        return laThanhVienNoiBo(hop, nguoiDungId) && LichSuVanBanPhatHanh.conHieuLuc(lichSu);
    }

    private boolean laThanhVienNoiBo(CuocHop hop, Integer nguoiDungId) {
        if (nguoiDungId == null || !ThaoTacCuocHop.daKetThuc(hop)) return false;

        return thanhVienCuocHopRepository
                .existsByCuocHop_CuocHopIdAndNguoiDung_NguoiDungIdAndTrangThaiMoiIn(
                        hop.getCuocHopId(), nguoiDungId, Set.of("DA_XAC_NHAN", "CHO_PHAN_HOI"));
    }

    public boolean laThuKyToChuc(CuocHop cuocHop, Integer nguoiDungId) {
        return laThuKyDuocBanGiaoHoSo(cuocHop, nguoiDungId) && !daHoanTatHoSo(cuocHop);
    }

    public boolean laThuKyDuocBanGiaoHoSo(CuocHop cuocHop, Integer nguoiDungId) {
        if (!daDenGiaiDoanToChuc(cuocHop)) return false;
        return laThuKyDuocBanGiaoHoSo(cuocHop, nguoiDungId, layLanTrinhMoiNhat(cuocHop.getCuocHopId()));
    }

    // Danh sách đã lấy lần trình mới nhất thì dùng lại, không truy vấn lần thứ hai.
    boolean laThuKyDuocBanGiaoHoSo(CuocHop cuocHop, Integer nguoiDungId, YeuCauPheDuyet yeuCau) {
        if (!daDenGiaiDoanToChuc(cuocHop) || yeuCau == null || yeuCau.getTrangThai() != TrangThai.DA_DUYET) {
            return false;
        }
        return yeuCau.getThuKyBanGiao() != null
                ? laThuKyDaNhanBanGiao(yeuCau, nguoiDungId)
                : laThuKyBanDau(cuocHop.getCuocHopId(), nguoiDungId);
    }

    public boolean laThuKyBanDau(Integer cuocHopId, Integer nguoiDungId) {
        return coVaiTro(cuocHopId, nguoiDungId, "THU_KY");
    }

    public Integer layYeuCauChoChuyenCap(
            CuocHop cuocHop,
            YeuCauPheDuyet lanMoiNhat,
            Integer nguoiDungId) {
        if (!"DANG_CHUAN_BI".equals(cuocHop.getTrangThai())
                || !"CHO_GUI_CAP_TREN".equals(cuocHop.getBuocXuLyHienTai())
                || lanMoiNhat == null
                || lanMoiNhat.getTrangThai() != TrangThai.DA_DUYET
                || !"TRUONG_PHONG".equals(lanMoiNhat.getCapPheDuyet())
                || !laThuKyBanDau(cuocHop.getCuocHopId(), nguoiDungId)
                || ("TRUONG_PHONG".equals(lanMoiNhat.getCapPheDuyet())
                        && nguoiDungVaiTroRepository
                                .findByNguoiDungIdAndVaiTro_MaVaiTro(nguoiDungId, "THU_KY")
                                .isEmpty())) {
            return null;
        }
        return lanMoiNhat.getYeuCauPheDuyetId();
    }

    boolean laNguoiTiepNhanLanTrinhMoiNhat(Integer cuocHopId, Integer nguoiDungId) {
        YeuCauPheDuyet yeuCau = layLanTrinhMoiNhat(cuocHopId);
        return yeuCau != null
                && yeuCau.getThuKyTiepNhan() != null
                && nguoiDungId.equals(yeuCau.getThuKyTiepNhan().getNguoiDungId());
    }

    public boolean laThuKyThamGia(Integer cuocHopId, Integer nguoiDungId) {
        if (cuocHopId == null || nguoiDungId == null) {
            return false;
        }

        return laThuKyBanDau(cuocHopId, nguoiDungId)
                || coVaiTro(cuocHopId, nguoiDungId, "THU_KY_LANH_DAO")
                || laThuKyCuaCuocHop(cuocHopId, nguoiDungId);
    }

    public boolean laThuKyDangXuLy(Integer cuocHopId, Integer nguoiDungId) {
        if (cuocHopId == null || nguoiDungId == null) {
            return false;
        }
        CuocHop cuocHop = cuocHopRepository.findById(cuocHopId).orElse(null);
        if (cuocHop == null) {
            return false;
        }
        if (ThaoTacCuocHop.laDeXuatNhap(cuocHop)
                || ThaoTacCuocHop.dangChoTiepNhan(cuocHop)) {
            return laThuKyBanDau(cuocHopId, nguoiDungId);
        }

        YeuCauPheDuyet yeuCau = layLanTrinhMoiNhat(cuocHopId);
        if (ThaoTacCuocHop.dangLapKeHoach(cuocHop)) {
            return laThuKyBanDau(cuocHopId, nguoiDungId)
                    || laThuKyDuocGiao(yeuCau, nguoiDungId)
                    || laThuKyDaNhanBanGiao(layLanDuyetCoLichDaXacNhan(cuocHopId), nguoiDungId);
        }
        if ("CHO_GUI_CAP_TREN".equals(cuocHop.getBuocXuLyHienTai())) {
            return laThuKyBanDau(cuocHopId, nguoiDungId);
        }
        if (yeuCau == null) {
            return false;
        }
        if (yeuCau.getTrangThai() == TrangThai.DA_DUYET) {
            return laThuKyToChuc(cuocHop, nguoiDungId);
        }
        return yeuCau.getTrangThai() == TrangThai.CHO_DUYET
                && yeuCau.getThuKyTiepNhan() != null
                && nguoiDungId.equals(yeuCau.getThuKyTiepNhan().getNguoiDungId());
    }

    private boolean laThuKyDuocGiao(YeuCauPheDuyet yeuCau, Integer nguoiDungId) {
        return yeuCau != null
                && yeuCau.getThuKyBanGiao() != null
                && nguoiDungId.equals(yeuCau.getThuKyBanGiao().getNguoiDungId());
    }

    public boolean laNguoiDuyetMoiNhat(Integer cuocHopId, Integer nguoiDungId) {
        if (cuocHopId == null || nguoiDungId == null) {
            return false;
        }
        YeuCauPheDuyet yeuCau = layLanTrinhMoiNhat(cuocHopId);
        return yeuCau != null
                && yeuCau.getNguoiDuyet() != null
                && nguoiDungId.equals(yeuCau.getNguoiDuyet().getNguoiDungId());
    }

    private boolean coVaiTro(Integer cuocHopId, Integer nguoiDungId, String vaiTro) {
        return cuocHopId != null
                && nguoiDungId != null
                && thanhVienCuocHopRepository
                        .existsByCuocHop_CuocHopIdAndNguoiDung_NguoiDungIdAndVaiTroTaiCuocHop(cuocHopId,
                                nguoiDungId,
                                vaiTro);
    }

    private boolean coVaiTroPhuHop(NguoiDung nguoiDung) {
        NguoiDungVaiTro nguoiDungVaiTro =
                nguoiDungVaiTroRepository
                        .findByNguoiDungId(nguoiDung.getNguoiDungId())
                        .orElse(null);
        if (nguoiDungVaiTro == null) {
            return false;
        }
        return Set.of("CAN_BO", "THU_KY").contains(nguoiDungVaiTro.getVaiTro().getMaVaiTro());
    }

    private String trangThaiBienBan(Integer cuocHopId) {
        BienBanCuocHop bienBanCuocHop =
                bienBanCuocHopRepository.findByCuocHop_CuocHopId(cuocHopId).orElse(null);
        if (bienBanCuocHop == null) {
            return "CHUA_SOAN";
        }
        String giaTri = bienBanCuocHop.getTrangThai();
        if (giaTri == null) {
            return "CHUA_SOAN";
        }
        return giaTri;
    }

    private String trangThaiKetLuan(Integer cuocHopId) {
        KetLuanCuocHop ketLuanCuocHop =
                ketLuanCuocHopRepository.findByCuocHop_CuocHopId(cuocHopId).orElse(null);
        if (ketLuanCuocHop == null) {
            return "CHUA_SOAN";
        }
        String giaTri = ketLuanCuocHop.getTrangThai();
        if (giaTri == null) {
            return "CHUA_SOAN";
        }
        return giaTri;
    }

    private boolean laThuKyCuaCuocHop(Integer cuocHopId, Integer nguoiDungId) {
        CuocHop cuocHop = cuocHopRepository.findById(cuocHopId).orElse(null);
        if (cuocHop == null) {
            return false;
        }
        return laThuKyDaNhanBanGiao(
                layBanGiaoHoSo(cuocHop, layLanTrinhMoiNhat(cuocHopId)), nguoiDungId);
    }
}
