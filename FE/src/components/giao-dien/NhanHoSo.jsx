import { dauGiaoDien } from '../../utils/dauGiaoDien.js'
import { LOP_NHAN_THE, LOP_MAU_NHAN } from './quyChuanGiaoDien.js'

export default function NhanHoSo({ mau = 'thuong', children }) {
  return <span {...dauGiaoDien(import.meta.url)} className={LOP_NHAN_THE + ' ' + LOP_MAU_NHAN[mau]}>{children}</span>
}
