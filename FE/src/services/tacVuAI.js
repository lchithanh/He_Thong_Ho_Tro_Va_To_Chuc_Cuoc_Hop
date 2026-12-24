export const dangXuLyTacVu = (j) => ['CHO_XU_LY', 'DANG_XU_LY'].includes(j?.trangThai)
export function loiTacVu(error) {
  if (!error) return 'Không thể xử lý tác vụ.'
  const codes = [
    error.code,
    error.providerStatus
      ? 'Gemini HTTP ' + error.providerStatus
      : error.httpStatus
        ? 'HTTP ' + error.httpStatus
        : null,
  ].filter(Boolean)
  return (
    (error.message || 'Không thể xử lý tác vụ.') +
    (codes.length ? ' [' + codes.join(' · ') + ']' : '')
  )
}
