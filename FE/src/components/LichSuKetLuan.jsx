import { useState } from 'react'
import { goiApi, docPhanHoiJson } from '../api/apiClient.js'
export default function LichSuKetLuan({ cuocHopId, token }) {
  const [ds, setDs] = useState(null)
  const [loi, setLoi] = useState('')
  const [tai, setTai] = useState(false)
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  async function load() {
    setTai(true); setLoi('')
    try {
      const k = await docPhanHoiJson(await goiApi(`/api/cuoc-hop/${cuocHopId}/ket-luan/phien-ban`, { token }), 'Không tải được phiên bản')
      setDs(k); setA(String(k[0]?.phienBanId ?? '')); setB(String(k[1]?.phienBanId ?? ''))
    } catch (e) { setLoi(e.message) } finally { setTai(false) }
  }
  return <section className="rounded-md border p-3 space-y-2">
    <div className="flex items-center justify-between gap-2"><h4 className="font-semibold">Lịch sử soạn kết luận</h4><button className="em-action" type="button" onClick={load} disabled={tai}>{tai ? 'Đang tải…' : 'Tải / làm mới'}</button></div>
    {loi && <p role="alert" className="text-rose-700">{loi}</p>}
    {ds?.length === 0 && <p>Chưa có bản ghi kể từ khi nâng cấp.</p>}
    {ds?.length > 0 && <div className="grid gap-3 md:grid-cols-2">
      {[[a,setA],[b,setB]].map(([id,set],i) => {
        const v = ds.find(m => String(m.phienBanId) === id)
        return <div key={i} className="min-w-0 border rounded p-2 space-y-2">
          <select aria-label={'Phiên bản ' + (i+1)} className="em-field w-full" value={id} onChange={e => set(e.target.value)}>
            <option value="">Chọn bản</option>{ds.map(m => <option key={m.phienBanId} value={m.phienBanId}>#{m.phienBanId} · {m.hoTen} · {m.ngayTao?.replace('T',' ')}</option>)}
          </select>
          {v && <><strong>{v.tieuDe}</strong><pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words text-sm">{v.noiDung}</pre></>}
        </div>
      })}
    </div>}
  </section>
}
