import { useMemo } from 'react'

import { doiChieuPhienAm } from './doiChieuPhienAm.js'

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
