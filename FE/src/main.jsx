import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './style/eMeeting.css'
import './style/eMeetingReference.css'
import './layouts/quanTri.css'
import './style/eMeetingEnterprise.css'
import './style/trangThaiCho.css'
import './style/eMeetingUxRefresh.css'
import ThongBaoThaoTac from './components/ThongBaoThaoTac.jsx'
import App from './App.jsx'
import KhungLoiGiaoDien from './components/KhungLoiGiaoDien.jsx'
import CongKhach from './pages/khach/TrangCongKhach.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <KhungLoiGiaoDien>
      {['/khach', '/loi-moi-khach'].includes(window.location.pathname) ? <CongKhach /> : <App />}
    </KhungLoiGiaoDien>
    <ThongBaoThaoTac />
  </StrictMode>,
)
