import NutBam from '../../components/giao-dien/NutBam.jsx'
import { useEffect, useRef, useState } from 'react'
import {
  deNghiMoLaiKeHoach,
  layTrangThaiMoLaiKeHoach,
  xuLyMoLaiKeHoach,
} from '../../api/cuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'

export default function DeNghiMoLaiKeHoach({ cuocHopId, yeuCauId, token, chiXem, onDaXuLy }) {
  const phien = useDongBoDuLieu()
  const [trangThai, setTrangThai] = useState(null)
  const [lanTai, setLanTai] = useState(0)
  const [loiTai, setLoiTai] = useState('')
  const [moForm, setMoForm] = useState(false)
  const [yKien, setYKien] = useState('')
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const [thongBao, setThongBao] = useState('')
  const khoaGui = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    layTrangThaiMoLaiKeHoach(cuocHopId, yeuCauId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setTrangThai(duLieu)
          setLoiTai('')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setTrangThai(null)
          setLoiTai(error.message)
        }
      })
    return () => controller.abort()
  }, [cuocHopId, yeuCauId, token, lanTai, phien])

  async function gui(dongY) {
    if (khoaGui.current || chiXem) return
    const noiDung = yKien.trim()
    if (!noiDung) {
      setLoi('Nhập lý do hoặc ý kiến xử lý.')
      return
    }
    if (
      (dongY === undefined && !trangThai?.duocDeNghi) ||
      (dongY !== undefined && !trangThai?.duocXuLy)
    )
      return
    khoaGui.current = true
    setDangGui(true)
    setLoi('')
    setThongBao('')
    try {
      const kq =
        dongY === undefined
          ? await deNghiMoLaiKeHoach(cuocHopId, yeuCauId, noiDung, token)
          : await xuLyMoLaiKeHoach(
              cuocHopId,
              yeuCauId,
              { deNghiId: trangThai.deNghiId, dongY, yKien: noiDung },
              token,
            )
      setTrangThai(null)
      setMoForm(false)
      setYKien('')
      setThongBao(kq.message)
      setLanTai((lan) => lan + 1)
      try {
        await onDaXuLy?.(kq.message)
      } catch {
        setThongBao(kq.message + '. Tải lại hồ sơ để xem trạng thái mới nhất.')
      }
    } catch (error) {
      setLoi(error.message)
      if (error.status === 409) setLanTai((lan) => lan + 1)
    } finally {
      khoaGui.current = false
      setDangGui(false)
    }
  }

  const pending = trangThai?.trangThai === 'CHO_XU_LY'
  const duocDeNghi = !chiXem && trangThai?.duocDeNghi
  const duocXuLy = !chiXem && trangThai?.duocXuLy
  const tenTrangThai = {
    CHUA_DE_NGHI: 'Chưa có đề nghị',
    CHO_XU_LY: 'Đang chờ xử lý',
    DA_MO_LAI: 'Đã cho phép mở lại',
    KHONG_DONG_Y: 'Không đồng ý mở lại',
  }

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-slate-900">Đề nghị mở lại hồ sơ</h3>
        {trangThai && (
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              pending
                ? 'bg-amber-50 text-amber-900'
                : trangThai.trangThai === 'KHONG_DONG_Y'
                  ? 'bg-red-50 text-red-900'
                  : 'bg-slate-100 text-slate-700'
            }`}
          >
            {tenTrangThai[trangThai.trangThai]}
          </span>
        )}
      </div>
      {loiTai ? (
        <p role="alert" className="text-red-800">
          {loiTai}{' '}
          <button
            type="button"
            className="font-semibold underline"
            onClick={() => setLanTai((lan) => lan + 1)}
          >
            Tải lại
          </button>
        </p>
      ) : (
        !trangThai && <p role="status">Đang kiểm tra đề nghị…</p>
      )}
      {trangThai?.nguoiQuyetDinh && (
        <p>
          Người có quyền quyết định: <strong>{trangThai.nguoiQuyetDinh}</strong>
        </p>
      )}
      {trangThai?.deNghiId != null && (
        <div className="space-y-1 rounded-lg bg-slate-50 p-3">
          <p className="font-medium">
            {trangThai.nguoiDeNghi} · {dinhDangNgayGio(trangThai.thoiGianDeNghi)}
          </p>
          <p className="whitespace-pre-wrap break-words">{trangThai.lyDoDeNghi}</p>
        </div>
      )}
      {pending && !duocXuLy && (
        <p className="text-amber-900">Chờ người đã từ chối xem xét. Hồ sơ vẫn đang đóng.</p>
      )}
      {trangThai?.trangThai === 'KHONG_DONG_Y' && (
        <div className="rounded-lg bg-red-50 p-3 text-red-900">
          <p className="whitespace-pre-wrap break-words">
            <strong>Ý kiến:</strong> {trangThai.lyDoXuLy}
          </p>
          <p className="mt-1">Hồ sơ tiếp tục đóng. Nếu có nhu cầu mới, hãy lập đề xuất mới.</p>
        </div>
      )}
      {trangThai?.trangThai === 'CHUA_DE_NGHI' && !duocDeNghi && (
        <p className="text-slate-600">
          Chỉ thư ký lập kế hoạch ban đầu được gửi đề nghị khi người đã từ chối còn thẩm quyền.
        </p>
      )}
      {duocDeNghi && !moForm && (
        <NutBam
          type="button"
          kieu="chinh"
          onClick={() => {
            setMoForm(true)
            setLoi('')
          }}
        >
          Đề nghị mở lại hồ sơ
        </NutBam>
      )}
      {((duocDeNghi && moForm) || duocXuLy) && (
        <div className="space-y-2">
          <label className="block font-medium">
            {duocXuLy ? 'Ý kiến quyết định (bắt buộc)' : 'Lý do đề nghị (bắt buộc)'}
            <textarea
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
              value={yKien}
              onChange={(e) => setYKien(e.target.value)}
              rows={3}
              maxLength={2000}
              disabled={dangGui}
              placeholder={
                duocXuLy
                  ? 'Ghi rõ lý do đồng ý hoặc không đồng ý…'
                  : 'Nêu lý do cần tiếp tục hoàn thiện kế hoạch…'
              }
            />
          </label>
          <div className="flex flex-wrap gap-2">
            {duocXuLy ? (
              <>
                <NutBam
                  type="button"
                  kieu="chinh"
                  disabled={dangGui || !yKien.trim()}
                  onClick={() => gui(true)}
                >
                  Cho phép mở lại
                </NutBam>
                <button
                  type="button"
                  className="rounded-lg border border-red-300 px-4 py-2 font-semibold text-red-800"
                  disabled={dangGui || !yKien.trim()}
                  onClick={() => gui(false)}
                >
                  Không đồng ý
                </button>
              </>
            ) : (
              <>
                <NutBam
                  type="button"
                  kieu="chinh"
                  disabled={dangGui || !yKien.trim()}
                  onClick={() => gui()}
                >
                  Gửi đề nghị
                </NutBam>
                <NutBam
                  type="button"
                  kieu="phu"
                  disabled={dangGui}
                  onClick={() => {
                    setMoForm(false)
                    setYKien('')
                    setLoi('')
                  }}
                >
                  Hủy
                </NutBam>
              </>
            )}
          </div>
          {duocXuLy && (
            <p className="text-slate-600">
              Cho phép mở lại chỉ trả hồ sơ về lập kế hoạch, không phê duyệt cuộc họp hoặc khôi phục
              lịch cũ.
            </p>
          )}
        </div>
      )}
      {loi && (
        <p role="alert" className="text-red-800">
          {loi}
        </p>
      )}
      {thongBao && (
        <p role="status" className="text-emerald-800">
          {thongBao}
        </p>
      )}
    </section>
  )
}
