import { useEffect, useState } from 'react'
import { layDieuKienBatDau } from '../../api/dieuHanhApi.js'

export function useTyLeHop(hopId, token, bat, phien, lanTai) {
  const [duLieu, setDuLieu] = useState(null)
  useEffect(() => {
    if (!bat) return
    let c
    function tai() {
      c?.abort()
      const req = new AbortController()
      c = req
      layDieuKienBatDau(hopId, token, req.signal)
        .then((bc) => {
          if (!req.signal.aborted) setDuLieu({ hopId, bc })
        })
        .catch(() => {
          if (!req.signal.aborted) setDuLieu({ hopId, bc: null })
        })
    }
    tai()
    const timer = setInterval(tai, 15000)
    return () => {
      c?.abort()
      clearInterval(timer)
    }
  }, [hopId, token, bat, phien, lanTai])
  return bat && duLieu?.hopId === hopId ? duLieu.bc : undefined
}
