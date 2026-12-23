import { LOP_NHAN_THE, LOP_MAU_NHAN } from './quyChuanGiaoDien.js'

export default function NhanHoSo({ mau = 'thuong', children }) {
  return <span className={LOP_NHAN_THE + ' ' + LOP_MAU_NHAN[mau]}>{children}</span>
}
