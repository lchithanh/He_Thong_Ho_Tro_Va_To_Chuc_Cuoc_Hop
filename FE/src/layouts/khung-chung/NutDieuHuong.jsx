import { dauGiaoDien } from '../../utils/dauGiaoDien.js'
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right.mjs'

export default function NutDieuHuong({ muc, dangChon, onChon, so }) {
  const { id, ten, BieuTuong = ChevronRight } = muc
  return (
    <button {...dauGiaoDien(import.meta.url)} type="button" className="em-nav-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600" title={so > 0 ? `${ten} · ${so} mục cần xử lý` : ten}
      aria-label={so > 0 ? `${ten}, ${so} mục cần xử lý` : ten}
      aria-current={dangChon ? 'page' : undefined} onClick={() => onChon(id)}>
      <BieuTuong size={18} aria-hidden="true" />
      <span>{ten}</span>
      {so > 0 && <span aria-hidden="true" className="em-nav-badge tabular-nums">{so > 99 ? '99+' : so}</span>}
    </button>
  )
}
