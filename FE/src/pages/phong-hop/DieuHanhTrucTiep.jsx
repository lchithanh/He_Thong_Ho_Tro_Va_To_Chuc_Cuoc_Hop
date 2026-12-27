import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { layNhatKyThamDu } from '../../api/thanhVienCuocHopApi.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { dongHo, mocThamDu, tyLeHop, duLieuTyLeYeuCau } from '../tham-du/dieuHanh.js'

export function ThoiLuong({ batDau, han }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const ms = han ? han - now : now - Date.parse(batDau)
  return (
    <span role="timer" className="font-semibold tabular-nums">
      {han && ms <= 0 ? 'Hết giờ nhắc · Vòng vẫn mở' : dongHo(ms)}
    </span>
  )
}

export function NhacVongBau() {
  const [han, setHan] = useState(null)
  const [phut, setPhut] = useState(5)
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border p-2 text-xs">
      <strong>Nhắc giờ trên máy này</strong>
      {han ? (
        <ThoiLuong han={han} />
      ) : (
        <select
          aria-label="Thời lượng nhắc bầu chọn"
          className="rounded border p-1"
          value={phut}
          onChange={(e) => setPhut(Number(e.target.value))}
        >
          {[1, 3, 5, 10, 15].map((n) => (
            <option key={n} value={n}>
              {n} phút
            </option>
          ))}
        </select>
      )}
      <button
        type="button"
        className="font-semibold text-teal-700 underline"
        onClick={() => setHan(han ? null : Date.now() + 60000 * phut)}
      >
        {han ? 'Đặt lại' : 'Bắt đầu'}
      </button>
      <span>Không tự đóng vòng. Rời màn hình sẽ đặt lại giờ.</span>
    </div>
  )
}

const TEN_NHAT_KY = {
  TU_DIEM_DANH: 'Tự điểm danh',
  XAC_NHAN_CO_MAT: 'Thư ký xác nhận có mặt',
  GHI_VANG: 'Thư ký ghi vắng',
  ROI_SOM: 'Rời sớm',
  QUAY_LAI: 'Quay lại',
}
export function NhatKyThamDuNoiBo({ danhSach, cuocHopId, token, phienDongBo, lanTai }) {
  const [nhatKy, setNhatKy] = useState(null)
  const [loiNhatKy, setLoiNhatKy] = useState('')
  useEffect(() => {
    if (!cuocHopId) return
    const c = new AbortController()
    setLoiNhatKy('')
    layNhatKyThamDu(cuocHopId, token, c.signal)
      .then((ds) => {
        if (!c.signal.aborted) setNhatKy({ cuocHopId, ds })
      })
      .catch((loi) => {
        if (!c.signal.aborted) {
          setNhatKy(null)
          setLoiNhatKy(loi.message)
        }
      })
    return () => c.abort()
  }, [cuocHopId, token, phienDongBo, lanTai])
  const moc = mocThamDu(danhSach)
  const ds = nhatKy?.cuocHopId === cuocHopId ? nhatKy.ds : null
  return (
    <div>
      <strong>Nhật ký điểm danh nội bộ</strong>
      {loiNhatKy && (
        <p role="alert" className="mt-2 text-rose-700">
          {loiNhatKy}
        </p>
      )}
      {!ds && !loiNhatKy && (
        <p role="status" className="mt-2">
          Đang tải nhật ký…
        </p>
      )}
      {ds && (
        <ol className="mt-1 max-h-60 space-y-2 overflow-auto">
          {ds.map((m, i) => (
            <li key={m.nguoiDungId + '-' + m.thoiDiem + '-' + i}>
              <p>
                {dinhDangNgayGio(m.thoiDiem)} ·{' '}
                <strong>{m.hoTen || 'Thành viên #' + m.nguoiDungId}</strong> ·{' '}
                {TEN_NHAT_KY[m.hanhDong] || m.hanhDong}
              </p>
              {m.roiLucTruoc && (
                <p className="text-slate-500 phong-toi:text-phong-chu-phu">
                  Lần rời trước: {dinhDangNgayGio(m.roiLucTruoc)}
                </p>
              )}
              <p className="text-slate-500 phong-toi:text-phong-chu-phu">
                Người ghi nhận:{' '}
                {danhSach?.find((tv) => tv.nguoiDungId === m.nguoiGhiNhanId)?.hoTen ||
                  '#' + m.nguoiGhiNhanId}
              </p>
            </li>
          ))}
        </ol>
      )}
      {ds?.length === 0 && <p>Chưa có sự kiện trong nhật ký mới.</p>}
      <details className="mt-2">
        <summary className="cursor-pointer">Mốc hiện lưu trên bản ghi (gồm dữ liệu cũ)</summary>
        <ol className="max-h-40 overflow-auto">
          {moc.map((m, i) => (
            <li key={i} className="py-1">
              {dinhDangNgayGio(m.luc)} · {m.hoTen} · {m.ten}
            </li>
          ))}
        </ol>
        {!moc.length && <p>Chưa có mốc điểm danh.</p>}
      </details>
    </div>
  )
}

export function TyLeTrucTiep({ bc, danhSach, taiLai, cuocHopId, token, phienDongBo, lanTai }) {
  const [mo, setMo] = useState(false)
  if (bc === undefined) return <span role="status">Đang tải tỷ lệ tham dự…</span>
  if (!bc)
    return (
      <button type="button" onClick={taiLai}>
        Chưa tải được tỷ lệ · Thử lại
      </button>
    )
  const yc = duLieuTyLeYeuCau(bc)
  const giam = bc.lichSuGiamTyLe ?? []
  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-4 phong-toi:border-phong-vien phong-toi:bg-phong-mat"
      aria-label="Tổng hợp tham dự"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold">Tổng hợp tham dự</h2>
        <div className="flex gap-3 text-xs font-semibold">
          <button type="button" className="underline" onClick={() => setMo(!mo)} aria-expanded={mo}>
            Nhật ký tham dự{giam.length > 0 ? ' · ' + giam.length + ' lần giảm tỷ lệ' : ''}
          </button>
          <button type="button" className="underline" onClick={taiLai}>
            Cập nhật
          </button>
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 p-3 phong-toi:border-phong-vien">
          <p className="text-xs font-medium text-slate-500 phong-toi:text-phong-chu-phu">
            Toàn cuộc họp · Thành phần hiện hành (gồm khách ngoài)
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <strong className="text-xl tabular-nums">
              {bc.coMat}/{bc.tongMoi}
            </strong>
            <span className="text-sm">
              {tyLeHop(bc) != null ? tyLeHop(bc) + '%' : 'Chưa có mẫu số'}
            </span>
          </div>
          {bc.tongMoi > 0 && (
            <progress
              className="mt-2 h-2 w-full accent-teal-600"
              aria-label="Tỷ lệ toàn cuộc họp"
              value={bc.coMat}
              max={bc.tongMoi}
            />
          )}
        </div>
        {yc && (
          <div className="rounded-lg border border-slate-200 p-3 phong-toi:border-phong-vien">
            <p className="text-xs font-medium text-slate-500 phong-toi:text-phong-chu-phu">
              Thành phần tính điều kiện · Không gồm người nắm thông tin
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <strong className="text-xl tabular-nums">
                {yc.coMat}/{yc.tong}
              </strong>
              <span className="text-sm">
                {yc.tyLe != null ? yc.tyLe + '%' : '—'} · Ngưỡng {yc.nguong}%
              </span>
            </div>
            {yc.tong > 0 && (
              <progress
                className="mt-2 h-2 w-full accent-teal-600"
                aria-label="Tỷ lệ thành phần tính điều kiện"
                value={yc.coMat}
                max={yc.tong}
              />
            )}
          </div>
        )}
      </div>
      {bc.datTyLe === false && (
        <p
          role="alert"
          className="mt-2 rounded bg-amber-50 p-2 text-sm font-semibold text-amber-900 phong-toi:bg-phong-nhan-vang phong-toi:text-phong-vang"
        >
          Dưới ngưỡng tham dự.{' '}
          {yc && yc.canThem > 0
            ? 'Cần thêm ' + yc.canThem + ' người thuộc thành phần tính điều kiện có mặt. '
            : ''}
          Chủ trì theo dõi và quyết định xử lý.
        </p>
      )}
      {mo && (
        <div className="mt-3 grid gap-4 border-t border-slate-200 pt-3 text-xs md:grid-cols-2 phong-toi:border-phong-vien">
          <NhatKyThamDuNoiBo
            danhSach={danhSach}
            cuocHopId={cuocHopId}
            token={token}
            phienDongBo={phienDongBo}
            lanTai={lanTai}
          />
          <div>
            <strong>Lịch sử giảm tỷ lệ thành phần tính điều kiện</strong>
            <ol className="mt-1 max-h-60 space-y-1 overflow-auto">
              {[...giam].reverse().map((m, i) => (
                <li key={i} className="py-1">
                  {dinhDangNgayGio(m.thoiDiem)} · {m.coMatTruoc}/{m.tongMoiTruoc} → {m.coMat}/
                  {m.tongMoi} · Ngưỡng {m.nguong}%
                </li>
              ))}
            </ol>
            {!giam.length && <p>Chưa ghi nhận lần giảm nào.</p>}
          </div>
        </div>
      )}
    </section>
  )
}

export function TrinhChieu({ hop, bc, dong }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    const thoat = () => {
      if (!document.fullscreenElement) el.close()
    }
    document.addEventListener('fullscreenchange', thoat)
    // Dialog vẫn phủ màn hình khi trình duyệt từ chối Fullscreen API.
    document.documentElement.requestFullscreen?.().catch(() => {})
    return () => {
      document.removeEventListener('fullscreenchange', thoat)
      if (document.fullscreenElement === document.documentElement)
        document.exitFullscreen().catch(() => {})
    }
  }, [])
  return createPortal(
    <dialog
      ref={ref}
      onClose={dong}
      className="em-presentation fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-auto"
      aria-label="Trình chiếu cuộc họp"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 text-xl">
        <ThoiLuong batDau={hop.thoiGianBatDau} />
        {tyLeHop(bc) != null && (
          <span>
            Tham dự {bc.coMat}/{bc.tongMoi} · {tyLeHop(bc)}%
          </span>
        )}
        {duLieuTyLeYeuCau(bc) && (
          <span>
            Điều kiện {bc.coMatTinhTyLe}/{bc.tongTinhTyLe} · Ngưỡng {bc.tyLeToiThieu}%
          </span>
        )}
        <button
          type="button"
          className="rounded border px-4 py-2 text-sm"
          onClick={() => ref.current.close()}
        >
          Thoát trình chiếu
        </button>
      </div>
      <h1>{hop.tieuDe}</h1>
      <section>
        <h2>Nội dung dự kiến</h2>
        <p>{hop.noiDungDuKien || 'Chưa có nội dung dự kiến.'}</p>
      </section>
    </dialog>,
    document.body,
  )
}
