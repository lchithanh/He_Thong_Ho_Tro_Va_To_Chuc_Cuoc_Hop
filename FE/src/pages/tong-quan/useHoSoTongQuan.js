import { useState, useEffect } from 'react'
import { layDanhSachDeXuat } from '../../api/deXuatApi.js'

export default function useHoSoTongQuan(token, phienDongBo) {
  const [danhSach, setDanhSach] = useState(null)
  const [loi, setLoi] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    layDanhSachDeXuat(token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setDanhSach(duLieu)
          setLoi('')
        }
      })
      .catch((loiTai) => {
        if (!controller.signal.aborted) setLoi(loiTai.message)
      })

    return () => controller.abort()
  }, [token, phienDongBo])

  return { danhSach, loi }
}
