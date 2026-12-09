import { useState } from 'react'
import { goiApi, docPhanHoiJson } from '../api/apiClient.js'

export default function TroLyVanBan({ cuocHopId, token, loai, onChen, disabled }) {
  const [goiY, setGoiY] = useState(null)
  const [loi, setLoi] = useState('')
  const [dangTai, setDangTai] = useState(false)
  async function tao(dungAi) {
    if (dungAi && !window.confirm('Gửi dữ liệu ghi chú và kết quả đã chốt tới dịch vụ AI do đơn vị cấu hình? Chỉ tiếp tục khi được phép chia sẻ dữ liệu.')) return
    setDangTai(true); setLoi(''); setGoiY(null)
    try {
      setGoiY(await docPhanHoiJson(await goiApi(`/api/cuoc-hop/${cuocHopId}/tro-ly-van-ban`, {
        token, method: 'POST', duLieu: { loai, dungAi },
      }), 'Không thể tạo bản gợi ý.'))
    } catch (e) { setLoi(e.message) } finally { setDangTai(false) }
  }
  return <section className="em-assistant space-y-2 rounded-md border p-3">
    <h4 className="font-semibold">Trợ lý soạn văn bản</h4>
    <p className="text-xs text-slate-600">Tổng hợp dữ liệu nguồn hoặc yêu cầu AI soạn dự thảo. Không tự lưu hay phát hành.</p>
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={disabled || dangTai} className="em-action" onClick={() => tao(false)}>Tổng hợp nội bộ</button>
      <button type="button" disabled={disabled || dangTai} className="em-action" onClick={() => tao(true)}>Soạn bằng AI</button>
    </div>
    {dangTai && <p role="status">Đang tổng hợp…</p>}
    {loi && <p role="alert" className="text-rose-700">{loi}</p>}
    {goiY && <div className="space-y-2">
      <strong>{goiY.cheDo === 'AI' ? 'Dự thảo AI' : 'Tổng hợp theo nguồn'}</strong>
      <p className="text-xs text-slate-600">{goiY.canhBao}</p>
      <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded border bg-white p-3 text-sm">{goiY.noiDung}</pre>
      <p className="text-xs">Nguồn: {goiY.nguon.join(' · ')}</p>
      <button type="button" className="em-action" disabled={disabled} onClick={e => onChen(e, goiY.noiDung)}>Chèn vào bản nháp</button>
    </div>}
  </section>
}
