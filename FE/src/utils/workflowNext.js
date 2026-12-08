// Pure navigation decisions after a successful user action, never from polling.
// Backend decides the status and permissions. Waiting for another actor is a
// completed handoff, not permission to perform the next actor's work.
export function nextPlanTab(hop, userId) {
  if (!hop || ['DA_HUY', 'TU_CHOI'].includes(hop.trangThai)) return 'thong-tin'
  if (hop.buocXuLyHienTai === 'LAP_KE_HOACH' && hop.duocLapKeHoach) return 'ke-hoach'
  if (hop.buocXuLyHienTai === 'THU_KY_TO_CHUC' && hop.trangThai === 'DA_DUYET') {
    return hop.duocToChuc && hop.coLichDaXacNhan ? 'loi-moi' : 'ke-hoach'
  }
  if (hop.yeuCauChoGuiCapTrenId != null || (
    userId != null && String(hop.nguoiDangXuLyId) === String(userId)
  )) return 'ke-hoach'
  return 'lich-su'
}

export function nextAfterMeeting(hop) {
  if (hop?.laThuKyToChuc) return { tab: 'bien-ban', chiXem: false }
  if (hop?.laChuTri) return { tab: 'bien-ban', chiXem: true }
  return { menu: 'ho-so-sau-hop' }
}
