export const TEN_TEP = {
  'bien-ban': 'Biên bản PDF',
  'ket-luan': 'Kết luận PDF',
  'diem-danh': 'Điểm danh Excel',
}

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
  return Object.keys(TEN_TEP).filter((ma) => ds.every((n) => n.tep.includes(ma)))
}

export function loiChon(ds, thongBao, email, zip, tep) {
  if (!ds.length) return 'Chọn ít nhất một người nhận.'
  if (!thongBao && !email) return 'Chọn cách gửi.'
  if (ds.some((n) => n.khach) && !email) return 'Chọn email để gửi cho khách mời.'
  if (email && ds.some((n) => !n.coEmail)) return 'Bỏ chọn người chưa có email hoặc chỉ gửi thông báo nội bộ.'
  if (zip && !tep.length) return 'Chọn ít nhất một tệp hoặc chuyển sang chỉ gửi liên kết.'
  if (zip && tep.some((ma) => !tepChung(ds).includes(ma))) return 'Kiểm tra lại quyền nhận tệp.'
  return ''
}
