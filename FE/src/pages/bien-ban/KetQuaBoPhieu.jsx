export default function KetQuaBoPhieu({
  taiGoiY,
  dangTaiGoiY,
  dangLuu,
  goiY,
  loiGoiY,
  chenTatCaKetQua,
  chenGoiY,
}) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold">Kết quả bỏ phiếu</h3>
          <p className="text-sm text-slate-500">Chỉ nguồn đã chốt hoặc đã đóng.</p>
        </div>
        <button
          type="button"
          onClick={taiGoiY}
          disabled={dangTaiGoiY || dangLuu}
          className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-60"
        >
          {dangTaiGoiY
            ? 'Đang đối chiếu…'
            : goiY === null
              ? 'Xem gợi ý kết quả'
              : 'Tải lại kết quả'}
        </button>
      </div>
      {loiGoiY && (
        <p role="status" className="text-sm text-amber-700">
          {loiGoiY}
        </p>
      )}
      {goiY?.length === 0 && <p className="text-sm">Chưa có kết quả đủ điều kiện tổng hợp.</p>}
      {goiY?.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm">
          <span>
            {goiY.length} khối kết quả · {goiY.filter((m) => m.batThuong).length} nguồn cần kiểm tra
          </span>
          <button
            type="button"
            disabled={dangLuu || dangTaiGoiY || !goiY.some((m) => !m.batThuong)}
            onClick={chenTatCaKetQua}
            className="rounded-lg border px-3 py-2 font-semibold disabled:opacity-50"
          >
            Chèn tất cả kết quả còn thiếu
          </button>
        </div>
      )}
      {goiY?.map((muc) => (
        <div key={muc.ma} className="space-y-2 rounded-lg border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong>
              {muc.loai === 'BAU_CHON' ? 'Bầu chọn' : 'Biểu quyết'} · {muc.tieuDe}
            </strong>
            <button
              type="button"
              disabled={dangLuu || muc.batThuong}
              onClick={(event) => chenGoiY(event, muc)}
              className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-50"
            >
              Đưa vào biên bản
            </button>
          </div>
          <details className="em-bb-result-detail">
            <summary className="cursor-pointer text-xs font-semibold">Xem chi tiết kết quả</summary>
            <p className="mt-2 whitespace-pre-wrap text-sm">{muc.noiDung}</p>
          </details>
          {muc.canhBao.map((c) => (
            <p key={c} className="text-sm text-amber-700">
              {c}
            </p>
          ))}
        </div>
      ))}
    </section>
  )
}
