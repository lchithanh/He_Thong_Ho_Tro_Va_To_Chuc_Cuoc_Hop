import { useEffect, useState } from 'react'

export function ChoDuLieu({ children }) {
  return (
    <div role="status" className="em-wait-data">
      <span>{children}</span>
      <div aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
    </div>
  )
}

export function ChoSoanThao({ dungAi }) {
  const [giay, setGiay] = useState(0)
  useEffect(() => {
    const start = Date.now()
    const timer = setInterval(() => setGiay(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="em-wait-draft">
      <div className="flex items-center gap-3">
        <span className="em-signal" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
        <strong role="status">
          {dungAi ? 'AI đang soạn dự thảo…' : 'Đang tổng hợp nguồn nội bộ…'}
        </strong>
        <span className="ml-auto tabular-nums">{giay}s</span>
      </div>
      <div className="em-wait-track" aria-hidden="true" />
      {dungAi && <p>Bạn có thể xem và chỉnh sửa gợi ý trước khi lưu.</p>}
    </div>
  )
}
