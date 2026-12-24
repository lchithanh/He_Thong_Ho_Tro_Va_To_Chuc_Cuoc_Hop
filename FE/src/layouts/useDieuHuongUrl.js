import { useCallback, useEffect, useState } from 'react'
import { docUrl, taoUrl } from './dieuHuongUrl.js'

export function useDieuHuongUrl(loaiMacDinh = 'lam-viec') {
  const doc = () => {
    const r = docUrl(window.location.hash)
    return r.loai === 'goc' ? { loai: loaiMacDinh, muc: 'tong-quan' } : r
  }
  const [route, setRoute] = useState(doc)
  useEffect(() => {
    const capNhat = () => {
      const r = docUrl(window.location.hash)
      const moi = r.loai === 'goc' ? { loai: loaiMacDinh, muc: 'tong-quan' } : r
      if (moi.loai !== 'loi') {
        const hash = taoUrl(moi)
        if (hash !== window.location.hash) window.history.replaceState(null, '', hash)
      }
      setRoute(moi)
    }
    capNhat()
    window.addEventListener('hashchange', capNhat)
    window.addEventListener('popstate', capNhat)
    return () => {
      window.removeEventListener('hashchange', capNhat)
      window.removeEventListener('popstate', capNhat)
    }
  }, [loaiMacDinh])
  const diDen = useCallback((r, thayThe = false) => {
    const hash = taoUrl(r)
    if (hash !== window.location.hash)
      window.history[thayThe ? 'replaceState' : 'pushState'](null, '', hash)
    setRoute(docUrl(hash))
  }, [])
  return [route, diDen]
}
