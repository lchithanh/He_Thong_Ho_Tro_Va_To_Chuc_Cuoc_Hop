import { MucPhongDaMo } from '../../components/MucPhongDaMo.jsx'
import TaoBieuQuyet from '../bieu-quyet/TrangTaoBieuQuyet.jsx'
import KhachNgoaiCuocHop from '../loi-moi/KhachNgoaiCuocHop.jsx'
import DiemDanhThuKy from '../diem-danh/TrangDiemDanh.jsx'
import GhiChuCuocHop from '../ghi-chu/TrangSoThuKy.jsx'
import BauChonCuocHop from '../bau-chon/BauChonCuocHop.jsx'
import NghiQuyetCuocHop from '../nghi-quyet/TrangNghiQuyet.jsx'
import BieuQuyetThamDu from '../bieu-quyet/TrangThamGiaBieuQuyet.jsx'
import KhoTaiLieuSauHop from '../sau-hop/KhoTaiLieuSauHop.jsx'
import HoSoTaiLieuPhongHop from './HoSoTaiLieuPhongHop.jsx'

export default function NoiDungPhongHop({
  cheDoSoTay,
  LOP_KHUNG,
  IconMuc,
  mucHienTai,
  nhomHienTai,
  mucQuyetDinh,
  chonMuc,
  soViec,
  hop,
  chiXemHoSo,
  coMat,
  dangHop,
  token,
  cuocHopId,
  cacMuc,
  laNguoiDieuHanh,
  onMoHoSo,
  laThuKy,
  nguoiDung,
  setGhiChuChuaLuu,
  thongKe,
  laChuTri,
  theoDoi,
  danhSachGoc,
  tyLe,
  loiThanhVien,
  setLanTai,
  phienDangMo,
}) {
  return (
    <section className={cheDoSoTay ? 'min-w-0' : LOP_KHUNG} aria-labelledby="ten-muc-phong-hop">
      <div
        className={
          cheDoSoTay
            ? 'sr-only'
            : 'em-live-content-heading flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3.5 text-slate-900 sm:px-6 phong-toi:border-phong-vien phong-toi:bg-phong-mat phong-toi:text-phong-chu'
        }
      >
        <IconMuc
          size={21}
          className="shrink-0 text-blue-800 phong-toi:text-phong-xanh"
          aria-hidden="true"
        />
        <h2 id="ten-muc-phong-hop" className="text-base font-bold">
          {mucHienTai.ten}
        </h2>
      </div>
      <div
        id="noi-dung-muc-phong-hop"
        role="tabpanel"
        aria-labelledby={`phong-hop-tab-${nhomHienTai}`}
        className={cheDoSoTay ? 'min-w-0' : 'min-w-0 min-h-[60dvh] p-4 sm:p-6'}
      >
        {nhomHienTai === 'quyet-dinh' && (
          <nav aria-label="Nghiệp vụ quyết định" className="mb-4 flex flex-wrap gap-2">
            {mucQuyetDinh.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={m.id === mucHienTai.id}
                className={
                  'rounded-lg border px-3 py-2 text-sm font-semibold ' +
                  (m.id === mucHienTai.id
                    ? 'border-blue-700 bg-blue-50 text-blue-800 phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh'
                    : 'border-slate-200 phong-toi:border-phong-vien')
                }
                onClick={() => chonMuc(m.id)}
              >
                {m.ten}
                {soViec[m.id] > 0 ? ' · ' + soViec[m.id] : ''}
              </button>
            ))}
          </nav>
        )}
        {mucHienTai.id === 'noi-dung' && (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <section className="min-w-0 rounded-xl border border-slate-200 phong-toi:border-phong-vien bg-slate-50 phong-toi:bg-phong-mat-noi p-4">
              <h3 className="font-semibold">Mục tiêu</h3>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700 phong-toi:text-phong-chu-phu">
                {hop.mucTieu || 'Chưa có mục tiêu.'}
              </p>
            </section>
            <section className="min-w-0 rounded-xl border border-slate-200 phong-toi:border-phong-vien p-4">
              <h3 className="font-semibold">Nội dung dự kiến</h3>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700 phong-toi:text-phong-chu-phu">
                {hop.noiDungDuKien || 'Chưa có nội dung dự kiến.'}
              </p>
            </section>
          </div>
        )}
        {!chiXemHoSo && coMat && dangHop && (
          <MucPhongDaMo id="noi-dung" kichHoat={mucHienTai.id === 'noi-dung'}>
            <BieuQuyetThamDu token={token} cuocHopId={cuocHopId} chiPhienDangMo />
          </MucPhongDaMo>
        )}
        {cacMuc.some((m) => m.id === 'tai-lieu') && (
          <MucPhongDaMo id="tai-lieu" kichHoat={mucHienTai.id === 'tai-lieu'}>
            {hop.trangThai === 'DA_KET_THUC' ? (
              <KhoTaiLieuSauHop key={cuocHopId} hop={cuocHopId} token={token} tuPhongHop />
            ) : (
              <HoSoTaiLieuPhongHop
                key={cuocHopId}
                cuocHopId={cuocHopId}
                token={token}
                onQuanLyHoSo={
                  laNguoiDieuHanh && onMoHoSo
                    ? () => onMoHoSo(cuocHopId, laThuKy, !dangHop)
                    : undefined
                }
              />
            )}
          </MucPhongDaMo>
        )}
        {laThuKy && dangHop && !chiXemHoSo && (
          <div hidden={mucHienTai.id !== 'ghi-chu'}>
            <GhiChuCuocHop
              key={[cuocHopId, nguoiDung.nguoiDungId].join(':')}
              nguoiDungId={nguoiDung.nguoiDungId}
              cuocHopId={cuocHopId}
              token={token}
              onTrangThaiNhap={setGhiChuChuaLuu}
              kichHoat={mucHienTai.id === 'ghi-chu'}
              thanhVien={thongKe?.danhSach.filter((tv) => tv.coTheDiemDanh)}
              hop={hop}
              onMoMuc={chonMuc}
              mucDuocMo={cacMuc.map((m) => m.id)}
              congCu={{
                'bieu-quyet': coMat ? (
                  <BieuQuyetThamDu token={token} cuocHopId={cuocHopId} />
                ) : null,
                'bau-chon': laNguoiDieuHanh ? (
                  <BauChonCuocHop cuocHopId={cuocHopId} token={token} hienTieuDe={false} />
                ) : null,
                'nghi-quyet': laNguoiDieuHanh ? (
                  <NghiQuyetCuocHop
                    cuocHopId={cuocHopId}
                    token={token}
                    duocQuanLy={laNguoiDieuHanh}
                    chuTri={laChuTri ? nguoiDung : undefined}
                    hienTieuDe={false}
                  />
                ) : null,
              }}
            />
          </div>
        )}
        {cacMuc.some((m) => m.id === 'diem-danh') && (
          <MucPhongDaMo id="diem-danh" kichHoat={mucHienTai.id === 'diem-danh'}>
            <div className="space-y-4">
              <DiemDanhThuKy
                hienTieuDe={false}
                duocXuatExcel={laNguoiDieuHanh}
                tieuDeCuocHop={hop.tieuDe}
                cuocHopId={cuocHopId}
                token={token}
                readOnly={!laThuKy || !dangHop}
                nguonPhong={
                  theoDoi
                    ? {
                        danhSach: danhSachGoc,
                        baoCao: tyLe,
                        loi: loiThanhVien || (tyLe === null ? 'Chưa tải được tỷ lệ tham dự.' : ''),
                      }
                    : undefined
                }
                onCapNhat={() => setLanTai((n) => n + 1)}
              />
              {laNguoiDieuHanh && (
                <KhachNgoaiCuocHop
                  cuocHopId={cuocHopId}
                  token={token}
                  laThuKy={laThuKy && dangHop}
                  choPhepMoi={false}
                  cheDoDiemDanh
                />
              )}
            </div>
          </MucPhongDaMo>
        )}
        {cacMuc.some((m) => m.id === 'bau-chon') && (
          <MucPhongDaMo id="bau-chon" kichHoat={mucHienTai.id === 'bau-chon'}>
            <div className="space-y-4">
              <BauChonCuocHop
                cuocHopId={cuocHopId}
                token={token}
                hienTieuDe={false}
                phienCanMo={phienDangMo}
              />
            </div>
          </MucPhongDaMo>
        )}
        {cacMuc.some((m) => m.id === 'nghi-quyet') && (
          <MucPhongDaMo id="nghi-quyet" kichHoat={mucHienTai.id === 'nghi-quyet'}>
            <NghiQuyetCuocHop
              cuocHopId={cuocHopId}
              token={token}
              duocQuanLy={laNguoiDieuHanh}
              chuTri={laChuTri ? nguoiDung : undefined}
              hienTieuDe={false}
            />
          </MucPhongDaMo>
        )}
        {cacMuc.some((m) => m.id === 'bieu-quyet') && (
          <MucPhongDaMo id="bieu-quyet" kichHoat={mucHienTai.id === 'bieu-quyet'}>
            {laChuTri ? (
              <div className="space-y-4">
                {coMat && dangHop && (
                  <BieuQuyetThamDu
                    token={token}
                    cuocHopId={cuocHopId}
                    chiPhienDangMo
                    hienKhiTrong
                  />
                )}
                <TaoBieuQuyet
                  nguoiDung={nguoiDung}
                  cuocHopId={cuocHopId}
                  phienCanMo={phienDangMo}
                />
              </div>
            ) : (
              <BieuQuyetThamDu token={token} cuocHopId={cuocHopId} />
            )}
          </MucPhongDaMo>
        )}
      </div>
    </section>
  )
}
