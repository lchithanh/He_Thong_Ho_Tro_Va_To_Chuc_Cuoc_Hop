import { useState } from 'react'
import { goiApi, docPhanHoiJson } from '../api/apiClient.js'
export default function GoiYLich({ cuocHopId, token, ngay, thoiLuong, onChon }) {
  const [phut,setPhut] = useState(thoiLuong >= 15 && thoiLuong <= 480 ? thoiLuong : 60)
  const [ds,setDs] = useState(null)
  const [loi,setLoi] = useState('')
  const [tai,setTai] = useState(false)
  async function load() {
    setTai(true); setLoi(''); setDs(null)
    try {
      const params = new URLSearchParams({ ngay, phut })
      setDs(await docPhanHoiJson(await goiApi(`/api/lich-hop/cuoc-hop/${cuocHopId}/goi-y?${params}`, { token }), 'Không tải được gợi ý lịch'))
    } catch(e) { setLoi(e.message) } finally { setTai(false) }
  }
  return <section className="em-assistant rounded-md border p-3 space-y-2">
    <h3 className="font-semibold">Gợi ý khung giờ phù hợp</h3>
    <p className="text-xs text-slate-600">Xét 5 ngày từ {ngay}, giờ 08:00–17:00, phòng đủ sức chứa theo danh sách nội bộ và ưu tiên ít thành viên trùng lịch xác nhận. Kiểm tra lại khách ngoài trước khi chốt.</p>
    <div className="flex flex-wrap items-center gap-2">
      <label className="text-xs">Thời lượng (phút) <input className="em-field w-20" type="number" min={15} max={480} value={phut} onChange={e => {setPhut(e.target.value);setDs(null)}} /></label>
      <button type="button" className="em-action" disabled={tai || !(phut >= 15 && phut <= 480)} onClick={load}>{tai ? 'Đang tìm…' : 'Tìm giờ phù hợp'}</button>
    </div>
    {loi && <p role="alert" className="text-rose-700">{loi}</p>}
    {ds?.length === 0 && <p>Không tìm thấy phòng hoặc khung giờ phù hợp.</p>}
    <div className="grid gap-2 md:grid-cols-2">{ds?.map(m => <button type="button" key={m.batDau} className="text-left border rounded bg-white p-2 hover:border-teal-600" onClick={() => onChon(m)}>
      <strong className="block">{m.batDau.replace('T',' ').slice(0,16)} – {m.ketThuc.slice(11,16)}</strong>
      <span className="text-xs">{m.tenPhongHop} · {m.soNguoiBan ? m.soNguoiBan + ' thành viên bận' : 'Không thấy trùng lịch nội bộ'}{m.sucChua > 0 ? ' · ' + m.sucChua + ' chỗ' : ''}</span>
    </button>)}</div>
  </section>
}
