import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import { TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_TRUONG } from '../../components/lopBieuMau.js'

export default function NoiDungVaThoiGian({
  LOP_NHOM,
  mauSaoChep,
  soKhungGio,
  setSoKhungGio,
  loaiHinh,
  phongHopChon,
  setPhongHopChon,
  phongHop,
  tenDiaDiem,
  LOP_PHU,
  danhMuc,
  loiDanhMuc,
}) {
  return (
    <section className={LOP_NHOM} aria-label="Nội dung và thời gian dự kiến">
      <TieuDeHoSo Icon={FileText} cap="h2">
        Nội dung và thời gian dự kiến
      </TieuDeHoSo>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Mục đích tổ chức
          <textarea
            className={LOP_TRUONG}
            name="mucTieu"
            rows={2}
            defaultValue={mauSaoChep?.mucTieu ?? ''}
            placeholder="Nêu mục đích hoặc yêu cầu cần giải quyết"
          />
        </label>
        <label className="block text-sm font-medium">
          Kết quả cần đạt
          <textarea
            className={LOP_TRUONG}
            name="ketQuaKyVong"
            rows={2}
            maxLength={4000}
            defaultValue={mauSaoChep?.ketQuaKyVong ?? ''}
            placeholder="Nội dung cần thống nhất hoặc quyết định"
          />
        </label>
      </div>

      <label className="block text-sm font-medium">
        Nội dung thảo luận dự kiến
        <textarea
          className={LOP_TRUONG}
          name="noiDungDuKien"
          rows={3}
          defaultValue={mauSaoChep?.noiDungDuKien ?? ''}
          placeholder="Liệt kê các vấn đề cần trình bày, thảo luận hoặc thống nhất"
        />
      </label>
      <p className="text-sm text-slate-600">
        Khuyến nghị gửi trước ít nhất 72 giờ; nếu muộn hơn, nhập lý do. Thư ký chuẩn bị trước 2 ngày
        và hồ sơ nên được duyệt trước ít nhất 1 ngày.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: soKhungGio }, (_, i) => (
          <label key={i} className="block min-w-0 text-sm font-medium">
            {i === 0 ? 'Ngày giờ bắt đầu ưu tiên' : `Ngày giờ bắt đầu phương án ${i + 1}`}
            <input className={LOP_TRUONG} name="khungGioDeXuat" type="datetime-local" />
          </label>
        ))}
        <label className="block min-w-0 text-sm font-medium">
          Thời lượng dự kiến (phút)
          <input
            className={LOP_TRUONG}
            name="thoiLuongDuKienPhut"
            type="number"
            min="1"
            step="1"
            max="2147483647"
            defaultValue={mauSaoChep?.thoiLuongDuKienPhut ?? ''}
            placeholder="Ví dụ 60"
          />
        </label>
      </div>
      <label className="block text-sm font-medium">
        Lý do gửi dưới 72 giờ (nếu có)
        <textarea name="lyDoGuiMuon" className={LOP_TRUONG} maxLength={1000} rows={2} />
      </label>
      <div className="flex flex-wrap gap-2">
        {soKhungGio < 3 && (
          <button
            type="button"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold"
            onClick={() => setSoKhungGio((so) => so + 1)}
          >
            Thêm khung giờ
          </button>
        )}
        {soKhungGio > 1 && (
          <button
            type="button"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold"
            onClick={() => setSoKhungGio((so) => so - 1)}
          >
            Bỏ khung giờ cuối
          </button>
        )}
      </div>
      {loaiHinh === 'TRUC_TIEP' ? (
        <div className="space-y-2">
          <label className="block text-sm font-semibold">
            Địa điểm đề xuất
            <select
              className={LOP_TRUONG}
              value={phongHopChon}
              onChange={(event) => setPhongHopChon(event.target.value)}
            >
              <option value="">Chưa đề xuất địa điểm</option>
              {phongHop.map((phong) => (
                <option key={phong.phongHopId} value={phong.phongHopId}>
                  {tenDiaDiem(phong)}
                </option>
              ))}
              <option value="KHAC">Địa điểm khác</option>
            </select>
          </label>
          {phongHopChon === 'KHAC' && (
            <label className="block text-sm font-medium">
              Tên địa điểm khác
              <input
                className={LOP_TRUONG}
                name="diaDiemKhac"
                required
                maxLength={255}
                placeholder="Tên phòng, tầng hoặc địa chỉ"
              />
            </label>
          )}
          <p className={LOP_PHU}>
            {!danhMuc && !loiDanhMuc
              ? 'Đang tải danh sách phòng họp…'
              : 'Phòng được kiểm tra khi thư ký lập lịch.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            Nền tảng trực tuyến
            <input
              className={LOP_TRUONG}
              name="nenTangTrucTuyen"
              maxLength={100}
              placeholder="Google Meet, Zoom, Microsoft Teams…"
            />
          </label>
          <label className="block text-sm font-medium">
            Liên kết tham gia dự kiến
            <input
              className={LOP_TRUONG}
              name="lienKetTrucTuyen"
              type="url"
              maxLength={2048}
              placeholder="https://"
            />
          </label>
          <label className="block text-sm font-medium sm:col-span-2">
            Hướng dẫn tham gia (nếu có)
            <input
              className={LOP_TRUONG}
              name="huongDanTrucTuyen"
              maxLength={500}
              placeholder="Mã cuộc họp hoặc mật mã"
            />
          </label>
        </div>
      )}
    </section>
  )
}
