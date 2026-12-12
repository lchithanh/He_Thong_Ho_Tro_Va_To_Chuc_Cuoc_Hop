import { useEffect, useState } from 'react'
import { layDieuKienBatDau } from '../../api/cuocHopApi.js'

export function useTyLeHop(hopId, token, bat, phien, lanTai) {
  const [duLieu, setDuLieu] = useState(null)
  useEffect(() => {
    if (!bat) return
    const c = new AbortController()
    layDieuKienBatDau(hopId,token,c.signal).then(bc=>{
      if (!c.signal.aborted) setDuLieu({hopId,bc})
    }).catch(()=>{ if (!c.signal.aborted) setDuLieu({hopId,bc:null}) })
    return ()=>c.abort()
  }, [hopId,token,bat,phien,lanTai])
  return bat && duLieu?.hopId===hopId ? duLieu.bc : undefined
}
