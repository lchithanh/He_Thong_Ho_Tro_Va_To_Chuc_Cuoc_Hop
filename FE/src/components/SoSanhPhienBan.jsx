import { useState } from 'react'
import { soSanhVanBan } from '../utils/soSanhVanBan.js'

const vanBan = (v) => [v?.tieuDe, v?.noiDung].filter(Boolean).join('\n')

export default function SoSanhPhienBan({ phienBan }) {
  const ds = [...phienBan].sort(
    (a, b) => Number(b.soPhienBan ?? b.phienBanId) - Number(a.soPhienBan ?? a.phienBanId),
  )
  const [cu, setCu] = useState('')
  const [moi, setMoi] = useState('')
  const [anGiong, setAnGiong] = useState(false)
  const a = ds.find((m) => String(m.phienBanId) === cu) ?? ds[1]
  const b = ds.find((m) => String(m.phienBanId) === moi) ?? ds[0]
  const noiDungCu = vanBan(a),
    noiDungMoi = vanBan(b)
  const dong = soSanhVanBan(noiDungCu, noiDungMoi)
  if (ds.length < 2)
    return <p className="text-sm text-slate-500">Cần ít nhất hai phiên bản để so sánh.</p>
  const chon = (nhan, v, set) => (
    <label className="block text-sm font-medium">
      {nhan}
      <select
        className="em-field w-full mt-1"
        value={String(v.phienBanId)}
        onChange={(e) => set(e.target.value)}
      >
        {ds.map((m) => (
          <option key={m.phienBanId} value={m.phienBanId}>
            #{m.soPhienBan ?? m.phienBanId} {m.hoTen ?? ''} {m.ngayTao?.replace('T', ' ') ?? ''}
          </option>
        ))}
      </select>
    </label>
  )
  let them = 0
  let xoa = 0
  for (const muc of dong) {
    if (muc.loai === 'them') them++
    if (muc.loai === 'xoa') xoa++
  }
  return (
    <div className="rounded-lg border border-slate-200 p-3 space-y-3">
      <h5 className="font-semibold">So sánh nội dung</h5>
      <div className="grid gap-2 sm:grid-cols-2">
        {chon('Bản đối chiếu (trước)', a, setCu)}
        {chon('Bản so sánh (sau)', b, setMoi)}
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="rounded bg-emerald-100 text-emerald-900 px-2 py-1">
          + {them} dòng thêm
        </span>
        <span className="rounded bg-rose-100 text-rose-900 px-2 py-1">− {xoa} dòng bỏ</span>
        <label className="flex gap-1 items-center">
          <input type="checkbox" checked={anGiong} onChange={(e) => setAnGiong(e.target.checked)} />{' '}
          Chỉ xem thay đổi
        </label>
      </div>
      {!them && !xoa ? (
        <p className="text-sm text-slate-600">Không có thay đổi nội dung giữa hai bản đã chọn.</p>
      ) : (
        <div
          className="border rounded max-h-96 overflow-auto text-sm"
          role="region"
          tabIndex={0}
          aria-label="Các dòng thay đổi"
        >
          {dong.map((d, i) =>
            anGiong && d.loai === 'giong' ? null : (
              <div
                key={i}
                className={
                  'flex gap-2 px-2 py-1 whitespace-pre-wrap break-words ' +
                  (d.loai === 'them'
                    ? 'bg-emerald-50 text-emerald-900'
                    : d.loai === 'xoa'
                      ? 'bg-rose-50 text-rose-900'
                      : '')
                }
              >
                <span
                  className="w-4 shrink-0"
                  aria-label={d.loai === 'them' ? 'Thêm' : d.loai === 'xoa' ? 'Bỏ' : 'Không đổi'}
                >
                  {d.loai === 'them' ? '+' : d.loai === 'xoa' ? '−' : '·'}
                </span>
                <span className="min-w-0">{d.noiDung || ' '}</span>
              </div>
            ),
          )}
        </div>
      )}
      <p className="text-xs text-slate-500">
        So sánh từng dòng văn bản đã lưu. Không sửa hay khôi phục phiên bản.
      </p>
    </div>
  )
}
