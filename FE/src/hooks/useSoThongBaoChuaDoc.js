import { useEffect } from 'react'
import { taiTrangHopThu } from '../services/thong-bao/hopThuService.js'
import { useDongBoDuLieu } from './useDongBoDuLieu.js'

// Chỉ cập nhật số đếm khi hộp thư đóng; không tải lại nội dung đang đọc.
export function useSoThongBaoChuaDoc({ mo, token, nhomId, setSoChuaDoc }) {
  const phien = useDongBoDuLieu()
  useEffect(() => {
    if (mo || !token) return
    const controller = new AbortController()
    taiTrangHopThu(token, nhomId, 0, controller.signal, 10)
      .then((muc) => { if (!controller.signal.aborted) setSoChuaDoc(muc.chuaDoc) })
      .catch(() => {})
    return () => controller.abort()
  }, [mo, token, nhomId, phien, setSoChuaDoc])
}
