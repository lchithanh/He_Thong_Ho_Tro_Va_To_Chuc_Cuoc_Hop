import { ChoSoanThao } from './TrangThaiCho.jsx'
import { useState } from 'react'
import { goiApi, docPhanHoiJson } from '../api/apiClient.js'

export default function TroLyVanBan({ cuocHopId, token, loai, onChen, disabled, nhanChen }) {
  const [nguon, setNguon] = useState(null)
  const [goiY, setGoiY] = useState(null)
  const [loi, setLoi] = useState('')
  const [dangTai, setDangTai] = useState(false)
  const id = cuocHopId + '|' + loai
  const banNguon = nguon?.id === id ? nguon.k : null
  const banGoiY = goiY?.id === id ? goiY.k : null
  async function tao(dungAi) {
    if (dungAi && (!banNguon?.aiSanSang || !window.confirm('Bạn đã kiểm tra nội dung nguồn bên dưới và có quyền gửi nội dung đó tới dịch vụ AI do đơn vị cấu hình?'))) return
    setDangTai(true); setLoi('')
    if(!dungAi) { setNguon(null); setGoiY(null) }
    try {
      const k = await docPhanHoiJson(await goiApi(`/api/cuoc-hop/${cuocHopId}/tro-ly-van-ban`, {
        token, method: 'POST', duLieu: { loai, dungAi, maNguon: dungAi ? banNguon.maNguon : null },
      }), 'Không thể tạo bản gợi ý.')
      if (dungAi) setGoiY({id,k}); else setNguon({id,k})
    } catch (e) { setLoi(e.status >= 500 || /PreparedStatement|bad SQL|JDBC|SQLException/i.test(e.message) ? 'Không thể tổng hợp nguồn hoặc tạo gợi ý. Hãy thử lại hoặc báo quản trị viên.' : e.message); if(dungAi && e.status===409) {setNguon(null);setGoiY(null)} }
    finally { setDangTai(false) }
  }
  return <section className="em-assistant space-y-3 rounded-lg border p-3">
    <h4 className="font-semibold">Trợ lý soạn văn bản</h4>
    <p className="text-xs text-slate-600">Xem nguồn nội bộ trước khi chọn gửi AI. Không tự lưu hay phát hành văn bản.</p>
    <button type="button" disabled={disabled || dangTai} className="em-action" onClick={() => tao(false)}>1. Tổng hợp và xem nguồn</button>
    {dangTai && <ChoSoanThao dungAi={Boolean(banNguon)} />}
    {loi && <p role="alert" className="text-rose-700">{loi}</p>}
    {banNguon && <div className="space-y-2">
      <strong>Dữ liệu nguồn được phép xem</strong>
      <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded border bg-white p-3 text-sm">{banNguon.noiDung}</pre>
      <p className="text-xs">Nguồn: {banNguon.nguon.join(' · ')}</p>
      <p className="text-xs text-slate-600">{banNguon.canhBao}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="em-action" disabled={disabled || dangTai} onClick={e=>onChen(e,banNguon.noiDung)}>{nhanChen || 'Chèn nguồn vào bản nháp'}</button>
        <button type="button" className="em-action" disabled={disabled || dangTai || !banNguon.aiSanSang} onClick={()=>tao(true)}>2. Soạn bằng AI</button>
      </div>
      {!banNguon.aiSanSang && <p className="text-xs text-slate-600">Dịch vụ AI chưa được cấu hình; vẫn có thể sử dụng tổng hợp nội bộ.</p>}
    </div>}
    {banGoiY && <div className="space-y-2">
      <strong>Dự thảo AI — cần kiểm tra lại</strong>
      <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded border bg-white p-3 text-sm">{banGoiY.noiDung}</pre>
      <button type="button" className="em-action" disabled={disabled || dangTai} onClick={e=>onChen(e,banGoiY.noiDung)}>{nhanChen || 'Chèn bản dự thảo AI'}</button>
    </div>}
  </section>
}
