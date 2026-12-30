export function moiPhanPhoi(id, loai, tieuDe, sauDieuChinh = false) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('emeeting:phan-phoi', { detail: { id, loai, tieuDe, sauDieuChinh } }))
}
