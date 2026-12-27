import { createContext, useContext } from 'react'

export const KichHoatMuc = createContext(true)
export function useKichHoatMucPhong() {
  return useContext(KichHoatMuc)
}
