package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.response.DieuKienBatDauResponses.BaoCao;
import com.example.demo.dto.response.DieuKienBatDauResponses.DieuKien;
import com.example.demo.dto.response.DieuKienBatDauResponses.NguoiDieuHanh;
import com.example.demo.dto.response.DieuKienBatDauResponses.NguoiThamDu;
import com.example.demo.dto.response.DieuKienBatDauResponses.ThieuBatBuoc;
import com.example.demo.dto.response.DieuKienBatDauResponses.TongHopThamDu;
import com.example.demo.entity.CuocHop;
import com.example.demo.entity.DeXuatCuocHop;
import com.example.demo.entity.KhachMoiCuocHop;
import com.example.demo.entity.LanGiamTyLeThamDu;
import com.example.demo.entity.LichHop;
import com.example.demo.entity.NguoiDung;
import com.example.demo.entity.ThanhVienCuocHop;
import com.example.demo.entity.ThongTinBoSungDeXuat;
import com.example.demo.entity.YeuCauPheDuyet;
import com.example.demo.repository.KhachMoiCuocHopRepository;
import com.example.demo.repository.ThanhVienCuocHopRepository;

import lombok.RequiredArgsConstructor;

/**
 * Điều kiện mở cuộc họp, dùng chung cho báo cáo chuẩn bị và kiểm tra khi bắt
 * đầu.
 */
@Service
@RequiredArgsConstructor
public class DieuKienBatDauService {
	private final ThanhVienCuocHopRepository thanhVienRepository;
	private final PhanCongXuLyKeHoachService phanCong;
	private final KhachMoiCuocHopRepository khachRepository;
	private final com.example.demo.repository.LichSuPheDuyetRepository lichSuRepository;

	// Chỉ bật bằng cấu hình server trên môi trường dữ liệu kiểm thử; không nhận cờ
	// demo từ client.
	@org.springframework.beans.factory.annotation.Value("${emeeting.demo.enabled:false}")
	private boolean cheDoDemo;
	private static final String TIEN_TO_DEMO = "[DEMO] ";

	NguoiDung thuKyToChuc(CuocHop cuocHop) {
		YeuCauPheDuyet lanTrinh = phanCong.layLanTrinhMoiNhat(cuocHop.getCuocHopId());
		if (lanTrinh != null && lanTrinh.getThuKyBanGiao() != null) {
		    return lanTrinh.getThuKyBanGiao();
		} else {
		    return phanCong.layThuKyBanDau(cuocHop.getCuocHopId());
		}
	}

	static LocalDateTime mocMoDiemDanh(LichHop lich) {
		if (lich == null || lich.getThoiGianBatDau() == null) {
		    return null;
		} else {
		    return lich.getThoiGianBatDau().minusMinutes(30);
		}
	}

	static boolean trongGioDiemDanh(LichHop lich, LocalDateTime thoiDiemHienTai) {
		LocalDateTime moc = mocMoDiemDanh(lich);
		return moc != null && !thoiDiemHienTai.isBefore(moc);
	}

	static boolean trongGioDiemDanhTruocHop(LichHop lich, LocalDateTime thoiDiemHienTai) {
		return trongGioDiemDanh(lich, thoiDiemHienTai)
				&& (lich.getThoiGianKetThuc() == null || thoiDiemHienTai.isBefore(lich.getThoiGianKetThuc()));
	}

	static boolean daCoMat(ThanhVienCuocHop thanhVien, LichHop lich, LocalDateTime thoiDiemHienTai) {
		if (lich == null || thanhVien == null || !"CO_MAT".equals(thanhVien.getTrangThaiThamDu())
				|| thanhVien.getThoiGianRoiCuocHop() != null) {
			return false;
		}
		LocalDateTime doiChieu = thanhVien.getThoiGianDoiChieuDiemDanh();
		return diemDanhHopLe(lich, doiChieu, thoiDiemHienTai);
	}

	/** Loại dấu điểm danh trước lần xác nhận lịch hiện hành hoặc nằm ngoài thời gian cho phép. */
	static boolean diemDanhHopLe(LichHop lich, LocalDateTime moc, LocalDateTime thoiDiemHienTai) {
		return lich != null && moc != null && !moc.isAfter(thoiDiemHienTai) && trongGioDiemDanh(lich, moc)
				&& (lich.getThoiGianXacNhan() == null || !moc.isBefore(lich.getThoiGianXacNhan()));
	}

	static boolean datTyLe(int coMat, int tong, int nguong) {
		// Nhân chéo để tránh làm tròn tỷ lệ sát ngưỡng. Ép sang long trước khi nhân.
		return nguong == 0 || (tong > 0 && (long) coMat * 100 >= (long) tong * nguong);
	}

	static boolean laLoiMoiThanhVien(ThanhVienCuocHop thanhVien) {
		return thanhVien != null && "THAM_DU".equals(thanhVien.getVaiTroTaiCuocHop()) && !"DA_HUY".equals(thanhVien.getTrangThaiMoi());
	}

	boolean laNguoiDieuHanh(CuocHop cuocHop, Integer id) {
		NguoiDung thuKy = thuKyToChuc(cuocHop);
		return ThaoTacCuocHop.laNguoiChuTri(cuocHop, id) || (thuKy != null && Objects.equals(thuKy.getNguoiDungId(), id));
	}

	/** Tổng hợp điều kiện chặn, cảnh báo có thể xác nhận và danh sách dùng để tính tỷ lệ. */
	BaoCao baoCao(CuocHop cuocHop, Integer nguoiDungId, LocalDateTime thoiDiemHienTai) {
		LichHop lich = ThaoTacCuocHop.lichHienHanh(cuocHop);
		boolean trongHoacSauHop = ThaoTacCuocHop.dangDienRa(cuocHop) || "DA_KET_THUC".equals(cuocHop.getTrangThai());
		boolean dangChuanBi = ThaoTacCuocHop.coTheLapLich(cuocHop);
		boolean lichHopLe = ThaoTacCuocHop.coLichDaXacNhan(cuocHop) && lich.getThoiGianBatDau() != null
				&& lich.getThoiGianKetThuc() != null && lich.getThoiGianKetThuc().isAfter(lich.getThoiGianBatDau());
		boolean quaGio = lichHopLe && !thoiDiemHienTai.isBefore(lich.getThoiGianKetThuc());
		boolean denGio = lichHopLe && trongGioDiemDanh(lich, thoiDiemHienTai) && !quaGio;
		List<String> canXuLy = new ArrayList<>();
		List<String> canhBao = new ArrayList<>();
		List<DieuKien> dieuKien = new ArrayList<>();
		themDieuKien(dieuKien, canXuLy, "KE_HOACH", "Kế hoạch đã duyệt và được bàn giao", dangChuanBi,
				"Cuộc họp chưa ở bước tổ chức hoặc đã bắt đầu.");
		themDieuKien(dieuKien, canXuLy, "LICH", "Có lịch hợp lệ", lichHopLe,
				"Cần lịch đã xác nhận, hợp lệ và không có yêu cầu dời lịch đang chờ.");
		boolean batDauSom = lichHopLe && !trongHoacSauHop && thoiDiemHienTai.isBefore(lich.getThoiGianBatDau());
		if (lichHopLe && !trongHoacSauHop) {
			kiemTraGioHop(dieuKien, canXuLy, canhBao, quaGio, denGio, batDauSom);
			if ("TRUC_TIEP".equals(cuocHop.getLoaiHinh())) {
				boolean phongSanSang = lich.getPhongHop() != null
						&& "SAN_SANG".equals(lich.getPhongHop().getTrangThai());
				themDieuKien(dieuKien, canXuLy, "PHONG", "Phòng họp sẵn sàng", phongSanSang,
						"Phòng họp chưa sẵn sàng. Dời lịch hoặc đổi phòng trước khi tổ chức.");
			}
		}
		if (dangChuanBi && lich != null) {
			YeuCauPheDuyet yeuCau = phanCong.layLanTrinhMoiNhat(cuocHop.getCuocHopId());
			boolean choHuy = QuyTacDeNghiHuyCuocHop.dangCho(lichSuRepository, cuocHop, lich, yeuCau);
			themDieuKien(dieuKien, canXuLy, "DE_NGHI_HUY", "Không có đề nghị hủy đang chờ", !choHuy,
					"Đề nghị hủy đang chờ quyết định. Cần xử lý hoặc rút đề nghị trước khi bắt đầu.");
		}
		List<ThanhVienCuocHop> thanhVien = thanhVienRepository
				.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHop.getCuocHopId());
		NguoiDung chuTri = cuocHop.getNguoiChuTri();
		NguoiDung thuKy = thuKyToChuc(cuocHop);
		List<NguoiDieuHanh> nguoiDieuHanh = List.of(muc(chuTri, "Chủ trì", thanhVien, lich, thoiDiemHienTai, trongHoacSauHop),
				muc(thuKy, "Thư ký tổ chức", thanhVien, lich, thoiDiemHienTai, trongHoacSauHop));
		// Phân công và quyền tổ chức là bắt buộc; có mặt là kiểm tra nghiệp vụ có thể
		// xác nhận ngoại lệ.
		boolean banGiao = thuKy != null && phanCong.laThuKyToChuc(cuocHop, thuKy.getNguoiDungId());
		boolean khacNguoi = chuTri != null && thuKy != null
				&& !Objects.equals(chuTri.getNguoiDungId(), thuKy.getNguoiDungId());
        boolean phanCongHopLe = banGiao && khacNguoi && tatCaDieuHanhHoatDong(nguoiDieuHanh);
		themDieuKien(dieuKien, canXuLy, "PHAN_CONG", "Chủ trì và thư ký được phân công hợp lệ", phanCongHopLe,
				"Cần chủ trì và thư ký tổ chức khác nhau, đang hoạt động và thư ký đã được bàn giao.");
		for (int i = 0; i < nguoiDieuHanh.size(); i++) {
			NguoiDieuHanh muc = nguoiDieuHanh.get(i);
			themDieuKien(dieuKien, canhBao, i == 0 ? "CHU_TRI" : "THU_KY", muc.vaiTro() + " có mặt",
					muc.hoatDong() && muc.daCoMat(), muc.vaiTro() + " chưa được thư ký xác nhận có mặt.", false);
		}
		boolean laChuTri = chuTri != null && Objects.equals(chuTri.getNguoiDungId(), nguoiDungId);
		boolean laThuKy = thuKy != null && Objects.equals(thuKy.getNguoiDungId(), nguoiDungId)
				&& phanCong.laThuKyToChuc(cuocHop, nguoiDungId);
		boolean actorHopLe = laChuTri || laThuKy;
		boolean duocDiemDanh = dangChuanBi && denGio && laThuKy;
		List<NguoiThamDu> danhSachThamDu = lapDanhSachThamDu(
				cuocHop,
				thoiDiemHienTai,
				lich,
				trongHoacSauHop,
				thanhVien,
				nguoiDieuHanh);
		int tong = danhSachThamDu.size();
		int coMat = 0;
		int tongTinhTyLe = 0;
		int coMatTinhTyLe = 0;
		int nguong = cuocHop.getTyLeThamDuToiThieu();

		// Số người có mặt trên màn hình có thể khác số dùng để xét ngưỡng mở họp.
		for (NguoiThamDu nguoi : danhSachThamDu) {
			if (nguoi.daCoMat()) {
				coMat++;
			}
			if (tinhVaoTyLeThamDu(nguoi)) {
				tongTinhTyLe++;
				if (nguoi.daCoMat()) {
					coMatTinhTyLe++;
				}
			}
		}

		// Người bắt buộc vẫn được báo riêng; chỉ người có thẩm quyền mới xác nhận bắt
		// đầu khi thiếu.
		LinkedHashMap<Integer, ThieuBatBuoc> thieuBatBuoc = new java.util.LinkedHashMap<Integer, ThieuBatBuoc>();
		for (NguoiThamDu nguoi : danhSachThamDu) {
			if (!nguoi.khachNgoai() && !"PHAN_CONG".equals(nguoi.trangThaiMoi())
					&& QuyTacLoiMoiHop.BAT_BUOC.equals(nguoi.loaiThamDu()) && !nguoi.daCoMat()) {
				thieuBatBuoc.put(nguoi.id(), new ThieuBatBuoc(nguoi.id(), nguoi.hoTen(), nguoi.trangThaiMoi()));
			}
		}
		// Người bắt buộc trong đề xuất gốc vẫn xuất hiện trong cảnh báo nếu chưa mời
		// hoặc đã thu hồi.
		// Dòng mô tả phòng ban và hồ sơ cũ không có ID không suy diễn thành một cá
		// nhân.
		if (!trongHoacSauHop && cuocHop.getDeXuat() != null) {
			DeXuatCuocHop deXuat = cuocHop.getDeXuat();
			List<Integer> batBuocIds = deXuat.idsThanhPhan("BAT_BUOC");
			ThongTinBoSungDeXuat thongTinBoSung = deXuat.getThongTinBoSung();
			String[] ten = thongTinBoSung == null || thongTinBoSung.getThanhPhanBatBuoc() == null ? new String[0]
					: thongTinBoSung.getThanhPhanBatBuoc().split("\\R");
			for (int i = 0; i < batBuocIds.size(); i++) {
				Integer id = batBuocIds.get(i);
				if (id == null || thieuBatBuoc.containsKey(id)) {
					continue;
				}
                NguoiThamDu nguoi = timNguoiNoiBo(danhSachThamDu, id);
				if (nguoi != null && nguoi.daCoMat()) {
					continue;
				}
                ThanhVienCuocHop thanhVienHop = timThanhVienTheoId(thanhVien, id);
				String hoTen;
				String trangThai;
				if (nguoi != null) {
					hoTen = nguoi.hoTen();
					trangThai = nguoi.trangThaiMoi();
				} else {
					// Nếu thiếu lời mời, ưu tiên tên trong tài khoản rồi mới dùng tên ở đề xuất.
					if (thanhVienHop != null && thanhVienHop.getNguoiDung() != null) {
						hoTen = thanhVienHop.getNguoiDung().getHoTen();
					} else if (i < ten.length) {
						hoTen = ten[i];
					} else {
						hoTen = "Người tham dự (ID " + id + ")";
					}
					boolean daThuHoi = thanhVienHop != null && "DA_HUY".equals(thanhVienHop.getTrangThaiMoi());
					trangThai = daThuHoi ? "DA_HUY" : "CHUA_MOI";
				}
				thieuBatBuoc.put(id, new ThieuBatBuoc(id, hoTen, trangThai));
			}
		}
		for (NguoiThamDu nguoi : danhSachThamDu) {
			if (nguoi.khachNgoai() && "BAT_BUOC".equals(nguoi.loaiThamDu()) && !nguoi.daCoMat()) {
				thieuBatBuoc.put(-nguoi.id(), new ThieuBatBuoc(-nguoi.id(), "Khách · " + nguoi.hoTen(), nguoi.trangThaiMoi()));
			}
		}
		String lyDoBatBuoc = "Còn " + thieuBatBuoc.size()
				+ " người bắt buộc chưa có mặt. Kiểm tra lời mời hoặc dời lịch.";
		themDieuKien(dieuKien, canhBao, "BAT_BUOC", "Thành phần bắt buộc có mặt", thieuBatBuoc.isEmpty(), lyDoBatBuoc,
				false);
		boolean dat = datTyLe(coMatTinhTyLe, tongTinhTyLe, nguong);
		themDieuKien(dieuKien, canhBao, "TY_LE", "Đạt tỷ lệ tham dự tối thiểu", dat,
				"Chưa đạt tỷ lệ tối thiểu " + nguong + "%.", false);
		List<String> canXacNhanTam = new ArrayList<>();
		for (DieuKien dieuKienHienTai : dieuKien) {
		    if (!(!dieuKienHienTai.dat() && !dieuKienHienTai.batBuoc())) {
		        continue;
		    }
		    canXacNhanTam.add(dieuKienHienTai.chiTiet());
		}
		List<String> canXacNhan = Collections.unmodifiableList(canXacNhanTam);
		boolean ngoaiLe = actorHopLe && !canXacNhan.isEmpty() && canXuLy.isEmpty()
				&& (laChuTri || cheDoDemo && laThuKy);
		return new BaoCao(actorHopLe && canXuLy.isEmpty() && canXacNhan.isEmpty(), duocDiemDanh,
				lichHopLe ? mocMoDiemDanh(lich) : null, lichHopLe ? lich.getThoiGianBatDau() : null,
				lichHopLe ? lich.getThoiGianKetThuc() : null, nguoiDieuHanh, List.copyOf(canXuLy), List.copyOf(canhBao),
				List.copyOf(danhSachThamDu), tong, coMat, tongTinhTyLe, coMatTinhTyLe, nguong, dat, ngoaiLe,
				List.copyOf(cuocHop.getLichSuGiamTyLeThamDu()), List.copyOf(dieuKien), List.copyOf(thieuBatBuoc.values()),
				cheDoDemo, batDauSom, List.copyOf(canXacNhan), 1000 - (cheDoDemo ? TIEN_TO_DEMO.length() : 0),
				cuocHop.getThoiGianBatDauThucTe());
	}

	/** Chủ trì và thư ký có thể đồng thời nằm trong danh sách thành viên. Mỗi người chỉ được tính một lần. */
	private List<NguoiThamDu> lapDanhSachThamDu(
			CuocHop cuocHop,
			LocalDateTime thoiDiemHienTai,
			LichHop lich,
			boolean trongHoacSauHop,
			List<ThanhVienCuocHop> thanhVien,
			List<NguoiDieuHanh> nguoiDieuHanh) {
		List<NguoiThamDu> danhSachThamDu = new ArrayList<>();
        HashSet<Integer> ids = new HashSet<Integer>();
		for (NguoiDieuHanh nguoi : nguoiDieuHanh) {
			if (nguoi.nguoiDungId() != null && ids.add(nguoi.nguoiDungId())) {
				danhSachThamDu.add(new NguoiThamDu(nguoi.nguoiDungId(), false, nguoi.hoTen(), nguoi.vaiTro(), "PHAN_CONG", nguoi.hoatDong(),
						nguoi.daCoMat(), "BAT_BUOC", nguoi.hoatDong()));
			}
		}
		for (ThanhVienCuocHop thanhVienHop : thanhVien) {
			if (!laLoiMoiThanhVien(thanhVienHop) || !ids.add(thanhVienHop.getId().getNguoiDungId())) {
				continue;
			}
			NguoiDung nguoiDung = thanhVienHop.getNguoiDung();
			boolean hoatDong = nguoiDung != null && NguoiDungHienTaiService.dangHoatDong(nguoiDung);
			danhSachThamDu.add(new NguoiThamDu(thanhVienHop.getId().getNguoiDungId(), false, nguoiDung == null ? "Thành viên" : nguoiDung.getHoTen(),
					"Thành viên", thanhVienHop.getTrangThaiMoi(), hoatDong,
					hoatDong && !"TU_CHOI".equals(thanhVienHop.getTrangThaiMoi())
							&& coMatTheoGiaiDoan(thanhVienHop, lich, thoiDiemHienTai, trongHoacSauHop),
					QuyTacLoiMoiHop.loaiThamDu(cuocHop, thanhVienHop), hoatDong && !"TU_CHOI".equals(thanhVienHop.getTrangThaiMoi())));
		}
		for (KhachMoiCuocHop khach : khachRepository
				.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(cuocHop.getCuocHopId())) {
			if ("DA_HUY".equals(khach.getTrangThaiMoi())) {
				continue;
			}
			danhSachThamDu.add(new NguoiThamDu(khach.getKhachMoiCuocHopId(), true, khach.getKhachMoi().getHoTen(), "Khách ngoài",
					khach.getTrangThaiMoi(), true,
					!"TU_CHOI".equals(khach.getTrangThaiMoi()) && "CO_MAT".equals(khach.getTrangThaiThamDu())
							&& (trongHoacSauHop || diemDanhHopLe(lich, khach.getThoiGianDiemDanh(), thoiDiemHienTai)),
					khach.getLoaiKhach(), !"TU_CHOI".equals(khach.getTrangThaiMoi())));
		}
		return danhSachThamDu;
	}

	private static boolean tinhVaoTyLeThamDu(NguoiThamDu nguoi) {
		if (nguoi.khachNgoai()) {
			return "BAT_BUOC".equals(nguoi.loaiThamDu());
		}
		return !QuyTacLoiMoiHop.NAM_THONG_TIN.equals(nguoi.loaiThamDu());
	}

	private void kiemTraGioHop(List<DieuKien> dieuKien, List<String> canXuLy, List<String> canhBao,
			boolean quaGio, boolean denGio, boolean batDauSom) {
		// Chế độ demo chỉ cho phép bắt đầu sớm, không cho dùng lịch đã hết giờ.
		boolean chanMoHop = quaGio || !cheDoDemo;
		String lyDo;
		if (quaGio) {
			lyDo = "Lịch đã hết giờ. Cần dời lịch trước khi tổ chức.";
		} else if (cheDoDemo) {
			lyDo = "Chưa mở điểm danh; chế độ demo cho phép bắt đầu sớm với lý do.";
		} else {
			lyDo = "Chỉ bắt đầu từ 30 phút trước giờ họp.";
		}

		themDieuKien(dieuKien, chanMoHop ? canXuLy : canhBao, "GIO_HOP",
				"Khung giờ tổ chức còn hiệu lực", denGio, lyDo, chanMoHop);
		if (batDauSom && denGio) {
			canhBao.add("Có thể bắt đầu sớm trong 30 phút trước giờ họp; giờ thực tế sẽ được ghi nhận riêng.");
		}
	}

	private static void themDieuKien(List<DieuKien> danhSach, List<String> loi, String ma, String ten, boolean dat,
			String lyDo) {
		themDieuKien(danhSach, loi, ma, ten, dat, lyDo, true);
	}

	private static void themDieuKien(List<DieuKien> danhSach, List<String> loi, String ma, String ten, boolean dat,
			String lyDo, boolean batBuoc) {
		danhSach.add(new DieuKien(ma, ten, dat, dat ? null : lyDo, batBuoc));
		if (!dat) {
			loi.add(lyDo);
		}
	}

	/** Read-only aggregate for callers that have already checked meeting access. */

	public TongHopThamDu tongHopChoAi(CuocHop hop, Integer actor) {
		BaoCao bc = baoCao(hop, actor, LocalDateTime.now());
        return new TongHopThamDu(
                bc.tongMoi(), bc.coMat(), (int) demKhachMoi(bc), (int) demKhachCoMat(bc));
	}

	private NguoiDieuHanh muc(NguoiDung nguoiDung, String vaiTro, List<ThanhVienCuocHop> danhSach, LichHop lich,
			LocalDateTime thoiDiemHienTai, boolean trongHoacSauHop) {
		if (nguoiDung == null) {
			return new NguoiDieuHanh(null, null, vaiTro, false, false);
		}
        ThanhVienCuocHop thanhVien = timThanhVienCuaNguoiDung(danhSach, nguoiDung);
		return new NguoiDieuHanh(nguoiDung.getNguoiDungId(), nguoiDung.getHoTen(), vaiTro, NguoiDungHienTaiService.dangHoatDong(nguoiDung),
				NguoiDungHienTaiService.dangHoatDong(nguoiDung) && coMatTheoGiaiDoan(thanhVien, lich, thoiDiemHienTai, trongHoacSauHop));
	}

	private static boolean coMatTheoGiaiDoan(ThanhVienCuocHop thanhVien, LichHop lich, LocalDateTime thoiDiemHienTai,
			boolean trongHoacSauHop) {
		if (!trongHoacSauHop) {
			return daCoMat(thanhVien, lich, thoiDiemHienTai);
		}
		return thanhVien != null && "CO_MAT".equals(thanhVien.getTrangThaiThamDu()) && thanhVien.getThoiGianRoiCuocHop() == null;
	}

	BaoCao truocThayDoiThamDu(CuocHop cuocHop, Integer actor) {
		if (ThaoTacCuocHop.dangDienRa(cuocHop)) {
		    return baoCao(cuocHop, actor, LocalDateTime.now());
		} else {
		    return null;
		}
	}

	/** So sánh hai lần thống kê để lưu lại thời điểm tỷ lệ tham dự giảm trong cuộc họp. */
	void ghiNhanGiamTyLe(CuocHop cuocHop, BaoCao truoc, Integer actor) {
		if (truoc == null || !ThaoTacCuocHop.dangDienRa(cuocHop)) {
			return;
		}
		LocalDateTime now = LocalDateTime.now();
		BaoCao sau = baoCao(cuocHop, actor, now);
		if (tyLeGiam(truoc.coMatTinhTyLe(), truoc.tongTinhTyLe(), sau.coMatTinhTyLe(), sau.tongTinhTyLe())) {
			cuocHop.getLichSuGiamTyLeThamDu().add(new LanGiamTyLeThamDu(now, truoc.coMatTinhTyLe(), truoc.tongTinhTyLe(),
					sau.coMatTinhTyLe(), sau.tongTinhTyLe(), sau.tyLeToiThieu(), actor));
		}
	}

	static boolean tyLeGiam(int coMatTruoc, int tongTruoc, int coMatSau, int tongSau) {
		return tongTruoc > 0 && tongSau > 0 && (long) coMatSau * tongTruoc < (long) coMatTruoc * tongSau;
	}

	void kiemTraBatDau(CuocHop cuocHop, Integer nguoiDungId, LocalDateTime thoiDiemHienTai) {
		kiemTraBatDau(cuocHop, nguoiDungId, thoiDiemHienTai, null);
	}

	/** Kiểm tra lại ngay khi mở họp và lưu căn cứ nếu người điều hành xác nhận ngoại lệ. */
	void kiemTraBatDau(CuocHop cuocHop, Integer nguoiDungId, LocalDateTime thoiDiemHienTai, String lyDo) {
		BaoCao baoCao = baoCao(cuocHop, nguoiDungId, thoiDiemHienTai);
		if (!baoCao.canXuLy().isEmpty()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, String.join(" ", baoCao.canXuLy()));
		}
		boolean canXacNhan = !baoCao.canXacNhan().isEmpty();
		if (!baoCao.duocBatDau() && !baoCao.duocNgoaiLe()) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN,
					"Chỉ chủ trì được xác nhận ngoại lệ; thư ký được phép khi server bật chế độ demo.");
		}
		if (canXacNhan && (lyDo == null || lyDo.isBlank() || lyDo.strip().length() > baoCao.gioiHanLyDo())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Nhập lý do bắt đầu khi còn cảnh báo (tối đa " + baoCao.gioiHanLyDo() + " ký tự)");
		}
		cuocHop.setTongMoiKhiBatDau(baoCao.tongMoi());
		cuocHop.setCoMatKhiBatDau(baoCao.coMat());
		cuocHop.setTongTinhTyLeKhiBatDau(baoCao.tongTinhTyLe());
		cuocHop.setCoMatTinhTyLeKhiBatDau(baoCao.coMatTinhTyLe());
		cuocHop.setNguoiBatDauId(nguoiDungId);
		cuocHop.setLyDoBatDauThieu(canXacNhan ? (cheDoDemo ? TIEN_TO_DEMO : "") + lyDo.strip() : null);
		LichHop lich = ThaoTacCuocHop.lichHienHanh(cuocHop);
		List<Integer> idsTam = new ArrayList<>();
		for (NguoiThamDu nguoiThamDu : baoCao.danhSachThamDu()) {
		    if (nguoiThamDu.khachNgoai()) {
		        continue;
		    }
		    idsTam.add(nguoiThamDu.id());
		}
		List<Integer> ids = Collections.unmodifiableList(idsTam);
		for (ThanhVienCuocHop thanhVien : thanhVienRepository.findByCuocHop_CuocHopIdOrderById_NguoiDungIdAsc(cuocHop.getCuocHopId())) {
			if (thanhVien.getThoiGianDoiChieuDiemDanh() != null && thanhVien.getThoiGianTuDiemDanh() == null
					&& thanhVien.getThoiGianRoiCuocHop() == null && (!ids.contains(thanhVien.getId().getNguoiDungId())
							|| !diemDanhHopLe(lich, thanhVien.getThoiGianDoiChieuDiemDanh(), thoiDiemHienTai))) {
				thanhVien.setTrangThaiThamDu("CHUA_DIEM_DANH");
				thanhVien.setThoiGianDiemDanh(null);
				thanhVien.setThoiGianDoiChieuDiemDanh(null);
			}
		}
		for (KhachMoiCuocHop khach : khachRepository
				.findByCuocHop_CuocHopIdOrderByNgayMoiDescKhachMoiCuocHopIdDesc(cuocHop.getCuocHopId())) {
			if (khach.getThoiGianDiemDanh() != null && ("DA_HUY".equals(khach.getTrangThaiMoi())
					|| !diemDanhHopLe(lich, khach.getThoiGianDiemDanh(), thoiDiemHienTai))) {
				khach.setTrangThaiThamDu("CHUA_DIEM_DANH");
				khach.setThoiGianDiemDanh(null);
			}
		}
	}

    private boolean tatCaDieuHanhHoatDong(List<NguoiDieuHanh> nguoiDieuHanh) {
        for (NguoiDieuHanh mucNguoiDieuHanh : nguoiDieuHanh) {
            if (!mucNguoiDieuHanh.hoatDong()) {
                return false;
            }
        }
        return true;
    }

    private NguoiThamDu timNguoiNoiBo(List<NguoiThamDu> danhSachThamDu, Integer id) {
        for (NguoiThamDu nguoiThamDu : danhSachThamDu) {
            if (nguoiThamDu.khachNgoai() || !id.equals(nguoiThamDu.id())) {
                continue;
            }
            return nguoiThamDu;
        }
        return null;
    }

    private ThanhVienCuocHop timThanhVienTheoId(List<ThanhVienCuocHop> thanhVien, Integer id) {
        for (ThanhVienCuocHop mucThanhVien : thanhVien) {
            if (!id.equals(mucThanhVien.getId().getNguoiDungId())) {
                continue;
            }
            return mucThanhVien;
        }
        return null;
    }

    private long demKhachMoi(BaoCao bc) {
        long soLuong = 0;
        for (NguoiThamDu nguoiThamDu : bc.danhSachThamDu()) {
            if (!nguoiThamDu.khachNgoai()) {
                continue;
            }
            soLuong++;
        }
        return soLuong;
    }

    private long demKhachCoMat(BaoCao bc) {
        long soLuong = 0;
        for (NguoiThamDu nguoiThamDu : bc.danhSachThamDu()) {
            if (!nguoiThamDu.khachNgoai() || !nguoiThamDu.daCoMat()) {
                continue;
            }
            soLuong++;
        }
        return soLuong;
    }

    private ThanhVienCuocHop timThanhVienCuaNguoiDung(
            List<ThanhVienCuocHop> danhSach, NguoiDung nguoiDung) {
        for (ThanhVienCuocHop thanhVien : danhSach) {
            if (!Objects.equals(thanhVien.getId().getNguoiDungId(), nguoiDung.getNguoiDungId())) {
                continue;
            }
            return thanhVien;
        }
        return null;
    }
}
