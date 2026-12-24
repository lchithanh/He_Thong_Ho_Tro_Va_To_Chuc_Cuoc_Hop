import NutBam from '../../components/giao-dien/NutBam.jsx'
import Users from 'lucide-react/dist/esm/icons/users.mjs'
import { TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'

import ComboboxDeXuat from './OChonDeXuat.jsx'
import { LOP_TRUONG } from '../../components/lopBieuMau.js'

export default function ThanhPhanDuKien({
  LOP_NHOM,
  LOP_TOM_TAT,
  locPhong,
  setLocPhong,
  danhMuc,
  dangGui,
  phongBan,
  nhanPhongBan,
  locVaiTro,
  setLocVaiTro,
  CAP_NHAN_SU,
  capCuaToi,
  thanhPhanTheoPhong,
  loiDanhMuc,
  setLanTaiDanhMuc,
  LOP_PHU,
  lanTao,
  thanhPhan,
  namThongTin,
  batBuoc,
  setBatBuoc,
  setNamThongTin,
  phamVi,
  luaChonThuKy,
  dsThuKy,
  locPhongThuKy,
  thuKyChon,
  DS_RONG,
  setThuKyChon,
  setLocPhongThuKy,
  phongBanThuKy,
  loiTaiThuKy,
}) {
  return (
    <section className={LOP_NHOM} aria-label="Thành phần dự kiến">
      <TieuDeHoSo Icon={Users} cap="h2">
        Thành phần dự kiến
      </TieuDeHoSo>
      <div className={LOP_TOM_TAT + ' grid gap-3 sm:grid-cols-2'}>
        <label className="text-sm font-medium">
          Phòng ban
          <select
            className={LOP_TRUONG}
            value={locPhong}
            onChange={(event) => setLocPhong(event.target.value)}
            disabled={!danhMuc || dangGui}
          >
            <option value="">Tất cả phòng ban</option>
            {phongBan.map((muc) => (
              <option key={muc.phongBanId} value={muc.phongBanId}>
                {nhanPhongBan(muc.tenPhongBan, muc.phongBanId)}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium">
          Nhóm đối tượng
          <select
            className={LOP_TRUONG}
            value={locVaiTro}
            onChange={(event) => setLocVaiTro(event.target.value)}
            disabled={!danhMuc || dangGui}
          >
            <option value="">Tất cả đối tượng</option>
            {Object.entries(CAP_NHAN_SU).map(([ma, ten]) => (
              <option key={ma} value={ma}>
                {ten}
                {ma === capCuaToi ? ' — Nhóm của bạn' : ''}
                {' ('}
                {thanhPhanTheoPhong.filter((muc) => muc.cap === ma).length}
                {')'}
              </option>
            ))}
          </select>
        </label>
      </div>
      {loiDanhMuc ? (
        <div className="flex flex-wrap items-center gap-2">
          <p role="alert" className="text-sm text-rose-800 phong-toi:text-phong-do">
            {loiDanhMuc}
          </p>
          <NutBam type="button" kieu="phu" onClick={() => setLanTaiDanhMuc((lan) => lan + 1)}>
            Tải lại danh mục
          </NutBam>
        </div>
      ) : (
        !danhMuc && (
          <p role="status" className={LOP_PHU}>
            Đang tải nhân sự và phòng ban…
          </p>
        )
      )}
      <div className="grid gap-4 lg:grid-cols-2" key={lanTao}>
        <ComboboxDeXuat
          nhan="Bắt buộc tham dự"
          mau="vang"
          disabled={!danhMuc || dangGui}
          danhSach={thanhPhan.filter((muc) => !namThongTin.some((chon) => chon.id === muc.id))}
          daChon={batBuoc}
          onChon={(muc) => setBatBuoc((ds) => [...ds, muc])}
          onBo={(id) => setBatBuoc((ds) => ds.filter((muc) => muc.id !== id))}
        />
        <ComboboxDeXuat
          nhan="Tham dự để nắm thông tin"
          mau="xanh"
          disabled={!danhMuc || dangGui}
          danhSach={thanhPhan.filter((muc) => !batBuoc.some((chon) => chon.id === muc.id))}
          daChon={namThongTin}
          onChon={(muc) => setNamThongTin((ds) => [...ds, muc])}
          onBo={(id) => setNamThongTin((ds) => ds.filter((muc) => muc.id !== id))}
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        {phamVi === 'BEN_NGOAI' ? (
          <input type="checkbox" checked disabled readOnly />
        ) : (
          <input name="coKhachMoiBenNgoai" type="checkbox" disabled={dangGui} />
        )}
        Có khách mời bên ngoài
      </label>
      <div className="grid gap-3 border-t border-slate-200 pt-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] phong-toi:border-phong-vien">
        <ComboboxDeXuat
          key={lanTao}
          nhan="Thư ký cuộc họp đề nghị"
          disabled={!luaChonThuKy || dangGui}
          danhSach={dsThuKy.filter((muc) => !locPhongThuKy || muc.tenPhongBan === locPhongThuKy)}
          daChon={thuKyChon ? [thuKyChon] : DS_RONG}
          onChon={setThuKyChon}
          onBo={() => setThuKyChon(null)}
          macDinh="Dùng thư ký mặc định nếu để trống."
        />
        <label className="space-y-2 text-sm font-semibold">
          Phòng ban của thư ký
          <select
            className={LOP_TRUONG}
            value={locPhongThuKy}
            onChange={(event) => setLocPhongThuKy(event.target.value)}
            disabled={!luaChonThuKy || dangGui}
          >
            <option value="">Tất cả phòng ban</option>
            {phongBanThuKy.map((ten) => (
              <option key={ten} value={ten}>
                {ten}
              </option>
            ))}
          </select>
        </label>
      </div>
      {loiTaiThuKy ? (
        <p role="alert" className="text-sm text-rose-800 phong-toi:text-phong-do">
          {loiTaiThuKy}
        </p>
      ) : (
        luaChonThuKy === null && (
          <p role="status" className={LOP_PHU}>
            Đang tải danh sách thư ký…
          </p>
        )
      )}
    </section>
  )
}
