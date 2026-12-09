import { useState } from 'react'
import SoSanhPhienBan from './SoSanhPhienBan.jsx'
import { goiApi, docPhanHoiJson } from '../api/apiClient.js'
export default function LichSuKetLuan({ cuocHopId, token }) {
  const [ds, setDs] = useState(null)
  const [loi, setLoi] = useState('')
  const [tai, setTai] = useState(false)
  async function load() {
    setTai(true); setLoi('')
    try {
      const k = await docPhanHoiJson(await goiApi(`/api/cuoc-hop/${cuocHopId}/ket-luan/phien-ban`, { token }), 'Không tải được phiên bản')
      setDs(k)
    } catch (e) { setLoi(e.message) } finally { setTai(false) }
  }
  return <section className="rounded-md border p-3 space-y-2">
    <div className="flex items-center justify-between gap-2"><h4 className="font-semibold">Lịch sử soạn kết luận</h4><button className="em-action" type="button" onClick={load} disabled={tai}>{tai ? 'Đang tải…' : 'Tải / làm mới'}</button></div>
    {loi && <p role="alert" className="text-rose-700">{loi}</p>}
    {ds?.length === 0 && <p>Chưa có bản ghi kể từ khi nâng cấp.</p>}
    {ds?.length > 0 && <>
      <SoSanhPhienBan phienBan={ds} />
      {ds.map(v=><details key={v.phienBanId} className="rounded border p-2 text-sm">
        <summary className="cursor-pointer font-medium">#{v.phienBanId} · {v.hoTen} · {v.ngayTao?.replace('T',' ')}</summary>
        <strong>{v.tieuDe}</strong><pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words">{v.noiDung}</pre>
      </details>)}
    </>}
  </section>
}
