import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import { TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { TEN_PHAM_VI } from '../thu-ky/hienThiDeXuat.js'
import { LOP_TRUONG } from '../../components/lopBieuMau.js'

export default function ThongTinDeXuat({
  LOP_NHOM,
  LOP_TOM_TAT,
  nguoiDung,
  LOP_PHU,
  mauSaoChep,
  phamVi,
  setPhamVi,
  loaiHinh,
  setLoaiHinh,
  noiBo,
  lanhDao,
  danhSachPhongBan,
  phongBanMacDinh,
  loiTaiPhongBan,
  setLoiTaiPhongBan,
  setLanTaiPhongBan,
}) {
  return (
    <section className={LOP_NHOM} aria-label="Thông tin đề xuất">
      <TieuDeHoSo Icon={FileText} cap="h2">
        Thông tin đề xuất
      </TieuDeHoSo>
      <dl className={LOP_TOM_TAT + ' grid gap-3 text-sm sm:grid-cols-3'}>
        {[
          ['Người đề xuất', nguoiDung.hoTen || 'Chưa có họ tên'],
          ['Đơn vị công tác', nguoiDung.tenPhongBan || 'Chưa có thông tin'],
          ['Thư ký tiếp nhận hồ sơ', nguoiDung.tenThuKyMacDinh || 'Chưa được phân công'],
        ].map(([nhan, giaTri]) => (
          <div key={nhan}>
            <dt className={LOP_PHU}>{nhan}</dt>
            <dd className="mt-1 wrap-anywhere font-semibold">{giaTri}</dd>
          </div>
        ))}
      </dl>
      <label className="block text-sm font-semibold">
        Tên cuộc họp
        <input
          className={LOP_TRUONG}
          name="tieuDe"
          required
          maxLength={255}
          defaultValue={mauSaoChep?.tieuDe ?? ''}
          placeholder="Ví dụ: Họp rà soát tiến độ thực hiện kế hoạch công tác"
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Phạm vi
          <select
            className={LOP_TRUONG}
            value={phamVi}
            onChange={(event) => setPhamVi(event.target.value)}
          >
            {Object.entries(TEN_PHAM_VI).map(([ma, ten]) => (
              <option key={ma} value={ma}>
                {ten}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Hình thức
          <select
            className={LOP_TRUONG}
            name="loaiHinh"
            value={loaiHinh}
            onChange={(event) => setLoaiHinh(event.target.value)}
          >
            <option value="TRUC_TIEP">Trực tiếp</option>
            <option value="TRUC_TUYEN">Trực tuyến</option>
          </select>
        </label>
      </div>
      {noiBo &&
        (lanhDao ? (
          <div className="space-y-2">
            <label className="block text-sm font-semibold">
              Phòng ban chủ trì
              {danhSachPhongBan?.length ? (
                <select
                  key="ds-phong-ban"
                  name="phongBanChuTriId"
                  className={LOP_TRUONG}
                  required
                  defaultValue={phongBanMacDinh?.phongBanId ?? ''}
                >
                  <option value="" disabled>
                    Chọn phòng ban theo tên
                  </option>
                  {danhSachPhongBan.map((phong) => (
                    <option key={phong.phongBanId} value={phong.phongBanId}>
                      {phong.tenPhongBan}
                    </option>
                  ))}
                </select>
              ) : (
                <select key="dang-tai-phong-ban" className={LOP_TRUONG} disabled>
                  <option>
                    {loiTaiPhongBan
                      ? 'Không tải được danh sách'
                      : danhSachPhongBan
                        ? 'Chưa có phòng ban đang hoạt động'
                        : 'Đang tải phòng ban…'}
                  </option>
                </select>
              )}
            </label>
            {loiTaiPhongBan && (
              <div className="flex flex-wrap items-center gap-2">
                <p role="alert" className="text-sm text-red-800">
                  {loiTaiPhongBan}
                </p>
                <button
                  type="button"
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold"
                  onClick={() => {
                    setLoiTaiPhongBan('')
                    setLanTaiPhongBan((lan) => lan + 1)
                  }}
                >
                  Tải lại phòng ban
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
            <p className="text-xs text-slate-600">Phòng ban chủ trì</p>
            <p className="font-semibold">
              {nguoiDung.tenPhongBan || 'Chưa có thông tin phòng ban'}
            </p>
          </div>
        ))}
    </section>
  )
}
