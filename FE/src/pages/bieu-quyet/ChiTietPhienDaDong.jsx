import { useEffect, useState } from 'react'
import { NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_NOI } from '../../components/giaoDienPhongHop.js'
import { layChiTietBieuQuyet } from '../../api/bieuQuyetApi.js'

function ChiTietPhienDaDong({ token, muc }) {
  const [chiTiet, setChiTiet] = useState(null)
  const [loi, setLoi] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    layChiTietBieuQuyet(muc.cuocHopId, muc.bieuQuyetId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) setChiTiet(duLieu)
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoi(error.message)
      })
    return () => controller.abort()
  }, [muc.cuocHopId, muc.bieuQuyetId, token])

  return (
    <div className={LOP_NOI + ' space-y-2 text-sm'}>
      <h5 className="font-bold">Nội dung phiên</h5>
      {loi ? (
        <p role="alert">{loi}</p>
      ) : !chiTiet ? (
        <p role="status">Đang tải nội dung…</p>
      ) : (
        <>
          <p className="whitespace-pre-wrap wrap-anywhere">
            {chiTiet.noiDung || 'Phiên này không có nội dung bổ sung.'}
          </p>
          <NhanHoSo mau="xanh">
            {chiTiet.cheDoBieuQuyet === 'AN_DANH' ? 'Ẩn danh' : 'Công khai'}
          </NhanHoSo>
        </>
      )}
    </div>
  )
}

export { ChiTietPhienDaDong }
