import { DanhSachChon } from './DanhSachChon.jsx'
import { NUT } from './hangSoBauChon.js'
import NutBam from '../../components/giao-dien/NutBam.jsx'
import { LOP_CHU_PHU } from '../../components/giaoDienPhongHop.js'

export default function PhieuBauChon({
  phieuHopLe,
  dangGui,
  xacNhan,
  setXacNhan,
  gui,
  vongBauId,
  daChon,
  setDaGuiTaiCho,
  vong,
  setDaChon,
  ungVien,
  gioiHan,
}) {
  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (!phieuHopLe || dangGui) return
        if (!xacNhan) {
          setXacNhan(true)
          return
        }
        gui(`/vong/${vongBauId}/phieu`, { ungVienIds: daChon }).then((ok) => {
          if (ok) setDaGuiTaiCho(true)
        })
      }}
    >
      <fieldset disabled={dangGui} className="space-y-3">
        <legend className="mb-2 font-bold">Danh sách ứng viên</legend>
        {vong.kieuLuaChon === 'FREE' && (
          <button
            type="button"
            className="underline"
            onClick={() => {
              setDaChon(daChon.length === ungVien.length ? [] : ungVien.map((u) => u.ungVienId))
              setXacNhan(false)
            }}
          >
            {daChon.length === ungVien.length ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
          </button>
        )}
        <DanhSachChon
          danhSach={ungVien.map((u) => ({ ...u, nguoiDungId: u.ungVienId }))}
          gioiHan={gioiHan}
          daChon={daChon}
          setDaChon={(ids) => {
            setDaChon(ids)
            setXacNhan(false)
          }}
          theUngVien
        />
        <div className="em-ballot-confirm space-y-2">
          <p aria-live="polite" className="font-semibold">
            Đã chọn {daChon.length}/{gioiHan} ứng viên
          </p>
          {xacNhan && (
            <>
              <p>Kiểm tra danh sách ứng viên bạn chọn trước khi gửi:</p>
              <ul className="list-disc ps-5">
                {ungVien
                  .filter((u) => daChon.includes(u.ungVienId))
                  .map((u) => (
                    <li key={u.ungVienId}>{u.hoTen}</li>
                  ))}
              </ul>
              <p className={LOP_CHU_PHU}>Không thể thay đổi phiếu sau khi gửi.</p>
            </>
          )}
          <div className="flex flex-wrap gap-2">
            {xacNhan && (
              <NutBam type="button" kieu="phu" onClick={() => setXacNhan(false)}>
                Kiểm tra lại
              </NutBam>
            )}
            <button type="submit" className={NUT} disabled={!phieuHopLe || dangGui}>
              {dangGui ? 'Đang gửi…' : xacNhan ? 'Xác nhận gửi phiếu' : 'Kiểm tra phiếu'}
            </button>
          </div>
        </div>
      </fieldset>
    </form>
  )
}
