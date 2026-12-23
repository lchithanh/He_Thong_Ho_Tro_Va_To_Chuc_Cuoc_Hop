import { LOP_NHAN_THE, LOP_MAU_NHAN } from './quyChuanGiaoDien.js'

export default function NhanHoSo({ mau = 'thuong', children }) {
  return <span data-giao-dien={import.meta.env.DEV ? 'components/giao-dien/NhanHoSo.jsx' : undefined} className={LOP_NHAN_THE + ' ' + LOP_MAU_NHAN[mau]}>{children}</span>
}
