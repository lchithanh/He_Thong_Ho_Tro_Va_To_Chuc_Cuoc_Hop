import { khopTuKhoa, LOP_TRUONG } from '../../components/giaoDienPhongHop.js'

export default function BieuMauDeCu({
  gui,
  goc,
  kieu,
  nguoi,
  ten,
  donVi,
  chucVu,
  setNguoi,
  setTen,
  setDonVi,
  setChucVu,
  dangGui,
  daDeCu,
  cuocBau,
  setKieu,
  tim,
  setTim,
  danhSach,
  NUT,
}) {
  return (
    <form
      className="space-y-2"
      onSubmit={async (e) => {
        e.preventDefault()
        const ok = await gui(
          goc + '/de-cu',
          kieu === 'ACCOUNT' ? { nguoiDungId: Number(nguoi) } : { hoTen: ten, donVi, chucVu },
        )
        if (ok) {
          setNguoi('')
          setTen('')
          setDonVi('')
          setChucVu('')
        }
      }}
    >
      <fieldset disabled={dangGui || daDeCu >= cuocBau.gioiHanDeCu} className="space-y-2">
        <legend className="font-semibold">
          Đề cử thêm ({daDeCu}/{cuocBau.gioiHanDeCu})
        </legend>
        {cuocBau.kieuDeCu === 'BOTH' && (
          <select className={LOP_TRUONG} value={kieu} onChange={(e) => setKieu(e.target.value)}>
            <option value="ACCOUNT">Chọn cán bộ</option>
            <option value="MANUAL">Nhập tự do</option>
          </select>
        )}
        {kieu === 'ACCOUNT' ? (
          <>
            <input
              className={LOP_TRUONG}
              placeholder="Tìm cán bộ"
              value={tim}
              onChange={(e) => setTim(e.target.value)}
            />
            <select
              className={LOP_TRUONG}
              required
              value={nguoi}
              onChange={(e) => setNguoi(e.target.value)}
            >
              <option value="">Chọn người được đề cử</option>
              {danhSach
                .filter((n) => khopTuKhoa(n.hoTen, tim))
                .map((n) => (
                  <option key={n.nguoiDungId} value={n.nguoiDungId}>
                    {n.hoTen}
                  </option>
                ))}
            </select>
          </>
        ) : (
          <>
            <input
              className={LOP_TRUONG}
              required
              maxLength={120}
              placeholder="Họ tên ứng viên"
              value={ten}
              onChange={(e) => setTen(e.target.value)}
            />
            <input
              className={LOP_TRUONG}
              required
              maxLength={100}
              placeholder="Đơn vị công tác"
              value={donVi}
              onChange={(e) => setDonVi(e.target.value)}
            />
            <input
              className={LOP_TRUONG}
              maxLength={60}
              placeholder="Chức vụ (không bắt buộc)"
              value={chucVu}
              onChange={(e) => setChucVu(e.target.value)}
            />
          </>
        )}
        <button className={NUT}>Gửi đề cử</button>
      </fieldset>
    </form>
  )
}
