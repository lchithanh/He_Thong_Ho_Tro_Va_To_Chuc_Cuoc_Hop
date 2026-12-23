import { dauGiaoDien } from '../../utils/dauGiaoDien.js'
import { LOP_NUT_CHINH, LOP_NUT_PHU, LOP_NUT_XOA } from './quyChuanGiaoDien.js'

const KIEU_NUT = {
  chinh: LOP_NUT_CHINH,
  phu: LOP_NUT_PHU,
  nguyHiem: LOP_NUT_XOA,
}
const LOP_FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 phong-toi:focus-visible:outline-phong-focus'

/** Nút Tailwind dùng chung, giữ nhãn và handler của màn hình gọi. */
export default function NutBam({ kieu = 'chinh', type = 'button', className = '', children, ...props }) {
  return (
    <button {...dauGiaoDien(import.meta.url)} {...props} type={type} className={[KIEU_NUT[kieu] || KIEU_NUT.chinh, LOP_FOCUS, className].filter(Boolean).join(' ')}>
      {children}
    </button>
  )
}
