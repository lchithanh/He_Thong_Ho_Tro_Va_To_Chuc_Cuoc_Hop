// Attribution is derived from the note snapshot, never from a guessed AI name.
export function nguoiPhatBieuTheoNguon(muc, ghiChu, nguonHoSo) {
  const versions = new Map((nguonHoSo ?? []).map((n) => [n.ghiChuId, n.phienBan]))
  const notes = new Map((ghiChu ?? []).map((n) => [n.ghiChuId, n]))
  const names = new Set()
  let thieuNguon = false
  let khongChiDinh = false
  let coNguonAi = false
  const ids = muc?.nguon ?? []
  if (!ids.length) thieuNguon = true
  for (const id of ids) {
    const note = notes.get(id)
    if (!note || !versions.has(id) || note.phienBan !== versions.get(id)) {
      thieuNguon = true
      continue
    }
    const name = typeof note.nguoiPhatBieu === 'string' ? note.nguoiPhatBieu.trim() : ''
    if (name) names.add(name)
    else khongChiDinh = true
    if (note.nguonAi?.length) coNguonAi = true
  }
  return { ten: [...names], thieuNguon, khongChiDinh, coNguonAi }
}
