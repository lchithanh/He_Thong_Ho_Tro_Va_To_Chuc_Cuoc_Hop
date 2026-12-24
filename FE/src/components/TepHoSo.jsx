import { baoKetQua } from '../services/thongBaoThaoTac.js'
import { useCallback, useState } from 'react'
import { NoiDungXemTruoc } from '../pages/ke-hoach/XemTruocTepKeHoach.jsx'
import Eye from 'lucide-react/dist/esm/icons/eye.mjs'
import Download from 'lucide-react/dist/esm/icons/download.mjs'
import apiClient from '../api/apiClient.js'

async function docTepHoSo(duongDan, token, maMoi, signal) {
  const { data } = await apiClient.get(duongDan, {
    token,
    headers: maMoi ? { 'X-Ma-Loi-Moi': maMoi } : undefined,
    signal,
    thongBaoLoi: 'Không mở được tệp.',
    responseType: 'blob',
  })
  return data
}

export default function TepHoSo({
  duongDan,
  token,
  maMoi,
  ten,
  dinhDang,
  file,
  tomTat,
  choXem = true,
}) {
  const [mo, setMo] = useState(false)
  const [dangTai, setDangTai] = useState(false)
  const [loiTai, setLoiTai] = useState('')
  const layTepXemTruoc = useCallback(
    (_hoSo, _taiLieuId, _token, signal) =>
      file
        ? Promise.resolve(file)
        : docTepHoSo(
            /\/(ho-so-phong-hop|nghi-quyet|tep-chinh-thuc|sau-phat-hanh\/tep)\//.test(duongDan)
              ? duongDan + (duongDan.includes('?') ? '&' : '?') + 'xemTruoc=true'
              : duongDan,
            token,
            maMoi,
            signal,
          ),
    [duongDan, token, maMoi, file],
  )

  async function taiTep() {
    if (dangTai) return
    setDangTai(true)
    setLoiTai('')
    try {
      const blob = file ?? (await docTepHoSo(duongDan, token, maMoi))
      const url = URL.createObjectURL(blob)
      const lienKet = document.createElement('a')
      lienKet.href = url
      lienKet.download = ten
      document.body.appendChild(lienKet)
      lienKet.click()
      baoKetQua('Đã bắt đầu tải ' + ten)
      lienKet.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) {
      baoKetQua('Không tải được tệp.', false)
      setLoiTai(error.message)
    } finally {
      setDangTai(false)
    }
  }

  const lopNut = tomTat
    ? 'inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-blue-900 hover:bg-blue-50 disabled:opacity-60 phong-toi:border-phong-vien phong-toi:bg-phong-mat-noi phong-toi:text-phong-xanh phong-toi:hover:bg-phong-nhan-xanh'
    : 'font-semibold text-emerald-800 underline disabled:opacity-60 phong-toi:text-phong-xanh'

  return (
    <div className="min-w-0 space-y-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        {tomTat}
        <div className="flex shrink-0 flex-wrap gap-2">
          {choXem && (
            <button type="button" className={lopNut} aria-expanded={mo} onClick={() => setMo(!mo)}>
              <Eye className="mr-1 inline-block" size={14} aria-hidden="true" />
              {mo ? 'Đóng xem trước' : 'Xem trước'}
            </button>
          )}
          {!file && (
            <button
              type="button"
              disabled={dangTai}
              aria-busy={dangTai}
              onClick={taiTep}
              className={lopNut}
            >
              <Download className="mr-1 inline-block" size={14} aria-hidden="true" />
              {dangTai ? 'Đang tải tệp…' : 'Tải xuống'}
            </button>
          )}
        </div>
      </div>
      {loiTai && <p role="alert">{loiTai}</p>}
      {mo && (
        <div className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white text-slate-900 phong-toi:border-phong-vien phong-toi:bg-phong-mat phong-toi:text-phong-chu">
          <NoiDungXemTruoc
            tep={{ tenFileGoc: ten, dinhDangFile: dinhDang }}
            layTep={layTepXemTruoc}
          />
        </div>
      )}
    </div>
  )
}
