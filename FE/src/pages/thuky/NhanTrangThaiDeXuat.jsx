import StatusBadge from '../../components/ui/StatusBadge.jsx'
import { TEN_TRANG_THAI } from './hienThiDeXuat.js'

const MAU_TRANG_THAI = {
  CHO_TIEP_NHAN: 'warning',
  DANG_CHUAN_BI: 'warning',
  CHO_GUI_CAP_TREN: 'info',
  DA_DUYET: 'success',
  DANG_DIEN_RA: 'success',
  TRA_LAI: 'warning',
  TU_CHOI: 'danger',
  DA_HUY: 'danger',
}

export default function NhanTrangThai({ trangThai }) {
  const mau = MAU_TRANG_THAI[trangThai] ?? 'neutral'

  return (
    <StatusBadge variant={mau} className="gap-1.5 whitespace-nowrap">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {TEN_TRANG_THAI[trangThai] ?? trangThai ?? '—'}
    </StatusBadge>
  )
}
