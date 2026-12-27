import { useEffect, useState } from 'react'
import { layDoiChieuLanTrinh } from '../../api/keHoachApi.js'
import { layTaiLieuLanTrinh } from '../../api/taiLieuKeHoachApi.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { TEN_PHAM_VI } from '../thu-ky/hienThiDeXuat.js'
import { layThayDoiKeHoach, layThayDoiTep } from '../thu-ky/doiChieuKeHoach.js'

function hienThi(giaTri, khoa) {
  if (giaTri == null || giaTri === '') return 'Chưa ghi nhận'
  if (['thoiGianBatDau', 'thoiGianKetThuc'].includes(khoa)) return dinhDangNgayGio(giaTri)
  if (khoa === 'loaiHinh')
    return { TRUC_TIEP: 'Trực tiếp', TRUC_TUYEN: 'Trực tuyến' }[giaTri] || giaTri
  if (khoa === 'phamViCuocHop') return TEN_PHAM_VI[giaTri] || giaTri
  if (khoa === 'tyLeThamDuToiThieu') return giaTri + '%'
  return String(giaTri)
}

export default function DoiChieuKeHoach({ cuocHopId, yeuCauId, token }) {
  const [duLieu, setDuLieu] = useState(null)
  const [loi, setLoi] = useState('')
  const [tep, setTep] = useState(null)
  const [loiTep, setLoiTep] = useState(false)
  const [lanTai, setLanTai] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    async function tai() {
      try {
        const kq = await layDoiChieuLanTrinh(cuocHopId, yeuCauId, token, controller.signal)
        if (controller.signal.aborted) return
        setDuLieu(kq)
        setLoi('')
        if (kq.trangThai !== 'CO_DOI_CHIEU') return
        try {
          const [truoc, sau] = await Promise.all([
            layTaiLieuLanTrinh(kq.truoc.yeuCauPheDuyetId, token, controller.signal),
            layTaiLieuLanTrinh(yeuCauId, token, controller.signal),
          ])
          if (!controller.signal.aborted) {
            setTep(layThayDoiTep(truoc, sau))
            setLoiTep(false)
          }
        } catch {
          if (!controller.signal.aborted) setLoiTep(true)
        }
      } catch (error) {
        if (!controller.signal.aborted) setLoi(error.message)
      }
    }
    tai()
    return () => controller.abort()
  }, [cuocHopId, yeuCauId, token, lanTai])

  if (loi)
    return (
      <p className="text-sm text-slate-600">
        Không tải được đối chiếu.{' '}
        <button
          type="button"
          className="font-semibold underline"
          onClick={() => {
            setLoi('')
            setLanTai((lan) => lan + 1)
          }}
        >
          Thử lại
        </button>
      </p>
    )
  if (!duLieu || duLieu.trangThai === 'CHUA_TRA_LAI') return null
  if (duLieu.trangThai !== 'CO_DOI_CHIEU')
    return (
      <p className="rounded-lg border border-slate-200 p-3 text-sm text-slate-600">
        {duLieu.trangThai === 'KHONG_CO_QUYEN'
          ? 'Không có quyền xem bản trình trước để đối chiếu.'
          : 'Không có bản chụp lịch sử để đối chiếu chính xác.'}
      </p>
    )

  const thayDoi = layThayDoiKeHoach(duLieu.truoc, duLieu.sau)
  return (
    <section className="space-y-3 rounded-xl border border-amber-200 bg-white p-4">
      <h4 className="font-semibold text-slate-900">
        {duLieu.truoc.trangThai === 'TU_CHOI'
          ? 'Đối chiếu với lần bị từ chối'
          : 'Đối chiếu với lần bị trả lại'}
      </h4>
      <div className="space-y-1 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
        <p className="font-semibold">
          {duLieu.truoc.trangThai === 'TU_CHOI' ? 'Lý do từ chối' : 'Yêu cầu chỉnh sửa'}
          {duLieu.nguoiTraLai ? ' của ' + duLieu.nguoiTraLai : ''}
        </p>
        <p className="whitespace-pre-wrap break-words">
          {duLieu.lyDoTraLai || 'Không có ý kiến được ghi nhận.'}
        </p>
      </div>
      <div className="space-y-1 rounded-lg bg-blue-50 p-3 text-sm text-blue-950">
        <p className="font-semibold">Giải trình của lần trình lại</p>
        <p className="whitespace-pre-wrap break-words">
          {duLieu.giaiTrinh || 'Không có giải trình được ghi nhận.'}
        </p>
      </div>
      <p className="text-sm font-medium">
        {thayDoi.length
          ? thayDoi.length + ' trường thông tin thay đổi'
          : 'Không phát hiện thay đổi ở các trường kế hoạch được lưu trong bản chụp.'}
      </p>
      {thayDoi.map(({ khoa, nhan, truoc, sau }) => (
        <div key={khoa} className="space-y-2 rounded-lg border border-slate-200 p-3 text-sm">
          <p className="font-semibold">{nhan}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="min-w-0 rounded bg-slate-50 p-2">
              <p className="text-xs text-slate-600">Trước</p>
              <p className="whitespace-pre-wrap break-words">{hienThi(truoc, khoa)}</p>
            </div>
            <div className="min-w-0 rounded bg-emerald-50 p-2">
              <p className="text-xs text-emerald-900">Lần này</p>
              <p className="whitespace-pre-wrap break-words">{hienThi(sau, khoa)}</p>
            </div>
          </div>
        </div>
      ))}
      <div className="space-y-1 text-sm">
        <p className="font-medium">Thay đổi tệp đính kèm</p>
        {loiTep ? (
          <p className="text-slate-600">Không tải được hai danh sách tệp để đối chiếu.</p>
        ) : !tep ? (
          <p role="status">Đang đối chiếu tệp…</p>
        ) : !tep.them.length && !tep.bo.length ? (
          <p className="text-slate-600">Không thay đổi danh sách tệp.</p>
        ) : (
          <>
            {tep.them.map((t) => (
              <p className="break-words text-emerald-800" key={'them-' + t.taiLieuId}>
                Thêm: {t.tenFileGoc || t.tenTaiLieu}
              </p>
            ))}
            {tep.bo.map((t) => (
              <p className="break-words text-red-800" key={'bo-' + t.taiLieuId}>
                Bỏ khỏi lần trình: {t.tenFileGoc || t.tenTaiLieu}
              </p>
            ))}
          </>
        )}
      </div>
    </section>
  )
}
