const TRANG_THAI_LICH = {
  DE_XUAT: { ten: 'Đề xuất', the: 'em-event-proposed' },
  DA_XAC_NHAN: { ten: 'Đã xác nhận', the: 'em-event-confirmed' },
  TU_CHOI: { ten: 'Từ chối', the: 'em-event-rejected' },
  DA_HUY: { ten: 'Đã hủy', the: 'em-event-inactive' },
  THAY_THE: { ten: 'Đã thay thế', the: 'em-event-inactive' },
}

export const CHIEU_CAO_GIO = 70

export function canhBaoPhongLich(lich) {
  if (!lich || !['DA_XAC_NHAN', 'DE_XUAT'].includes(lich.trangThai)) return ''
  if (lich.trangThaiPhongHop === 'BAO_TRI') return 'Phòng đang bảo trì'
  if (lich.trangThaiPhongHop === 'NGUNG_SU_DUNG') return 'Phòng ngừng sử dụng'
  return ''
}

export function maNgay(ngay) {
  return [ngay.getFullYear(), ngay.getMonth() + 1, ngay.getDate()]
    .map((phan) => String(phan).padStart(2, '0'))
    .join('-')
}

export function dauThang(ngay) {
  return new Date(ngay.getFullYear(), ngay.getMonth(), 1)
}

function lichTrongNgay(danhSach, ngay) {
  const batDau = maNgay(ngay) + 'T00:00'
  const ngaySau = new Date(ngay.getFullYear(), ngay.getMonth(), ngay.getDate() + 1)
  const ketThuc = maNgay(ngaySau) + 'T00:00'
  return danhSach.filter((lich) =>
    typeof lich.thoiGianBatDau === 'string' && typeof lich.thoiGianKetThuc === 'string'
    && lich.thoiGianBatDau < ketThuc + ':00' && lich.thoiGianKetThuc > batDau + ':00'
    && lich.thoiGianKetThuc > lich.thoiGianBatDau,
  )
}

export function trangThaiLich(lich) {
  const tt = TRANG_THAI_LICH[lich.trangThai]
    ?? { ten: lich.trangThai, the: 'em-event-inactive' }
  const canhBao = canhBaoPhongLich(lich)
  return canhBao ? { ten: tt.ten + ' · ' + canhBao, the: 'em-event-proposed' } : tt
}

export function congNgay(ngay, soNgay) {
  return new Date(ngay.getFullYear(), ngay.getMonth(), ngay.getDate() + soNgay)
}

function viTriLich(lich, ngay) {
  const id = maNgay(ngay)
  const phut = (moc) => Number(moc.slice(11, 13)) * 60
    + Number(moc.slice(14, 16)) + Number(moc.slice(17, 19) || 0) / 60
  return {
    batDau: lich.thoiGianBatDau.slice(0, 10) < id ? 0 : phut(lich.thoiGianBatDau),
    ketThuc: lich.thoiGianKetThuc.slice(0, 10) > id ? 1440 : phut(lich.thoiGianKetThuc),
  }
}

export function xepLichTrongNgay(danhSach, ngay) {
  const lichTrongCot = lichTrongNgay(danhSach, ngay)
    .map((lich) => ({ lich, ...viTriLich(lich, ngay) }))
    .sort((a, b) => a.batDau - b.batDau)
  // Tách các nhóm giao nhau: lịch không trùng không bị thu hẹp bởi sự kiện ở giờ khác.
  const result = []
  let group = [], ends = [], groupEnd = -1
  function flush() {
    result.push(...group.map(m => ({ ...m, soCot: ends.length })))
    group = []; ends = []; groupEnd = -1
  }
  for (const muc of lichTrongCot) {
    if (muc.batDau >= groupEnd && group.length) flush()
    let cot = ends.findIndex(gio => gio <= muc.batDau)
    if (cot < 0) cot = ends.length
    const end = Math.min(1440, Math.max(muc.ketThuc, muc.batDau + 20 * 60 / CHIEU_CAO_GIO))
    ends[cot] = end; groupEnd = Math.max(groupEnd, end)
    group.push({ ...muc, cot })
  }
  flush()
  return result
}

// Chuẩn hoá chuỗi tìm kiếm, kể cả khi nhập tiếng Việt không dấu.
export function chuanHoaTimKiem(chuoi) {
  return String(chuoi ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim()
}

export function danhSachNgayLich(ngayChon, cheDo) {
  if (cheDo === 'ngay') return [ngayChon]
  const dau = cheDo === 'thang' ? dauThang(ngayChon) : ngayChon
  const thu = (dau.getDay() + 6) % 7
  const thuHai = congNgay(dau, -thu)
  let soNgay = cheDo === 'tuan-lam-viec' ? 6 : 7
  if (cheDo === 'thang') {
    const soNgayThang = new Date(dau.getFullYear(), dau.getMonth() + 1, 0).getDate()
    soNgay = Math.ceil((thu + soNgayThang) / 7) * 7
  }
  return Array.from({ length: soNgay }, (_, i) => congNgay(thuHai, i))
}

export function chuyenKhoangLich(ngay, cheDo, huong) {
  if (cheDo === 'thang') {
    const dau = new Date(ngay.getFullYear(), ngay.getMonth() + huong, 1)
    const soNgay = new Date(dau.getFullYear(), dau.getMonth() + 1, 0).getDate()
    return new Date(dau.getFullYear(), dau.getMonth(), Math.min(ngay.getDate(), soNgay))
  }
  return congNgay(ngay, huong * (cheDo === 'ngay' ? 1 : 7))
}

export function soHangLich(lich) {
  return Math.max(1, ...lich.map(m => m.soCot))
}
