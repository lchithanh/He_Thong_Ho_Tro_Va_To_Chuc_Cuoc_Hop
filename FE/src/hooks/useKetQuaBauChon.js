import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from './useDongBoDuLieu.js'
import { layKetQuaBauChonCuaToi } from '../services/bieu-quyet/bauChonService.js'

export function useKetQuaBauChon(token) {
  const phien = useDongBoDuLieu()
  const [ketQua, setKetQua] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    layKetQuaBauChonCuaToi(token, controller.signal)
      .then(danhSach => {
        if (!controller.signal.aborted) setKetQua({ token, danhSach })
      })
      .catch(loi => {
        if (!controller.signal.aborted) setKetQua({ token, loi: loi.message })
      })
    return () => controller.abort()
  }, [token, phien])
  return ketQua?.token === token ? ketQua : null
}
