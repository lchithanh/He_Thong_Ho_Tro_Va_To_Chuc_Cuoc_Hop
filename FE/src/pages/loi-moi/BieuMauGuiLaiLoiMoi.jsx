import TepThuMoiFields from './TruongTepThuMoi.jsx'

export default function BieuMauGuiLaiLoiMoi({
  guiLaiLoiMoi,
  nguoiGuiLai,
  loaiMoiLai,
  setLoaiMoiLai,
  NhanLoai,
  thongTinCuocHop,
  dangGuiLai,
  giayMoiCho,
  setNguoiGuiLai,
}) {
  return (
    <form
      onSubmit={guiLaiLoiMoi}
      key={nguoiGuiLai.nguoiDungId}
      className="mb-3 space-y-3 rounded-xl border border-blue-200 bg-blue-50 p-3"
    >
      <h4 className="text-sm font-semibold">
        {['DA_HUY', 'TU_CHOI'].includes(nguoiGuiLai.trangThaiMoi) ? 'Mời lại' : 'Gửi lại email cho'}{' '}
        {nguoiGuiLai.hoTen}
      </h4>
      {['DA_HUY', 'TU_CHOI'].includes(nguoiGuiLai.trangThaiMoi) && (
        <div className="space-y-2 text-sm">
          <p>Lời mời sẽ trở về Chờ phản hồi. Người nhận phải xác nhận lại.</p>
          {nguoiGuiLai.loaiThamDu === 'CHUA_PHAN_LOAI' || !nguoiGuiLai.loaiThamDu ? (
            <label>
              Loại tham dự{' '}
              <select
                className="rounded border border-slate-200 bg-white p-2"
                value={loaiMoiLai}
                onChange={(e) => setLoaiMoiLai(e.target.value)}
              >
                <option value="NAM_THONG_TIN">Nắm thông tin</option>
                <option value="BAT_BUOC">Bắt buộc tham dự</option>
              </select>
            </label>
          ) : (
            <NhanLoai loai={nguoiGuiLai.loaiThamDu} />
          )}
        </div>
      )}

      <TepThuMoiFields
        thongTinCuocHop={thongTinCuocHop}
        disabled={dangGuiLai !== null}
        layThongTin={() => giayMoiCho([nguoiGuiLai])}
      />
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={dangGuiLai !== null}
          className="rounded-lg bg-blue-800 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {dangGuiLai !== null
            ? 'Đang yêu cầu…'
            : ['DA_HUY', 'TU_CHOI'].includes(nguoiGuiLai.trangThaiMoi)
              ? 'Xác nhận mời lại'
              : 'Gửi lại email'}
        </button>
        <button
          type="button"
          disabled={dangGuiLai !== null}
          onClick={() => setNguoiGuiLai(null)}
          className="text-sm font-semibold text-slate-700"
        >
          Hủy
        </button>
      </div>
    </form>
  )
}
