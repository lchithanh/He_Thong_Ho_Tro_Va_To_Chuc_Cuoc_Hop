import { layNhanTrangThaiHoSo, TEN_TRANG_THAI } from './thuky/hienThiDeXuat.js'

export function khoang(ngay, ky) {
  if (ky === 'tat') return ['', '']
  if (ky === 'ngay') return [ngay, ngay]
  const nam = Number(ngay.slice(0, 4))
  const thang = Number(ngay.slice(5, 7))
  const buoc = { thang: 1, quy: 3, nam: 12 }[ky]
  const dau = Math.floor((thang - 1) / buoc) * buoc
  return [new Date(Date.UTC(nam, dau, 1)), new Date(Date.UTC(nam, dau + buoc, 0))]
    .map(d => d.toISOString().slice(0, 10))
}

function dem(ds) {
  const bang = new Map()
  for (const k of ds) bang.set(k, (bang.get(k) ?? 0) + 1)
  return [...bang].sort((a, b) => b[1] - a[1])
}

export const phong = h => h.tenPhongBanChuTri || 'Chưa xác định'

export function tongHop(ds, lich, [tu, den], pb, truong, id, vaiTro) {
  const doi = new Set(lich?.filter(l => l.laLichDoi && l.trangThai === 'DA_XAC_NHAN').map(l => l.cuocHopId))
  const chon = ds.filter(h => {
    const ngay = h.ngayTao?.slice(0, 10)
    return (!tu || (ngay >= tu && ngay <= den)) && (!pb || phong(h) === pb)
      && (!truong || (id != null && h[truong] === id))
  })
  let moi = 0, co = 0, mau = 0
  const dong = chon.map(h => {
    const n = h.tongMoiKhiBatDau, c = h.coMatKhiBatDau
    const du = Number.isInteger(n) && n > 0 && Number.isInteger(c) && c >= 0 && c <= n
    if (du) { moi += n; co += c; mau++ }
    const ma = layNhanTrangThaiHoSo(h)
    return [h.maCuocHop || '#' + h.cuocHopId, h.tieuDe, h.ngayTao?.slice(0, 10) || '—',
      phong(h), TEN_TRANG_THAI[ma] || ma || 'Chưa xác định', du ? c : '—', du ? n : '—',
      !lich ? '—' : doi.has(h.cuocHopId) ? 'Có' : 'Không']
  })
  const tyLe = moi ? (co / moi).toLocaleString('vi-VN', { style: 'percent', maximumFractionDigits: 1 }) : '—'
  const so = [
    ['Hồ sơ', dong.length], ['Đã kết thúc', chon.filter(h => h.trangThai === 'DA_KET_THUC').length],
    ['Đã hủy', chon.filter(h => h.trangThai === 'DA_HUY').length],
    ['Đã dời lịch', lich ? dong.filter(d => d[7] === 'Có').length : '—'],
    ['Có mặt', moi ? co : '—'], ['Vắng mặt', moi ? moi - co : '—'], ['Tỷ lệ tham dự', tyLe],
  ]
  if (id != null) {
    const [ten, truongVaiTro] = vaiTro === 'THU_KY' ? ['Tôi làm thư ký', 'thuKyCuocHopId']
      : vaiTro === 'LANH_DAO' ? ['Tôi chủ trì', 'nguoiChuTriId'] : ['Tôi đề xuất', 'nguoiDeXuatId']
    so.push([ten, chon.filter(h => h[truongVaiTro] === id).length])
  }
  return { so, dong, trangThai: dem(dong.map(d => d[4])), phongBan: dem(chon.map(phong)),
    cot: ['Mã', 'Cuộc họp', 'Ngày tạo', 'Phòng chủ trì', 'Trạng thái', 'Có mặt', 'Mời', 'Dời lịch'],
    ghiChu: 'Điểm danh lúc bắt đầu của ' + mau + '/' + dong.length + ' hồ sơ đủ dữ liệu. ' +
      (lich ? 'Dời lịch tính một lần mỗi cuộc họp có lịch dời đã xác nhận.' : 'Chưa có dữ liệu lịch.') }
}
