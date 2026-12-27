export function XacNhanBatDau({
  daDuDieuKien,
  dangTai,
  baoCao,
  tyLe,
  dieuKienKhoa,
  kiemTraThamDu,
  canXacNhan,
  lyDo,
  setLyDo,
  biKhoa,
  duocTiepTuc,
  onBatDau,
  setLanTai,
  dangBatDau,
  nhanBatDau,
  onMoLich,
  onCapNhatPhanCong,
  maChuaDat,
  onMoHuy,
}) {
  return (
    <aside className="em-readiness-summary">
      <h3>Tổng hợp điều kiện</h3>
      <strong className="em-readiness-ring" data-ready={daDuDieuKien && !dangTai}>
        {baoCao.coMatTinhTyLe}/{baoCao.tongTinhTyLe}
      </strong>
      <p>Có mặt trong diện tính tỷ lệ · {tyLe.hienThi}%</p>
      {dieuKienKhoa.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-semibold">
            Điều kiện bắt buộc · {dieuKienKhoa.filter((m) => m.dat).length}/{dieuKienKhoa.length}
          </h4>
          <ul className="space-y-2 text-sm" aria-label="Điều kiện bắt buộc">
            {dieuKienKhoa.map((m) => (
              <li key={m.ma} className="flex items-start gap-2">
                <span
                  className={m.dat ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}
                  aria-label={m.dat ? 'Đạt' : 'Chưa đạt'}
                >
                  {m.dat ? '✓' : '✕'}
                </span>
                <span>
                  {m.ten}
                  {!m.dat && <span className="block text-xs text-rose-800">{m.chiTiet}</span>}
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
  )
}
