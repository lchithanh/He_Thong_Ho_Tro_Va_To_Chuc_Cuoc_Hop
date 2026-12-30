import { useEffect, useState } from 'react'
import PhanPhoiHoSo from './PhanPhoiHoSo.jsx'

// Giữ hộp thoại ở khung làm việc vì trang phát hành có thể đóng ngay sau khi lưu.
export default function MoiPhanPhoi({ token }) {
  const [moi, setMoi] = useState(null)
  useEffect(() => {
    function mo(e) { setMoi(e.detail) }
    window.addEventListener('emeeting:phan-phoi', mo)
    return () => window.removeEventListener('emeeting:phan-phoi', mo)
  }, [])
  return moi && <PhanPhoiHoSo token={token} hop={moi} loai={moi.loai} onDong={() => setMoi(null)} />
}
