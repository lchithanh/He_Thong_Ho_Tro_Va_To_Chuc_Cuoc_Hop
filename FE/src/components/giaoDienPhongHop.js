import { panel, inset, muted, buttons, field, badge, badgeColors, dialog } from './ui/styles.js'
export const LOP_THE = panel
export const LOP_NOI = inset
export const LOP_CHU_PHU = muted
export const LOP_NUT_CHINH = buttons.primary
export const LOP_NUT_PHU = buttons.secondary
export const LOP_NUT_XOA = buttons.danger
export const LOP_TRUONG = field
export const LOP_NHAN_THE = badge
export const LOP_MAU_NHAN = { thuong: badgeColors.neutral, xanh: badgeColors.info, luc: badgeColors.success, vang: badgeColors.warning, do: badgeColors.danger }

export function khopTuKhoa(ten, tuKhoa) {
  const chuanHoa = (giaTri) => giaTri.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('đ', 'd').trim()
  return chuanHoa(ten ?? '').includes(chuanHoa(tuKhoa))
}

export const LOP_HOP_THOAI = dialog
