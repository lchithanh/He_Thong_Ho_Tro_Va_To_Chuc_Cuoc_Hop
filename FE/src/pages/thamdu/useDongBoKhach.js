import { useEffect, useState } from 'react'
import { Client } from '@stomp/stompjs'

export function useDongBoKhach(token) {
  const [phien, setPhien] = useState(0)
  const [online, setOnline] = useState(false)
  useEffect(() => {
    if (!token) return
    let dung = false,
      debounce,
      client
    function capNhat() {
      if (dung || document.hidden) return
      clearTimeout(debounce)
      debounce = setTimeout(() => setPhien((n) => n + 1), 120)
    }
    if (typeof window.WebSocket === 'function') {
      client = taoKenhKhach(token, location.href, capNhat, (state) => {
        if (!dung) setOnline(state)
      })
      client.activate()
    }
    const timer = setInterval(capNhat, 15000)
    document.addEventListener('visibilitychange', capNhat)
    window.addEventListener('online', capNhat)
    return () => {
      dung = true
      if (client) void client.deactivate({ force: true })
      clearTimeout(debounce)
      clearInterval(timer)
      document.removeEventListener('visibilitychange', capNhat)
      window.removeEventListener('online', capNhat)
    }
  }, [token])
  return { phien, online }
}

export function taoKenhKhach(token, href, capNhat, trangThai) {
  const url = new URL('/ws', href)
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  const matKetNoi = () => {
    trangThai(false)
    capNhat()
  }
  const client = new Client({
    brokerURL: url.toString(),
    connectHeaders: { 'X-Ma-Loi-Moi': token },
    reconnectDelay: 4000,
    connectionTimeout: 8000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
    onConnect() {
      if (!client.active) return
      client.subscribe('/user/queue/cap-nhat', (m) => {
        if (m.body === 'KHACH_CAP_NHAT') capNhat()
      })
      trangThai(true)
      capNhat()
    },
    onWebSocketClose: matKetNoi,
    onStompError: matKetNoi,
  })
  return client
}
