import { dauGiaoDien } from '../../utils/dauGiaoDien.js'
import Plus from 'lucide-react/dist/esm/icons/plus.mjs'
import NutBam from './NutBam.jsx'

export default function NutTaoHoSo({ children, ...props }) {
  return <NutBam {...props} {...dauGiaoDien(import.meta.url)} type="button" kieu="chinh" className=""><Plus size={16} aria-hidden="true" />{children}</NutBam>
}
