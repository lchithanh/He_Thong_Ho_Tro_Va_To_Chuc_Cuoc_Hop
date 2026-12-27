import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import TepHoSo from '../../components/TepHoSo.jsx'
import { duongDanTepKeHoach, layTaiLieuKeHoach } from '../../api/taiLieuKeHoachApi.js'
import { layTaiLieuDeXuat } from '../../api/taiLieuDeXuatApi.js'

export default function TaiLieuTongQuanCuocHop({ cuocHopId, token, loai }) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [loi, setLoi] = useState('')
  const laDeXuat = loai === 'de-xuat'

  useEffect(() => {
    const controller = new AbortController()
    const tai = laDeXuat ? layTaiLieuDeXuat : layTaiLieuKeHoach
    tai(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) setDanhSach(duLieu)
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setLoi(error.status === 403 ? 'Bạn không có quyền xem nhóm tài liệu này.' : error.message)
      })
    return () => controller.abort()
  }, [cuocHopId, token, laDeXuat, phienDongBo])

  return (
    <section className="space-y-2 rounded-xl border border-slate-200 p-4 text-sm">
      <h2 className="font-semibold">
        {laDeXuat ? 'Tài liệu đính kèm đề xuất' : 'Danh mục tài liệu kế hoạch'}
      </h2>
      {loi ? (
        <p role="alert" className="text-red-800">
          {loi}
        </p>
      ) : danhSach === null ? (
        <p role="status">Đang tải tài liệu…</p>
      ) : (
        danhSach.length === 0 && <p className="text-slate-600">Chưa có tài liệu.</p>
      )}
      {danhSach?.length > 0 && (
        <ul className="divide-y divide-slate-100">
          {danhSach.map((tep) => {
            const ten = tep.tenFileGoc || tep.tenTaiLieu || 'Tài liệu #' + tep.taiLieuId
            return (
              <li key={tep.taiLieuId} className="break-words py-2">
                <TepHoSo
                  token={token}
                  ten={ten}
                  dinhDang={tep.dinhDangFile}
                  tomTat={<span className="font-semibold">{ten}</span>}
                  duongDan={
                    laDeXuat
                      ? `/api/cuoc-hop/${cuocHopId}/tai-lieu-de-xuat/${tep.taiLieuId}/tai-xuong`
                      : duongDanTepKeHoach({ cuocHopId }, tep.taiLieuId, 'tai-xuong')
                  }
                />
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
