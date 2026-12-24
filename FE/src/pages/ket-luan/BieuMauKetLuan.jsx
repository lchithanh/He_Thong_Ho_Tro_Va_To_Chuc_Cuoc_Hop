import TroLyVanBan from '../../components/TroLyVanBan.jsx'
import SoanThaoVanBan from '../../components/SoanThaoVanBan.jsx'

export default function BieuMauKetLuan({
  cuocHopId,
  lanBieuMau,
  xuLyLuu,
  capNhatBanXemTruoc,
  coSua,
  ketLuan,
  banGoc,
  setBanNhapXemTruoc,
  setLanBieuMau,
  setLoiLuu,
  tieuDeCuocHop,
  LOP_TRUONG,
  oNoiDung,
  banNhapXemTruoc,
  token,
  dangLuu,
  dungBanGoiY,
  loiLuu,
  nutDangLuu,
  coTepChuaLuu,
}) {
  return (
    <form
      key={cuocHopId + '-' + lanBieuMau}
      data-vb-muc="noi-dung"
      onSubmit={xuLyLuu}
      onChange={(event) => capNhatBanXemTruoc(event.currentTarget)}
      className="space-y-4"
    >
      {coSua.current &&
        (ketLuan?.tieuDe !== banGoc.current?.tieuDe ||
          ketLuan?.noiDung !== banGoc.current?.noiDung) && (
          <div
            role="alert"
            className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
          >
            Bản lưu trên máy chủ đã thay đổi. Nội dung đang soạn được giữ lại, máy chủ sẽ từ chối
            ghi đè bản mới.
            <button
              type="button"
              className="ml-2 underline font-semibold"
              onClick={() => {
                if (window.confirm('Bỏ nội dung chưa lưu và tải bản mới?')) {
                  coSua.current = false
                  banGoc.current = ketLuan
                  setBanNhapXemTruoc(null)
                  setLanBieuMau((n) => n + 1)
                  setLoiLuu('')
                }
              }}
            >
              Tải bản mới
            </button>
          </div>
        )}
      {ketLuan?.trangThai === 'BI_TRA_LAI' && ketLuan.ghiChuPhanHoi && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
          Lý do trả lại: {ketLuan.ghiChuPhanHoi}
        </p>
      )}
      <label className="block text-sm font-medium">
        Tiêu đề kết luận
        <input
          name="tieuDe"
          key={`tieu-de-${ketLuan?.ketLuanId || 'moi'}`}
          defaultValue={
            ketLuan?.tieuDe ?? `Kết luận cuộc họp: ${tieuDeCuocHop || cuocHopId}`.slice(0, 255)
          }
          maxLength={255}
          required
          className={LOP_TRUONG}
        />
      </label>

      <SoanThaoVanBan
        key={ketLuan?.ketLuanId ?? 'moi'}
        nhan="Nội dung kết luận"
        oNhap={oNoiDung}
        name="noiDung"
        defaultValue={ketLuan?.noiDung ?? ''}
        rows={24}
        onDinhDang={capNhatBanXemTruoc}
      />

      <details data-vb-muc="tro-ly" className="em-document-tools">
        <summary>Trợ lý soạn thảo · Tổng hợp nguồn và AI tùy chọn</summary>
        <TroLyVanBan
          noiDungDangSoan={banNhapXemTruoc?.noiDung ?? ketLuan?.noiDung}
          cuocHopId={cuocHopId}
          token={token}
          loai="ket-luan"
          disabled={dangLuu}
          nhanChen="Dùng làm nội dung kết luận"
          onChen={dungBanGoiY}
        />
      </details>
      {loiLuu && (
        <p role="alert" className="text-sm text-red-800">
          {loiLuu}
        </p>
      )}

      <details className="em-document-tools">
        <summary>Ghi chú trình duyệt (không bắt buộc)</summary>
        <textarea
          name="ghiChuTrinh"
          aria-label="Ghi chú trình duyệt"
          rows={2}
          className={LOP_TRUONG}
        />
      </details>

      <div className="em-drafting-save" data-vb-muc="trinh">
        <span className="em-document-action-hint">
          Lưu nháp để bổ sung, hoặc lưu và trình duyệt sau khi đối chiếu nguồn.
        </span>
        <button
          type="submit"
          value="luu"
          aria-busy={nutDangLuu === 'luu'}
          disabled={dangLuu || coTepChuaLuu}
          className="border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-60"
        >
          {nutDangLuu === 'luu' ? 'Đang lưu…' : ketLuan ? 'Lưu chỉnh sửa' : 'Lưu nháp kết luận'}
        </button>
        <button
          type="submit"
          value="trinh"
          aria-busy={nutDangLuu === 'trinh'}
          disabled={dangLuu || coTepChuaLuu}
          className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {nutDangLuu === 'trinh' ? 'Đang lưu và trình…' : 'Lưu và trình duyệt'}
        </button>
        {coTepChuaLuu && (
          <p role="status" className="text-xs">
            Tải tệp đã chọn lên hoặc bỏ chọn trước khi lưu và trình.
          </p>
        )}
      </div>
    </form>
  )
}
