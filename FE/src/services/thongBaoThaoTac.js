export const SU_KIEN_THONG_BAO = 'emeeting:thao-tac'

export function baoKetQua(noiDung, thanhCong = true) {
  if (noiDung && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SU_KIEN_THONG_BAO, { detail: { noiDung, thanhCong } }))
  }
}
