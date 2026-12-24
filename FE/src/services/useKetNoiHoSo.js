import { useEffect } from 'react'
import { Client } from '@stomp/stompjs'
import { baoKetQua } from './thongBaoThaoTac.js'
import { capNhatKhiMayChuBaoThayDoi } from './dongBoDuLieu.js'

export function useKetNoiHoSo(token) {
  useEffect(() => {
    if (!token || typeof window.WebSocket !== 'function') return

    const url = new URL('/ws', window.location.href)
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
    const client = new Client({
      brokerURL: url.toString(),
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 5000,
      connectionTimeout: 8000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        client.subscribe('/user/queue/cap-nhat', (tinNhan) => {
          if (client.active && ['KE_HOACH_CAP_NHAT', 'DU_LIEU_CAP_NHAT'].includes(tinNhan.body)) {
            capNhatKhiMayChuBaoThayDoi()
          } else if (
            client.active &&
            ['AI_TAC_VU_DANG_XU_LY', 'AI_TAC_VU_HOAN_THANH', 'AI_TAC_VU_LOI'].includes(tinNhan.body)
          ) {
            window.dispatchEvent(new Event('emeeting:ai-job'))
            if (tinNhan.body === 'AI_TAC_VU_HOAN_THANH')
              baoKetQua('Tác vụ AI/dự thảo đã hoàn tất. Mở hồ sơ để xem kết quả.')
            if (tinNhan.body === 'AI_TAC_VU_LOI')
              baoKetQua('Tác vụ AI gặp lỗi. Mở hồ sơ để xem nguyên nhân cụ thể.', false)
          }
        })
        capNhatKhiMayChuBaoThayDoi()
      },
      onStompError: () => {
        // Tránh tiếp tục gửi cùng JWT khi máy chủ đã từ chối phiên này.
        void client.deactivate({ force: true })
      },
    })
    client.activate()

    return () => {
      void client.deactivate({ force: true })
    }
  }, [token])
}
