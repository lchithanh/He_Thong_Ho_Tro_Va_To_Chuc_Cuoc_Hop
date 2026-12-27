// Giữ khoảng trắng khi đối chiếu từng từ và giới hạn bộ nhớ sử dụng.
export function doiChieuPhienAm(goc, hienTai) {
  const a = (goc || '').match(/\s+|[^\s]+/gu) || []
  const b = (hienTai || '').match(/\s+|[^\s]+/gu) || []
  const out = []
  let i = 0,
    j = 0,
    removed = 0
  const push = (text, changed) => {
    if (!text) return
    const last = out.at(-1)
    if (last?.changed === changed) last.text += text
    else out.push({ text, changed })
  }
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      push(b[j++], false)
      i++
      continue
    }
    let best = null
    for (let x = 0; x <= 24 && i + x < a.length; x++) {
      for (let y = 0; y <= 24 && j + y < b.length; y++) {
        if (x + y === 0 || !a[i + x].trim() || a[i + x] !== b[j + y]) continue
        if (!best || x + y < best.x + best.y) best = { x, y }
      }
    }
    if (best) {
      removed += best.x
      push(b.slice(j, j + best.y).join(''), true)
      i += best.x
      j += best.y
    } else {
      removed++
      i++
      push(b[j++], true)
    }
  }
  removed += a.length - i
  push(b.slice(j).join(''), true)
  return { parts: out, removed }
}
