import { useMemo } from 'react'

// Bounded word-level alignment: preserve whitespace and avoid quadratic memory.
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

export default function PhienAmHieuChinh({ goc, hienTai }) {
  const { parts, removed } = useMemo(() => doiChieuPhienAm(goc, hienTai), [goc, hienTai])
  return (
    <div className="space-y-1">
      <p className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-md border p-2">
        {parts.map((p, i) =>
          p.changed ? (
            <mark key={i} className="rounded-sm bg-amber-200 text-amber-950">
              {p.text}
            </mark>
          ) : (
            <span key={i}>{p.text}</span>
          ),
        )}
      </p>
      <p className="text-xs text-slate-500">
        <span className="mr-1 inline-block rounded-sm bg-amber-200 px-1 text-amber-950">
          Nền vàng
        </span>{' '}
        Nội dung thêm hoặc sửa so với bản gốc.
        {removed > 0 ? ' Có nội dung gốc bị thay thế hoặc xóa; xem Bản gốc để đối chiếu.' : ''}
      </p>
    </div>
  )
}
