import { layNhanTrangThaiHoSo, TEN_PHAM_VI, TEN_TRANG_THAI } from './thu-ky/hienThiDeXuat.js'

export function khoang(ngay, ky) {
  if (ky === 'tat') return ['', '']
  if (ky === 'ngay') return [ngay, ngay]
  const nam = Number(ngay.slice(0, 4))
  const thang = Number(ngay.slice(5, 7))
  const buoc = { thang: 1, quy: 3, nam: 12 }[ky]
  const dau = Math.floor((thang - 1) / buoc) * buoc
  return [new Date(Date.UTC(nam, dau, 1)), new Date(Date.UTC(nam, dau + buoc, 0))].map((d) =>
    d.toISOString().slice(0, 10),
  )
}

function dem(ds) {
  const bang = new Map()
  for (const k of ds) bang.set(k || 'Chưa xác định', (bang.get(k || 'Chưa xác định') ?? 0) + 1)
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
  const doi = new Set(
    lich?.filter((l) => l.laLichDoi && l.trangThai === 'DA_XAC_NHAN').map((l) => l.cuocHopId),
  )
  const theoLich = boLoc.mocNgay === 'lich'
  const lichTheoHop = new Map()
  for (const l of lich ?? []) {
    if (l.trangThai !== 'DA_XAC_NHAN' || !l.thoiGianBatDau) continue
    const cu = lichTheoHop.get(l.cuocHopId)
    if (!cu || (l.lichHopId ?? 0) > (cu.lichHopId ?? 0)) lichTheoHop.set(l.cuocHopId, l)
  }
  const ngayBaoCao = (h) =>
    (theoLich ? lichTheoHop.get(h.cuocHopId)?.thoiGianBatDau : h.ngayTao)?.slice(0, 10)
  const chon = (ds || []).filter((h) => {
    const ngay = ngayBaoCao(h)
    if (theoLich && !ngay) return false
    const trangThai = layNhanTrangThaiHoSo(h)
    return (
      (!tu || (ngay >= tu && ngay <= den)) &&
      (!pb || phong(h) === pb) &&
      (!truong || (id != null && h[truong] === id)) &&
      (!boLoc.trangThai || trangThai === boLoc.trangThai) &&
      (!boLoc.phamVi || h.phamViCuocHop === boLoc.phamVi) &&
      (!boLoc.loaiHinh || h.loaiHinh === boLoc.loaiHinh)
    )
  })
  let moi = 0,
    co = 0,
    mau = 0
  const dong = chon.map((h) => {
    const n = h.tongMoiKhiBatDau,
      c = h.coMatKhiBatDau
    const du = Number.isInteger(n) && n > 0 && Number.isInteger(c) && c >= 0 && c <= n
    if (du) {
      moi += n
      co += c
      mau++
    }
    const ma = layNhanTrangThaiHoSo(h)
    return [
      h.maCuocHop || '#' + h.cuocHopId,
      h.tieuDe || 'Chưa có tiêu đề',
      ngayBaoCao(h) || '—',
      phong(h),
      tenPhamVi(h.phamViCuocHop),
      tenLoaiHinh(h.loaiHinh),
      TEN_TRANG_THAI[ma] || ma || 'Chưa xác định',
      du ? c : '—',
      du ? n : '—',
      !lich ? '—' : doi.has(h.cuocHopId) ? 'Có' : 'Không',
    ]
  })
  const tyLe = moi
    ? (co / moi).toLocaleString('vi-VN', { style: 'percent', maximumFractionDigits: 1 })
    : '—'
  const so = [
    ['Tổng hồ sơ', dong.length],
    ['Đã kết thúc', chon.filter((h) => layNhanTrangThaiHoSo(h) === 'DA_KET_THUC').length],
    ['Đang diễn ra', chon.filter((h) => layNhanTrangThaiHoSo(h) === 'DANG_DIEN_RA').length],
    ['Đã hủy', chon.filter((h) => layNhanTrangThaiHoSo(h) === 'DA_HUY').length],
    ['Đã dời lịch', lich ? dong.filter((d) => d[9] === 'Có').length : '—'],
    ['Lượt có mặt', moi ? co : '—'],
    ['Lượt được mời khi bắt đầu', moi || '—'],
    ['Tỷ lệ tham dự', tyLe],
  ]
  if (truong && id != null) {
    so.push([truongVaiTro[truong] || 'Theo vai trò đã chọn', chon.length])
  }
  return {
    so,
    dong,
    trangThai: dem(
      chon.map((h) => TEN_TRANG_THAI[layNhanTrangThaiHoSo(h)] || layNhanTrangThaiHoSo(h)),
    ),
    phongBan: dem(chon.map(phong)),
    phamVi: dem(chon.map((h) => tenPhamVi(h.phamViCuocHop))),
    loaiHinh: dem(chon.map((h) => tenLoaiHinh(h.loaiHinh))),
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
