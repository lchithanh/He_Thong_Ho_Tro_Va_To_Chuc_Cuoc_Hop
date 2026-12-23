import Plus from 'lucide-react/dist/esm/icons/plus.mjs'
import NutBam from './NutBam.jsx'

export default function NutTaoHoSo({ children, ...props }) {
  return <NutBam {...props} data-giao-dien={import.meta.env.DEV ? 'components/giao-dien/NutTaoHoSo.jsx' : undefined} type="button" kieu="chinh" className=""><Plus size={16} aria-hidden="true" />{children}</NutBam>
}
