import { useState } from 'react'
import { soSanhVanBan } from '../utils/soSanhVanBan.js'

export default function SoSanhPhatHanh({ lichSu }) {
  const ds = lichSu.filter((m) => m.thaoTac !== 'THU_HOI')
  const [mo, setMo] = useState(false)
  const [tu, setTu] = useState(ds.length - 2)
  const [den, setDen] = useState(ds.length - 1)
  if (ds.length < 2) return null
  const chon = (ten, index, doi) => (
    <label>
      {ten}{' '}
      <select
        className="rounded border p-1"
        value={index}
        onChange={(e) => doi(Number(e.target.value))}
      >
        {ds.map((m, i) => (
          <option key={m.phienBan} value={i}>
            Bản {m.phienBan}
          </option>
        ))}
      </select>
    </label>
  )
  const text = (m) => [m.tieuDe, m.noiDung].join('\n')
  const dong =
    mo && tu !== den
      ? soSanhVanBan(text(ds[tu]), text(ds[den])).filter((d) => d.loai !== 'giong')
      : []
  return (
    <details
      className="rounded-lg border p-3 text-sm"
      onToggle={(e) => setMo(e.currentTarget.open)}
    >
      <summary className="cursor-pointer font-semibold">So sánh tiêu đề và nội dung</summary>
      {mo && (
        <div className="mt-2 space-y-2">
          <div className="flex flex-wrap gap-3">
            {chon('Từ', tu, setTu)}
            {chon('Đến', den, setDen)}
          </div>
          <p className="text-xs">
            Chỉ hiển thị dòng thay đổi. Không so sánh tệp PDF và mốc thu hồi.
          </p>
          {tu === den ? (
            <p>Chọn hai phiên bản khác nhau.</p>
          ) : dong.length === 0 ? (
            <p>Nội dung giống nhau.</p>
          ) : (
            <div className="max-h-80 overflow-auto whitespace-pre-wrap break-words">
              {dong.slice(0, 500).map((d, i) =>
                d.loai === 'them' ? (
                  <p key={i} className="bg-emerald-50 p-1 text-emerald-900">
                    + {d.noiDung}
                  </p>
                ) : (
                  <p key={i} className="bg-rose-50 p-1 text-rose-900">
                    − {d.noiDung}
                  </p>
                ),
              )}
              {dong.length > 500 && (
                <p>Hiển thị 500/{dong.length} dòng thay đổi. Xem toàn văn trong lịch sử.</p>
              )}
            </div>
          )}
        </div>
      )}
    </details>
  )
}
