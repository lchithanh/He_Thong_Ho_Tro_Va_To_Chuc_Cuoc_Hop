// Nhận diện tiêu đề nguồn cũ và nguồn có mã tham chiếu của trợ lý.
// Không tự xóa nội dung người dùng đã soạn khi phát hiện nguồn bị trùng.
export function chuanHoaDongNguon(text) {
  return String(text ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/^\[BQ-(\d+)\] (Biểu quyết #\1:)/gm, '$2')
    .replace(/^\[BC-(\d+)\] (Bầu chọn #\1:)/gm, '$2')
}
export function daCoKetQua(vanBan, noiDung) {
  const dau = chuanHoaDongNguon(noiDung).split('\n')[0]
  const ma = /^(Biểu quyết|Bầu chọn) #\d+:/.exec(dau)?.[0]
  const dong = chuanHoaDongNguon(vanBan)
    .split('\n')
    .map((d) => d.trim())
  return ma ? dong.some((d) => d.startsWith(ma)) : dong.includes(dau.trim())
}
export function daCoGhiChu(vanBan) {
  return /^(GHI CHÚ CUỘC HỌP|ĐIỂM DANH THÀNH VIÊN NỘI BỘ)\s*$/m.test(chuanHoaDongNguon(vanBan))
}

// Chỉ bổ sung những khối nguồn chưa có. Không tự thay thế bản người dùng đang biên tập.
const TIEU_DE_NGUON = new Set([
  'THÔNG TIN CUỘC HỌP',
  'GHI CHÚ CUỘC HỌP',
  'ĐIỂM DANH THÀNH VIÊN NỘI BỘ',
  'ĐIỂM DANH KHÁCH MỜI',
  'I. THÀNH PHẦN THAM DỰ',

])
export function chenMucNguonConThieu(vanBan, noiDungNguon) {
  const hienTai = String(vanBan ?? '')
  const daCoDong = new Set(
    chuanHoaDongNguon(hienTai)
      .split('\n')
      .map((d) => d.trim()),
  )
  const khoi = []
  for (const dong of chuanHoaDongNguon(noiDungNguon).split('\n')) {
    if (TIEU_DE_NGUON.has(dong.trim())) khoi.push({ ten: dong.trim(), dong: [dong] })
    else if (khoi.length) khoi.at(-1).dong.push(dong)
  }
  const them = khoi.filter((k) => !daCoDong.has(k.ten))
  const noiDung = them.length
    ? [hienTai.trimEnd(), ...them.map((k) => k.dong.join('\n').trim())].filter(Boolean).join('\n\n')
    : hienTai
  return { noiDung, daChen: them.length, daCo: khoi.length - them.length }
}

export function chenKetQuaConThieu(vanBan, nguon = []) {
  let noiDung = String(vanBan ?? '')
  let daChen = 0,
    daCo = 0,
    batThuong = 0
  for (const muc of nguon) {
    if (muc.batThuong || !muc.noiDung?.trim()) {
      batThuong++
      continue
    }
    if (daCoKetQua(noiDung, muc.noiDung)) {
      daCo++
      continue
    }
    noiDung = [noiDung.trimEnd(), muc.noiDung.trim()].filter(Boolean).join('\n\n')
    daChen++
  }
  return { noiDung, daChen, daCo, batThuong }
}
