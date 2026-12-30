import { useEffect, useRef, useState } from 'react'
import apiClient from '../api/apiClient.js'
import { useDongBoDuLieu } from '../services/useDongBoDuLieu.js'
import { dinhDangNgayGio } from '../utils/thoiGianCuocHop.js'
import { baoKetQua } from '../services/thongBaoThaoTac.js'

const TEN = {
  DANG_HOAN_THIEN: 'Đang hoàn thiện',
  SAN_SANG_DONG: 'Đủ điều kiện đóng',
  DA_DONG: 'Đã đóng hồ sơ',
  CAN_DONG_LAI: 'Cần đóng lại',
}
const CHI_TIET = {
  CHUA_SOAN: 'Chưa soạn',
  NHAP: 'Bản nháp',
  CHO_DUYET: 'Chờ duyệt',
  DA_PHE_DUYET: 'Chờ phát hành',
  DA_DUYET: 'Chờ phát hành',
  BI_TRA_LAI: 'Cần chỉnh sửa',
  DA_THU_HOI: 'Đã thu hồi',
}
function hienThiDauVet(ghiChu) {
  const m = /^BB=\d+:(\d+);KL=\d+:(\d+)$/.exec(ghiChu || '')
  return m ? 'Biên bản · Bản ' + m[1] + '; Kết luận · Bản ' + m[2] : ghiChu || 'Không có thông tin'
}
export default function DongHoSoCuocHop({ cuocHopId, token, chuaPhanPhoi = false }) {
  const phien = useDongBoDuLieu()
  const [duLieu, setDuLieu] = useState(null)
  const [loi, setLoi] = useState('')
  const [lan, setLan] = useState(0)
  const [lyDo, setLyDo] = useState('')
  const [moLyDo, setMoLyDo] = useState(false)
  const [dangGui, setDangGui] = useState(false)
  const khoa = useRef(false)
  const url = `/api/cuoc-hop/${cuocHopId}/dong-ho-so`
  useEffect(() => {
    const c = new AbortController()
    if (dangGui) return
    apiClient
      .get(url, { token, signal: c.signal, thongBaoLoi: 'Không tải được trạng thái hồ sơ.' })
      .then((r) => r.data)
      .then((d) => {
        if (!c.signal.aborted) {
          setDuLieu(d)
          setLoi('')
        }
      })
      .catch((e) => {
        if (!c.signal.aborted) {
          setDuLieu(null)
          setLoi(e.message)
        }
      })
    return () => c.abort()
  }, [url, token, phien, lan, dangGui])
  async function xuLy(thaoTac) {
    if (khoa.current || !duLieu || (thaoTac === 'dong' ? !duLieu.duocDong : !duLieu.duocMoLai))
      return
    if (thaoTac === 'mo-lai' && !lyDo.trim()) {
      setLoi('Nhập lý do mở lại hồ sơ.')
      return
    }
    if (
      !window.confirm(
        thaoTac === 'dong'
          ? (chuaPhanPhoi ? 'Còn văn bản chưa phân phối. ' : '') + 'Bạn muốn đóng hồ sơ với hai phiên bản hiện hành?'
          : 'Mở lại hồ sơ để rà soát? Cuộc họp vẫn ở trạng thái đã kết thúc.',
      )
    )
      return
    khoa.current = true
    setDangGui(true)
    setLoi('')
    try {
      await apiClient.post(
        url + '/' + thaoTac,
        { phienKiemTra: duLieu.phienKiemTra, lyDo },
        { token, thongBaoLoi: 'Không thực hiện được thao tác.' },
      )

      setDuLieu(null)
      setMoLyDo(false)
      setLyDo('')
      baoKetQua(thaoTac === 'dong' ? 'Đã hoàn tất và đóng hồ sơ.' : 'Đã mở lại hồ sơ để rà soát.')
    } catch (e) {
      setLoi(e.message)
      setDuLieu(null)
      baoKetQua(e.message || 'Chưa thực hiện được thao tác.', false)
    } finally {
      khoa.current = false
      setDangGui(false)
      setLan((n) => n + 1)
    }
  }
  const dk = duLieu?.dieuKien ?? []
  const daDat = dk.filter((d) => d.dat).length
  const daDong = duLieu?.trangThai === 'DA_DONG'
  return (
    <section
      className="w-full space-y-3 rounded-xl border border-slate-200 bg-white p-4 phong-toi:border-phong-vien phong-toi:bg-phong-mat"
      aria-label="Hoàn tất hồ sơ"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold">Hoàn tất hồ sơ cuộc họp</h3>
        {duLieu && (
          <span
            className={
              'rounded-full px-3 py-1 text-xs font-semibold ' +
              (daDong ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900')
            }
          >
            {TEN[duLieu.trangThai] ?? duLieu.trangThai}
          </span>
        )}
      </div>
      {!duLieu && !loi && (
        <p role="status" className="text-sm">
          Đang kiểm tra hồ sơ…
        </p>
      )}
      {loi && (
        <p role="alert" className="text-sm text-rose-700">
          {loi}{' '}
          <button type="button" className="underline" onClick={() => setLan((n) => n + 1)}>
            Kiểm tra lại
          </button>
        </p>
      )}
      {duLieu?.trangThai === 'CAN_DONG_LAI' && (
        <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
          Văn bản hoặc điều kiện đã thay đổi kể từ lần đóng trước. Chủ trì cần rà soát và xác nhận
          đóng lại.
        </p>
      )}
      {!!dk.length && (
        <div className="space-y-2">
          <p className="text-sm font-semibold">
            {daDat}/{dk.length} điều kiện đáp ứng
          </p>
          <progress
            aria-label="Điều kiện hoàn tất"
            value={daDat}
            max={dk.length}
            className="h-2 w-full accent-teal-700"
          />
          <ul className="divide-y divide-slate-200 phong-toi:divide-phong-vien">
            {dk.map((d) => (
              <li
                key={d.ma}
                className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
              >
                <span>
                  <span
                    aria-hidden="true"
                    className={d.dat ? 'text-emerald-700' : 'text-amber-700'}
                  >
                    {d.dat ? '✓' : '○'}
                  </span>{' '}
                  {d.ten}
                </span>
                <span className="font-semibold">{CHI_TIET[d.chiTiet] ?? d.chiTiet}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-slate-600 phong-toi:text-phong-chu-phu">
            PDF chính thức là tùy chọn. Đóng hồ sơ không mở lại phiên họp hoặc cho phép sửa dữ liệu
            đã chốt.
          </p>
        </div>
      )}
      {duLieu?.duocDong && (
        <button
          type="button"
          disabled={dangGui}
          onClick={() => xuLy('dong')}
          className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {dangGui
            ? 'Đang xử lý…'
            : duLieu.trangThai === 'CAN_DONG_LAI'
              ? 'Xác nhận đóng lại'
              : 'Hoàn tất và đóng hồ sơ'}
        </button>
      )}
      {duLieu?.duocMoLai && (
        <div className="space-y-2">
          <button
            type="button"
            disabled={dangGui}
            className="rounded-lg border px-3 py-2 text-sm font-semibold"
            onClick={() => setMoLyDo((v) => !v)}
          >
            {moLyDo ? 'Hủy mở lại' : 'Mở lại hồ sơ'}
          </button>
          {moLyDo && (
            <div className="space-y-2">
              <label className="block text-sm font-medium">
                Lý do mở lại
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={lyDo}
                  onChange={(e) => setLyDo(e.target.value)}
                  className="mt-1 w-full rounded-md border p-2"
                  disabled={dangGui}
                />
              </label>
              <button
                type="button"
                disabled={dangGui || !lyDo.trim()}
                className="rounded-md bg-teal-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
                onClick={() => xuLy('mo-lai')}
              >
                Xác nhận mở lại
              </button>
            </div>
          )}
        </div>
      )}
      {!!duLieu?.lichSu?.length && (
        <details className="rounded-lg border p-3">
          <summary className="cursor-pointer text-sm font-semibold">
            Lịch sử đóng và mở hồ sơ ({duLieu.lichSu.length})
          </summary>
          <ol className="mt-2 space-y-2">
            {duLieu.lichSu.map((m) => (
              <li
                key={m.id}
                className="rounded-md bg-slate-50 p-2 text-sm phong-toi:bg-phong-mat-noi"
              >
                <strong>{m.hanhDong === 'DONG_HO_SO' ? 'Đóng hồ sơ' : 'Mở lại hồ sơ'}</strong>
                <p>
                  {m.nguoi ?? 'Không rõ'} · {dinhDangNgayGio(m.thoiDiem)}
                </p>
                <p className="break-words text-xs">
                  {m.hanhDong === 'DONG_HO_SO'
                    ? 'Phiên bản đã xác nhận: ' + hienThiDauVet(m.ghiChu)
                    : 'Lý do: ' + m.ghiChu}
                </p>
              </li>
            ))}
          </ol>
        </details>
      )}
      {duLieu && !dk.length && (
        <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">
          Bạn có quyền tra cứu hồ sơ; việc đóng và mở lại do chủ trì quyết định.
        </p>
      )}
    </section>
  )
}
