import useTrangThaiMayChu from '../dang-nhap/useTrangThaiMayChu.js'
import TrangThaiMayChu from '../dang-nhap/TrangThaiMayChu.jsx'

export default function DangNhapKhach({ vao, doi, nhap, setDoi, loi, ban, nut }) {
  const { trangThai, thuLai } = useTrangThaiMayChu()
  const sanSang = trangThai === 'SAN_SANG'

  function guiDangNhap(event) {
    if (!sanSang || ban) {
      event.preventDefault()
      return
    }
    vao(event)
  }

  return (
    <form
      onSubmit={guiDangNhap}
      className="mx-auto mt-14 max-w-md space-y-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
    >
      <h1 className="text-2xl font-bold">{doi ? 'Đặt mật khẩu cá nhân' : 'Đăng nhập khách mời'}</h1>
      <p className="text-sm text-slate-600">
        {doi
          ? 'Đổi mật khẩu tạm trước khi xem cuộc họp. Dùng ít nhất 12 ký tự.'
          : 'Lần đầu đăng nhập, dùng mật khẩu tạm trong thư mời mới nhất. Nếu đã hết 24 giờ, liên hệ thư ký để gửi lại.'}
      </p>
      <TrangThaiMayChu trangThai={trangThai} thuLai={thuLai} />
      <label className="block text-sm font-medium">
        Email nhận thư mời
        <input
          required
          readOnly={doi}
          className={nhap}
          name="email"
          type="email"
          autoComplete="username"
        />
      </label>
      <label className="block text-sm font-medium">
        Mật khẩu
        <input
          required
          readOnly={doi}
          className={nhap}
          name="matKhau"
          type="password"
          autoComplete="current-password"
        />
      </label>
      {doi && (
        <>
          {['matKhauMoi', 'xacNhan'].map((k, i) => (
            <label key={k} className="block text-sm font-medium">
              {i ? 'Nhập lại mật khẩu' : 'Mật khẩu mới'}
              <input
                className={nhap}
                type="password"
                name={k}
                required
                minLength={12}
                autoComplete="new-password"
              />
            </label>
          ))}
          <button type="button" onClick={() => setDoi(false)}>
            Quay lại
          </button>
        </>
      )}
      {loi && (
        <p role="alert" className="text-sm text-red-700">
          {loi}
        </p>
      )}
      <button disabled={ban || !sanSang} className={nut + ' w-full'}>
        {ban ? 'Đang kiểm tra…' : doi ? 'Lưu và vào cổng khách' : 'Đăng nhập'}
      </button>
    </form>
  )
}

