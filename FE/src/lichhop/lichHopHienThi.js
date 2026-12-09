const TRANG_THAI_LICH = {
  DE_XUAT: { ten: 'Đề xuất', the: 'em-event-proposed' },
  DA_XAC_NHAN: { ten: 'Đã xác nhận', the: 'em-event-confirmed' },
  TU_CHOI: { ten: 'Từ chối', the: 'em-event-rejected' },
  DA_HUY: { ten: 'Đã hủy', the: 'em-event-inactive' },
  THAY_THE: { ten: 'Đã thay thế', the: 'em-event-inactive' },
}

export const CHIEU_CAO_GIO = 70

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
    lich.thoiGianBatDau < ketThuc + ':00' && lich.thoiGianKetThuc > batDau + ':00',
  )
}

export function trangThaiLich(lich) {
  return TRANG_THAI_LICH[lich.trangThai]
    ?? { ten: lich.trangThai, the: 'em-event-inactive' }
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
    const end = Math.max(muc.ketThuc, muc.batDau + 20 * 60 / CHIEU_CAO_GIO)
    ends[cot] = end; groupEnd = Math.max(groupEnd, end)
    group.push({ ...muc, cot })
  }
  flush()
  return result
}
