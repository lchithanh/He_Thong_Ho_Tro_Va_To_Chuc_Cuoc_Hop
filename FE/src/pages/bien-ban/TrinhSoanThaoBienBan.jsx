import SoanThaoVanBan from '../../components/SoanThaoVanBan.jsx'

export default function TrinhSoanThaoBienBan({
  boCucBB,
  bienBan,
  tieuDeCuocHop,
  cuocHopId,
  LOP_TRUONG,
  capNhatBanXemTruoc,
  dangSua,
}) {
  return (
    <section className="em-bb-editor" hidden={boCucBB === 'xem'}>
      {bienBan?.trangThai === 'BI_TRA_LAI' && bienBan.yKienPhanHoi && (
        <p className="rounded-lg bg-amber-50 phong-toi:bg-phong-nhan-vang p-3 text-sm text-amber-950 phong-toi:text-phong-vang">
          Lý do trả lại: {bienBan.yKienPhanHoi}
        </p>
      )}
      <label className="block text-sm font-medium">
        Tiêu đề biên bản
        <input
          name="tieuDe"
          defaultValue={
            bienBan?.tieuDe ?? `Biên bản cuộc họp: ${tieuDeCuocHop || cuocHopId}`.slice(0, 255)
          }
          maxLength={255}
          required
          className={LOP_TRUONG}
        />
      </label>

      <p className="text-xs text-slate-500">
        Đối chiếu dữ kiện và kết quả bỏ phiếu trước khi trình duyệt.
      </p>
      <SoanThaoVanBan
        nhan="Nội dung chính thức"
        name="noiDungChinhThuc"
        defaultValue={bienBan?.noiDungChinhThuc ?? ''}
        rows={24}
        required
        onDinhDang={capNhatBanXemTruoc}
      />

      {dangSua && (
        <label className="block text-sm font-medium">
          Ghi chú thay đổi
          <input name="ghiChuThayDoi" className={LOP_TRUONG} />
        </label>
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
    </section>
  )
}
