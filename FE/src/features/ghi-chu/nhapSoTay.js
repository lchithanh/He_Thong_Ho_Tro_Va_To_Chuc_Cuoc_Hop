const prefix = 'emeeting:so-tay:'
export function khoaNhap(nd, hop) {
  return nd && hop ? prefix + nd + ':' + hop : null
}

export function docNhap(key) {
  try {
    if (!key) return null
    const d = JSON.parse(sessionStorage.getItem(key))
    if (
      typeof d?.noiDung !== 'string' ||
      !d.noiDung.trim() ||
      d.noiDung.length > 4000 ||
      typeof d.chuDe !== 'string' ||
      typeof d.nguoi !== 'string' ||
      !Array.isArray(d.nguonAi) ||
      !d.nguonAi.every((n) => n && typeof n === 'object')
    )
      return null
    return d
  } catch {
    return null
  }
}

export function luuNhap(key, d) {
  try {
    if (!key) return false
    if (d.noiDung.trim()) sessionStorage.setItem(key, JSON.stringify(d))
    else sessionStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}

export function xoaNhapKhiThoat() {
  try {
    for (const key of Object.keys(sessionStorage))
      if (key.startsWith(prefix)) sessionStorage.removeItem(key)
  } catch {
    /* Trình duyệt đã chặn bộ nhớ phiên. */
  }
}
