export const VAN_BAN = { 'bien-ban': 'Biên bản', 'ket-luan': 'Kết luận' }

export function chonNhom(daChon, nhom, bat) {
  const ketQua = new Set(daChon)
  for (const n of nhom) {
    if (bat) ketQua.add(n.ma)
    else ketQua.delete(n.ma)
  }
  return [...ketQua]
}

export function tepChung(ds) {
  if (!ds.length) return []
  return Object.keys(VAN_BAN).filter((ma) => ds.every((n) => n.tep.includes(ma)))
}

export function loiChon(ds, vanBan, email, zip) {
  if (!vanBan.length) return 'Chọn văn bản cần cấp.'
  if (!ds.length) return 'Chọn ít nhất một người nhận.'
  for (const n of ds) {
    if (n.khach && vanBan.some((ma) => !n.tep.includes(ma))) {
      return 'Khách chỉ nhận được văn bản có PDF chính thức. Hãy kiểm tra lại lựa chọn.'
    }
    if (email && !n.coEmail) return n.ten + ' chưa có email. Bạn vẫn có thể cấp quyền mà không gửi thư.'
  }
  if (zip && (!email || vanBan.some((ma) => !tepChung(ds).includes(ma)))) {
    return 'Cần PDF chính thức cho từng văn bản đính kèm.'
  }
  return ''
}

export function phienBan(mau, ma) {
  return ma === 'bien-ban' ? mau.banBienBan : mau.banKetLuan
}

export function conThieu(nguoi, vanBan) {
  return vanBan.some((ma) => !nguoi.daCap.includes(ma))
}

// Chỉ gợi ý người nội bộ còn trong danh sách. Không tự chọn khách.
export function goiY(mau, vanBan, giongLanTruoc = false) {
  const ds = []
  for (const nguoi of mau.danhSach) {
    if (nguoi.khach || !conThieu(nguoi, vanBan)) continue
    const daNhan = vanBan.every((ma) =>
      mau.theoDoi[ma].lanTruoc.some((id) => 'tv-' + id === nguoi.ma))
    if (giongLanTruoc ? daNhan : mau.daDu.includes(nguoi.ma)) ds.push(nguoi.ma)
  }
  return ds
}
