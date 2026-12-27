import { useState, useEffect } from 'react'
import { goiBauChon } from '../../api/nghiepVuCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'

// Tải lại sau khi gửi thành công hoặc khi nhận được thông báo đồng bộ.
export function useBauChon(cuocHopId, token) {
  const phien = useDongBoDuLieu()
  const [duLieu, setDuLieu] = useState(null)
  const [lanTai, setLanTai] = useState(0)
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    goiBauChon(cuocHopId, token, '', { signal: controller.signal })
      .then((ketQua) => {
        if (!controller.signal.aborted) setDuLieu(ketQua)
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoi(error.message)
      })
    return () => controller.abort()
  }, [cuocHopId, token, phien, lanTai])

  async function guiYeuCauBauChon(duongDan, duLieuGui) {
    if (dangGui) return false
    setDangGui(true)
    setLoi('')
    try {
      await goiBauChon(cuocHopId, token, duongDan, { method: 'POST', data: duLieuGui })
      setLanTai((lan) => lan + 1)
      return true
    } catch (error) {
      setLoi(error.message)
      return false
    } finally {
      setDangGui(false)
    }
  }

  return { duLieu, loi, setLoi, dangGui, guiYeuCauBauChon }
}
