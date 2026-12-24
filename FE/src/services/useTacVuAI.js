import { useEffect, useRef, useState } from 'react'
import { aiApi } from '../api/aiApi.js'

import { dangXuLyTacVu, loiTacVu } from './tacVuAI.js'
export function useTacVuAI(cuocHopId, token, loai, onKetQua, onLoi, enabled = true) {
  const current = useRef(null),
    callbacks = useRef({ onKetQua, onLoi })
  callbacks.current = { onKetQua, onLoi }
  const [job, J] = useState(null),
    [sending, S] = useState(false),
    [loiKetNoi, E] = useState('')
  useEffect(() => {
    J(null)
    S(false)
    E('')
    if (!enabled || !token || !cuocHopId) return
    const scope = {
      version: 0,
      sending: false,
      reading: false,
      seen: null,
      job: null,
      abort: new AbortController(),
    }
    current.current = scope
    const apply = (j) => {
      if (current.current !== scope) return
      scope.job = j
      J(j)
      E('')
      const signature = j && j.id + ':' + j.trangThai
      if (signature && signature !== scope.seen) {
        scope.seen = signature
        if (j.trangThai === 'HOAN_THANH') callbacks.current.onKetQua?.(j.ketQua)
        if (j.trangThai === 'LOI') callbacks.current.onLoi?.(loiTacVu(j.loi))
      }
    }
    scope.apply = apply
    const read = async () => {
      if (scope.reading || scope.sending || current.current !== scope) return
      const v = scope.version
      scope.reading = true
      try {
        const j = await (loai === 'BIEN_BAN' ? aiApi.minutesJob : aiApi.summaryJob)(
          cuocHopId,
          token,
          scope.abort.signal,
        )
        if (current.current !== scope || v !== scope.version || scope.sending) return
        if (!j && dangXuLyTacVu(scope.job))
          callbacks.current.onLoi?.(
            'Không còn tác vụ đang chạy. Backend có thể đã khởi động lại; hãy kiểm tra lịch sử và gửi lại nếu cần.',
          )
        apply(j)
      } catch (e) {
        if (current.current === scope && v === scope.version && e.name !== 'AbortError')
          E(e.message)
      } finally {
        scope.reading = false
      }
    }
    scope.read = read
    read()
    let ticks = 0
    const timer = setInterval(() => {
      if (dangXuLyTacVu(scope.job) || ++ticks % 3 === 0) read()
    }, 5000)
    window.addEventListener('emeeting:ai-job', read)
    window.addEventListener('focus', read)
    return () => {
      current.current = null
      scope.abort.abort()
      clearInterval(timer)
      window.removeEventListener('emeeting:ai-job', read)
      window.removeEventListener('focus', read)
    }
  }, [cuocHopId, token, loai, enabled])
  const start = async (...args) => {
    const scope = current.current
    if (!scope || scope.sending || dangXuLyTacVu(scope.job)) return
    scope.sending = true
    scope.version++
    S(true)
    E('')
    try {
      const j = await (loai === 'BIEN_BAN' ? aiApi.startMinutes : aiApi.startSummary)(
        cuocHopId,
        token,
        ...args,
      )
      if (current.current === scope) scope.apply(j)
    } catch (e) {
      if (current.current === scope) callbacks.current.onLoi?.(e.message)
    } finally {
      if (current.current === scope) {
        scope.sending = false
        S(false)
        scope.read()
      }
    }
  }
  return { job, busy: sending || dangXuLyTacVu(job), start, loiKetNoi }
}
