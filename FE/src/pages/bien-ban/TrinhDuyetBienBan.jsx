export default function TrinhDuyetBienBan({
  xuLyTrinh,
  dangTrinh,
  LOP_TRUONG,
  kiemTraTruocTrinh,
  dangDoiChieu,
  baoCaoDoiChieu,
  loiTrinh,
  coTepChuaLuu,
  dangLuu,
}) {
  return (
    <form
      data-vb-muc="trinh"
      onSubmit={xuLyTrinh}
      className="space-y-3 border-t border-slate-200 phong-toi:border-phong-vien pt-4"
    >
      <label className="block text-sm font-medium">
        Ghi chú trình duyệt
        <textarea name="ghiChuTrinh" rows={2} disabled={dangTrinh} className={LOP_TRUONG} />
      </label>

      <section className="space-y-2 rounded-lg border p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong>Đối chiếu kết quả trước khi trình</strong>
          <button
            type="button"
            onClick={kiemTraTruocTrinh}
            disabled={dangDoiChieu || dangTrinh}
            className="rounded-lg border px-3 py-2 text-sm"
          >
            {dangDoiChieu ? 'Đang kiểm tra…' : 'Kiểm tra bản đã lưu'}
          </button>
        </div>
        <p className="text-sm text-slate-500">
          Kiểm tra mã nguồn, số phiếu, hình thức bỏ phiếu, nhãn trúng vòng và kết quả chung cuộc.
          Thông tin họp, điểm danh và diễn giải cần thư ký tự đối chiếu.
        </p>
        {baoCaoDoiChieu && (
          <>
            <p role="status" className="text-sm font-semibold">
              {baoCaoDoiChieu.duocTrinh
                ? 'Các khối kết quả đều khớp.'
                : 'Có mục cần sửa trước khi trình.'}
            </p>
            {baoCaoDoiChieu.cacMuc.length === 0 && (
              <p className="text-sm">Không có kết quả đã chốt cần đối chiếu.</p>
            )}
            {baoCaoDoiChieu.cacMuc.map((muc, i) => (
              <details key={muc.ma + '-' + i} className="rounded border p-2 text-sm">
                <summary className="cursor-pointer">
                  {muc.tieuDe} ·{' '}
                  {
                    {
                      KHOP: 'Khớp',
                      THIEU: 'Thiếu',
                      TRUNG: 'Trùng',
                      KHONG_KHOP: 'Không khớp',
                      NGUON_BAT_THUONG: 'Nguồn bất thường',
                      KHONG_CO_NGUON: 'Không có nguồn',
                      MA_NGUON_SAI: 'Sai mã nguồn',
                    }[muc.trangThai]
                  }
                </summary>
                <p className="mt-2 whitespace-pre-wrap">{muc.noiDungNguon}</p>
                {muc.canhBao.map((c) => (
                  <p key={c} className="text-amber-700">
                    {c}
                  </p>
                ))}
              </details>
            ))}
          </>
        )}
      </section>
      {loiTrinh && (
        <p role="alert" className="text-sm text-red-800 phong-toi:text-phong-do">
          {loiTrinh}
        </p>
      )}
      {coTepChuaLuu && (
        <p role="status" className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">
          Hãy tải tệp đã chọn lên trước khi trình biên bản.
        </p>
      )}

      <button
        type="submit"
        disabled={dangLuu || dangTrinh || dangDoiChieu || coTepChuaLuu}
        className="rounded-lg bg-emerald-800 phong-toi:bg-phong-nut px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {dangTrinh ? 'Đang trình…' : 'Trình duyệt biên bản'}
      </button>
    </form>
  )
}
