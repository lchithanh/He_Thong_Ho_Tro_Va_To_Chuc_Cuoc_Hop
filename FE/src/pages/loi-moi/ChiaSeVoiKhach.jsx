import { O_NHAP } from './hienThiKhach.js'
import TepHoSo from '../../components/TepHoSo.jsx'

export function ChiaSeVoiKhach({
  nguoiNhanId,
  dangGui,
  setNguoiNhanId,
  setTepCoSan,
  setTepDaChon,
  setThongBao,
  setLoiGui,
  khachNhanTaiLieu,
  nguoiNhan,
  chiaSe,
  tepDaChon,
  layTepCoSan,
  tepHienThi,
  doiQuyenTep,
}) {
  return (
    <div className="space-y-3 border-t pt-3">
      <label className="block text-sm font-semibold">
        Khách nhận tài liệu
        <select
          className={O_NHAP}
          value={nguoiNhanId}
          disabled={dangGui}
          onChange={(event) => {
            setNguoiNhanId(event.target.value)
            setTepCoSan(null)
            setTepDaChon(null)
            setThongBao('')
            setLoiGui('')
          }}
        >
          <option value="">Chọn một khách mời</option>
          {khachNhanTaiLieu.map((khach) => (
            <option key={khach.khachMoiCuocHopId} value={khach.khachMoiCuocHopId}>
              {khach.hoTen} · {khach.email}
            </option>
          ))}
        </select>
      </label>
      {nguoiNhan && (
        <>
          <form className="space-y-2" onSubmit={chiaSe}>
            <label className="block text-sm font-semibold">
              Tải tệp bổ sung
              <input
                type="file"
                name="tep"
                onChange={(event) => setTepDaChon(event.target.files[0] ?? null)}
                className={O_NHAP}
                accept=".pdf,.doc,.docx,.xls,.xlsx"
                required
                disabled={dangGui}
              />
            </label>
            {tepDaChon && (
              <TepHoSo
                key={tepDaChon.name + tepDaChon.lastModified}
                file={tepDaChon}
                ten={tepDaChon.name}
                tomTat={<span className="wrap-anywhere text-sm">{tepDaChon.name}</span>}
              />
            )}
            <button
              type="submit"
              className="rounded-lg border px-3 py-2 text-sm font-semibold"
              disabled={dangGui}
            >
              Chia sẻ tệp tải lên
            </button>
          </form>
          <button
            className="text-sm font-semibold underline"
            type="button"
            disabled={dangGui}
            onClick={layTepCoSan}
          >
            Quản lý quyền với tệp có sẵn
          </button>
          {tepHienThi?.length === 0 && <p className="text-sm">Chưa có tệp có thể chia sẻ.</p>}
          {tepHienThi?.map((tep) => (
            <div
              key={tep.taiLieuId}
              className="flex items-center justify-between gap-2 border-b py-2 text-sm"
            >
              <span className="break-words">{tep.tenTaiLieu}</span>
              <button
                type="button"
                disabled={dangGui}
                className="font-semibold underline"
                onClick={() => doiQuyenTep(tep)}
              >
                {tep.daChiaSe ? 'Thu hồi quyền' : 'Chia sẻ'}
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  )
}
