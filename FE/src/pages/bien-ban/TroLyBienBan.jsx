export default function TroLyBienBan({
  nhapTrongHop,
  dungNhapTrongHop,
  dangDungNhap,
  dangLuu,
  dangTrinh,
  dangTaoDuThaoAI,
  cheDoAI,
  setCheDoAI,
  setXacNhanGuiAI,
  taoLaiAI,
  setTaoLaiAI,
  xacNhanGuiAI,
  taoDuThaoAI,
  dangTongHopHeThong,
  tacVuBB,
  loiDuThaoAI,
  duThaoAI,
  phucHoiDuThaoAI,
  lichSuDuThaoAI,
  taiLichSuDuThaoAI,
  dangTaiLichSuAI,
}) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="font-semibold text-teal-900 phong-toi:text-phong-xanh">
          ✦ Trợ lý soạn thảo
        </h3>
        <p className="mt-1 text-xs text-slate-600 phong-toi:text-phong-chu-phu">
          AI tổng hợp thảo luận; hệ thống ghép dữ liệu điểm danh và bỏ phiếu.
        </p>
      </div>
      {nhapTrongHop && (
        <div className="space-y-2 rounded-lg border border-teal-300 p-3 text-sm">
          <strong>Nháp trong cuộc họp · Bản #{nhapTrongHop.tongHopId}</strong>
          {nhapTrongHop.canTongHopLai ? (
            <p className="text-xs text-amber-700">
              Nguồn ghi chú thay đổi hoặc chưa đầy đủ. Hãy tạo dự thảo mới bên dưới.
            </p>
          ) : (
            <p className="text-xs">
              Ghép ngay với điểm danh và kết quả bỏ phiếu cuối cùng, không gọi Gemini.
            </p>
          )}
          <details>
            <summary className="cursor-pointer text-xs">Xem nội dung nháp</summary>
            <p className="whitespace-pre-wrap max-h-60 overflow-auto text-xs">
              {nhapTrongHop.noiDung}
            </p>
          </details>
          <button
            type="button"
            onClick={dungNhapTrongHop}
            disabled={
              nhapTrongHop.canTongHopLai || dangDungNhap || dangLuu || dangTrinh || dangTaoDuThaoAI
            }
            className="rounded border px-3 py-2 text-xs font-semibold"
          >
            {dangDungNhap ? 'Đang ghép…' : 'Dùng nháp AI đã lưu'}
          </button>
        </div>
      )}
      <details className="em-document-tools">
        <summary>Tạo dự thảo AI mới</summary>
        <div className="mt-2 space-y-3">
          <fieldset disabled={dangTaoDuThaoAI || dangDungNhap} className="grid gap-2">
            <legend className="sr-only">Chế độ soạn thảo</legend>
            {[
              ['NHANH', 'Soạn thảo nhanh', 'Chỉ tổng hợp ghi chú; không gửi phiên âm.'],
              ['CHUYEN_SAU', 'Soạn thảo chuyên sâu', 'Tổng hợp cả ghi chú và phiên âm đã lưu.'],
            ].map(([ma, ten, moTa]) => (
              <label
                key={ma}
                className={
                  'flex cursor-pointer items-start gap-2 rounded-lg border p-3 ' +
                  (cheDoAI === ma
                    ? 'border-teal-600 bg-teal-50 phong-toi:bg-phong-mat'
                    : 'border-slate-200 phong-toi:border-phong-vien')
                }
              >
                <input
                  type="radio"
                  name="cheDoAI"
                  value={ma}
                  checked={cheDoAI === ma}
                  onChange={() => {
                    setCheDoAI(ma)
                    setXacNhanGuiAI(false)
                  }}
                />
                <span>
                  <strong className="block text-sm">{ten}</strong>
                  <span className="text-xs text-slate-600 phong-toi:text-phong-chu-phu">
                    {moTa}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={taoLaiAI}
              onChange={(e) => setTaoLaiAI(e.target.checked)}
              disabled={dangTaoDuThaoAI}
            />
            Tạo bản mới thay vì dùng lại dự thảo khi nguồn không đổi
          </label>
          <label className="flex items-start gap-2 text-xs">
            <input
              type="checkbox"
              checked={xacNhanGuiAI}
              onChange={(e) => setXacNhanGuiAI(e.target.checked)}
              disabled={dangTaoDuThaoAI}
            />
            <span>
              Tôi xác nhận có quyền và đồng ý gửi ghi chú
              {cheDoAI === 'CHUYEN_SAU' ? ' và phiên âm' : ''} đến nhà cung cấp AI. Điểm danh và kết
              quả bỏ phiếu được ghép tại hệ thống.
            </span>
          </label>
          <button
            type="button"
            onClick={(event) => taoDuThaoAI(event, false)}
            disabled={!xacNhanGuiAI || dangTaoDuThaoAI || dangDungNhap || dangLuu || dangTrinh}
            aria-busy={dangTaoDuThaoAI}
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {dangTaoDuThaoAI && !dangTongHopHeThong
              ? 'Đang chờ AI hoàn tất…'
              : 'Tạo dự thảo biên bản bằng AI'}
          </button>
        </div>
      </details>
      {dangTaoDuThaoAI && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-3 rounded-lg border border-teal-200 bg-white/80 p-3 text-sm text-teal-900 phong-toi:border-phong-vien phong-toi:bg-phong-mat phong-toi:text-phong-xanh"
        >
          <span
            aria-hidden="true"
            className="mt-0.5 inline-block h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-teal-700 border-t-transparent"
          />
          <span>
            <strong>
              Đang xử lý dự thảo (
              {dangTongHopHeThong
                ? 'dữ liệu hệ thống, không Gemini'
                : cheDoAI === 'NHANH'
                  ? 'nhanh'
                  : 'chuyên sâu'}
              ).
            </strong>
            <br />
            Bạn có thể tiếp tục soạn hoặc rời trang. Nội dung hiện tại không tự bị thay thế.
          </span>
        </div>
      )}
      {tacVuBB.job?.trangThai === 'CHO_XU_LY' && (
        <p role="status" className="text-xs">
          Đang xếp hàng chờ xử lý.
        </p>
      )}
      {tacVuBB.loiKetNoi && (
        <p role="status" className="text-xs text-amber-700">
          Chưa nhận được trạng thái mới: {tacVuBB.loiKetNoi}. Hệ thống sẽ kiểm tra lại.
        </p>
      )}
      {loiDuThaoAI && (
        <div
          role="alert"
          className="space-y-1 rounded-lg border border-rose-300 p-3 text-sm text-red-700"
        >
          <strong>Lỗi xử lý AI</strong>
          <p>{loiDuThaoAI}</p>
          <p className="text-xs">
            Nội dung đang soạn không bị thay đổi. Bạn có thể sử dụng dự thảo đã lưu hoặc tạo bản từ
            dữ liệu hệ thống.
          </p>
        </div>
      )}
      <div className="space-y-2 rounded-lg border p-3 text-sm">
        <strong>Soạn thảo không cần Gemini</strong>
        <p className="text-xs">
          Tập hợp ghi chú gốc, người phát biểu, kết luận đã ghi nhận, điểm danh và kết quả bỏ phiếu.
          Không gửi dữ liệu ra ngoài.
        </p>
        <button
          type="button"
          onClick={(event) => taoDuThaoAI(event, true)}
          disabled={dangTaoDuThaoAI || dangDungNhap || dangLuu || dangTrinh}
          className="rounded-lg border px-3 py-2 font-semibold disabled:opacity-50"
        >
          {dangTongHopHeThong ? 'Đang ghép dữ liệu…' : 'Tạo dự thảo từ dữ liệu hệ thống'}
        </button>
      </div>
      {duThaoAI && (
        <div
          role="status"
          className="space-y-2 rounded-lg border border-teal-200 p-3 text-sm phong-toi:border-phong-vien"
        >
          <p className="font-semibold text-teal-800 phong-toi:text-phong-xanh">
            {duThaoAI.cheDo === 'HE_THONG'
              ? 'Dự thảo hệ thống (không dùng Gemini)'
              : duThaoAI.taiSuDung
                ? 'Đã tìm thấy dự thảo phù hợp'
                : 'Đã hoàn thành dự thảo'}{' '}
            #{duThaoAI.ketQuaAiId}
          </p>
          <p className="text-xs">
            {duThaoAI.model} · {duThaoAI.nguon?.soGhiChu ?? 0} ghi chú ·{' '}
            {duThaoAI.nguon?.soPhienAm ?? 0} phiên âm · {duThaoAI.nguon?.soKetQuaBQBC ?? 0} kết quả
            BQ/BC. Chưa thay đổi nội dung biên bản.
          </p>
          {duThaoAI.canhBao && (
            <p role="alert" className="rounded border border-amber-300 p-2 text-xs text-amber-700">
              {duThaoAI.canhBao}
            </p>
          )}
          <button
            type="button"
            onClick={(e) => phucHoiDuThaoAI(duThaoAI, e)}
            disabled={dangLuu || dangTrinh}
            className="rounded border px-3 py-2 text-xs font-semibold"
          >
            Dùng dự thảo này
          </button>
        </div>
      )}
      <details className="text-sm">
        <summary
          className="cursor-pointer font-semibold"
          onClick={() => {
            if (!lichSuDuThaoAI.length) taiLichSuDuThaoAI()
          }}
        >
          Lịch sử dự thảo AI
        </summary>
        <div className="mt-2 space-y-2">
          <button
            type="button"
            onClick={taiLichSuDuThaoAI}
            disabled={dangTaiLichSuAI}
            className="rounded-lg border px-3 py-1.5 text-xs"
          >
            {dangTaiLichSuAI ? 'Đang tải…' : 'Tải lịch sử dự thảo'}
          </button>
          {lichSuDuThaoAI.map((muc) => (
            <div
              key={muc.ketQuaAiId}
              className="flex flex-wrap items-center gap-2 rounded border p-2"
            >
              <span className="min-w-0 flex-1 text-xs">
                Dự thảo #{muc.ketQuaAiId} ·{' '}
                {muc.cheDo === 'HE_THONG'
                  ? 'Hệ thống · không Gemini'
                  : muc.cheDo === 'NHANH'
                    ? 'Nhanh'
                    : muc.cheDo === 'CHUYEN_SAU'
                      ? 'Chuyên sâu'
                      : 'Bản cũ'}{' '}
                · {muc.nguon?.soGhiChu ?? 0} ghi chú · {muc.nguon?.soPhienAm ?? 0} phiên âm
              </span>
              {muc.canhBao && <p className="basis-full text-xs text-amber-700">{muc.canhBao}</p>}
              <button
                type="button"
                onClick={(e) => phucHoiDuThaoAI(muc, e)}
                disabled={dangLuu || dangTrinh}
                className="rounded border px-2 py-1 text-xs"
              >
                Dùng bản này
              </button>
            </div>
          ))}
          {!dangTaiLichSuAI && lichSuDuThaoAI.length === 0 && (
            <p className="text-xs text-slate-500">Chưa có dự thảo AI được lưu.</p>
          )}
        </div>
      </details>
    </section>
  )
}
