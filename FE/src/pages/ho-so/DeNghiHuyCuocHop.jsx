import { useEffect, useState } from 'react'
import {
  guiDeNghiHuyCuocHop,
  huyCuocHop,
  layDeNghiHuyCuocHop,
  xuLyDeNghiHuyCuocHop,
} from '../../api/huyCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'

const NHAN = {
  GUI: 'Gửi đề nghị hủy',
  DONG_Y_HUY: 'Đồng ý và hủy cuộc họp',
  TU_CHOI_HUY: 'Không đồng ý hủy',
  RUT_DE_NGHI_HUY: 'Rút đề nghị',
  HUY: 'Xác nhận hủy cuộc họp',
}
const TRANG_THAI = {
  CHO_XU_LY: 'Chờ quyết định',
  KHONG_DONG_Y: 'Không đồng ý hủy',
  DA_RUT: 'Đã rút đề nghị',
  DA_HUY: 'Đã hủy',
}

export default function DeNghiHuyCuocHop({ cuocHopId, token, duocHuy, onDaCapNhat }) {
  const phien = useDongBoDuLieu()
  const [tt, setTt] = useState(null)
  const [loi, setLoi] = useState('')
  const [thaoTac, setThaoTac] = useState('')
  const [lyDo, setLyDo] = useState('')
  const [dangLuu, setDangLuu] = useState(false)
  const [lanTai, setLanTai] = useState(0)
  const [daTai, setDaTai] = useState(null)
  const dangTai = daTai?.phien !== phien || daTai?.lan !== lanTai || daTai?.token !== token
  useEffect(() => {
    const controller = new AbortController()
    layDeNghiHuyCuocHop(cuocHopId, token, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setTt(data)
          setLoi('')
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setTt(null)
          setLoi(err.message)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setDaTai({ phien, lan: lanTai, token })
      })
    return () => controller.abort()
  }, [cuocHopId, token, phien, lanTai])

  const choices = [
    ...(tt?.duocDeNghi ? ['GUI'] : []),
    ...(tt?.duocQuyetDinh ? ['DONG_Y_HUY', 'TU_CHOI_HUY'] : []),
    ...(tt?.duocRut ? ['RUT_DE_NGHI_HUY'] : []),
    ...(duocHuy && tt && tt.trangThai !== 'CHO_XU_LY' ? ['HUY'] : []),
  ]
  async function gui(e) {
    e.preventDefault()
    if (dangLuu || dangTai || !choices.includes(thaoTac) || !lyDo.trim()) return
    setDangLuu(true)
    setLoi('')
    try {
      const ketQua =
        thaoTac === 'GUI'
          ? await guiDeNghiHuyCuocHop(cuocHopId, tt.lichHopId, lyDo.trim(), token)
          : thaoTac === 'HUY'
            ? await huyCuocHop(cuocHopId, lyDo.trim(), token)
            : await xuLyDeNghiHuyCuocHop(cuocHopId, tt.deNghiId, thaoTac, lyDo.trim(), token)
      if (thaoTac !== 'HUY') setTt(ketQua)
      else setTt(null)
      setThaoTac('')
      setLyDo('')
      // Một lần gửi thành công không được coi là thất bại nếu việc tải lại gặp lỗi.
      setLanTai((n) => n + 1)
      onDaCapNhat?.()
    } catch (err) {
      setLoi(err.message)
      setLanTai((n) => n + 1)
    } finally {
      setDangLuu(false)
    }
  }

  if (!tt && !loi)
    return (
      <p role="status" className="text-sm text-slate-500">
        Đang kiểm tra quyền xử lý hủy…
      </p>
    )
  return (
    <section
      id="xu-ly-de-nghi-huy"
      className="scroll-mt-24 space-y-3 rounded-xl border border-slate-200 bg-white p-4"
      tabIndex={-1}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-slate-900">Xử lý khi không thể tổ chức</h3>
        {tt && TRANG_THAI[tt.trangThai] && (
          <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-900">
            {TRANG_THAI[tt.trangThai]}
          </span>
        )}
      </div>
      {tt?.lyDo && (
        <div className="rounded-lg bg-slate-50 p-3 text-sm">
          <p className="font-medium">{tt.nguoiDeNghi} · Lý do đề nghị hủy</p>
          <p className="mt-1 whitespace-pre-wrap break-words">{tt.lyDo}</p>
          {tt.yKien && (
            <p className="mt-2 border-t pt-2">
              {tt.nguoiXuLy}: {tt.yKien}
            </p>
          )}
        </div>
      )}
      {tt?.trangThai === 'CHO_XU_LY' && (
        <p className="text-sm text-amber-900">
          Cuộc họp chưa bị hủy. Tạm khóa bắt đầu đến khi có quyết định hoặc thư ký rút đề nghị.
        </p>
      )}
      {loi && (
        <div role="alert" className="text-sm text-rose-800">
          {loi}{' '}
          <button type="button" className="underline" onClick={() => setLanTai((n) => n + 1)}>
            Tải lại
          </button>
        </div>
      )}
      {tt && !choices.length && tt.trangThai !== 'CHO_XU_LY' && (
        <p className="text-sm text-slate-600">
          Chưa có thao tác hủy khả dụng. Thư ký cần xử lý lịch đang chờ hoặc liên hệ người có thẩm
          quyền.
        </p>
      )}
      {!thaoTac && choices.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {choices.map((ma) => (
            <button
              key={ma}
              type="button"
              disabled={dangLuu || dangTai}
              onClick={() => {
                setThaoTac(ma)
                setLyDo('')
              }}
              className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-800 disabled:opacity-50"
            >
              {ma === 'GUI' ? 'Đề nghị hủy cuộc họp' : ma === 'HUY' ? 'Hủy cuộc họp' : NHAN[ma]}
            </button>
          ))}
        </div>
      )}
      {thaoTac && choices.includes(thaoTac) && (
        <form className="space-y-3 rounded-lg border border-rose-100 bg-rose-50 p-3" onSubmit={gui}>
          <p className="text-sm text-rose-900">
            {thaoTac === 'GUI'
              ? 'Gửi đến người có quyền hủy. Cuộc họp chưa bị hủy cho đến khi được đồng ý.'
              : ['HUY', 'DONG_Y_HUY'].includes(thaoTac)
                ? 'Hủy cuộc họp và lịch liên quan; hệ thống sẽ thông báo cho người liên quan. Không thể tự khôi phục.'
                : 'Giữ hồ sơ và lịch họp hiện tại; các điều kiện bắt đầu vẫn phải được kiểm tra.'}
          </p>
          <label className="block text-sm font-semibold">
            Lý do *
            <textarea
              rows={3}
              required
              maxLength={500}
              disabled={dangLuu || dangTai}
              value={lyDo}
              onChange={(e) => setLyDo(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={dangLuu}
              onClick={() => {
                setThaoTac('')
                setLyDo('')
              }}
              className="rounded border bg-white px-3 py-2 text-sm"
            >
              Quay lại
            </button>
            <button
              type="submit"
              disabled={dangLuu || dangTai || !lyDo.trim()}
              className="rounded bg-rose-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {dangLuu ? 'Đang xử lý…' : NHAN[thaoTac]}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
