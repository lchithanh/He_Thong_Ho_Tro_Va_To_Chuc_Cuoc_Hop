import { useEffect, useState } from 'react'
import { layDanhSachLichHop } from '../../api/cuocHopApi.js'

export default function useLichSapToi(token, phienDongBo, coLichHop) {
  const [lich, setLich] = useState(null)
  const [hienTai, setHienTai] = useState(0)
  const [loi, setLoi] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    if (!coLichHop) return
    layDanhSachLichHop(token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setHienTai(Date.now())
        setLich(duLieu)
        setLoi('')
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoi(error.message)
      })
    return () => controller.abort()
  }, [token, phienDongBo, coLichHop])
  return { lich, loi, hienTai }
}
