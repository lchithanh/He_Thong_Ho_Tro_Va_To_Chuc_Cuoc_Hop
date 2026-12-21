import { useEffect, useState } from 'react'

// Kênh chỉ báo dữ liệu thay đổi. Token không đi vào URL hay lịch sử trình duyệt.
export function useDongBoKhach(token) {
  const [phien,setPhien]=useState(0)
  useEffect(()=>{
    if (!token) return
    const abort=new AbortController()
    const { signal }=abort
    let retry, debounce
    function capNhat() {
      if (signal.aborted || document.hidden) return
      clearTimeout(debounce)
      debounce=setTimeout(()=>setPhien(n=>n+1),120)
    }
    async function nghe() {
      try {
        const res=await fetch('/api/loi-moi-khach/cap-nhat',{
          headers:{'X-Ma-Loi-Moi':token,Accept:'text/event-stream'},cache:'no-store',signal,
        })
        if (!res.ok || !res.body || !res.headers.get('content-type')?.includes('text/event-stream')) {
          capNhat()
          return
        }
        const reader=res.body.getReader()
        while (!signal.aborted) {
          const {done}=await reader.read()
          if (done) break
          capNhat()
        }
      } catch {
        // Khi mất kết nối, vẫn cập nhật định kỳ và khi quay lại tab.
      } finally {
        if (!signal.aborted) retry=setTimeout(nghe,4000)
      }
    }
    nghe()
    const timer=setInterval(capNhat,15000)
    document.addEventListener('visibilitychange',capNhat)
    window.addEventListener('online',capNhat)
    return ()=>{
      abort.abort()
      clearTimeout(retry)
      clearTimeout(debounce)
      clearInterval(timer)
      document.removeEventListener('visibilitychange',capNhat)
      window.removeEventListener('online',capNhat)
    }
  },[token])
  return phien
}
