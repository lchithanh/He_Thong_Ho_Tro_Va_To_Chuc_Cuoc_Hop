import { useEffect, useState } from 'react'
import { layDieuKienBatDau, diemDanhKhachCuocHop } from '../../api/cuocHopApi.js'
import { diemDanhThanhVienCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'

export default function DieuKienBatDau({ cuocHopId, token, dangBatDau, onBatDau }) {
  const phienDongBo = useDongBoDuLieu()
  const [baoCao, setBaoCao] = useState(null)
  const [lyDo, setLyDo] = useState('')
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
    if (!baoCao) return
    const conLai = [baoCao.moDiemDanhLuc, baoCao.batDauDuKien, baoCao.ketThucDuKien]
      .filter(Boolean).map(moc => new Date(moc).getTime() - Date.now())
      .filter(ms => ms > 0).sort((a, b) => a - b)[0]
    if (conLai === undefined) return
    if (conLai <= 0) return
    const timer = setTimeout(() => setLanTai(x => x + 1), Math.min(conLai + 1000, 2147483647))
    return () => clearTimeout(timer)
  }, [baoCao])

  async function diemDanh(muc, coMat) {
    if (dangLuu || dangTai || dangBatDau) return
    setDangLuu(true)
    setLoi('')
    try {
      if (muc.khachNgoai) await diemDanhKhachCuocHop(cuocHopId, muc.id, coMat, token)
      else await diemDanhThanhVienCuocHop(cuocHopId, muc.id, coMat, token)
      setLanTai(x => x + 1)
    } catch (e) {
      setLoi(e.message)
    } finally {
      setDangLuu(false)
    }
  }

  const duocTiepTuc = baoCao?.duocBatDau || (baoCao?.duocNgoaiLe && lyDo.trim().length > 0)
  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4" aria-label="Điều kiện bắt đầu cuộc họp">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">Kiểm tra trước khi bắt đầu</h2>
          <p className="mt-1 text-sm text-slate-600">
            Điểm danh từ 30 phút trước giờ họp. Bắt đầu đúng khung giờ khi chủ trì và thư ký có mặt; người nắm thông tin không tính vào tỷ lệ yêu cầu.
          </p>
        </div>
        <button type="button" disabled={dangLuu || dangTai || dangBatDau} onClick={() => setLanTai(x => x + 1)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold">{dangTai ? 'Đang kiểm tra…' : 'Kiểm tra lại'}</button>
      </div>
      {loi && <p role="alert" className="rounded-lg bg-rose-50 p-2 text-sm text-rose-800">{loi}</p>}
      {!baoCao && !loi && <p role="status" className="text-sm text-slate-500">Đang kiểm tra điều kiện…</p>}
      {baoCao && (
        <>
          <div className="em-readiness">
            <div className="em-readiness-list">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold">{baoCao.coMat}/{baoCao.tongMoi} có mặt · Tỷ lệ yêu cầu: {baoCao.coMatTinhTyLe}/{baoCao.tongTinhTyLe} ({baoCao.tongTinhTyLe ? (100 * baoCao.coMatTinhTyLe / baoCao.tongTinhTyLe).toFixed(1) : 0}%) · Ngưỡng {baoCao.tyLeToiThieu}%</span>
            {baoCao.moDiemDanhLuc && <span className="text-slate-500">· Mở điểm danh từ {new Date(baoCao.moDiemDanhLuc).toLocaleString('vi-VN')}</span>}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {baoCao.danhSachThamDu.map(muc => (
              <div key={`${muc.khachNgoai}-${muc.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3">
                <div>
                  <p className="text-xs font-medium text-slate-500">{muc.vaiTro} · {({TU_CHOI: "Từ chối", DA_XAC_NHAN: "Đã nhận lời", DONG_Y: "Đã nhận lời", CHO_PHAN_HOI: "Chưa phản hồi", PHAN_CONG: "Được phân công"})[muc.trangThaiMoi] || muc.trangThaiMoi}</p>
                  <p className="font-semibold">{muc.hoTen || 'Chưa phân công'}</p>
                  {muc.loaiThamDu && muc.trangThaiMoi !== 'PHAN_CONG' && <p className="text-xs text-slate-600">{{BAT_BUOC: 'Bắt buộc tham dự', NAM_THONG_TIN: 'Nắm thông tin · không tính tỷ lệ', CHUA_PHAN_LOAI: 'Chưa phân loại · tính tỷ lệ'}[muc.loaiThamDu]}</p>}
                  {muc.trangThaiMoi === 'TU_CHOI' && <p className="text-xs text-amber-700">Cần xác nhận lại lời mời trước khi điểm danh.</p>}
                  <span className={muc.daCoMat ? 'text-sm text-emerald-700' : 'text-sm text-amber-700'}>
                    {muc.daCoMat ? 'Đã xác nhận có mặt' : muc.hoatDong ? 'Chưa xác nhận có mặt' : 'Chưa có người hợp lệ'}
                  </span>
                </div>
                {baoCao.duocDiemDanh && muc.id != null && muc.hoatDong && muc.coTheDiemDanh && (
                  <button type="button" disabled={dangLuu || dangTai || dangBatDau}
                    onClick={() => diemDanh(muc, !muc.daCoMat)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold disabled:opacity-50">
                    {muc.daCoMat ? 'Ghi vắng mặt' : 'Xác nhận có mặt'}
                  </button>
                )}
              </div>
            ))}
          </div>
            </div>
            <aside className="em-readiness-summary">
              <h3>Tổng hợp điều kiện</h3>
              <strong className="em-readiness-ring" data-ready={baoCao.duocBatDau}>{baoCao.coMatTinhTyLe}/{baoCao.tongTinhTyLe}</strong>
              <p>Có mặt trong diện tính tỷ lệ</p>
          {baoCao.canXuLy.length > 0 && (
            <ul className="list-disc space-y-1 rounded-lg bg-amber-50 py-3 pl-7 pr-3 text-sm text-amber-900" aria-live="polite">
              {baoCao.canXuLy.map(muc => <li key={muc}>{muc}</li>)}
            </ul>
          )}
          {baoCao.canhBao?.length > 0 && (
            <ul className="list-disc space-y-1 rounded-lg bg-amber-50 py-3 pl-7 pr-3 text-sm text-amber-900">
              {baoCao.canhBao.map(muc => <li key={muc}>{muc}</li>)}
            </ul>
          )}
          {baoCao.duocNgoaiLe && <label className="block text-sm font-semibold">
            Lý do tiếp tục khi chưa đạt tỷ lệ
            <textarea value={lyDo} onChange={e => setLyDo(e.target.value)} maxLength={1000} rows={3}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2" required />
          </label>}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className={baoCao.duocBatDau ? 'text-sm font-semibold text-emerald-700' : 'text-sm text-slate-600'}>
              {baoCao.duocBatDau ? 'Đã đủ điều kiện bắt đầu.' : baoCao.duocNgoaiLe ? 'Chủ trì có thể tiếp tục với lý do.' : 'Hoàn tất các điều kiện trên trước khi bắt đầu.'}
            </p>
            <button type="button" disabled={!duocTiepTuc || dangLuu || dangTai || dangBatDau} onClick={() => onBatDau(baoCao.datTyLe ? null : lyDo.trim())}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
              {dangBatDau ? 'Đang bắt đầu…' : 'Bắt đầu cuộc họp'}
            </button>
          </div>
            </aside>
          </div>
        </>
      )}
    </section>
  )
}
