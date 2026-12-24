import NutBam from '../../components/giao-dien/NutBam.jsx'
import { useEffect, useState } from 'react'
import { layKetQuaBieuQuyet } from '../../api/bieuQuyetApi.js'
import BangKetQuaBieuQuyet from '../../components/BangKetQuaBieuQuyet.jsx'
import { LOP_CHU_PHU } from '../../components/giaoDienPhongHop.js'

export default function KetQuaBieuQuyetThamDu({ token, cuocHopId, bieuQuyetId }) {
  const [ketQua, setKetQua] = useState(null)
  const [loi, setLoi] = useState('')
  const [lanTai, setLanTai] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    layKetQuaBieuQuyet(cuocHopId, bieuQuyetId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setKetQua(duLieu)
          setLoi('')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoi(error.message)
      })
    return () => controller.abort()
  }, [token, cuocHopId, bieuQuyetId, lanTai])
  if (loi)
    return (
      <div role="alert" className="space-y-2 text-sm text-rose-800 phong-toi:text-phong-do">
        <p>{loi}</p>
        <NutBam
          type="button"
          kieu="phu"
          onClick={() => {
            setLoi('')
            setLanTai((lan) => lan + 1)
          }}
        >
          Tải lại kết quả
        </NutBam>
      </div>
    )
  return ketQua ? (
    <BangKetQuaBieuQuyet ketQua={ketQua} />
  ) : (
    <p role="status" className={LOP_CHU_PHU}>
      Đang tải kết quả…
    </p>
  )
}
