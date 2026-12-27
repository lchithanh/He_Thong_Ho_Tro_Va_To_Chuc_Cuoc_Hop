import { useEffect, useState } from 'react'
import { layDieuKienBatDau } from '../../api/dieuHanhApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { tongHopTyLe } from '../thu-ky/dieuKienToChuc.js'

const tyLe = (coMat, tong) => (tong ? ((100 * coMat) / tong).toFixed(1) : '0.0')

export default function TheoDoiTyLeThamDu({ cuocHopId, token, daKetThuc = false, gon = false }) {
  const phienDongBo = useDongBoDuLieu()
  const [baoCao, setBaoCao] = useState(null)
  const [loi, setLoi] = useState('')
  useEffect(() => {
    let controller
    function tai() {
      controller?.abort()
      const request = new AbortController()
      controller = request
      layDieuKienBatDau(cuocHopId, token, request.signal)
        .then((data) => {
          if (!request.signal.aborted) {
            setBaoCao(data)
            setLoi('')
          }
        })
        .catch((error) => {
          if (!request.signal.aborted) setLoi(error.message)
        })
    }
    tai()
    const timer = daKetThuc ? null : setInterval(tai, 15000)
    return () => {
      controller?.abort()
      if (timer) clearInterval(timer)
    }
  }, [cuocHopId, token, phienDongBo, daKetThuc])

  if (!baoCao)
    return (
      <p role="status" className="text-sm text-slate-600">
        {loi || 'Đang tải tỷ lệ tham dự…'}
      </p>
    )
  const { coMat, tong, hienThi } = tongHopTyLe(baoCao)
  const { tyLeToiThieu, datTyLe, lichSuGiamTyLe = [] } = baoCao
  return (
    <section
      className={
        'space-y-2 border border-slate-200 bg-white phong-toi:border-phong-vien phong-toi:bg-phong-mat ' +
        (gon ? 'px-3 py-2 text-xs' : 'rounded-xl p-4')
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Tỷ lệ tham dự {daKetThuc ? 'ghi nhận cuối' : 'hiện tại'}</h3>
        <span className="font-semibold">
          {coMat}/{tong} · {hienThi}% (ngưỡng {tyLeToiThieu}%)
        </span>
      </div>
      {!datTyLe && (
        <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm font-medium text-amber-900">
          Chưa đạt tỷ lệ tối thiểu.{' '}
          {daKetThuc
            ? 'Xem lịch sử biến động bên dưới.'
            : 'Cuộc họp vẫn có thể tiếp tục; chủ trì theo dõi và quyết định.'}
        </p>
      )}
      {loi && (
        <p role="alert" className="text-sm text-rose-700">
          Chưa cập nhật được số liệu: {loi}
        </p>
      )}
      <details className="text-sm">
        <summary className="cursor-pointer font-medium">
          Lịch sử giảm tỷ lệ ({lichSuGiamTyLe.length})
        </summary>
        {!lichSuGiamTyLe.length && <p className="mt-2">Chưa có lần giảm nào được ghi nhận.</p>}
        <ul className="mt-2 max-h-64 space-y-2 overflow-y-auto">
          {[...lichSuGiamTyLe].reverse().map((muc, i) => (
            <li key={i} className="rounded border border-slate-200 p-2">
              <span>
                {new Date(muc.thoiDiem).toLocaleString('vi-VN')} · {muc.coMatTruoc}/
                {muc.tongMoiTruoc} ({tyLe(muc.coMatTruoc, muc.tongMoiTruoc)}%) → {muc.coMat}/
                {muc.tongMoi} ({tyLe(muc.coMat, muc.tongMoi)}%)
              </span>
              <span className="block text-xs text-slate-500">
                Ngưỡng {muc.nguong}% · Người ghi nhận (ID): {muc.nguoiGhiNhanId}
              </span>
              {muc.coMat * 100 < muc.tongMoi * muc.nguong && (
                <span className="ml-2 font-medium text-amber-700">Dưới ngưỡng</span>
              )}
            </li>
          ))}
        </ul>
      </details>
    </section>
  )
}
