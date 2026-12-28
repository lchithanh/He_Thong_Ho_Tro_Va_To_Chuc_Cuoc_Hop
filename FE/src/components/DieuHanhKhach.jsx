import { useEffect, useState } from 'react'
import { dangCho, phongKhach } from '../api/phongKhach.js'
import { useDongBoDuLieu } from '../services/useDongBoDuLieu.js'
import { dinhDangNgayGio as gio } from '../utils/thoiGianCuocHop.js'

export default function DieuHanhKhach({ hop, token, loai, ban }) {
  const phien = useDongBoDuLieu()
  const [data, setData] = useState(null)
  const [lan, setLan] = useState(0)
  const [gui, setGui] = useState(false)
  const [loi, setLoi] = useState('')
  const [tai, setTai] = useState('')
  useEffect(() => {
    const c = new AbortController()
    phongKhach({ hop, token, signal: c.signal, loai, ban })
      .then((result) => {
        if (!c.signal.aborted) {
          setData({ hop, token, loai, ban, result })
          setTai('')
        }
      })
      .catch((e) => {
        if (!c.signal.aborted) {
          setData(null)
          setTai([403, 404, 409].includes(e.status) ? '' : e.message)
        }
      })
    return () => c.abort()
  }, [hop, token, loai, ban, lan, phien])
  const q =
    data?.hop === hop && data.token === token && data.loai === loai && data.ban === ban
      ? data.result
      : null
  if (!q) return tai ? <p role="alert">{tai}</p> : null
  async function xuLy(k, ma, yeuCau) {
    if (gui) return
    if (
      loai &&
      !window.confirm(
        (ma === 'CHIA_SE' ? 'Chia sẻ' : 'Thu hồi quyền xem') +
          ' PDF bản ' +
          ban +
          ' với ' +
          k.ten +
          '?',
      )
    )
      return
    setGui(true)
    setLoi('')
    try {
      await phongKhach({ hop, token, id: k.id, duLieu: { ma, loai, ban, yeuCau } })
    } catch (e) {
      setLoi(e.message)
    } finally {
      setGui(false)
      setLan((n) => n + 1)
    }
  }
  function nut(k, ma, ten, yc, phu = false) {
    return (
      <button
        type="button"
        disabled={gui}
        className={
          'rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50 ' +
          (phu ? 'border border-slate-300' : 'bg-emerald-800 text-white')
        }
        onClick={() => xuLy(k, ma, yc)}
      >
        {ten}
      </button>
    )
  }
  const cho = []
  const yKien = []
  for (const khach of q.ds) {
    if (dangCho(khach.diemDanh) || dangCho(khach.phatBieu) || khach.phatBieu === 'MOI_NOI')
      cho.push(khach)
    for (const y of khach.yKien) yKien.push({ ...y, ten: khach.ten, id: khach.id })
  }
  yKien.sort((a, b) => b.luc.localeCompare(a.luc))
  if (loai ? !q.ds.length : !cho.length && !yKien.length && !loi) return null
  return (
    <section className="space-y-3 rounded-xl border border-teal-200 bg-white p-4 text-sm text-slate-900">
      <h3 role="status" className="font-bold text-teal-900">
        {loai
          ? 'Chia sẻ PDF hiện hành với khách đã xác nhận'
          : 'Khách mời · ' + cho.length + ' yêu cầu · ' + yKien.length + ' ý kiến'}
      </h3>
      {loi && (
        <p role="alert" className="text-red-800">
          {loi}
        </p>
      )}
      {loai ? (
        <details>
          <summary className="cursor-pointer">
            Quản lý quyền xem bản {ban} · {q.ds.filter((k) => k.daChiaSe === ban).length}/
            {q.ds.length} khách
          </summary>
          {q.ds.map((k) => (
            <div
              key={k.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-2"
            >
              <span>
                {k.ten} · #{k.id}
              </span>
              {k.daChiaSe === ban
                ? nut(k, 'THU_HOI', 'Thu hồi quyền xem', null, true)
                : nut(k, 'CHIA_SE', 'Chia sẻ PDF')}
            </div>
          ))}
        </details>
      ) : (
        <>
          {cho.map((k) => (
            <div
              key={k.id}
              className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2"
            >
              <strong>{k.ten}</strong>
              {dangCho(k.diemDanh) && (
                <>
                  Yêu cầu điểm danh · {gio(k.diemDanh)}
                  {q.thuKy && (
                    <>
                      {nut(k, 'CO_MAT', 'Xác nhận có mặt', k.diemDanh)}
                      {nut(k, 'TU_CHOI', 'Từ chối', k.diemDanh, true)}
                    </>
                  )}
                </>
              )}
              {dangCho(k.phatBieu) && (
                <>
                  Đăng ký phát biểu · {gio(k.phatBieu)}
                  {q.chuTri && (
                    <>
                      {nut(k, 'MOI_NOI', 'Mời phát biểu', k.phatBieu)}
                      {nut(k, 'DE_SAU', 'Để sau', k.phatBieu, true)}
                    </>
                  )}
                </>
              )}
              {k.phatBieu === 'MOI_NOI' && (
                <>
                  Đang được mời phát biểu {q.chuTri && nut(k, 'XONG', 'Kết thúc lượt', k.phatBieu)}
                </>
              )}
            </div>
          ))}
          {!!yKien.length && (
            <details>
              <summary className="cursor-pointer">
                Xem ý kiến · Mới nhất từ {yKien[0].ten} lúc {gio(yKien[0].luc)}
              </summary>
              <div className="max-h-72 overflow-auto">
                {yKien.map((y) => (
                  <div key={y.id + ':' + y.luc} className="border-b py-3">
                    <strong>{y.ten}</strong> · {gio(y.luc)}
                    <p className="whitespace-pre-wrap break-words">{y.noiDung}</p>
                  </div>
                ))}
              </div>
            </details>
          )}
        </>
      )}
    </section>
  )
}
