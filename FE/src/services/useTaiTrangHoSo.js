import { useEffect, useRef, useState } from 'react'
import { useDongBoDuLieu } from './useDongBoDuLieu.js'

// Mỗi bộ lọc chỉ có một request đang chạy. Tín hiệu đồng bộ không hủy request chậm.
export function useTaiTrangHoSo(token, duongDan, layDuLieu) {
  const phien = useDongBoDuLieu()
  const [ketQua, setKetQua] = useState(null)
  const taiLai = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    let dangTai = false
    async function tai() {
      if (!token || controller.signal.aborted || dangTai) return
      dangTai = true
      try {
        const data = await layDuLieu(token, duongDan, controller.signal)
        if (!controller.signal.aborted) setKetQua({ token, duongDan, data, loi: '' })
      } catch (loi) {
        if (!controller.signal.aborted) setKetQua({ token, duongDan, data: null, loi: loi.message })
      } finally {
        dangTai = false
      }
    }
    taiLai.current = tai
    tai()
    return () => {
      taiLai.current = null
      controller.abort()
    }
  }, [token, duongDan, layDuLieu])

  useEffect(() => { taiLai.current?.() }, [phien])
  if (ketQua?.token !== token || ketQua?.duongDan !== duongDan) return null
  return ketQua
}
