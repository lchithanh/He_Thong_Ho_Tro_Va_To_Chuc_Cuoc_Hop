import { createContext, useContext, useEffect, useState } from 'react'

// Khởi tạo khi mở lần đầu; giữ bộ lọc, phiếu đang chọn và dữ liệu khi chuyển mục.
const KichHoatMuc = createContext(true)
export function useKichHoatMucPhong() {
  return useContext(KichHoatMuc)
}
export function MucPhongDaMo({ id, kichHoat, children }) {
  const [daMo, setDaMo] = useState(kichHoat)
  useEffect(() => {
    if (kichHoat) setDaMo(true)
  }, [kichHoat])
  if (!daMo && !kichHoat) return null
  return (
    <KichHoatMuc.Provider value={kichHoat}>
      <div
        data-muc-phong={id}
        hidden={!kichHoat}
        style={!kichHoat ? { display: 'none' } : undefined}
      >
        {children}
      </div>
    </KichHoatMuc.Provider>
  )
}
