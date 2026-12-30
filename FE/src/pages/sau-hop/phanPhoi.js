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
