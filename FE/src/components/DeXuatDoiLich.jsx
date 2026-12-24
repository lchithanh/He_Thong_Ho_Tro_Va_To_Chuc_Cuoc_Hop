import { useEffect, useState } from 'react'
import { dinhDangNgayGio } from '../utils/thoiGianCuocHop.js'
import { loaiThayDoi } from '../utils/uuTienDoiLich.js'

export default function DeXuatDoiLich({ muc, gui, mo }) {
  const [ban, setBan] = useState(false)
  const [loi, setLoi] = useState('')
  const [gio, setGio] = useState(Date.now)
  const han = Date.parse(muc.hanPhanHoi + '+07:00')
  const het = !muc.conHan || gio >= han
  useEffect(() => {
    if (!Number.isFinite(han)) return
    const timer = setInterval(() => setGio(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [han])
  async function chon(y) {
    if (ban || het || Date.now() >= han) return
    setBan(true)
    setLoi('')
    try {
      await gui(y)
    } catch (e) {
      setLoi(e.message)
    } finally {
      setBan(false)
    }
  }
  const phut = Math.ceil((han - gio) / 60000)
  return (
    <section className="space-y-3 rounded-2xl border border-amber-300 bg-white p-4 text-slate-900 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
        <span role="status" className="text-amber-900">
          {muc.laChuTri ? 'Chủ trì · ' : ''}
          {het
            ? 'Đã hết hạn'
            : muc.dongY == null
              ? 'Cần phản hồi dời lịch'
              : muc.dongY
                ? 'Bạn đã đồng ý lịch mới'
                : 'Bạn không đồng ý lịch mới'}
        </span>
        <span className="rounded-lg bg-amber-50 px-3 py-1 text-amber-950">
          Hạn {dinhDangNgayGio(muc.hanPhanHoi)}
          {!het && phut > 0 && phut <= 60 ? ' · Còn ' + phut + ' phút' : ''}
        </span>
      </div>
      <h2 className="text-lg font-bold break-words">{muc.tieuDe}</h2>
      <SoSanhLich muc={muc} />
      <p className="text-sm text-slate-600">
        Lịch mới chưa được chốt. Vui lòng chờ thông báo chính thức.
      </p>
      {loi && (
        <p role="alert" className="text-sm text-red-800">
          {loi}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
        {!het && (
          <>
            <button
              type="button"
              disabled={ban || muc.dongY === true}
              onClick={() => chon(true)}
              className="rounded-lg bg-emerald-800 px-4 py-3 text-white disabled:opacity-50"
            >
              Đồng ý lịch mới
            </button>
            <button
              type="button"
              disabled={ban || muc.dongY === false}
              onClick={() => chon(false)}
              className="rounded-lg border border-rose-300 px-4 py-3 text-rose-800 disabled:opacity-50"
            >
              Không đồng ý
            </button>
          </>
        )}
        {mo && (
          <button type="button" className="px-2 py-2 text-blue-800 underline" onClick={mo}>
            Xem chi tiết
          </button>
        )}
      </div>
    </section>
  )
}

export function SoSanhLich({ muc }) {
  return (
    <>
      <div className="grid gap-2 sm:grid-cols-2">
        {[false, true].map((moi) => {
          const bat = moi ? muc.batDauMoi : muc.batDauCu
          const ket = moi ? muc.ketThucMoi : muc.ketThucCu
          return (
            <div
              key={String(moi)}
              className={
                'rounded-xl border p-3 ' +
                (moi ? 'border-blue-200 bg-blue-50 text-blue-950' : 'border-slate-200 bg-slate-50')
              }
            >
              <p className="text-xs font-semibold">
                {moi ? 'Đề xuất · ' + loaiThayDoi(muc) : 'Lịch cũ'}
              </p>
              <p className="mt-1 font-bold tabular-nums">
                {dinhDangNgayGio(bat)} –{' '}
                {bat?.slice(0, 10) === ket?.slice(0, 10)
                  ? ket?.slice(11, 16)
                  : dinhDangNgayGio(ket)}
              </p>
              <p className="text-sm">{(moi ? muc.tenPhongMoi : muc.tenPhongCu) || 'Trực tuyến'}</p>
            </div>
          )
        })}
      </div>
      {muc.lyDo && (
        <p className="text-sm break-words">
          <strong>Lý do</strong> · {muc.lyDo}
        </p>
      )}
    </>
  )
}
