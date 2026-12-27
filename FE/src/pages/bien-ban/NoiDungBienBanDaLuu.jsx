import { TEN_TRANG_THAI } from './hienThiBienBan.js'
import { LOP_TRUONG_BIEU_MAU_TOI as LOP_TRUONG } from '../../components/giao-dien/quyChuanGiaoDien.js'
import TrinhDuyetBienBan from './TrinhDuyetBienBan.jsx'
import TaiLieuKetLuan from '../ket-luan/TaiLieuKetLuan.jsx'

export function NoiDungBienBanDaLuu({
  bienBan,
  gio,
  cuocHopId,
  token,
  coTheSua,
  dangTrinh,
  lanTai,
  setCoTepChuaLuu,
  dangSua,
  coTepChuaLuu,
  dangLuu,
  setBoCucBB,
  setTabBB,
  setDangSua,
  xuLyTrinh,
  kiemTraTruocTrinh,
  dangDoiChieu,
  baoCaoDoiChieu,
  loiTrinh,
  yeuCauPheDuyetId,
}) {
  return (
    <div data-vb-muc="noi-dung" className="space-y-3">
      <div>
        <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">
          Biên bản #{bienBan.bienBanId} · {TEN_TRANG_THAI[bienBan.trangThai] ?? bienBan.trangThai}
          {bienBan.trangThai === 'CHO_DUYET'
            ? ` · Đang chờ ${bienBan.tenNguoiDuyet || 'chủ trì'} duyệt`
            : ''}
        </p>
      </div>

      <details data-vb-muc="thong-tin" className="em-document-tools">
        <summary>Thông tin và trạng thái văn bản</summary>
        <dl className="grid gap-3 rounded-lg bg-slate-50 phong-toi:bg-phong-mat-noi p-3 text-sm sm:grid-cols-2">
          {[
            [
              'Người soạn',
              bienBan.tenNguoiSoan ||
                (bienBan.nguoiSoanId == null
                  ? 'Chưa có thông tin'
                  : `Người dùng #${bienBan.nguoiSoanId}`),
            ],
            ['Người duyệt', bienBan.tenNguoiDuyet || 'Chưa có quyết định duyệt'],
            ['Ngày soạn', gio(bienBan.ngaySoan, 'Chưa có thông tin')],
            ['Ngày trình duyệt', gio(bienBan.ngayTrinhDuyet, 'Chưa trình duyệt')],
            ['Ngày duyệt', gio(bienBan.ngayDuyet, 'Chưa duyệt')],
            ['Ngày phát hành', gio(bienBan.ngayPhatHanh, 'Chưa ghi nhận')],
          ].map(([nhan, giaTri]) => (
            <div key={nhan}>
              <dt className="font-medium">{nhan}</dt>
              <dd>{giaTri}</dd>
            </div>
          ))}
        </dl>
      </details>
      <details data-vb-muc="tai-lieu" className="em-document-tools">
        <summary>Tệp đính kèm biên bản</summary>
        <TaiLieuKetLuan
          loai="bien-ban"
          cuocHopId={cuocHopId}
          token={token}
          choPhepTaiLen={coTheSua && !dangTrinh}
          phienLamMoi={lanTai}
          onTepChuaLuuThayDoi={setCoTepChuaLuu}
        />
      </details>
      {bienBan.trangThai === 'BI_TRA_LAI' && bienBan.yKienPhanHoi && (
        <p className="rounded-lg bg-amber-50 phong-toi:bg-phong-nhan-vang p-3 text-sm text-amber-950 phong-toi:text-phong-vang">
          Lý do trả lại: {bienBan.yKienPhanHoi}
        </p>
      )}

      {coTheSua && !dangSua && (
        <button
          type="button"
          disabled={coTepChuaLuu || dangTrinh || dangLuu}
          onClick={() => {
            setBoCucBB('song-song')
            setTabBB('xem-truoc')
            setDangSua(true)
          }}
          className="rounded-lg border border-slate-300 phong-toi:border-phong-vien px-4 py-2 text-sm font-semibold"
        >
          Sửa biên bản
        </button>
      )}
      {coTheSua && (
        <TrinhDuyetBienBan
          xuLyTrinh={xuLyTrinh}
          dangTrinh={dangTrinh}
          LOP_TRUONG={LOP_TRUONG}
          kiemTraTruocTrinh={kiemTraTruocTrinh}
          dangDoiChieu={dangDoiChieu}
          baoCaoDoiChieu={baoCaoDoiChieu}
          loiTrinh={loiTrinh}
          coTepChuaLuu={coTepChuaLuu}
          dangLuu={dangLuu}
        />
      )}

      {yeuCauPheDuyetId !== null && (
        <p
          role="status"
          className="rounded-lg bg-emerald-50 phong-toi:bg-phong-nhan-xanh p-3 text-sm text-emerald-800 phong-toi:text-phong-xanh"
        >
          Đã trình duyệt biên bản. Mã yêu cầu #{yeuCauPheDuyetId}.
        </p>
      )}
    </div>
  )
}
