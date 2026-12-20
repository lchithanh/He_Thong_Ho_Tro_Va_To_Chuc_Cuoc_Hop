# Tra cứu mã nguồn Backend eMeeting

Trong VS Code, nhấn Ctrl+P và nhập tên lớp ở bảng dưới. Dùng F12 tại tên phương thức để mở phần cài đặt và Shift+F12 để xem nơi sử dụng.

## Chọn nơi chỉnh sửa

- Sửa quyền, trạng thái, điều kiện xử lý và giao dịch trong Service.
- Sửa SQL, tham số truy vấn và thao tác ghi dữ liệu trong Repository. Với lịch họp, xem thêm [GoiYLichHopRepository](src/main/java/com/example/demo/repository/GoiYLichHopRepository.java) để tìm bốn truy vấn gợi ý lịch và [BoXepHangLichHop](src/main/java/com/example/demo/service/BoXepHangLichHop.java) để tìm thuật toán xếp hạng.
- Tìm dữ liệu đầu vào trong `dto/request`, kết quả trả về trong `dto/response`, dữ liệu trung gian trong `model` và kiểu ánh xạ riêng của truy vấn trong `repository/projection`. Phân hệ AI dùng cấu trúc tương ứng bên trong `ai`.
- Khi đổi tên trường của record, kiểm tra cả JSON mà Frontend đang đọc và các bản ghi lịch sử đã lưu.

## 21 lớp dùng truy vấn JDBC được tách

| Nghiệp vụ | Truy vấn | Số lệnh | Phương thức |
|---|---|---:|---|
| [AiSoanThaoBienBanService](src/main/java/com/example/demo/ai/service/AiSoanThaoBienBanService.java) | [AiSoanThaoBienBanRepository](src/main/java/com/example/demo/ai/repository/AiSoanThaoBienBanRepository.java) | 3 | `luuDuThao`, `timBanCu`, `lichSu` |
| [BauChonService](src/main/java/com/example/demo/service/BauChonService.java) | [BauChonRepository](src/main/java/com/example/demo/repository/BauChonRepository.java) | 23 | `layDanhSach`, `layCuTriDeCu`, `layCuocBauTongHop`, `timCuocBau`, `demDeCu`, `timUngVienNoiBo`, `timUngVienNgoai`, `daDeCu`, `ghiDeCu`, `duyetUngVien`, `conChoDuyet`, `layCauHinhVong`, `chotDeCu`, `huyDeCu`, `layDeCuDangMo`, `layLuotCanBau`, `taoCuocBau`, `luuCauHinhVong`, `themCuTriDeCu`, `dungCacVong`, `layVongDangMo`, `layVongChoPhanDinh`, `layVongCanXuLy` |
| [DanhMucDeXuatService](src/main/java/com/example/demo/service/DanhMucDeXuatService.java) | [DanhMucDeXuatRepository](src/main/java/com/example/demo/repository/DanhMucDeXuatRepository.java) | 2 | `layNhanSu`, `layPhongHop` |
| [DeCuBauChonService](src/main/java/com/example/demo/service/DeCuBauChonService.java) | [DeCuBauChonRepository](src/main/java/com/example/demo/repository/DeCuBauChonRepository.java) | 5 | `laCuTriDeCu`, `layDeCu`, `taoUngVien`, `ungVienDaDuyet`, `layNguoiHoatDong` |
| [GhiChuCuocHopService](src/main/java/com/example/demo/service/GhiChuCuocHopService.java) | [GhiChuCuocHopRepository](src/main/java/com/example/demo/repository/GhiChuCuocHopRepository.java) | 5 | `luu`, `xoa`, `danhSach`, `demPhienAm`, `layDuLieuAi` |
| [KetLuanCuocHopService](src/main/java/com/example/demo/service/KetLuanCuocHopService.java) | [KetLuanCuocHopJdbcRepository](src/main/java/com/example/demo/repository/KetLuanCuocHopJdbcRepository.java) | 2 | `demPhienBan`, `luuPhienBan` |
| [KhachNgoaiCuocHopService](src/main/java/com/example/demo/service/KhachNgoaiCuocHopService.java) | [KhachNgoaiCuocHopRepository](src/main/java/com/example/demo/repository/KhachNgoaiCuocHopRepository.java) | 5 | `phanHoiDoiLich`, `layPhanHoi`, `thuHoiTep`, `capQuyenTaiLieu`, `layTaiLieuDaChiaSe` |
| [KhoHoSoService](src/main/java/com/example/demo/service/KhoHoSoService.java) | [KhoHoSoRepository](src/main/java/com/example/demo/repository/KhoHoSoRepository.java) | 2 | `ghiNhatKy`, `lichSuTai` |
| [LichHopService](src/main/java/com/example/demo/service/LichHopService.java) | [LichHopJdbcRepository](src/main/java/com/example/demo/repository/LichHopJdbcRepository.java) | 4 | `layLichBanPhong`, `loiMoiDoiLich`, `layDoiLichHetHan`, `layIdDoiLichCanXuLy` |
| [LichSuTroLyService](src/main/java/com/example/demo/service/LichSuTroLyService.java) | [LichSuTroLyRepository](src/main/java/com/example/demo/repository/LichSuTroLyRepository.java) | 2 | `ghi`, `layLichSu` |
| [LienKetLoiMoiKhachService](src/main/java/com/example/demo/service/LienKetLoiMoiKhachService.java) | [LienKetLoiMoiKhachRepository](src/main/java/com/example/demo/repository/LienKetLoiMoiKhachRepository.java) | 3 | `ghiNhan`, `timIdTheoMa`, `lichSu` |
| [MoRongKetLuanService](src/main/java/com/example/demo/service/MoRongKetLuanService.java) | [MoRongKetLuanRepository](src/main/java/com/example/demo/repository/MoRongKetLuanRepository.java) | 1 | `layPhienBan` |
| [NghiQuyetService](src/main/java/com/example/demo/service/NghiQuyetService.java) | [NghiQuyetRepository](src/main/java/com/example/demo/repository/NghiQuyetRepository.java) | 11 | `layCuocHop`, `layDanhSach`, `congBo`, `tao`, `capNhat`, `xoa`, `datTrangThaiTheoCuocHop`, `yeuCauChinhSua`, `ganBieuQuyet`, `tim`, `capNhatTrangThai` |
| [NhacChuanBiCuocHop](src/main/java/com/example/demo/service/NhacChuanBiCuocHop.java) | [NhacChuanBiCuocHopRepository](src/main/java/com/example/demo/repository/NhacChuanBiCuocHopRepository.java) | 3 | `sapHop`, `quaHan`, `ghiNhanGui` |
| [NhatKyDoiLichService](src/main/java/com/example/demo/service/NhatKyDoiLichService.java) | [NhatKyDoiLichRepository](src/main/java/com/example/demo/repository/NhatKyDoiLichRepository.java) | 1 | `layNhatKy` |
| [NoiDungLoiMoiKhachService](src/main/java/com/example/demo/service/NoiDungLoiMoiKhachService.java) | [NoiDungLoiMoiKhachRepository](src/main/java/com/example/demo/repository/NoiDungLoiMoiKhachRepository.java) | 3 | `taiGiayMoi`, `thuMoi`, `luuNoiDungThuMoi` |
| [PhanHoiDoiLichService](src/main/java/com/example/demo/service/PhanHoiDoiLichService.java) | [PhanHoiDoiLichRepository](src/main/java/com/example/demo/repository/PhanHoiDoiLichRepository.java) | 12 | `themThanhVien`, `themKhach`, `layNguoiNhan`, `layNguoiNhanEmail`, `ghiPhanHoi`, `layPhanHoiBatBuoc`, `layNguoiChiThongBao`, `demPhanHoiDoiLich`, `dongBoThanhVien`, `dongBoKhach`, `datLaiThanhVien`, `datLaiKhach` |
| [PhieuBauChonService](src/main/java/com/example/demo/service/PhieuBauChonService.java) | [PhieuBauChonRepository](src/main/java/com/example/demo/repository/PhieuBauChonRepository.java) | 13 | `thongKeVong`, `ganCuTri`, `danhDauDaBoPhieuKin`, `luuPhieuKin`, `luuLuaChonKin`, `luuPhieuCongKhai`, `luuLuaChonCongKhai`, `coQuyenBoPhieu`, `daBoPhieu`, `xepHang`, `phieuKinNhatQuan`, `phieuCongKhai`, `ghiKetQua` |
| [TomTatHoSoKetThuc](src/main/java/com/example/demo/service/TomTatHoSoKetThuc.java) | [TomTatHoSoKetThucRepository](src/main/java/com/example/demo/repository/TomTatHoSoKetThucRepository.java) | 1 | `laySoLieu` |
| [TrangThaiEmailDoiLich](src/main/java/com/example/demo/service/TrangThaiEmailDoiLich.java) | [TrangThaiEmailDoiLichRepository](src/main/java/com/example/demo/repository/TrangThaiEmailDoiLichRepository.java) | 6 | `xepGuiLai`, `xepGui`, `layLanGui`, `conHieuLuc`, `ghiKetQua`, `layKetQua` |
| [VongBauChonService](src/main/java/com/example/demo/service/VongBauChonService.java) | [VongBauChonRepository](src/main/java/com/example/demo/repository/VongBauChonRepository.java) | 8 | `layCauHinh`, `demSoVong`, `taoVong`, `themUngVien`, `layCacVong`, `timVong`, `ungVien`, `capNhatTrangThai` |

## Tra cứu record theo tên Service cũ

Ví dụ, `LichHopService.GoiYLich` chuyển thành `LichHopResponses.GoiYLich`. Các kiểu private chỉ phục vụ một lớp vẫn nằm cạnh phần xử lý của lớp đó. Sự kiện gửi email có file riêng cùng package với tệp thư mời.

| Service | File khai báo mới | Record private giữ tại chỗ |
|---|---|---|
| [AiLichSuPhanTichService](src/main/java/com/example/demo/ai/service/AiLichSuPhanTichService.java) | [AiLichSuPhanTichResponses](src/main/java/com/example/demo/ai/dto/response/AiLichSuPhanTichResponses.java) |  |
| [AiSoanThaoBienBanService](src/main/java/com/example/demo/ai/service/AiSoanThaoBienBanService.java) | [AiSoanThaoBienBanResponses](src/main/java/com/example/demo/ai/dto/response/AiSoanThaoBienBanResponses.java) |  |
| [AiTacVuNenService](src/main/java/com/example/demo/ai/service/AiTacVuNenService.java) | [AiTacVuNenResponses](src/main/java/com/example/demo/ai/dto/response/AiTacVuNenResponses.java) | Khoa |
| [AiXuLyPhanTichService](src/main/java/com/example/demo/ai/service/AiXuLyPhanTichService.java) | [AiXuLyPhanTichResponses](src/main/java/com/example/demo/ai/dto/response/AiXuLyPhanTichResponses.java) |  |
| [BauChonService](src/main/java/com/example/demo/service/BauChonService.java) | [BauChonModel](src/main/java/com/example/demo/model/BauChonModel.java), [BauChonProjection](src/main/java/com/example/demo/repository/projection/BauChonProjection.java), [BauChonResponses](src/main/java/com/example/demo/dto/response/BauChonResponses.java), [BauChonRequests](src/main/java/com/example/demo/dto/request/BauChonRequests.java) |  |
| [BieuQuyetLaiService](src/main/java/com/example/demo/service/BieuQuyetLaiService.java) | [BieuQuyetLaiResponses](src/main/java/com/example/demo/dto/response/BieuQuyetLaiResponses.java), [BieuQuyetLaiRequests](src/main/java/com/example/demo/dto/request/BieuQuyetLaiRequests.java) |  |
| [BieuQuyetService](src/main/java/com/example/demo/service/BieuQuyetService.java) | [BieuQuyetModel](src/main/java/com/example/demo/model/BieuQuyetModel.java) |  |
| [ChiTietLoiMoiCuocHopService](src/main/java/com/example/demo/service/ChiTietLoiMoiCuocHopService.java) | [ChiTietLoiMoiCuocHopResponses](src/main/java/com/example/demo/dto/response/ChiTietLoiMoiCuocHopResponses.java) |  |
| [CuocHopService](src/main/java/com/example/demo/service/CuocHopService.java) | [CuocHopResponses](src/main/java/com/example/demo/dto/response/CuocHopResponses.java) |  |
| [DanhMucDeXuatService](src/main/java/com/example/demo/service/DanhMucDeXuatService.java) | [DanhMucDeXuatResponses](src/main/java/com/example/demo/dto/response/DanhMucDeXuatResponses.java) |  |
| [DeXuatCuocHopService](src/main/java/com/example/demo/service/DeXuatCuocHopService.java) | [DeXuatCuocHopResponses](src/main/java/com/example/demo/dto/response/DeXuatCuocHopResponses.java) |  |
| [DieuKienBatDauService](src/main/java/com/example/demo/service/DieuKienBatDauService.java) | [DieuKienBatDauResponses](src/main/java/com/example/demo/dto/response/DieuKienBatDauResponses.java) |  |
| [DoiChieuBienBanService](src/main/java/com/example/demo/service/DoiChieuBienBanService.java) | [DoiChieuBienBanResponses](src/main/java/com/example/demo/dto/response/DoiChieuBienBanResponses.java) |  |
| [DoiChieuKetLuanService](src/main/java/com/example/demo/service/DoiChieuKetLuanService.java) | [DoiChieuKetLuanResponses](src/main/java/com/example/demo/dto/response/DoiChieuKetLuanResponses.java) |  |
| [DoiSoatKhoTepService](src/main/java/com/example/demo/service/DoiSoatKhoTepService.java) | [DoiSoatKhoTepResponses](src/main/java/com/example/demo/dto/response/DoiSoatKhoTepResponses.java) |  |
| [DongHoSoCuocHopService](src/main/java/com/example/demo/service/DongHoSoCuocHopService.java) | [DongHoSoCuocHopResponses](src/main/java/com/example/demo/dto/response/DongHoSoCuocHopResponses.java), [DongHoSoCuocHopRequests](src/main/java/com/example/demo/dto/request/DongHoSoCuocHopRequests.java) | VanBan, KiemTra |
| [GhiChuCuocHopService](src/main/java/com/example/demo/service/GhiChuCuocHopService.java) | [GhiChuCuocHopResponses](src/main/java/com/example/demo/dto/response/GhiChuCuocHopResponses.java), [GhiChuCuocHopRequests](src/main/java/com/example/demo/dto/request/GhiChuCuocHopRequests.java) |  |
| [GiaHanCuocHopService](src/main/java/com/example/demo/service/GiaHanCuocHopService.java) | [GiaHanCuocHopResponses](src/main/java/com/example/demo/dto/response/GiaHanCuocHopResponses.java), [GiaHanCuocHopRequests](src/main/java/com/example/demo/dto/request/GiaHanCuocHopRequests.java) |  |
| [GoiYKetQuaBienBanService](src/main/java/com/example/demo/service/GoiYKetQuaBienBanService.java) | [GoiYKetQuaBienBanResponses](src/main/java/com/example/demo/dto/response/GoiYKetQuaBienBanResponses.java) |  |
| [HoSoPhongHopService](src/main/java/com/example/demo/service/HoSoPhongHopService.java) | [HoSoPhongHopResponses](src/main/java/com/example/demo/dto/response/HoSoPhongHopResponses.java) |  |
| [HuyCuocHopService](src/main/java/com/example/demo/service/HuyCuocHopService.java) | [HuyCuocHopResponses](src/main/java/com/example/demo/dto/response/HuyCuocHopResponses.java) |  |
| [JwtService](src/main/java/com/example/demo/security/JwtService.java) | [JwtModel](src/main/java/com/example/demo/model/JwtModel.java) |  |
| [KetLuanCuocHopService](src/main/java/com/example/demo/service/KetLuanCuocHopService.java) | [KetLuanCuocHopResponses](src/main/java/com/example/demo/dto/response/KetLuanCuocHopResponses.java) |  |
| [KhachNgoaiCuocHopService](src/main/java/com/example/demo/service/KhachNgoaiCuocHopService.java) | [KhachNgoaiCuocHopProjection](src/main/java/com/example/demo/repository/projection/KhachNgoaiCuocHopProjection.java), [KhachNgoaiCuocHopResponses](src/main/java/com/example/demo/dto/response/KhachNgoaiCuocHopResponses.java) |  |
| [KhoHoSoService](src/main/java/com/example/demo/service/KhoHoSoService.java) | [KhoHoSoResponses](src/main/java/com/example/demo/dto/response/KhoHoSoResponses.java) |  |
| [LichHopService](src/main/java/com/example/demo/service/LichHopService.java) | [LichHopResponses](src/main/java/com/example/demo/dto/response/LichHopResponses.java) |  |
| [LichSuTroLyService](src/main/java/com/example/demo/service/LichSuTroLyService.java) | [LichSuTroLyResponses](src/main/java/com/example/demo/dto/response/LichSuTroLyResponses.java) |  |
| [LienKetLoiMoiKhachService](src/main/java/com/example/demo/service/LienKetLoiMoiKhachService.java) | [LienKetLoiMoiKhachModel](src/main/java/com/example/demo/model/LienKetLoiMoiKhachModel.java), [LienKetLoiMoiKhachResponses](src/main/java/com/example/demo/dto/response/LienKetLoiMoiKhachResponses.java) |  |
| [LuuTaiLieuCuocHopService](src/main/java/com/example/demo/service/LuuTaiLieuCuocHopService.java) | [LuuTaiLieuCuocHopResponses](src/main/java/com/example/demo/dto/response/LuuTaiLieuCuocHopResponses.java) |  |
| [MoLaiKeHoachService](src/main/java/com/example/demo/service/MoLaiKeHoachService.java) | [MoLaiKeHoachResponses](src/main/java/com/example/demo/dto/response/MoLaiKeHoachResponses.java) |  |
| [MoRongKetLuanService](src/main/java/com/example/demo/service/MoRongKetLuanService.java) | [MoRongKetLuanResponses](src/main/java/com/example/demo/dto/response/MoRongKetLuanResponses.java) |  |
| [NghiQuyetService](src/main/java/com/example/demo/service/NghiQuyetService.java) | [NghiQuyetResponses](src/main/java/com/example/demo/dto/response/NghiQuyetResponses.java), [NghiQuyetRequests](src/main/java/com/example/demo/dto/request/NghiQuyetRequests.java) |  |
| [NhacChuanBiCuocHop](src/main/java/com/example/demo/service/NhacChuanBiCuocHop.java) | [NhacChuanBiCuocHopProjection](src/main/java/com/example/demo/repository/projection/NhacChuanBiCuocHopProjection.java) |  |
| [NhatKyThamDuService](src/main/java/com/example/demo/service/NhatKyThamDuService.java) | [NhatKyThamDuResponses](src/main/java/com/example/demo/dto/response/NhatKyThamDuResponses.java) |  |
| [PhanCongXuLyKeHoachService](src/main/java/com/example/demo/service/PhanCongXuLyKeHoachService.java) | [PhanCongXuLyKeHoachModel](src/main/java/com/example/demo/model/PhanCongXuLyKeHoachModel.java) |  |
| [PhanHoiDoiLichService](src/main/java/com/example/demo/service/PhanHoiDoiLichService.java) | [PhanHoiDoiLichProjection](src/main/java/com/example/demo/repository/projection/PhanHoiDoiLichProjection.java) |  |
| [PheDuyetKeHoachService](src/main/java/com/example/demo/service/PheDuyetKeHoachService.java) | [PheDuyetKeHoachResponses](src/main/java/com/example/demo/dto/response/PheDuyetKeHoachResponses.java) |  |
| [QuyTrinhKeHoachService](src/main/java/com/example/demo/service/QuyTrinhKeHoachService.java) | [QuyTrinhKeHoachResponses](src/main/java/com/example/demo/dto/response/QuyTrinhKeHoachResponses.java) |  |
| [TaiLieuCuocHopService](src/main/java/com/example/demo/service/TaiLieuCuocHopService.java) | [TaiLieuCuocHopResponses](src/main/java/com/example/demo/dto/response/TaiLieuCuocHopResponses.java) |  |
| [TaiLieuKeHoachService](src/main/java/com/example/demo/service/TaiLieuKeHoachService.java) | [TaiLieuKeHoachResponses](src/main/java/com/example/demo/dto/response/TaiLieuKeHoachResponses.java) |  |
| [TaiLieuKetLuanService](src/main/java/com/example/demo/service/TaiLieuKetLuanService.java) | [TaiLieuKetLuanResponses](src/main/java/com/example/demo/dto/response/TaiLieuKetLuanResponses.java) |  |
| [TepPhatHanhService](src/main/java/com/example/demo/service/TepPhatHanhService.java) | [TepPhatHanhResponses](src/main/java/com/example/demo/dto/response/TepPhatHanhResponses.java) | Ban |
| [TheoDoiThongBaoHopService](src/main/java/com/example/demo/service/TheoDoiThongBaoHopService.java) | [TheoDoiThongBaoHopResponses](src/main/java/com/example/demo/dto/response/TheoDoiThongBaoHopResponses.java) |  |
| [ThongBaoEmailCuocHop](src/main/java/com/example/demo/service/ThongBaoEmailCuocHop.java) | [EmailCanGui](src/main/java/com/example/demo/service/EmailCanGui.java) |  |
| [TomTatHoSoKetThuc](src/main/java/com/example/demo/service/TomTatHoSoKetThuc.java) | [TomTatHoSoKetThucResponses](src/main/java/com/example/demo/dto/response/TomTatHoSoKetThucResponses.java) |  |
| [TrangThaiEmailDoiLich](src/main/java/com/example/demo/service/TrangThaiEmailDoiLich.java) | [TrangThaiEmailDoiLichModel](src/main/java/com/example/demo/model/TrangThaiEmailDoiLichModel.java), [TrangThaiEmailDoiLichResponses](src/main/java/com/example/demo/dto/response/TrangThaiEmailDoiLichResponses.java) |  |
| [TroLyVanBanService](src/main/java/com/example/demo/service/TroLyVanBanService.java) | [TroLyVanBanResponses](src/main/java/com/example/demo/dto/response/TroLyVanBanResponses.java) |  |
| [VanBanSauPhatHanhService](src/main/java/com/example/demo/service/VanBanSauPhatHanhService.java) | [VanBanSauPhatHanhResponses](src/main/java/com/example/demo/dto/response/VanBanSauPhatHanhResponses.java), [VanBanSauPhatHanhRequests](src/main/java/com/example/demo/dto/request/VanBanSauPhatHanhRequests.java) |  |

## Kiểm tra trước khi gộp

Từ thư mục BE trên Windows, chạy bằng JDK 25.

```powershell
.\mvnw.cmd -version
.\mvnw.cmd clean test
```

Trên cơ sở dữ liệu thử nghiệm MySQL, kiểm tra gợi ý lịch trực tuyến và trực tiếp, dời lịch, hai lần gửi cùng phiếu kín, bầu phụ khi bằng phiếu, lưu và sửa ghi chú, lịch sử dự thảo AI, kết thúc và đóng hồ sơ. Đối chiếu mã HTTP, trường JSON và dữ liệu đã lưu với cùng kịch bản trước khi tách.
