import { layNhanTrangThaiHoSo, TEN_PHAM_VI, TEN_TRANG_THAI } from './thu-ky/hienThiDeXuat.js'

export function khoang(ngay, ky) {
  if (ky === 'tat') return ['', '']
  if (ky === 'ngay') return [ngay, ngay]
  const nam = Number(ngay.slice(0, 4))
  const thang = Number(ngay.slice(5, 7))
  const buoc = { thang: 1, quy: 3, nam: 12 }[ky]
  const dau = Math.floor((thang - 1) / buoc) * buoc
  const ngayDau = new Date(Date.UTC(nam, dau, 1))
  const ngayCuoi = new Date(Date.UTC(nam, dau + buoc, 0))
  return [ngayDau.toISOString().slice(0, 10), ngayCuoi.toISOString().slice(0, 10)]
}

function tangSoLuong(bang, ten) {
  const nhan = ten || 'Chưa xác định'
  bang.set(nhan, (bang.get(nhan) ?? 0) + 1)
}

function xepTheoSoLuong(bang) {
  return [...bang].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'vi'))
}

export const phong = (h) => h.tenPhongBanChuTri || 'Chưa xác định'
const tenPhamVi = (ma) => TEN_PHAM_VI[ma] || ma || 'Chưa xác định'
const tenLoaiHinh = (ma) =>
  ({ TRUC_TIEP: 'Trực tiếp', TRUC_TUYEN: 'Trực tuyến' })[ma] || ma || 'Chưa xác định'
const truongVaiTro = {
  nguoiDeXuatId: 'Tôi đề xuất',
  nguoiChuTriId: 'Tôi chủ trì',
  thuKyCuocHopId: 'Tôi làm thư ký',
}

export function tongHop(ds, lich, [tu, den], pb, truong, id, vaiTro, boLoc = {}) {
  const doi = new Set()
  const theoLich = boLoc.mocNgay === 'lich'
  const lichTheoHop = new Map()
  for (const l of lich ?? []) {
    if (l.trangThai !== 'DA_XAC_NHAN') continue
    if (l.laLichDoi) doi.add(l.cuocHopId)
    if (!l.thoiGianBatDau) continue
    const cu = lichTheoHop.get(l.cuocHopId)
    if (!cu || (l.lichHopId ?? 0) > (cu.lichHopId ?? 0)) lichTheoHop.set(l.cuocHopId, l)
  }
  const ngayBaoCao = (h) =>
    (theoLich ? lichTheoHop.get(h.cuocHopId)?.thoiGianBatDau : h.ngayTao)?.slice(0, 10)
  const dong = []
  const theoTrangThai = new Map()
  const theoPhong = new Map()
  const theoPhamVi = new Map()
  const theoLoaiHinh = new Map()
  let moi = 0,
    co = 0,
    mau = 0
  let daHuy = 0,
    daKetThuc = 0,
    dangDienRa = 0,
    daDoiLich = 0

  for (const h of ds || []) {
    const ngay = ngayBaoCao(h)
    if (theoLich && !ngay) continue
    if (tu && !(ngay >= tu && ngay <= den)) continue
    if (pb && phong(h) !== pb) continue
    if (truong && (id == null || h[truong] !== id)) continue
    if (boLoc.phamVi && h.phamViCuocHop !== boLoc.phamVi) continue
    if (boLoc.loaiHinh && h.loaiHinh !== boLoc.loaiHinh) continue
    const ma = layNhanTrangThaiHoSo(h)
    if (boLoc.trangThai && ma !== boLoc.trangThai) continue

    if (ma === 'DA_KET_THUC') daKetThuc++
    if (ma === 'DANG_DIEN_RA') dangDienRa++
    if (ma === 'DA_HUY') daHuy++
    if (doi.has(h.cuocHopId)) daDoiLich++
    tangSoLuong(theoTrangThai, TEN_TRANG_THAI[ma] || ma)
    tangSoLuong(theoPhong, phong(h))
    tangSoLuong(theoPhamVi, tenPhamVi(h.phamViCuocHop))
    tangSoLuong(theoLoaiHinh, tenLoaiHinh(h.loaiHinh))

    const n = h.tongMoiKhiBatDau,
      c = h.coMatKhiBatDau
    const du = Number.isInteger(n) && n > 0 && Number.isInteger(c) && c >= 0 && c <= n
    if (du) {
      moi += n
      co += c
      mau++
    }
    dong.push([
      h.maCuocHop || '#' + h.cuocHopId,
      h.tieuDe || 'Chưa có tiêu đề',
      ngay || '—',
      phong(h),
      tenPhamVi(h.phamViCuocHop),
      tenLoaiHinh(h.loaiHinh),
      TEN_TRANG_THAI[ma] || ma || 'Chưa xác định',
      du ? c : '—',
      du ? n : '—',
      !lich ? '—' : doi.has(h.cuocHopId) ? 'Có' : 'Không',
    ])
  }
  const tyLe = moi
    ? (co / moi).toLocaleString('vi-VN', { style: 'percent', maximumFractionDigits: 1 })
    : '—'
  const so = [
    ['Tổng hồ sơ', dong.length],
    ['Đã kết thúc', daKetThuc],
    ['Đang diễn ra', dangDienRa],
    ['Đã hủy', daHuy],
    ['Đã dời lịch', lich ? daDoiLich : '—'],
    ['Lượt có mặt', moi ? co : '—'],
    ['Lượt được mời khi bắt đầu', moi || '—'],
    ['Tỷ lệ tham dự', tyLe],
  ]
  if (truong && id != null) {
    so.push([truongVaiTro[truong] || 'Theo vai trò đã chọn', dong.length])
  }
  return {
    so,
    dong,
    trangThai: xepTheoSoLuong(theoTrangThai),
    phongBan: xepTheoSoLuong(theoPhong),
    phamVi: xepTheoSoLuong(theoPhamVi),
    loaiHinh: xepTheoSoLuong(theoLoaiHinh),
    cot: [
      'Mã hồ sơ',
      'Cuộc họp',
      theoLich ? 'Ngày họp theo lịch' : 'Ngày tạo hồ sơ',
      'Phòng chủ trì',
      'Phạm vi',
      'Hình thức',
      'Trạng thái',
      'Có mặt',
      'Được mời',
      'Đã dời lịch',
    ],
    ghiChu:
      (theoLich
        ? 'Thống kê theo ngày bắt đầu của lịch đã xác nhận hiện hành; bỏ qua hồ sơ chưa có lịch xác nhận. '
        : 'Thống kê theo ngày tạo hồ sơ, không phải ngày diễn ra cuộc họp. ') +
      'Điểm danh lúc bắt đầu có dữ liệu ở ' +
      mau +
      '/' +
      dong.length +
      ' hồ sơ. Chưa điểm danh không được tính là vắng mặt. ' +
      (lich
        ? 'Mỗi cuộc họp có ít nhất một lịch dời đã xác nhận chỉ được tính một lần.'
        : 'Chưa tải được dữ liệu lịch nên chưa xác định số cuộc họp đã dời lịch.'),
  }
}
