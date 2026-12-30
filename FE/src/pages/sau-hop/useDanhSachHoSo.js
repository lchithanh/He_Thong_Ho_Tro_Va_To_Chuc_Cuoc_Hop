import { useEffect, useState } from 'react'
import { layDanhSachDeXuat } from '../../api/deXuatApi.js'
import { layBienBanDaPhatHanhCuaToi } from '../../api/bienBanApi.js'
import { layKetLuanDaPhatHanhCuaToi } from '../../api/ketLuanCuocHopApi.js'
import { layTienDoPhanPhoi } from '../../api/phanPhoiHoSoApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { ghepHoSo } from './tienDoHoSo.js'

export function useDanhSachHoSo(token) {
  const [ketQua, setKetQua] = useState(null)
  const phien = useDongBoDuLieu()
  useEffect(() => {
    const c = new AbortController()
    const lay = [layDanhSachDeXuat, layTienDoPhanPhoi, layBienBanDaPhatHanhCuaToi, layKetLuanDaPhatHanhCuaToi]
    Promise.allSettled(lay.map((ham) => ham(token, c.signal))).then((ds) => {
      if (c.signal.aborted) return
      setKetQua({ danhSach: ghepHoSo(...ds.map((m) => m.value ?? [])), loi: ds.some((m) => m.status === 'rejected') })
    })
    return () => c.abort()
  }, [token, phien])
  return ketQua
}
