import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../services/useDongBoDuLieu.js'
import SoSanhPhienBan from './SoSanhPhienBan.jsx'
import apiClient from '../api/apiClient.js'

export default function LichSuKetLuan({ cuocHopId, token }) {
  const phien = useDongBoDuLieu()
  const [ds, setDs] = useState(null)
  const [loi, setLoi] = useState('')
  const [tai, setTai] = useState(false)
  const [daMo, setDaMo] = useState(false)
  const [lan, setLan] = useState(0)
  useEffect(() => {
    setDs(null)
    setLoi('')
  }, [cuocHopId, token])
  useEffect(() => {
    if (!daMo) return
    const c = new AbortController()
    setTai(true)
    setLoi('')
    apiClient
      .get(`/api/cuoc-hop/${cuocHopId}/ket-luan/phien-ban`, {
        token,
        signal: c.signal,
        thongBaoLoi: 'Không tải được phiên bản',
      })
      .then((r) => r.data)
      .then((k) => {
        if (!c.signal.aborted) setDs(k)
      })
      .catch((e) => {
        if (!c.signal.aborted) {
          setDs(null)
          setLoi(e.message)
        }
      })
      .finally(() => {
        if (!c.signal.aborted) setTai(false)
      })
    return () => c.abort()
  }, [daMo, lan, phien, cuocHopId, token])
  return (
    <section className="rounded-md border p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-semibold">Lịch sử soạn kết luận</h4>
        <button
          className="em-action"
          type="button"
          onClick={() => {
            setDaMo(true)
            setLan((n) => n + 1)
          }}
          disabled={tai}
        >
          {tai ? 'Đang cập nhật…' : daMo ? 'Làm mới' : 'Xem lịch sử'}
        </button>
      </div>
      {loi && (
        <p role="alert" className="text-rose-700">
          {loi}
        </p>
      )}
      {ds?.length === 0 && <p>Chưa có bản ghi kể từ khi nâng cấp.</p>}
      {ds?.length > 0 && (
        <>
          <SoSanhPhienBan phienBan={ds} />
          {ds.map((v) => (
            <details key={v.phienBanId} className="rounded border p-2 text-sm">
              <summary className="cursor-pointer font-medium">
                #{v.phienBanId} · {v.hoTen} · {v.ngayTao?.replace('T', ' ')}
              </summary>
              <strong>{v.tieuDe}</strong>
              <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words">
                {v.noiDung}
              </pre>
            </details>
          ))}
        </>
      )}
    </section>
  )
}
