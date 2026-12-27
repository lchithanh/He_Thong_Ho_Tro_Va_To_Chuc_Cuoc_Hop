import NutBam from '../../components/giao-dien/NutBam.jsx'
import FileText from 'lucide-react/dist/esm/icons/file-text.mjs'
import { HopThoaiHoSo } from '../../components/GiaoDienPhongHop.jsx'
import { LOP_TRUONG } from '../../components/lopBieuMau.js'

export function SuaBanNhapDeXuat({ dangGui, setBanNhapSua, setLoi, luuBanNhap, banNhapSua, loi }) {
  return (
    <HopThoaiHoSo
      tieuDe="Sửa bản nháp đề xuất"
      Icon={FileText}
      dangLuu={dangGui}
      onDong={() => {
        setBanNhapSua(null)
        setLoi('')
      }}
    >
      <form onSubmit={luuBanNhap} className="space-y-3">
        <label className="block text-sm font-semibold">
          Tên cuộc họp
          <input
            className={LOP_TRUONG}
            name="tieuDe"
            defaultValue={banNhapSua.tieuDe}
            required
            maxLength={255}
          />
        </label>
        <label className="block text-sm font-semibold">
          Mục tiêu
          <textarea
            className={LOP_TRUONG}
            name="mucTieu"
            defaultValue={banNhapSua.mucTieu ?? ''}
            rows={2}
          />
        </label>
        <label className="block text-sm font-semibold">
          Nội dung dự kiến
          <textarea
            className={LOP_TRUONG}
            name="noiDungDuKien"
            defaultValue={banNhapSua.noiDungDuKien ?? ''}
            rows={3}
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            Kết quả kỳ vọng
            <textarea
              className={LOP_TRUONG}
              name="ketQuaKyVong"
              defaultValue={banNhapSua.thongTinDeXuat?.ketQuaKyVong ?? ''}
              rows={2}
              maxLength={4000}
            />
          </label>
          <label className="block text-sm font-semibold">
            Yêu cầu chuẩn bị
            <textarea
              className={LOP_TRUONG}
              name="yeuCauChuanBi"
              defaultValue={banNhapSua.thongTinDeXuat?.yeuCauChuanBi ?? ''}
              rows={2}
              maxLength={4000}
            />
          </label>
        </div>
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="text-sm font-semibold">Khung giờ đề xuất (tối đa 3)</legend>
          {[0, 1, 2].map((i) => (
            <label key={i} className="block text-sm">
              {i === 0 ? 'Phương án ưu tiên' : 'Phương án ' + (i + 1)}
              <input
                className={LOP_TRUONG}
                name="khungGioDeXuat"
                type="datetime-local"
                step="1"
                defaultValue={banNhapSua.thongTinDeXuat?.khungGioDeXuat?.[i]?.slice(0, 19) ?? ''}
              />
            </label>
          ))}
        </fieldset>
        <p className="text-xs text-slate-600">
          Thành phần, tài liệu và thông tin tổ chức hiện tại được giữ nguyên.
        </p>
        <label className="block text-sm font-semibold">
          Thời lượng dự kiến (phút)
          <input
            className={LOP_TRUONG}
            name="thoiLuongDuKienPhut"
            type="number"
            min="1"
            step="1"
            max="2147483647"
            defaultValue={banNhapSua.thoiLuongDuKienPhut ?? ''}
          />
        </label>
        {loi && (
          <p role="alert" className="text-sm text-rose-800">
            {loi}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <NutBam
            type="button"
            kieu="phu"
            disabled={dangGui}
            onClick={() => {
              setBanNhapSua(null)
              setLoi('')
            }}
          >
            Đóng
          </NutBam>
          <NutBam kieu="chinh" type="submit" disabled={dangGui}>
            {dangGui ? 'Đang lưu…' : 'Lưu bản nháp'}
          </NutBam>
        </div>
      </form>
    </HopThoaiHoSo>
  )
}
