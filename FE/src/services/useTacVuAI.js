import { useLayoutEffect, useEffect, useRef, useState } from 'react'
import { aiApi } from '../api/aiApi.js'

import { dangXuLyTacVu, loiTacVu } from './tacVuAI.js'

export function useTacVuAI(cuocHopId, token, loai, onKetQua, onLoi, enabled = true) {
  const current = useRef(null),
    callbacks = useRef({ onKetQua, onLoi })
  useLayoutEffect(() => {
    callbacks.current = { onKetQua, onLoi }
  }, [onKetQua, onLoi])
  const [tacVu, setTacVu] = useState(null)
  const [dangGui, setDangGui] = useState(false)
  const [loiKetNoi, setLoiKetNoi] = useState('')
  useEffect(() => {
    setTacVu(null)
    setDangGui(false)
    setLoiKetNoi('')
    if (!enabled || !token || !cuocHopId) return
    // Bỏ qua phản hồi cũ khi đổi cuộc họp hoặc bắt đầu tác vụ mới.
    const phienTheoDoi = {
      version: 0,
      sending: false,
      reading: false,
      seen: null,
      job: null,
      abort: new AbortController(),
    }
    current.current = phienTheoDoi
    const capNhatTacVu = (ketQuaTacVu) => {
      if (current.current !== phienTheoDoi) return
      phienTheoDoi.job = ketQuaTacVu
      setTacVu(ketQuaTacVu)
      setLoiKetNoi('')
      const maTrangThai = ketQuaTacVu && ketQuaTacVu.id + ':' + ketQuaTacVu.trangThai
      if (maTrangThai && maTrangThai !== phienTheoDoi.seen) {
        phienTheoDoi.seen = maTrangThai
        if (ketQuaTacVu.trangThai === 'HOAN_THANH') callbacks.current.onKetQua?.(ketQuaTacVu.ketQua)
        if (ketQuaTacVu.trangThai === 'LOI') callbacks.current.onLoi?.(loiTacVu(ketQuaTacVu.loi))
      }
    }
    phienTheoDoi.capNhatTacVu = capNhatTacVu
    const taiTrangThai = async () => {
      if (phienTheoDoi.reading || phienTheoDoi.sending || current.current !== phienTheoDoi) return
      const phienBan = phienTheoDoi.version
      phienTheoDoi.reading = true
      try {
        const ketQuaTacVu = await (loai === 'BIEN_BAN' ? aiApi.minutesJob : aiApi.summaryJob)(
          cuocHopId,
          token,
          phienTheoDoi.abort.signal,
        )
        if (
          current.current !== phienTheoDoi ||
          phienBan !== phienTheoDoi.version ||
          phienTheoDoi.sending
        )
          return
        if (!ketQuaTacVu && dangXuLyTacVu(phienTheoDoi.job))
          callbacks.current.onLoi?.(
            'Không còn tác vụ đang chạy. Backend có thể đã khởi động lại; hãy kiểm tra lịch sử và gửi lại nếu cần.',
          )
        capNhatTacVu(ketQuaTacVu)
      } catch (e) {
        if (
          current.current === phienTheoDoi &&
          phienBan === phienTheoDoi.version &&
          e.name !== 'AbortError'
        )
          setLoiKetNoi(e.message)
      } finally {
        phienTheoDoi.reading = false
      }
    }
    phienTheoDoi.taiTrangThai = taiTrangThai
    taiTrangThai()
    let soNhipCho = 0
    // Đọc mỗi 5 giây khi đang xử lý, mỗi 15 giây khi rảnh.
    const timer = setInterval(() => {
      if (dangXuLyTacVu(phienTheoDoi.job) || ++soNhipCho % 3 === 0) taiTrangThai()
    }, 5000)
    window.addEventListener('emeeting:ai-job', taiTrangThai)
    window.addEventListener('focus', taiTrangThai)
    return () => {
      current.current = null
      phienTheoDoi.abort.abort()
      clearInterval(timer)
      window.removeEventListener('emeeting:ai-job', taiTrangThai)
      window.removeEventListener('focus', taiTrangThai)
    }
  }, [cuocHopId, token, loai, enabled])
  const start = async (...args) => {
    const phienTheoDoi = current.current
    if (!phienTheoDoi || phienTheoDoi.sending || dangXuLyTacVu(phienTheoDoi.job)) return
    phienTheoDoi.sending = true
    phienTheoDoi.version++
    setDangGui(true)
    setLoiKetNoi('')
    try {
      const ketQuaTacVu = await (loai === 'BIEN_BAN' ? aiApi.startMinutes : aiApi.startSummary)(
        cuocHopId,
        token,
        ...args,
      )
      if (current.current === phienTheoDoi) phienTheoDoi.capNhatTacVu(ketQuaTacVu)
    } catch (e) {
      if (current.current === phienTheoDoi) callbacks.current.onLoi?.(e.message)
    } finally {
      if (current.current === phienTheoDoi) {
        phienTheoDoi.sending = false
        setDangGui(false)
        phienTheoDoi.taiTrangThai()
      }
    }
  }
  return { job: tacVu, busy: dangGui || dangXuLyTacVu(tacVu), start, loiKetNoi }
}
