import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import './style/eMeeting.css'
import App from './App.jsx'
import PageLoading from './components/ui/PageLoading.jsx'
import PageErrorBoundary from './components/ui/PageErrorBoundary.jsx'

const LoiMoiKhachNgoai = lazy(() => import('./pages/thamdu/LoiMoiKhachNgoai.jsx'))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <PageErrorBoundary><Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/loi-moi-khach" element={<LoiMoiKhachNgoai />} />
          <Route path="*" element={<App />} />
        </Routes>
      </Suspense></PageErrorBoundary>
    </BrowserRouter>
  </StrictMode>,
)
