export const nguoiDung = { hoTen: 'Phạm Minh Anh', nguoiDungId: 1, maVaiTro: 'THU_KY' }
const hienTai = new Date()
const ngayMai = new Date(hienTai)
ngayMai.setDate(ngayMai.getDate() + 1)
ngayMai.setHours(8, 30, 0, 0)

function hoSo(id, tieuDe, trangThai, phamViCuocHop = 'NOI_BO') {
  return {
    cuocHopId: id,
    maCuocHop: 'CH-' + id,
    tieuDe,
    trangThai,
    phamViCuocHop,
    ngayTao: new Date(hienTai.getTime() - (190 - id) * 3600000).toISOString(),
    tenNguoiDangXuLy: nguoiDung.hoTen,
    tenNguoiDeXuat: 'Trần Văn Minh',
    tenPhongBanChuTri: 'Hành chính',
    duocToChuc: true,
  }
}

export const hoSoMau = [
  {
    ...hoSo(190, 'Triển khai kế hoạch chuyển đổi số năm 2027', 'DANG_DIEN_RA', 'TOAN_CO_QUAN'),
    thoiGianBatDau: new Date(hienTai.getTime() - 600000).toISOString(),
  },
  hoSo(189, 'Bố trí phòng họp điện tử', 'DA_DUYET'),
  {
    ...hoSo(188, 'Tập huấn sử dụng chữ ký số', 'CHO_DUYET', 'LIEN_PHONG_BAN'),
    buocXuLyHienTai: 'CHO_LANH_DAO',
  },
  hoSo(187, 'Đánh giá công tác văn thư', 'DANG_CHUAN_BI'),
  hoSo(186, 'Lập kế hoạch quý I', 'CHO_TIEP_NHAN'),
  { ...hoSo(185, 'Giao ban tuần', 'DA_KET_THUC'), thoiGianKetThucThucTe: hienTai.toISOString() },
]

export const duLieuLich = {
  hienTai: hienTai.getTime(),
  loi: '',
  lich: [
    {
      lichHopId: 1,
      cuocHopId: 189,
      tieuDeCuocHop: hoSoMau[1].tieuDe,
      tenPhongHop: 'Phòng A2',
      trangThai: 'DA_XAC_NHAN',
      thoiGianBatDau: ngayMai.toISOString(),
    },
  ],
}
