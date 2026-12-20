import { useEffect, useState } from 'react'
import { goiApi, docPhanHoiJson } from '../api/apiClient.js'
import { useDongBoDuLieu } from '../services/useDongBoDuLieu.js'

export default function TepChinhThuc({ cuocHopId, loai, token, hl }) {
  const url = `/api/cuoc-hop/${cuocHopId}/van-ban/${loai}/tep-chinh-thuc`
  const phien = useDongBoDuLieu()
  const [ds, setDs] = useState(null)
  const [loi, setLoi] = useState('')
  const [chuaCauHinh, setChuaCauHinh] = useState(false)
  const [tai, setTai] = useState('')
  const [lan, setLan] = useState(0)
  const [tep, setTep] = useState(null)
  const thuHoi = hl.trangThai === 'DA_THU_HOI'
  useEffect(() => {
    if (chuaCauHinh) return
    const controller = new AbortController()
    const signal = controller.signal
    goiApi(url, { token, signal })
      .then(r => docPhanHoiJson(r, 'Không tải được danh sách PDF.'))
      .then(data => {
        if (signal.aborted) return
        if (data?.phienBan !== hl.phienBan || !Array.isArray(data.tep)) {
          setDs(null)
          setLoi('Văn bản đã thay đổi. Hãy mở lại hồ sơ.')
          return
        }
        if (data.khoDaCauHinh === false) {
          setDs(null); setChuaCauHinh(true); setLoi('')
          return
        }
        setDs(data)
        setLoi('')
      }).catch(error => {
        if (!signal.aborted) {
          setDs(null)
          if (error.status === 503 && /Kho PDF chính thức chưa được cấu hình/i.test(error.message)) {
            setChuaCauHinh(true); setLoi(''); return
          }
          setLoi((error.message || 'Không tải được danh sách PDF chính thức.') + (error.status ? ' (HTTP '+error.status+')' : '')) }
      })
    return () => controller.abort()
  }, [url, token, phien, hl.phienBan, lan, chuaCauHinh])

  async function luu() {
    if (!tep || tai || !ds?.duocTaiLen || thuHoi) return
    if (!tep.name.toLowerCase().endsWith('.pdf') || !tep.size || tep.size > 10485760 || tep.name.length > 180) {
      setLoi('Chọn PDF tối đa 10 MB, tên tối đa 180 ký tự.')
      return
    }
    if (!window.confirm(`Xác nhận “${tep.name}” là bản đã ký của “${hl.tieuDe}” phiên bản ${hl.phienBan}? Tệp đã lưu không thể ghi đè.`)) return
    const body = new FormData()
    body.append('tep', tep)
    setTai('Đang lưu PDF…')
    setLoi('')
    try {
      const r = await goiApi(url + '/' + hl.phienBan, { token, method:'POST', body })
      if (!r.ok) {
        if (r.status >= 500) throw new Error('Máy chủ chưa lưu được tệp.')
        await docPhanHoiJson(r, 'Không lưu được tệp.')
      }
      setTep(null)
      setDs(null)
      setLan(n => n + 1)
    } catch (e) { setLoi(e.message) }
    finally { setTai('') }
  }

  async function taiVe(v) {
    setTai('Đang tải PDF…')
    setLoi('')
    try {
      const r = await goiApi(url + '/' + v, {token})
      if (!r.ok) await docPhanHoiJson(r, 'Không tải được PDF (HTTP '+r.status+').')
      if (!r.headers.get('Content-Type')?.includes('application/pdf')) throw new Error('Máy chủ không trả về tệp PDF.')
      const a = document.createElement('a')
      a.href = URL.createObjectURL(await r.blob())
      a.download = `${loai}-${cuocHopId}-v${v}.pdf`
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 60000)
    } catch (error) { setLoi(error.message || 'Không tải được PDF.') }
    finally { setTai('') }
  }

  return <section className="space-y-2 rounded-lg border p-3 text-sm">
    <strong>Kho PDF đã ký (tùy chọn)</strong>
    {chuaCauHinh && <div role="status" className="rounded-md bg-slate-100 p-3 text-slate-700">
      <p>Kho PDF đã ký chưa được cấu hình. Việc đính kèm tệp khi điều chỉnh văn bản và tải bản sao (nếu còn hiệu lực) vẫn hoạt động độc lập.</p>
      <button type="button" className="mt-2 underline" onClick={()=>{setChuaCauHinh(false);setLan(n=>n+1)}}>Kiểm tra lại kho PDF</button>
    </div>}
    {ds && !thuHoi && !ds.tep.some(t => t.phienBan === hl.phienBan) && <p>Bản {hl.phienBan} chưa có PDF chính thức.</p>}
    {ds && thuHoi && !ds.tep.length && <p>Chưa có PDF lưu trong lịch sử.</p>}
    {ds?.tep.map(t => <div key={t.phienBan} className="space-y-1 border-t pt-2">
      <p>{!thuHoi && t.phienBan === hl.phienBan ? 'Hiện hành' : 'Lịch sử'} · Bản {t.phienBan}</p>
      <button type="button" disabled={!!tai} onClick={()=>taiVe(t.phienBan)} className="break-all font-semibold text-teal-700 underline">Tải {t.tenTep}</button>
      <p className="text-xs">{t.nguoiTai} · {new Date(t.ngayTai).toLocaleString('vi-VN')}</p>
      <details className="text-xs"><summary>Mã kiểm tra SHA-256</summary><code className="break-all">{t.sha256}</code></details>
    </div>)}
    {ds?.duocTaiLen && !thuHoi && <div className="space-y-2">
      <label className="block">Chọn bản đã ký (PDF, tối đa 10 MB)
        <input type="file" disabled={!!tai} accept=".pdf,application/pdf" className="block w-full py-2" onChange={e=>setTep(e.target.files[0])}/>
      </label>
      <button type="button" disabled={!tep || !!tai} className="em-action disabled:opacity-50" onClick={luu}>Lưu PDF bản {hl.phienBan}</button>
    </div>}
    {(ds?.duocTaiLen || ds?.tep.length > 0) && <p className="text-xs">Hệ thống chưa xác minh chữ ký hoặc đối chiếu nội dung PDF.</p>}
    {(tai || (!ds && !loi && !chuaCauHinh)) && <p role="status">{tai || 'Đang tra cứu PDF…'}</p>}
    {loi && <p role="alert" className="text-rose-700">{loi} <button type="button" className="underline" onClick={()=>setLan(n=>n+1)}>Tải lại</button></p>}
  </section>
}
