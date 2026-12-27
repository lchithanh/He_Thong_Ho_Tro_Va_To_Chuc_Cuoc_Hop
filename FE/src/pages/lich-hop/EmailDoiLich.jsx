import NutBam from '../../components/giao-dien/NutBam.jsx'
import { NhanHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { useEffect, useState } from 'react'
import { guiLaiEmailDoiLich, layEmailDoiLich } from '../../api/nghiepVuCuocHopApi.js'

const NHAN_EMAIL_DOI_LICH = { CHO_GUI: 'Chờ gửi', DA_GUI: 'Đã gửi', LOI: 'Chưa gửi được' }

function EmailDoiLich({ lichHopId, token }) {
  const [mo, setMo] = useState(false)
  const [ketQua, setKetQua] = useState(null)
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const [lanTai, setLanTai] = useState(0)

  useEffect(() => {
    if (!mo) return undefined
    const controller = new AbortController()
    layEmailDoiLich(lichHopId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setKetQua(duLieu)
          setLoi('')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoi(error.message)
      })
    return () => controller.abort()
  }, [mo, lichHopId, token, lanTai])

  async function guiLai() {
    if (dangGui) return
    setDangGui(true)
    setLoi('')
    try {
      setKetQua(await guiLaiEmailDoiLich(lichHopId, token))
    } catch (error) {
      setLoi(error.message)
    } finally {
      setDangGui(false)
    }
  }

  const coLoiGui = ketQua?.email.some((muc) => muc.trangThai === 'LOI')
  return (
    <details
      className="rounded-lg border border-slate-200 p-3"
      onToggle={(event) => setMo(event.currentTarget.open)}
    >
      <summary className="cursor-pointer font-semibold">Email thông báo đề xuất dời lịch</summary>
      {mo && (
        <div className="mt-2 space-y-2 text-sm">
          {loi && (
            <p role="alert" className="text-rose-800">
              {loi}
            </p>
          )}
          {!ketQua && !loi && <p role="status">Đang tải trạng thái gửi email…</p>}
          {ketQua?.email.length === 0 && <p>Chưa ghi nhận email gửi cho đề xuất này.</p>}
          {ketQua?.email.length > 0 && (
            <ul className="divide-y divide-slate-200">
              {ketQua.email.map((muc) => (
                <li
                  key={`${muc.loai}-${muc.nguoiNhanId}`}
                  className="flex flex-wrap items-center justify-between gap-1 py-2"
                >
                  <span>
                    {muc.hoTen || 'Người nhận'}
                    {muc.loai === 'KHACH' && ' · Khách ngoài'}
                  </span>
                  <NhanHoSo
                    mau={
                      muc.trangThai === 'LOI' ? 'do' : muc.trangThai === 'DA_GUI' ? 'luc' : 'vang'
                    }
                  >
                    {NHAN_EMAIL_DOI_LICH[muc.trangThai]}
                  </NhanHoSo>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            <NutBam
              type="button"
              kieu="phu"
              disabled={dangGui}
              onClick={() => setLanTai((lan) => lan + 1)}
            >
              Làm mới
            </NutBam>
            {coLoiGui && ketQua.duocGuiLai && (
              <NutBam type="button" kieu="chinh" disabled={dangGui} onClick={guiLai}>
                {dangGui ? 'Đang gửi lại…' : 'Gửi lại email lỗi'}
              </NutBam>
            )}
          </div>
        </div>
      )}
    </details>
  )
}

export { EmailDoiLich }
