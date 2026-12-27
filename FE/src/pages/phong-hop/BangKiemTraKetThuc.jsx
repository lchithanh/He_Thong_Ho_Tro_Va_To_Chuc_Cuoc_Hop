import { useEffect, useState } from 'react'
import { coTheXacNhanKetThuc, thongKePhienKetThuc } from '../tham-du/ketThucCuocHop.js'

const nutPhu =
  'rounded-lg border border-slate-200 phong-toi:border-phong-vien px-3 py-2 text-sm font-semibold disabled:opacity-50'
export default function BangKiemTraKetThuc({
  baoCao,
  loi,
  dangXuLy,
  ghiChuChuaLuu,
  laChuTri,
  onMoPhien,
  onMoSoThuKy,
  onTaiLai,
  onDong,
  onXacNhan,
}) {
  const [daDoiChieu, setDaDoiChieu] = useState(false)
  const phien = baoCao?.phienCanDong ?? []
  const thongKe = thongKePhienKetThuc(phien)
  const hs = baoCao?.hoSoBanGiao
  const dauVet = JSON.stringify(baoCao ?? null)
  useEffect(() => setDaDoiChieu(false), [dauVet, ghiChuChuaLuu])
  const duoc = coTheXacNhanKetThuc({ baoCao, daDoiChieu, dangXuLy, loi, ghiChuChuaLuu })
  return (
    <section
      aria-label="Kiểm tra kết thúc cuộc họp"
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 text-sm phong-toi:border-phong-vien phong-toi:bg-phong-mat"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold">Kết thúc &amp; bàn giao hồ sơ</h3>
          <p className="text-xs text-slate-600 phong-toi:text-phong-chu-phu">
            Kiểm tra dữ liệu trước khi chuyển sang soạn biên bản và kết luận.
          </p>
        </div>
        <button type="button" className={nutPhu} disabled={dangXuLy} onClick={onTaiLai}>
          Kiểm tra lại
        </button>
      </div>
      {!baoCao && !loi && <p role="status">Đang kiểm tra trạng thái cuộc họp…</p>}
      {loi && (
        <p
          role="alert"
          className="rounded-lg bg-rose-50 p-3 text-rose-800 phong-toi:bg-phong-nhan-do phong-toi:text-phong-do"
        >
          {loi}
        </p>
      )}
      {baoCao && (
        <>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {[
              [
                'Tham dự hiện tại',
                baoCao.coMat + ' / ' + baoCao.tongMoi,
                'Theo danh sách tham dự hiện hành',
              ],
              [
                'Biểu quyết',
                baoCao.soBieuQuyetDaDong + ' đã đóng',
                thongKe.bieuQuyet + ' đang mở · ' + baoCao.soBieuQuyetNhap + ' nháp',
              ],
              [
                'Bầu chọn',
                hs ? hs.soVongBauDaChot + ' lượt đã chốt' : '—',
                thongKe.bauChon + ' lượt cần xử lý · ' + thongKe.deCu + ' đề cử',
              ],
              [
                'Nghị quyết',
                hs ? hs.soNghiQuyetThongQua + ' thông qua' : '—',
                hs ? hs.soNghiQuyetChuaXuLy + ' chưa xử lý xong' : 'Chưa có số liệu',
              ],
              ['Ghi chú thư ký', hs ? hs.soGhiChu + ' đã lưu' : '—', 'Bàn giao nguyên trạng'],
              [
                'Nháp AI',
                hs?.coNhapAI ? 'Đã có bản lưu' : hs ? 'Chưa có bản lưu' : '—',
                'Không bắt buộc · kiểm tra lại khi lập biên bản',
              ],
            ].map(([ten, giaTri, moTa]) => (
              <div
                key={ten}
                className="rounded-lg border border-slate-200 p-3 phong-toi:border-phong-vien"
              >
                <p className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">{ten}</p>
                <p className="mt-1 font-bold">{giaTri}</p>
                <p className="mt-1 text-xs text-slate-500 phong-toi:text-phong-chu-phu">{moTa}</p>
              </div>
            ))}
          </div>
          {phien.length > 0 && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 phong-toi:bg-phong-nhan-do phong-toi:border-phong-vien-do">
              <h4 className="font-bold text-rose-800 phong-toi:text-phong-do">
                Cần xử lý {phien.length} lượt trước khi kết thúc
              </h4>
              <ul className="mt-2 space-y-2">
                {phien.map((p) => (
                  <li
                    key={p.loai + '-' + p.id}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-100 py-2 phong-toi:border-phong-vien"
                  >
                    <div>
                      <strong>{p.ten}</strong>
                      <p className="text-xs">
                        {p.hanhDong || 'Xử lý phiên'} · {p.quyenDong}
                      </p>
                    </div>
                    {laChuTri && onMoPhien && (
                      <button
                        type="button"
                        className={nutPhu}
                        disabled={dangXuLy}
                        onClick={() => onMoPhien(p)}
                      >
                        Mở phiên
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              {!laChuTri && (
                <p className="mt-2 text-xs">Thư ký cần đề nghị chủ trì xử lý các lượt này.</p>
              )}
            </div>
          )}
          {baoCao.canhBao?.length > 0 && (
            <ul className="list-disc space-y-1 rounded-lg bg-amber-50 p-3 ps-7 text-xs text-amber-900 phong-toi:bg-phong-nhan-vang phong-toi:text-phong-vang">
              {baoCao.canhBao.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )}
        </>
      )}
      {ghiChuChuaLuu && (
        <div
          role="alert"
          className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900 phong-toi:bg-phong-nhan-vang phong-toi:text-phong-vang"
        >
          Sổ thư ký trên phiên này còn nội dung chưa lưu hoặc đang chỉnh sửa. Hãy lưu hoặc hủy thao
          tác trước khi kết thúc.
          {onMoSoThuKy && (
            <button type="button" className="ml-2 font-semibold underline" onClick={onMoSoThuKy}>
              Mở sổ thư ký
            </button>
          )}
        </div>
      )}
      {baoCao?.duocKetThuc && !phien.length && (
        <label className="flex gap-2 items-start">
          <input
            type="checkbox"
            className="mt-1"
            checked={daDoiChieu}
            disabled={dangXuLy}
            onChange={(e) => setDaDoiChieu(e.target.checked)}
          />{' '}
          Tôi đã đối chiếu nội dung và xác nhận chuyển sang xử lý hồ sơ sau họp.
        </label>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className={nutPhu} disabled={dangXuLy} onClick={onDong}>
          Tiếp tục họp
        </button>
        <button
          type="button"
          className="rounded-lg bg-rose-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          disabled={!duoc}
          onClick={onXacNhan}
        >
          {dangXuLy ? 'Đang kết thúc…' : 'Xác nhận kết thúc'}
        </button>
      </div>
    </section>
  )
}
