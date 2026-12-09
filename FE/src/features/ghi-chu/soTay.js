// Không tự biến đoạn văn kế hoạch thành các mục nghị trình giả.
export function deMucKeHoach(noiDung = '') {
  return [...new Set((noiDung ?? '').split(/\r?\n/).map(s => s.trim())
    .filter(s => /^(?:\d+[.)]|[IVXLCDM]+[.)]|[-•])\s+/i.test(s) && s.length <= 255))].slice(0, 50)
}

export function dsChuDe(noiDung, ghiChu = []) {
  return [...new Set([...deMucKeHoach(noiDung), ...(ghiChu ?? []).map(n => n.chuDe?.trim()).filter(Boolean)])]
}

export function dsNguoiHop(thanhVien = []) {
  return [...(thanhVien ?? [])].filter(n => n.hoTen && !['TU_CHOI','DA_HUY'].includes(n.trangThaiMoi))
    .sort((a,b) => Number(b.vaiTroTaiCuocHop === 'CHU_TRI') - Number(a.vaiTroTaiCuocHop === 'CHU_TRI')
      || Number(b.trangThaiThamDu === 'CO_MAT' && !b.thoiGianRoiCuocHop) - Number(a.trangThaiThamDu === 'CO_MAT' && !a.thoiGianRoiCuocHop)
      || a.hoTen.localeCompare(b.hoTen,'vi'))
}

// Chỉ gộp hiển thị: mỗi ghi chú vẫn giữ ID và phiên bản để sửa/xóa độc lập.
export function dongNhatKy(notes = []) {
  return notes.map((n,i) => {
    const prev = notes[i-1]
    const doiChuDe = !prev || (prev.chuDe || '') !== (n.chuDe || '')
    return { ...n, thuTu: i+1, doiChuDe, hienNguoi: doiChuDe || prev.nguoiPhatBieu !== n.nguoiPhatBieu || !!prev.noiDungChot?.trim() || !!n.noiDungChot?.trim() }
  })
}

export function nhomXemTruoc(notes = []) {
  const nhom = new Map()
  for (const n of notes) {
    const key = n.chuDe?.trim() || ''
    if (!nhom.has(key)) nhom.set(key, { chuDe: key, yKien: [], chot: [] })
    if (n.yKienChinh?.trim()) nhom.get(key).yKien.push(n)
    if (n.noiDungChot?.trim()) nhom.get(key).chot.push(n)
  }
  return [...nhom.values()]
}

export function phimGhi(event) {
  return event.key === 'Enter' && !event.shiftKey && !event.altKey && !event.nativeEvent?.isComposing && !event.isComposing && event.keyCode !== 229
}

// Bộ lọc chỉ thay đổi hiển thị; ghi chú có cả hai nội dung vẫn giữ nguyên dữ liệu.
export function locNhatKy(dong, loai = 'tat-ca', tuKhoa = '') {
  const tim = tuKhoa.trim().toLocaleLowerCase('vi')
  return dong.filter(n => (loai !== 'y-kien' || n.yKienChinh?.trim()) &&
    (loai !== 'chot' || n.noiDungChot?.trim()) &&
    [n.nguoiPhatBieu,n.chuDe,n.yKienChinh,n.noiDungChot].filter(Boolean).join(' ').toLocaleLowerCase('vi').includes(tim))
    .map((n,i,ds) => i===0 || ds[i-1].thuTu !== n.thuTu-1 ? {...n,doiChuDe:true,hienNguoi:true} : n)
}
