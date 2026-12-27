import { useState } from 'react'
import { DanhSachChon } from './DanhSachChon.jsx'
import { NUT } from './hangSoBauChon.js'
import { khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import { locUngVienTheoNguon, taoCauHinhVong } from './dieuKienBauChon.js'
import NutBam from '../../components/giao-dien/NutBam.jsx'
import { LOP_CHU_PHU, LOP_NOI, LOP_TRUONG } from '../../components/giaoDienPhongHop.js'

export default function BieuMauBauChon({
  duLieu,
  dangGui,
  loi,
  nguonUngVien,
  setNguonUngVien,
  timUngVien,
  setTimUngVien,
  onDong,
  onGui,
  onThanhCong,
}) {
  const [ungVienIds, setUngVienIds] = useState([])
  const [cacVong, setCacVong] = useState([{}])
  const [choDeCu, setChoDeCu] = useState(false)
  const [cheDoBauChon, setCheDoBauChon] = useState('AN_DANH')
  const [gioiHanDeCu, setGioiHanDeCu] = useState(1)
  const [kieuDeCu, setKieuDeCu] = useState('BOTH')
  const [cuTriDeCu, setCuTriDeCu] = useState([])

  const danhSachUngVien = locUngVienTheoNguon(duLieu, nguonUngVien)
  const ungVienHienThi = danhSachUngVien.filter((nguoi) => khopTuKhoa(nguoi.hoTen, timUngVien))
  // Kiểm tra lại theo danh sách đủ điều kiện mới nhất khi có cập nhật realtime.
  const ungVienDaChon = ungVienIds.filter((id) =>
    (duLieu.ungVienCoTheChon ?? []).some((nguoi) => nguoi.nguoiDungId === id),
  )
  async function taoCuocBau(event) {
    event.preventDefault()
    const tieuDe = new FormData(event.currentTarget).get('tieuDe')
    const thanhCong = await onGui('', {
      tieuDe,
      cheDoBauChon,
      ungVienIds: ungVienDaChon,
      cauHinhDeCu: { choDeCu, gioiHanDeCu, kieuDeCu, cuTriIds: cuTriDeCu },
      cacVong: taoCauHinhVong(cacVong, ungVienDaChon.length),
    })
    if (thanhCong) onThanhCong()
  }
  return (
    <form className="space-y-3 text-sm" onSubmit={taoCuocBau}>
      <fieldset className="space-y-2" disabled={dangGui}>
        <label className="block">
          Tiêu đề
          <input name="tieuDe" required maxLength={255} className={LOP_TRUONG + ' mt-1'} />
        </label>
        <label className="grid gap-1 font-medium">
          Hình thức bỏ phiếu
          <select
            className={LOP_TRUONG}
            value={cheDoBauChon}
            onChange={(e) => setCheDoBauChon(e.target.value)}
          >
            <option value="AN_DANH">Bỏ phiếu kín (ẩn danh)</option>
            <option value="CONG_KHAI">Công khai</option>
          </select>
          <span className={LOP_CHU_PHU}>
            {cheDoBauChon === 'AN_DANH'
              ? 'Chỉ xem kết quả tổng hợp, không lưu danh tính cùng lựa chọn.'
              : 'Sau khi đóng vòng, người có quyền xem sẽ thấy tên cử tri và các ứng viên đã chọn.'}{' '}
            Áp dụng cho mọi vòng; không thể đổi sau khi tạo.
          </span>
        </label>
        <fieldset className="space-y-2">
          <legend>
            Ứng viên được bầu ({ungVienDaChon.length}/{danhSachUngVien.length})
          </legend>
          <label className="block">
            Nguồn ứng viên
            <select
              className={LOP_TRUONG}
              value={nguonUngVien}
              onChange={(e) => {
                setNguonUngVien(e.target.value)
              }}
            >
              <option value="inside">Người đang có mặt</option>
              <option value="outside">Người không có mặt</option>
              <option value="all">Tất cả cán bộ hoạt động</option>
            </select>
          </label>
          <input
            className={LOP_TRUONG}
            placeholder="Tìm ứng viên"
            value={timUngVien}
            onChange={(e) => setTimUngVien(e.target.value)}
          />
          {ungVienHienThi.length > 0 ? (
            <>
              <button
                type="button"
                className="underline"
                onClick={() =>
                  setUngVienIds([
                    ...new Set([...ungVienDaChon, ...ungVienHienThi.map((n) => n.nguoiDungId)]),
                  ])
                }
              >
                Chọn tất cả đang lọc
              </button>
              <DanhSachChon
                danhSach={ungVienHienThi}
                daChon={ungVienDaChon}
                setDaChon={setUngVienIds}
              />
            </>
          ) : (
            <p>Không có ứng viên phù hợp.</p>
          )}
        </fieldset>
        <fieldset className="space-y-2">
          <legend>Quyền đề cử</legend>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={choDeCu}
              onChange={(e) => setChoDeCu(e.target.checked)}
            />{' '}
            Cho phép cử tri đề cử thêm ứng viên
          </label>
          {choDeCu && (
            <>
              <label>
                Hình thức đề cử
                <select
                  className={LOP_TRUONG}
                  value={kieuDeCu}
                  onChange={(e) => setKieuDeCu(e.target.value)}
                >
                  <option value="BOTH">Dropdown và nhập tự do</option>
                  <option value="ACCOUNT">Chỉ chọn cán bộ</option>
                  <option value="MANUAL">Chỉ nhập tự do</option>
                </select>
              </label>
              <label>
                Số đề cử tối đa mỗi cử tri
                <input
                  className={LOP_TRUONG}
                  type="number"
                  min={1}
                  max={20}
                  required
                  value={gioiHanDeCu}
                  onChange={(e) => setGioiHanDeCu(Number(e.target.value))}
                />
              </label>
              <p>Chọn cử tri được đề cử và bỏ phiếu</p>
              <button
                type="button"
                className="underline"
                onClick={() => setCuTriDeCu(duLieu.thanhVien.map((n) => n.nguoiDungId))}
              >
                Chọn tất cả có mặt
              </button>
              <DanhSachChon
                danhSach={duLieu.thanhVien}
                daChon={cuTriDeCu}
                setDaChon={setCuTriDeCu}
              />
            </>
          )}
        </fieldset>
        <fieldset className="space-y-2">
          <legend>Cấu hình vòng bầu</legend>
          {cacVong.map((vong, i) => {
            const soCoTheChon =
              i === 0
                ? choDeCu
                  ? undefined
                  : ungVienDaChon.length
                : cacVong[i - 1].soNguoiDuocChon
            return (
              <div key={i} className={LOP_NOI + ' grid gap-2 sm:grid-cols-2'}>
                <p className="font-semibold sm:col-span-2">Vòng {i + 1}</p>
                <label className="sm:col-span-2">
                  Cách chọn
                  <select
                    className={LOP_TRUONG}
                    value={vong.kieuLuaChon ?? 'EXACT_N'}
                    onChange={(e) =>
                      setCacVong((ds) =>
                        ds.map((m, j) => (j === i ? { ...m, kieuLuaChon: e.target.value } : m)),
                      )
                    }
                  >
                    <option value="EXACT_N">Chọn đúng N</option>
                    <option value="MAX_N">Chọn tối đa N</option>
                    <option value="FREE">Chọn tự do</option>
                  </select>
                </label>
                {[
                  [
                    'soNguoiDuocChon',
                    'Số người trúng vòng',
                    i === 0 ? soCoTheChon : soCoTheChon - 1,
                  ],
                  ['soLuaChonMoiPhieu', 'Số người mỗi cử tri chọn', soCoTheChon],
                ]
                  .filter(([khoa]) => khoa !== 'soLuaChonMoiPhieu' || vong.kieuLuaChon !== 'FREE')
                  .map(([khoa, ten, toiDa]) => (
                    <label key={khoa} className="grid gap-1">
                      {ten}
                      <input
                        type="number"
                        required
                        min={1}
                        max={choDeCu && i === 0 ? undefined : Math.max(toiDa || 0, 1)}
                        className={LOP_TRUONG}
                        value={vong[khoa] ?? ''}
                        onChange={(event) => {
                          const giaTri =
                            event.target.value === '' ? null : Number(event.target.value)
                          setCacVong((ds) =>
                            ds.map((muc, idx) => (idx === i ? { ...muc, [khoa]: giaTri } : muc)),
                          )
                        }}
                      />
                    </label>
                  ))}
              </div>
            )
          })}
          <button
            type="button"
            className="mr-3 underline"
            disabled={(cacVong.at(-1)?.soNguoiDuocChon ?? 0) <= 1}
            onClick={() => setCacVong((ds) => [...ds, {}])}
          >
            Thêm vòng
          </button>
          {cacVong.length > 1 && (
            <button
              type="button"
              className="underline"
              onClick={() => setCacVong((ds) => ds.slice(0, -1))}
            >
              Bỏ vòng cuối
            </button>
          )}
        </fieldset>
        {loi && (
          <p role="alert" className="text-rose-800 phong-toi:text-phong-do">
            {loi}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <NutBam type="button" kieu="phu" onClick={onDong}>
            Hủy
          </NutBam>
          <button
            className={NUT}
            disabled={choDeCu ? cuTriDeCu.length === 0 : ungVienDaChon.length === 0}
          >
            {dangGui ? 'Đang tạo…' : choDeCu ? 'Mở đề cử' : 'Tạo vòng 1'}
          </button>
        </div>
      </fieldset>
    </form>
  )
}
