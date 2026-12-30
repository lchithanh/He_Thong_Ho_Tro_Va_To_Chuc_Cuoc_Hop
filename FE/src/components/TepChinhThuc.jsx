import { moiPhanPhoi } from '../services/moiPhanPhoi.js'
import { useEffect, useState } from 'react'
import TepHoSo from './TepHoSo.jsx'
import apiClient from '../api/apiClient.js'
import { useDongBoDuLieu } from '../services/useDongBoDuLieu.js'

export default function TepChinhThuc({ cuocHopId, loai, token, hl, quanLy }) {
  const url = `/api/cuoc-hop/${cuocHopId}/van-ban/${loai}/tep-chinh-thuc`
  const phien = useDongBoDuLieu()
  const [ds, setDs] = useState(null)
  const [loi, setLoi] = useState('')
  const [chuaCauHinh, setChuaCauHinh] = useState(false)
  const [tai, setTai] = useState('')
  const [lan, setLan] = useState(0)
  const [tep, setTep] = useState(null)
  const thuHoi = hl.trangThai === 'DA_THU_HOI'
  useEffect(() => {
    if (chuaCauHinh) return
    const controller = new AbortController()
    const signal = controller.signal
    apiClient
      .get(url, { token, signal, thongBaoLoi: 'Không tải được danh sách PDF.' })
      .then((r) => r.data)
      .then((data) => {
        if (signal.aborted) return
        if (data?.phienBan !== hl.phienBan || !Array.isArray(data.tep)) {
          setDs(null)
          setLoi('Văn bản đã thay đổi. Hãy mở lại hồ sơ.')
          return
        }
        if (data.khoDaCauHinh === false) {
          setDs(null)
          setChuaCauHinh(true)
          setLoi('')
          return
        }
        setDs(data)
        setLoi('')
      })
      .catch((error) => {
        if (!signal.aborted) {
          setDs(null)
          if (
            error.status === 503 &&
            /Kho PDF chính thức chưa được cấu hình/i.test(error.message)
          ) {
            setChuaCauHinh(true)
            setLoi('')
            return
          }
          setLoi(
            (error.message || 'Không tải được danh sách PDF chính thức.') +
              (error.status ? ' (HTTP ' + error.status + ')' : ''),
          )
        }
      })
    return () => controller.abort()
  }, [url, token, phien, hl.phienBan, lan, chuaCauHinh])

  async function luu() {
    if (!tep || tai || !ds?.duocTaiLen || thuHoi) return
    if (
      !tep.name.toLowerCase().endsWith('.pdf') ||
      !tep.size ||
      tep.size > 10485760 ||
      tep.name.length > 180
    ) {
      setLoi('Chọn PDF tối đa 10 MB, tên tối đa 180 ký tự.')
      return
    }
    if (
      !window.confirm(
        `Xác nhận “${tep.name}” là bản đã ký của “${hl.tieuDe}” phiên bản ${hl.phienBan}? Tệp đã lưu không thể ghi đè.`,
      )
    )
      return
    const body = new FormData()
    body.append('tep', tep)
    setTai('Đang lưu PDF…')
    setLoi('')
    try {
      await apiClient.post(url + '/' + hl.phienBan, body, {
        token,
        thongBaoLoi: (status) =>
          status >= 500 ? 'Máy chủ chưa lưu được tệp.' : 'Không lưu được tệp.',
        uuTienThongBao500: true,
      })

      setTep(null)
      setDs(null)
      setLan((n) => n + 1)
    } catch (e) {
      setLoi(e.message)
    } finally {
      setTai('')
    }
  }

  return (
    <section className="space-y-2 rounded-lg border p-3 text-sm">
      <h4 className="font-semibold text-base">Tệp PDF đã phát hành</h4>
      <p className="text-xs opacity-75">Xem và tải đúng tệp được lưu theo từng phiên bản.</p>
      {chuaCauHinh && (
        <div role="status" className="rounded-md bg-slate-100 p-3 text-slate-700">
          <p>
            Kho PDF đã ký chưa được cấu hình. Việc đính kèm tệp khi điều chỉnh văn bản và tải bản
            sao (nếu còn hiệu lực) vẫn hoạt động độc lập.
          </p>
          <button
            type="button"
            className="mt-2 underline"
            onClick={() => {
              setChuaCauHinh(false)
              setLan((n) => n + 1)
            }}
          >
            Kiểm tra lại kho PDF
          </button>
        </div>
      )}
      {ds && !thuHoi && !ds.tep.some((t) => t.phienBan === hl.phienBan) && (
        <p>Bản {hl.phienBan} chưa có PDF chính thức.</p>
      )}
      {ds && thuHoi && !ds.tep.length && <p>Chưa có PDF lưu trong lịch sử.</p>}
      {quanLy && !thuHoi && ds?.tep.some((t) => t.phienBan === hl.phienBan) && (
        <button type="button" className="rounded-lg border px-3 py-2 font-semibold text-teal-800"
          onClick={() => moiPhanPhoi(cuocHopId, loai)}>
          Phân phối bản v{hl.phienBan}
        </button>
      )}
      {ds?.tep.map((t) => (
        <div key={t.phienBan} className="space-y-1 border-t pt-2">
          <TepHoSo
            duongDan={url + '/' + t.phienBan}
            token={token}
            ten={t.tenTep}
            dinhDang="pdf"
            tomTat={
              <div className="min-w-0 flex-1">
                <span
                  className={`rounded px-2 py-1 text-xs font-semibold ${!thuHoi && t.phienBan === hl.phienBan ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}
                >
                  {!thuHoi && t.phienBan === hl.phienBan ? 'Hiện hành' : 'Lịch sử'} · Bản{' '}
                  {t.phienBan}
                </span>
                <p className="mt-2 font-medium break-all">{t.tenTep}</p>
              </div>
            }
          />
          <p className="text-xs">
            {t.nguoiTai} · {new Date(t.ngayTai).toLocaleString('vi-VN')}
          </p>
          <details className="text-xs">
            <summary>Mã kiểm tra SHA-256</summary>
            <code className="break-all">{t.sha256}</code>
          </details>
        </div>
      ))}
      {ds?.duocTaiLen && !thuHoi && (
        <div className="space-y-2">
          <label className="block">
            Chọn bản đã ký (PDF, tối đa 10 MB)
            <input
              type="file"
              disabled={!!tai}
              accept=".pdf,application/pdf"
              className="block w-full py-2"
              onChange={(e) => setTep(e.target.files[0])}
            />
          </label>
          <button
            type="button"
            disabled={!tep || !!tai}
            className="em-action disabled:opacity-50"
            onClick={luu}
          >
            Lưu PDF bản {hl.phienBan}
          </button>
        </div>
      )}
      {(ds?.duocTaiLen || ds?.tep.length > 0) && (
        <p className="text-xs">Hệ thống chưa xác minh chữ ký hoặc đối chiếu nội dung PDF.</p>
      )}
      {(tai || (!ds && !loi && !chuaCauHinh)) && <p role="status">{tai || 'Đang tra cứu PDF…'}</p>}
      {loi && (
        <p role="alert" className="text-rose-700">
          {loi}{' '}
          <button type="button" className="underline" onClick={() => setLan((n) => n + 1)}>
            Tải lại
          </button>
        </p>
      )}
    </section>
  )
}
