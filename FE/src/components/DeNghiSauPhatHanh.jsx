import { dauGiaoDien } from '../utils/dauGiaoDien.js'
import { useEffect, useState } from 'react'
import { goiApi, docPhanHoiJson } from '../api/apiClient.js'
import { useDongBoDuLieu } from '../services/useDongBoDuLieu.js'

/** These are private notices, not an approval queue. Read status is not a decision. */
export default function DeNghiSauPhatHanh({ url, token }) {
  const dongBo = useDongBoDuLieu()
  const [ds, setDs] = useState(null)
  const [loi, setLoi] = useState('')
  const [lan, setLan] = useState(0)
  useEffect(() => {
    const c = new AbortController()
    goiApi(url + '/de-nghi', { token, signal: c.signal })
      .then(r => docPhanHoiJson(r, 'Không lấy được đề nghị.'))
      .then(data => { if (!c.signal.aborted) { setDs(Array.isArray(data) ? data : []); setLoi('') } })
      .catch(e => { if (!c.signal.aborted) { setDs(null); setLoi(e.message) } })
    return () => c.abort()
  }, [url, token, dongBo, lan])
  return <section {...dauGiaoDien(import.meta.url)} className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 space-y-3 phong-toi:border-phong-vien phong-toi:bg-phong-mat" aria-label="Đề nghị từ thư ký">
    <div className="flex items-center justify-between gap-2">
      <h4 className="font-semibold">Đề nghị từ thư ký {ds && <span className="ml-1 text-xs">({ds.length})</span>}</h4>
      <button type="button" className="text-xs font-semibold underline" onClick={() => setLan(n => n + 1)}>Làm mới</button>
    </div>
    <p className="text-xs">Các đề nghị đã gửi riêng cho chủ trì (50 gần nhất). Đọc thông báo không đồng nghĩa đã xử lý. Đối chiếu phiên bản trước khi quyết định bên dưới.</p>
    {loi ? <p role="alert" className="text-sm text-rose-700">{loi}</p> : ds === null ? <p role="status" className="text-sm">Đang tải đề nghị…</p> :
      ds.length === 0 ? <p className="text-sm">Chưa có đề nghị điều chỉnh hoặc thu hồi.</p> :
      <div className="max-h-72 overflow-auto space-y-2">
        {ds.map(m => <article key={m.id} className="rounded-lg border bg-white p-3 phong-toi:bg-phong-mat-noi phong-toi:border-phong-vien">
          <div className="flex flex-wrap gap-2 items-start justify-between">
            <strong className="text-sm break-words">{m.tieuDe}</strong>
            {!m.daDoc && <span className="rounded bg-amber-100 px-2 py-1 text-xs text-amber-900">Chưa đọc thông báo</span>}
          </div>
          {m.ngayTao && <p className="text-xs mt-1 opacity-75">{new Date(m.ngayTao).toLocaleString('vi-VN')}</p>}
          <p className="mt-2 whitespace-pre-wrap break-words text-sm">{m.noiDung}</p>
        </article>)}
      </div>}
  </section>
}
