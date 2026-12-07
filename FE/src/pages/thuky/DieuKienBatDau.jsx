import { useEffect, useState } from 'react'
import { layDieuKienBatDau } from '../../api/cuocHopApi.js'
import { diemDanhThanhVienCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'

export default function DieuKienBatDau({ cuocHopId, token, dangBatDau, onBatDau }) {
  const phienDongBo = useDongBoDuLieu()
  const [baoCao, setBaoCao] = useState(null)
  const [loi, setLoi] = useState('')
  const [daTai, setDaTai] = useState(null)
  const [dangLuu, setDangLuu] = useState(false)
  const [lanTai, setLanTai] = useState(0)
  const dangTai = daTai?.phien !== phienDongBo || daTai?.lan !== lanTai || daTai?.token !== token
  useEffect(() => {
    const controller = new AbortController()
    layDieuKienBatDau(cuocHopId, token, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setBaoCao(data)
          setLoi('')
        }
      })
      .catch(e => {
        if (!controller.signal.aborted) {
          setBaoCao(null)
          setLoi(e.message)
        }
      })
      .finally(() => { if (!controller.signal.aborted) setDaTai({ phien: phienDongBo, lan: lanTai, token }) })
    return () => controller.abort()
  }, [cuocHopId, token, phienDongBo, lanTai])

  useEffect(() => {
    if (!baoCao?.moDiemDanhLuc) return
    const conLai = new Date(baoCao.moDiemDanhLuc).getTime() - Date.now()
    if (conLai <= 0) return
    const timer = setTimeout(() => setLanTai(x => x + 1), Math.min(conLai + 1000, 2147483647))
    return () => clearTimeout(timer)
  }, [baoCao])

  async function diemDanh(id, coMat) {
    if (dangLuu || dangTai || dangBatDau) return
    setDangLuu(true)
    setLoi('')
    try {
      await diemDanhThanhVienCuocHop(cuocHopId, id, coMat, token)
      setLanTai(x => x + 1)
    } catch (e) {
      setLoi(e.message)
    } finally {
      setDangLuu(false)
    }
  }

  const daCoMat = baoCao?.nguoiDieuHanh.filter(x => x.daCoMat).length ?? 0
  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4" aria-label="Điều kiện bắt đầu cuộc họp">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">Kiểm tra trước khi bắt đầu</h2>
          <p className="mt-1 text-sm text-slate-600">
            Có thể điểm danh chủ trì và thư ký tổ chức trước giờ họp; không bắt buộc phải điểm danh trước khi bắt đầu.
          </p>
        </div>
        <button type="button" disabled={dangLuu || dangTai || dangBatDau} onClick={() => setLanTai(x => x + 1)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold">{dangTai ? 'Đang kiểm tra…' : 'Kiểm tra lại'}</button>
      </div>
      {loi && <p role="alert" className="rounded-lg bg-rose-50 p-2 text-sm text-rose-800">{loi}</p>}
      {!baoCao && !loi && <p role="status" className="text-sm text-slate-500">Đang kiểm tra điều kiện…</p>}
      {baoCao && (
        <>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold">{daCoMat}/2 người điều hành đã xác nhận có mặt</span>
            {baoCao.moDiemDanhLuc && <span className="text-slate-500">· Mở điểm danh từ {new Date(baoCao.moDiemDanhLuc).toLocaleString('vi-VN')}</span>}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {baoCao.nguoiDieuHanh.map(muc => (
              <div key={muc.vaiTro} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3">
                <div>
                  <p className="text-xs font-medium text-slate-500">{muc.vaiTro}</p>
                  <p className="font-semibold">{muc.hoTen || 'Chưa phân công'}</p>
                  <span className={muc.daCoMat ? 'text-sm text-emerald-700' : 'text-sm text-amber-700'}>
                    {muc.daCoMat ? 'Đã xác nhận có mặt' : muc.hoatDong ? 'Chưa xác nhận có mặt' : 'Chưa có người hợp lệ'}
                  </span>
                </div>
                {baoCao.duocDiemDanh && muc.nguoiDungId != null && muc.hoatDong && (
                  <button type="button" disabled={dangLuu || dangTai || dangBatDau}
                    onClick={() => diemDanh(muc.nguoiDungId, !muc.daCoMat)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold disabled:opacity-50">
                    {muc.daCoMat ? 'Ghi vắng mặt' : 'Xác nhận có mặt'}
                  </button>
                )}
              </div>
            ))}
          </div>
          {baoCao.canXuLy.length > 0 && (
            <ul className="list-disc space-y-1 rounded-lg bg-amber-50 py-3 pl-7 pr-3 text-sm text-amber-900" aria-live="polite">
              {baoCao.canXuLy.map(muc => <li key={muc}>{muc}</li>)}
            </ul>
          )}
          {baoCao.canhBao?.length > 0 && (
            <ul className="list-disc space-y-1 rounded-lg bg-amber-50 py-3 pl-7 pr-3 text-sm text-amber-900">
              {baoCao.canhBao.map(muc => <li key={muc}>{muc} (không chặn bắt đầu)</li>)}
            </ul>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className={baoCao.duocBatDau ? 'text-sm font-semibold text-emerald-700' : 'text-sm text-slate-600'}>
              {baoCao.duocBatDau ? 'Đã đủ điều kiện bắt đầu.' : 'Hoàn tất các điều kiện trên trước khi bắt đầu.'}
            </p>
            <button type="button" disabled={!baoCao.duocBatDau || dangLuu || dangTai || dangBatDau} onClick={onBatDau}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-50">
              {dangBatDau ? 'Đang bắt đầu…' : 'Bắt đầu cuộc họp'}
            </button>
          </div>
        </>
      )}
    </section>
  )
}
