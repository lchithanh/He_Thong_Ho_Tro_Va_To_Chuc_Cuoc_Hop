import NutBam from '../../components/giao-dien/NutBam.jsx'
import { useEffect, useState } from 'react'
import { giaHanCuocHop, layGiaHanCuocHop } from '../../api/giaHanCuocHopApi.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { LOP_NUT_CHINH, LOP_THE, LOP_TRUONG } from '../../components/giaoDienPhongHop.js'

export default function GiaHanCuocHop({ cuocHopId, token, phienDongBo, onCapNhat }) {
  const [data, setData] = useState(null)
  const [now, setNow] = useState(() => Date.now())
  const [offset, setOffset] = useState(0)
  const [mo, setMo] = useState(false)
  const [phut, setPhut] = useState(15)
  const [lyDo, setLyDo] = useState('')
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)
  function capNhat(d) {
    setData(d)
    setOffset(Date.parse(d.thoiDiemMayChu) - Date.now())
  }
  useEffect(() => {
    const controller = new AbortController()
    layGiaHanCuocHop(cuocHopId, token, controller.signal)
      .then((d) => {
        if (!controller.signal.aborted) capNhat(d)
      })
      .catch((e) => {
        if (!controller.signal.aborted) setLoi(e.message)
      })
    return () => controller.abort()
  }, [cuocHopId, token, phienDongBo])
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  async function gui(e) {
    e.preventDefault()
    if (dangGui || !lyDo.trim()) return
    setDangGui(true)
    setLoi('')
    try {
      capNhat(
        await giaHanCuocHop(
          cuocHopId,
          { ketThucDangHieuLuc: data.ketThucHienHanh, soPhut: Number(phut), lyDo: lyDo.trim() },
          token,
        ),
      )
      setMo(false)
      setLyDo('')
      onCapNhat?.()
    } catch (e) {
      setLoi(e.message)
    } finally {
      setDangGui(false)
    }
  }
  if (!data?.ketThucHienHanh)
    return loi ? (
      <p role="alert" className="text-sm text-red-700">
        {loi}
      </p>
    ) : null
  const con = Date.parse(data.ketThucHienHanh) - (now + offset)
  const phutCon = Math.ceil(Math.abs(con) / 60000)
  return (
    <section className={LOP_THE + ' space-y-3'} aria-label="Thời gian cuộc họp">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500">
            Dự kiến kết thúc {dinhDangNgayGio(data.ketThucHienHanh)}
          </p>
          <p
            className={
              'font-semibold ' + (con <= 0 ? 'text-red-700' : con <= 900000 ? 'text-amber-700' : '')
            }
          >
            {con <= 0 ? 'Quá giờ ' + phutCon + ' phút' : 'Còn ' + phutCon + ' phút theo lịch'}
          </p>
        </div>
        {data.coTheGiaHan && (
          <NutBam kieu="phu" type="button" onClick={() => setMo((v) => !v)}>
            {mo ? 'Đóng' : 'Gia hạn cuộc họp'}
          </NutBam>
        )}
      </div>
      {loi && (
        <p role="alert" className="text-sm text-red-700">
          {loi}
        </p>
      )}
      {mo && data.coTheGiaHan && (
        <form onSubmit={gui} className="space-y-2 border-t border-slate-200 pt-3">
          <p className="text-sm">
            Hệ thống kiểm tra lịch phòng và người tham dự. Giờ bắt đầu và kế hoạch đã duyệt không
            thay đổi.
          </p>
          <label className="block text-sm">
            Gia hạn thêm{' '}
            <select className={LOP_TRUONG} value={phut} onChange={(e) => setPhut(e.target.value)}>
              {[15, 30, 60, 120].map((n) => (
                <option key={n} value={n}>
                  {n} phút
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Lý do{' '}
            <textarea
              className={LOP_TRUONG}
              required
              maxLength={500}
              rows={2}
              value={lyDo}
              onChange={(e) => setLyDo(e.target.value)}
            />
          </label>
          <button className={LOP_NUT_CHINH} disabled={dangGui || !lyDo.trim()}>
            {dangGui ? 'Đang kiểm tra…' : 'Xác nhận và thông báo'}
          </button>
        </form>
      )}
      {!!data.lichSu?.length && (
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold">
            Lịch sử gia hạn ({data.lichSu.length}) · Kế hoạch gốc:{' '}
            {dinhDangNgayGio(data.ketThucKeHoach)}
          </summary>
          <ul className="mt-2 space-y-2">
            {data.lichSu.map((lan, i) => (
              <li key={i} className="border-l-2 border-slate-300 pl-3">
                {dinhDangNgayGio(lan.ketThucCu)} → {dinhDangNgayGio(lan.ketThucMoi)}
                <br />
                {lan.lyDo} · {lan.nguoiThucHien} · {dinhDangNgayGio(lan.thoiDiem)}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}
