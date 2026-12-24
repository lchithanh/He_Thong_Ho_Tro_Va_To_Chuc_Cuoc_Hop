import { useEffect, useState } from 'react'
import { layDieuKienBatDau, diemDanhKhachCuocHop } from '../../api/cuocHopApi.js'
import { diemDanhThanhVienCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { coTheBatDau, laDieuKienBatBuoc, tongHopTyLe } from '../thuky/dieuKienToChuc.js'

export default function DieuKienBatDau({
  cuocHopId,
  token,
  dangBatDau,
  onBatDau,
  onMoLich,
  onMoLoiMoi,
  onCapNhatPhanCong,
  onMoHuy,
}) {
  const phienDongBo = useDongBoDuLieu()
  const [baoCao, setBaoCao] = useState(null)
  const [lyDo, setLyDo] = useState('')
  const [loi, setLoi] = useState('')
  const [daTai, setDaTai] = useState(null)
  const [dangLuu, setDangLuu] = useState(false)
  const [lanTai, setLanTai] = useState(0)
  const dangTai = daTai?.phien !== phienDongBo || daTai?.lan !== lanTai || daTai?.token !== token
  useEffect(() => {
    const controller = new AbortController()
    layDieuKienBatDau(cuocHopId, token, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setBaoCao(data)
          setLoi('')
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted) {
          setBaoCao(null)
          setLoi(e.message)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setDaTai({ phien: phienDongBo, lan: lanTai, token })
      })
    return () => controller.abort()
  }, [cuocHopId, token, phienDongBo, lanTai])

  useEffect(() => {
    if (!baoCao) return
    const conLai = [baoCao.moDiemDanhLuc, baoCao.batDauDuKien, baoCao.ketThucDuKien]
      .filter(Boolean)
      .map((moc) => new Date(moc).getTime() - Date.now())
      .filter((ms) => ms > 0)
      .sort((a, b) => a - b)[0]
    if (conLai === undefined) return
    if (conLai <= 0) return
    const timer = setTimeout(() => setLanTai((x) => x + 1), Math.min(conLai + 1000, 2147483647))
    return () => clearTimeout(timer)
  }, [baoCao])

  async function diemDanh(muc, coMat) {
    if (dangLuu || dangTai || dangBatDau) return
    setDangLuu(true)
    setLoi('')
    try {
      if (muc.khachNgoai) await diemDanhKhachCuocHop(cuocHopId, muc.id, coMat, token)
      else await diemDanhThanhVienCuocHop(cuocHopId, muc.id, coMat, token)
      setLanTai((x) => x + 1)
    } catch (e) {
      setLoi(e.message)
    } finally {
      setDangLuu(false)
    }
  }

  const duocTiepTuc = coTheBatDau(baoCao, lyDo)
  const daDuDieuKien = coTheBatDau(baoCao)
  const tyLe = baoCao ? tongHopTyLe(baoCao) : null
  const maChuaDat = new Set((baoCao?.dieuKien ?? []).filter((m) => !m.dat).map((m) => m.ma))
  const biKhoa = dangLuu || dangTai || dangBatDau
  const dieuKienKhoa = (baoCao?.dieuKien ?? []).filter(laDieuKienBatBuoc)
  const kiemTraThamDu = (baoCao?.dieuKien ?? []).filter((m) => !laDieuKienBatBuoc(m))
  const canXacNhan = kiemTraThamDu.filter((m) => !m.dat)
  const nhanBatDau = baoCao?.duocNgoaiLe
    ? baoCao.cheDoDemo
      ? 'Bắt đầu demo với lý do'
      : 'Bắt đầu với lý do'
    : baoCao?.batDauSom
      ? 'Bắt đầu cuộc họp sớm'
      : 'Bắt đầu cuộc họp'
  return (
    <section
      className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
      aria-label="Điều kiện bắt đầu cuộc họp"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">Kiểm tra trước khi bắt đầu</h2>
          <p className="mt-1 text-sm text-slate-600">
            Có thể bắt đầu từ 30 phút trước giờ họp. Các cảnh báo tham dự cần người có thẩm quyền
            xác nhận; người nắm thông tin, khách thường và khách dự thính không tính vào tỷ lệ.
          </p>
        </div>
        <button
          type="button"
          disabled={dangLuu || dangTai || dangBatDau}
          onClick={() => setLanTai((x) => x + 1)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
        >
          {dangTai ? 'Đang kiểm tra…' : 'Kiểm tra lại'}
        </button>
      </div>
      {loi && (
        <p role="alert" className="rounded-lg bg-rose-50 p-2 text-sm text-rose-800">
          {loi}
        </p>
      )}
      {!baoCao && !loi && (
        <p role="status" className="text-sm text-slate-500">
          Đang kiểm tra điều kiện…
        </p>
      )}
      {baoCao && (
        <>
          {baoCao.cheDoDemo && (
            <p
              role="status"
              className="rounded-lg border border-violet-200 bg-violet-50 p-3 text-sm font-medium text-violet-900"
            >
              Chế độ demo đang bật trên máy chủ. Chủ trì hoặc thư ký được bắt đầu sớm/thiếu điểm
              danh với lý do; vẫn kiểm tra quyền, kế hoạch và lịch. Các thao tác lưu dữ liệu thật.
            </p>
          )}
          <div className="em-readiness">
            <div className="em-readiness-list">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-semibold">
                  {baoCao.coMat}/{baoCao.tongMoi} có mặt · Tính tỷ lệ: {tyLe.coMat}/{tyLe.tong} (
                  {tyLe.hienThi}%) · Yêu cầu {baoCao.tyLeToiThieu}%
                </span>
                {baoCao.moDiemDanhLuc && (
                  <span className="text-slate-500">
                    · Mở điểm danh từ {new Date(baoCao.moDiemDanhLuc).toLocaleString('vi-VN')}
                  </span>
                )}
              </div>
              {baoCao.thieuBatBuoc?.length > 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                  <p className="font-semibold">
                    Còn {baoCao.thieuBatBuoc.length} người bắt buộc chưa có mặt
                  </p>
                  <ul className="mt-2 space-y-1">
                    {baoCao.thieuBatBuoc.map((m) => (
                      <li key={m.id}>
                        {m.hoTen} ·{' '}
                        {{
                          CHUA_MOI: 'Chưa gửi lời mời',
                          DA_HUY: 'Đã thu hồi — cần mời lại',
                          TU_CHOI: 'Từ chối / xin vắng',
                          CHO_PHAN_HOI: 'Chưa phản hồi',
                        }[m.trangThaiMoi] || 'Chưa xác nhận có mặt'}
                      </li>
                    ))}
                  </ul>
                  {onMoLoiMoi && (
                    <button
                      type="button"
                      disabled={biKhoa}
                      onClick={onMoLoiMoi}
                      className="mt-2 text-sm font-semibold underline"
                    >
                      Xử lý lời mời và thành viên
                    </button>
                  )}
                </div>
              )}
              <div className="grid gap-2 sm:grid-cols-2">
                {baoCao.danhSachThamDu.map((muc) => (
                  <div
                    key={`${muc.khachNgoai}-${muc.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3"
                  >
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        {muc.vaiTro} ·{' '}
                        {{
                          TU_CHOI: 'Từ chối',
                          DA_XAC_NHAN: 'Đã nhận lời',
                          DONG_Y: 'Đã nhận lời',
                          CHO_PHAN_HOI: 'Chưa phản hồi',
                          PHAN_CONG: 'Được phân công',
                        }[muc.trangThaiMoi] || muc.trangThaiMoi}
                      </p>
                      <p className="font-semibold">{muc.hoTen || 'Chưa phân công'}</p>
                      {muc.loaiThamDu && muc.trangThaiMoi !== 'PHAN_CONG' && (
                        <p className="text-xs text-slate-600">
                          {
                            {
                              THONG_THUONG: 'Khách thường · không tính tỷ lệ',
                              DU_THINH: 'Dự thính · không tính tỷ lệ',
                              BAT_BUOC: 'Bắt buộc tham dự',
                              NAM_THONG_TIN: 'Nắm thông tin · không tính tỷ lệ',
                              CHUA_PHAN_LOAI: 'Chưa phân loại · tính tỷ lệ',
                            }[muc.loaiThamDu]
                          }
                        </p>
                      )}
                      {muc.trangThaiMoi === 'TU_CHOI' && (
                        <p className="text-xs text-amber-700">
                          Cần xác nhận lại lời mời trước khi điểm danh.
                        </p>
                      )}
                      <span
                        className={
                          muc.daCoMat ? 'text-sm text-emerald-700' : 'text-sm text-amber-700'
                        }
                      >
                        {muc.daCoMat
                          ? 'Đã xác nhận có mặt'
                          : muc.hoatDong
                            ? 'Chưa xác nhận có mặt'
                            : 'Chưa có người hợp lệ'}
                      </span>
                    </div>
                    {baoCao.duocDiemDanh && muc.id != null && muc.hoatDong && muc.coTheDiemDanh && (
                      <button
                        type="button"
                        disabled={dangLuu || dangTai || dangBatDau}
                        onClick={() => diemDanh(muc, !muc.daCoMat)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold disabled:opacity-50"
                      >
                        {muc.daCoMat ? 'Ghi vắng mặt' : 'Xác nhận có mặt'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <aside className="em-readiness-summary">
              <h3>Tổng hợp điều kiện</h3>
              <strong className="em-readiness-ring" data-ready={daDuDieuKien && !dangTai}>
                {baoCao.coMatTinhTyLe}/{baoCao.tongTinhTyLe}
              </strong>
              <p>Có mặt trong diện tính tỷ lệ · {tyLe.hienThi}%</p>
              {dieuKienKhoa.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold">
                    Điều kiện bắt buộc · {dieuKienKhoa.filter((m) => m.dat).length}/
                    {dieuKienKhoa.length}
                  </h4>
                  <ul className="space-y-2 text-sm" aria-label="Điều kiện bắt buộc">
                    {dieuKienKhoa.map((m) => (
                      <li key={m.ma} className="flex items-start gap-2">
                        <span
                          className={
                            m.dat ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'
                          }
                          aria-label={m.dat ? 'Đạt' : 'Chưa đạt'}
                        >
                          {m.dat ? '✓' : '✕'}
                        </span>
                        <span>
                          {m.ten}
                          {!m.dat && (
                            <span className="block text-xs text-rose-800">{m.chiTiet}</span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {kiemTraThamDu.length > 0 && (
                <div className="space-y-2 border-t border-slate-200 pt-3">
                  <h4 className="text-sm font-semibold">Kiểm tra có thể xác nhận ngoại lệ</h4>
                  {canXacNhan.length > 0 ? (
                    <ul className="space-y-2 text-sm">
                      {canXacNhan.map((m) => (
                        <li key={m.ma} className="rounded-lg bg-amber-50 p-2 text-amber-900">
                          <span className="font-medium">{m.ten}</span>
                          <span className="block text-xs">{m.chiTiet}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-emerald-700">Đã đủ người và tỷ lệ tham dự.</p>
                  )}
                  <details className="text-xs text-slate-600">
                    <summary className="cursor-pointer">
                      Xem các kiểm tra đã đạt ({kiemTraThamDu.length - canXacNhan.length})
                    </summary>
                    <ul className="mt-1 space-y-1">
                      {kiemTraThamDu
                        .filter((m) => m.dat)
                        .map((m) => (
                          <li key={m.ma}>✓ {m.ten}</li>
                        ))}
                    </ul>
                  </details>
                </div>
              )}
              {!baoCao.dieuKien?.length && baoCao.canXuLy.length > 0 && (
                <ul
                  className="list-disc space-y-1 rounded-lg bg-amber-50 py-3 pl-7 pr-3 text-sm text-amber-900"
                  aria-live="polite"
                >
                  {baoCao.canXuLy.map((muc) => (
                    <li key={muc}>{muc}</li>
                  ))}
                </ul>
              )}
              {baoCao.canhBao?.some((muc) => !baoCao.dieuKien?.some((m) => m.chiTiet === muc)) && (
                <ul className="list-disc space-y-1 rounded-lg bg-amber-50 py-3 pl-7 pr-3 text-sm text-amber-900">
                  {baoCao.canhBao
                    .filter((muc) => !baoCao.dieuKien?.some((m) => m.chiTiet === muc))
                    .map((muc) => (
                      <li key={muc}>{muc}</li>
                    ))}
                </ul>
              )}
              {baoCao.duocNgoaiLe && (
                <div className="space-y-2">
                  <label className="block text-sm font-semibold">
                    Lý do bắt đầu khi còn cảnh báo *
                    <textarea
                      value={lyDo}
                      onChange={(e) => setLyDo(e.target.value)}
                      maxLength={baoCao.gioiHanLyDo ?? 1000}
                      rows={3}
                      placeholder="Nhập lý do để lưu vào hồ sơ cuộc họp"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2"
                      required
                    />
                  </label>
                  {baoCao.cheDoDemo && (
                    <button
                      type="button"
                      disabled={biKhoa}
                      onClick={() => setLyDo('Kiểm thử luồng tổ chức và điều hành cuộc họp.')}
                      className="rounded border border-violet-200 bg-white px-3 py-2 text-xs font-semibold text-violet-800"
                    >
                      Dùng lý do kiểm thử
                    </button>
                  )}
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p
                  role="status"
                  className={
                    daDuDieuKien && !dangTai
                      ? 'text-sm font-semibold text-emerald-700'
                      : 'text-sm font-semibold text-amber-800'
                  }
                >
                  {dangTai
                    ? 'Đang kiểm tra điều kiện…'
                    : daDuDieuKien
                      ? 'Đủ điều kiện bắt đầu.'
                      : baoCao.duocNgoaiLe && !baoCao.canXuLy.length
                        ? 'Có thể bắt đầu sau khi nhập lý do.'
                        : !baoCao.canXuLy.length
                          ? 'Cần chủ trì xác nhận ngoại lệ.'
                          : 'Cần xử lý điều kiện bắt buộc.'}
                </p>
                <button
                  type="button"
                  disabled={!duocTiepTuc || biKhoa}
                  onClick={async () => {
                    await onBatDau(baoCao.duocNgoaiLe ? lyDo.trim() : null)
                    setLanTai((x) => x + 1)
                  }}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {dangBatDau ? 'Đang bắt đầu…' : nhanBatDau}
                </button>
              </div>
              {!daDuDieuKien && (
                <div className="space-y-2 border-t border-slate-200 pt-3">
                  <p className="text-sm font-semibold">Phương án xử lý</p>
                  <p className="text-xs text-slate-600">
                    Có thể chờ người tham dự, kiểm tra lại hoặc xử lý theo thẩm quyền.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {onMoLich && (
                      <button
                        type="button"
                        disabled={biKhoa}
                        onClick={onMoLich}
                        className="rounded border bg-white px-3 py-2 text-sm font-medium"
                      >
                        Dời lịch / đổi phòng
                      </button>
                    )}
                    {onCapNhatPhanCong && ['PHAN_CONG'].some((ma) => maChuaDat.has(ma)) && (
                      <button
                        type="button"
                        disabled={biKhoa}
                        onClick={onCapNhatPhanCong}
                        className="rounded border bg-white px-3 py-2 text-sm font-medium"
                      >
                        Cập nhật người phụ trách
                      </button>
                    )}
                    {onMoHuy && (
                      <button
                        type="button"
                        disabled={biKhoa}
                        onClick={onMoHuy}
                        className="rounded border border-rose-200 bg-white px-3 py-2 text-sm font-medium text-rose-800"
                      >
                        Xử lý hủy cuộc họp
                      </button>
                    )}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </>
      )}
    </section>
  )
}
