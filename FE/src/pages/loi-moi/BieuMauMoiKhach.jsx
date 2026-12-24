import TepThuMoiFields from './TruongTepThuMoi.jsx'

export default function BieuMauMoiKhach({
  formMoi,
  guiThuMoi,
  dangGui,
  danhSach,
  O_NHAP,
  trucTuyen,
  layThongTin,
  thongTinCuocHop,
}) {
  return (
    <form ref={formMoi} className="space-y-3 border-t border-slate-100 pt-3" onSubmit={guiThuMoi}>
      <fieldset disabled={dangGui || danhSach === null} className="space-y-3">
        <label className="block text-sm font-medium">
          Họ và tên
          <input className={O_NHAP} name="hoTen" maxLength={150} required />
        </label>
        <label className="block text-sm font-medium">
          Email
          <input className={O_NHAP} name="email" type="email" maxLength={190} required />
        </label>
        <label className="block text-sm font-medium">
          Đơn vị công tác hiện tại
          <input className={O_NHAP} name="donViCongTac" maxLength={200} />
        </label>
        <label className="block text-sm font-medium">
          Chức vụ
          <input className={O_NHAP} name="chucVu" maxLength={120} />
        </label>
        <label className="block text-sm font-medium">
          Trụ sở đơn vị công tác (nếu có)
          <input className={O_NHAP} name="truSo" maxLength={250} />
        </label>
        {trucTuyen && (
          <label className="block text-sm font-medium">
            Link họp trực tuyến
            <input
              className={O_NHAP}
              name="duongDanHop"
              type="url"
              maxLength={500}
              placeholder="https://"
              required
            />
          </label>
        )}
        <label className="block text-sm font-medium">
          Hình thức tham dự
          <select name="loaiKhach" className={O_NHAP}>
            <option value="">Giữ loại hiện có · Khách mới mặc định thông thường</option>
            <option value="THONG_THUONG">Thông thường · Không tính tỷ lệ</option>
            <option value="DU_THINH">Dự thính · Không tính tỷ lệ</option>
            <option value="BAT_BUOC">Bắt buộc · Tính vào tỷ lệ bắt đầu họp</option>
          </select>
        </label>
        <label className="block text-sm font-medium">
          Lý do mời lại khi đã thu hồi (khách sẽ thấy)
          <input name="lyDoMoiLai" maxLength={250} className={O_NHAP} />
        </label>
        <p className="text-sm text-slate-600">
          Nhập lại cùng email để mời lại khách đã thu hồi. Cần chia sẻ lại tài liệu. Khách chưa đặt
          mật khẩu sẽ nhận mật khẩu tạm mới qua email.
        </p>
        <TepThuMoiFields layThongTin={layThongTin} thongTinCuocHop={thongTinCuocHop} />
        <button
          type="submit"
          className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {dangGui ? 'Đang xử lý…' : 'Gửi thư mời / Mời lại / Cập nhật'}
        </button>
      </fieldset>
    </form>
  )
}
