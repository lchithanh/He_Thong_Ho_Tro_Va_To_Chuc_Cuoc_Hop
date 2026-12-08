import { docPhanHoiJson, goiApi } from '../core/apiClient.js'

export async function docTepHoSo(duongDan, token, maMoi, signal) {
  const response = await goiApi(duongDan, {
    token, headers: maMoi ? { 'X-Ma-Loi-Moi': maMoi } : undefined, signal,
  })
  if (!response.ok) await docPhanHoiJson(response, 'Không mở được tệp.')
  return response.blob()
}

