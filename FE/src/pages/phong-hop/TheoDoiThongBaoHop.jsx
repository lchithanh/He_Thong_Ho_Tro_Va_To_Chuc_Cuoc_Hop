import { useEffect, useState } from 'react'
import apiClient from '../../api/apiClient.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { LOP_THE, LOP_NUT_PHU } from '../../components/giaoDienPhongHop.js'

export default function TheoDoiThongBaoHop({ cuocHopId, token }) {
  const [mo, setMo] = useState(false)
  const [doc, setDoc] = useState(null)
  const [chua, setChua] = useState(true)
  const [loi, setLoi] = useState('')
  const [lan, setLan] = useState(0)
  useEffect(() => {
    if (!mo) return
    const c = new AbortController()
    apiClient
      .get(`/api/cuoc-hop/${cuocHopId}/theo-doi-thong-bao`, {
        token,
        signal: c.signal,
        thongBaoLoi: 'Không tải được trạng thái thông báo.',
      })
      .then((r) => r.data)
      .then((d) => {
        if (!c.signal.aborted) {
          setDoc(d)
          setLoi('')
        }
      })
      .catch((e) => {
        if (!c.signal.aborted) setLoi(e.message)
      })
    return () => c.abort()
  }, [cuocHopId, token, mo, lan])
  const ds = (doc ?? []).filter((n) => !chua || !n.daDoc)
  return (
    <details className={LOP_THE + ' text-sm'} onToggle={(e) => setMo(e.currentTarget.open)}>
      <summary className="cursor-pointer font-semibold">Theo dõi người đã đọc thông báo</summary>
      <p className="my-2 text-slate-500">
        Trạng thái trong hệ thống, không đồng nghĩa người nhận đã đồng ý hoặc đã đọc email.
      </p>
      <div className="flex flex-wrap gap-2 items-center">
        <label>
          <input type="checkbox" checked={chua} onChange={(e) => setChua(e.target.checked)} /> Chỉ
          hiện chưa đọc
        </label>
        <button className={LOP_NUT_PHU} onClick={() => setLan((n) => n + 1)}>
          Tải lại
        </button>
        {doc && (
          <strong>
            {doc.filter((n) => !n.daDoc).length}/{doc.length} thông báo chưa đọc
          </strong>
        )}
      </div>
      {loi && (
        <p role="alert" className="text-red-700">
          {loi}
        </p>
      )}
      {!doc && !loi && mo && <p>Đang tải…</p>}
      {!!doc && (
        <div className="mt-2 max-h-80 overflow-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th>Người nhận</th>
                <th>Thông báo</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {ds.map((n) => (
                <tr key={n.id} className="border-t border-slate-200">
                  <td className="py-2 pr-2">{n.hoTen}</td>
                  <td>
                    {n.tieuDe}
                    <small className="block text-slate-500">{dinhDangNgayGio(n.ngayTao)}</small>
                  </td>
                  <td>
                    {n.daDoc ? 'Đã đọc' : 'Chưa đọc'}
                    {n.thoiGianDoc && (
                      <small className="block">{dinhDangNgayGio(n.thoiGianDoc)}</small>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!ds.length && <p className="py-2">Không có thông báo phù hợp.</p>}
        </div>
      )}
    </details>
  )
}
