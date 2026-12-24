// Browser/OS capabilities decide what audio tracks are actually returned.
const surfaces = { tab: 'browser', window: 'window', screen: 'monitor' }

export function tuyChonChiaSe(nguon) {
  const displaySurface = surfaces[nguon]
  if (!displaySurface) throw Error('Nguồn chia sẻ không hợp lệ.')
  return {
    video: { displaySurface },
    audio: true,
    preferCurrentTab: false,
    selfBrowserSurface: 'exclude',
    surfaceSwitching: 'exclude',
    systemAudio: nguon === 'screen' ? 'include' : 'exclude',
    windowAudio: nguon === 'window' ? 'window' : 'exclude',
  }
}

export function kiemTraNguonChiaSe(stream, nguon) {
  const video = stream.getVideoTracks()[0]
  const actual = video?.getSettings().displaySurface
  if (!video || video.readyState !== 'live')
    throw Error('Chia sẻ đã kết thúc. Hãy chọn lại nguồn âm thanh.')
  if (actual !== surfaces[nguon]) {
    throw Error(
      'Không xác nhận được đúng loại nguồn đã chọn. Hãy chọn lại tab, cửa sổ hoặc toàn màn hình tương ứng.',
    )
  }
  const audio = stream.getAudioTracks()[0]
  if (!audio || audio.readyState !== 'live') {
    const guidance =
      nguon === 'tab'
        ? 'Chọn đúng tab và bật chia sẻ âm thanh của tab.'
        : nguon === 'window'
          ? 'Cửa sổ chưa cung cấp âm thanh. Hãy chọn tab ứng dụng hoặc chọn chế độ toàn máy nếu được phép.'
          : 'Bật chia sẻ âm thanh hệ thống nếu trình duyệt và hệ điều hành hỗ trợ.'
    throw Error(guidance)
  }
}

export function tenNguonGhiAm(nguon, themMicro) {
  return nguon === 'mic' ? 'mic' : nguon + (themMicro ? '-mic' : '')
}
