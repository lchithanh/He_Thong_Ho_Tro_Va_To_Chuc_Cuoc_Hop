import { useEffect, useState } from 'react'
import { layGhiChuCuocHop } from '../../api/ghiChuCuocHopApi.js'

export function useGhiChuGoc({ cuocHopId, token }) {
  const [lanTaiGhiChu, setLanTaiGhiChu] = useState(0)
  const [ghiChuGoc, setGhiChuGoc] = useState(null)
  const [loiGhiChuGoc, setLoiGhiChuGoc] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    setGhiChuGoc(null)
    setLoiGhiChuGoc('')
    layGhiChuCuocHop(cuocHopId, token, controller.signal)
      .then((ds) => {
        if (!controller.signal.aborted) setGhiChuGoc(ds)
      })
      .catch((e) => {
        if (!controller.signal.aborted) setLoiGhiChuGoc(e.message)
      })
    return () => controller.abort()
  }, [cuocHopId, token, lanTaiGhiChu])
  return { setLanTaiGhiChu, ghiChuGoc, loiGhiChuGoc }
}
