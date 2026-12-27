export function nhanHieuLuc(vanBan, macDinh = 'Đã phát hành') {
  const hl = vanBan?.hieuLuc
  if (!hl) return macDinh
  return hl.trangThai === 'DA_THU_HOI' ? 'Đã thu hồi' : `Hiện hành · Bản ${hl.phienBan}`
}
