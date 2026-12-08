import { goiApiJson } from '../core/apiClient.js'

export function dieuChinhVanBan(cuocHopId, loai, token, duLieu) {
  return goiApiJson(`/api/cuoc-hop/${cuocHopId}/van-ban/${loai}/sau-phat-hanh`,
    { token, method: 'POST', duLieu }, 'Không thể điều chỉnh văn bản')
}
