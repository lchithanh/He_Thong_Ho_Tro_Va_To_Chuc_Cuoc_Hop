import NutBam from '../../components/giao-dien/NutBam.jsx'
import { layChiTietDeXuat } from '../../api/cuocHopApi.js'
import TaiLieuKeHoachThuKy from '../ke-hoach/TaiLieuKeHoach.jsx'
import DeXuatGoc from './DeXuatGoc.jsx'
import FormKeHoachThuKy from '../ke-hoach/BieuMauKeHoach.jsx'
import LichCuaHoSo from '../lich-hop/LichCuaHoSo.jsx'
import HoSoDaTrinh from './HoSoDaTrinh.jsx'
import ThaoTacKeHoach from '../ke-hoach/ThaoTacKeHoach.jsx'
import CalendarDays from 'lucide-react/dist/esm/icons/calendar-days.mjs'
import { TieuDeHoSo } from '../../components/GiaoDienPhongHop.jsx'

import { FormDeXuatLich } from '../lich-hop/TrangLichHop.jsx'

export default function KeHoachHoSo({
  thongBaoTiepNhan,
  dangLapKeHoach,
  chiXem,
  choDoiLich,
  onLapLich,
  cuocHopId,
  moLichTaiHoSo,
  setMoLichTaiHoSo,
  moFormLich,
  tieuDeFormLich,
  chiTiet,
  token,
  setLichMoiTao,
  laThuKy,
  dangToChuc,
  moFormCapNhatKeHoach,
  setMoFormCapNhatKeHoach,
  dangMoCapNhatKeHoach,
  phanLichRef,
  setChoDoiLich,
  setChiTiet,
  setThongBaoTiepNhan,
  onDaTiepNhan,
  hienFormKeHoach,
  loiLuaChon,
  formKeHoachRef,
  luaChonKeHoach,
  setLuaChonKeHoach,
  lichMoiTao,
  buocXuLy,
  buocThuKyLanhDao,
  yeuCauDuyet,
  setYeuCauDuyet,
  loiHoSo,
  yeuCauThuKy,
  setDangTiepNhan,
  loiTaiQuyenDuyet,
  coTheTiepNhan,
  loiTiepNhan,
}) {
  return (
    <div className="space-y-6">
      {thongBaoTiepNhan && (
        <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
          {thongBaoTiepNhan}
        </p>
      )}
      {dangLapKeHoach && !chiXem && choDoiLich === false && (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <TieuDeHoSo
            Icon={CalendarDays}
            thaoTac={
              <>
                {onLapLich && (
                  <NutBam type="button" kieu="phu" onClick={() => onLapLich(cuocHopId)}>
                    Mở lịch tổng thể
                  </NutBam>
                )}
                <NutBam
                  type="button"
                  kieu="chinh"
                  aria-expanded={moLichTaiHoSo}
                  onClick={() => (moLichTaiHoSo ? setMoLichTaiHoSo(false) : moFormLich())}
                >
                  {moLichTaiHoSo ? 'Đóng form lịch' : 'Tạo lịch đề xuất'}
                </NutBam>
              </>
            }
          >
            Lập lịch cho cuộc họp
          </TieuDeHoSo>
          {moLichTaiHoSo && (
            <div className="space-y-2">
              <h4 ref={tieuDeFormLich} tabIndex={-1} className="scroll-mt-24 text-sm font-semibold">
                Giờ họp và phòng họp
              </h4>
              <FormDeXuatLich
                key={chiTiet.loaiHinh}
                cuocHopId={cuocHopId}
                loaiHinh={chiTiet.loaiHinh}
                token={token}
                thongTinDeXuat={chiTiet.thongTinDeXuat}
                thoiLuongDuKienPhut={chiTiet.thoiLuongDuKienPhut}
                onDaTao={(lich) => setLichMoiTao(lich)}
              />
            </div>
          )}
        </section>
      )}

      {!chiXem && laThuKy && dangToChuc && !moFormCapNhatKeHoach && choDoiLich === false && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-950">Chỉnh sửa nội dung kế hoạch</p>
          <p className="mt-2 text-sm text-amber-900">
            Nếu chỉ đổi giờ họp, dùng mục Dời lịch bên dưới để gửi giờ mới cho người được mời.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {onLapLich && (
              <button
                type="button"
                onClick={() => onLapLich(cuocHopId)}
                className="rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm font-semibold text-amber-950 transition hover:bg-amber-100"
              >
                Mở Calendar
              </button>
            )}
            <button
              type="button"
              onClick={() => setMoFormCapNhatKeHoach(true)}
              className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-900"
            >
              Cập nhật kế hoạch
            </button>
          </div>
        </div>
      )}
      {dangMoCapNhatKeHoach && (
        <p
          role="status"
          className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900"
        >
          Chỉnh sửa kế hoạch và trình duyệt lại. Có thể giữ lịch đã xác nhận nếu không đổi hình thức
          họp hoặc khai báo khách ngoài. Nếu cần đổi các thông tin này, phải xử lý hủy lịch trước.
        </p>
      )}
      {moFormCapNhatKeHoach && dangLapKeHoach && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"
        >
          Bản cập nhật đã được lưu. Kiểm tra lịch và tài liệu trước khi gửi duyệt.
        </p>
      )}
      {dangMoCapNhatKeHoach && chiTiet.trangThai === 'DA_DUYET' && (
        <button
          type="button"
          onClick={() => setMoFormCapNhatKeHoach(false)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700"
        >
          Hủy cập nhật
        </button>
      )}
      <div ref={phanLichRef} tabIndex={-1} className="scroll-mt-24">
        <LichCuaHoSo
          key={cuocHopId + '/' + chiTiet.trangThai}
          cuocHopId={cuocHopId}
          loaiHinh={chiTiet.loaiHinh}
          token={token}
          lichHopIdKeHoachDaDuyet={chiTiet.lichHopIdKeHoachDaDuyet}
          onTrangThaiDoiLich={setChoDoiLich}
          coQuyenTrinhLai={!chiXem && laThuKy && dangToChuc}
          onDaTrinhLai={(ketQua) => {
            setChiTiet((hienTai) => ({
              ...hienTai,
              trangThai: ketQua.trangThai,
              buocXuLyHienTai: ketQua.buocXuLyHienTai,
              duocToChuc: false,
            }))
            setThongBaoTiepNhan(ketQua.message)
            layChiTietDeXuat(cuocHopId, token)
              .then((chiTietMoi) => {
                setChiTiet(chiTietMoi)
                onDaTiepNhan?.(cuocHopId, chiTietMoi)
              })
              .catch(() =>
                setThongBaoTiepNhan(
                  'Đã trình lịch thay thế. Tải lại hồ sơ để xem người đang xử lý.',
                ),
              )
          }}
        />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(16rem,2fr)]">
        <section className="min-w-0 space-y-4 rounded-xl border border-blue-200 bg-blue-50/55 p-3 sm:p-4 phong-toi:border-phong-vien-xanh phong-toi:bg-phong-mat-noi">
          <div>
            <h3 className="font-bold text-blue-950 phong-toi:text-phong-xanh">
              {hienFormKeHoach ? 'Kế hoạch chuẩn bị trình' : 'Hồ sơ kế hoạch'}
            </h3>
            {(chiTiet.tenNguoiChuTri || chiTiet.tenNguoiDeXuat) && (
              <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {chiTiet.tenNguoiChuTri && (
                  <div>
                    <dt className="inline font-semibold">Chủ trì </dt>
                    <dd className="inline">{chiTiet.tenNguoiChuTri}</dd>
                  </div>
                )}
                {chiTiet.tenNguoiDeXuat && (
                  <div>
                    <dt className="inline font-semibold">Người đề xuất </dt>
                    <dd className="inline">{chiTiet.tenNguoiDeXuat}</dd>
                  </div>
                )}
              </dl>
            )}
          </div>
          {hienFormKeHoach ? (
            <>
              {loiLuaChon && (
                <p role="alert" className="text-sm text-red-800">
                  {loiLuaChon}
                </p>
              )}
              <div ref={formKeHoachRef} tabIndex={-1} className="scroll-mt-24">
                <FormKeHoachThuKy
                  luaChonChuTri={luaChonKeHoach?.nguoiChuTri}
                  luaChonThuKy={luaChonKeHoach?.thuKyCuocHop}
                  chiTiet={chiTiet}
                  token={token}
                  laBanCapNhat={moFormCapNhatKeHoach}
                  lyDoKhoa={
                    choDoiLich === true
                      ? 'Hãy xử lý lịch đang dời ở mục Lịch họp phía trên trước khi lưu kế hoạch.'
                      : choDoiLich === null
                        ? 'Cần tải thông tin lịch trước khi lưu kế hoạch.'
                        : ''
                  }
                  onDaLuu={(duLieu, ketQua) => {
                    if (duLieu.coKhachMoiBenNgoai !== chiTiet.coKhachMoiBenNgoai) {
                      setLuaChonKeHoach(null)
                    }
                    const thayDoi = {
                      ...duLieu,
                      trangThai: ketQua.trangThai,
                      buocXuLyHienTai: ketQua.buocXuLyHienTai,
                      duocLapKeHoach: true,
                      duocToChuc: false,
                    }
                    setChiTiet((hienTai) => ({ ...hienTai, ...thayDoi }))
                    onDaTiepNhan?.(cuocHopId, thayDoi)
                  }}
                />
              </div>
              <TaiLieuKeHoachThuKy
                luaChonKeHoach={luaChonKeHoach}
                lichHopIdKeHoachDaDuyet={chiTiet.lichHopIdKeHoachDaDuyet}
                nguoiChuTriId={chiTiet.nguoiChuTriId}
                cuocHopId={cuocHopId}
                token={token}
                loaiHinh={chiTiet.loaiHinh}
                onLapLich={dangLapKeHoach ? moFormLich : onLapLich}
                lichMoiTaoId={lichMoiTao?.lichHopId}
                vaiTroNguoiDeXuat={chiTiet.vaiTroNguoiDeXuat}
                choPhepThaoTac={dangLapKeHoach && choDoiLich === false}
                phanHoiKeHoach={chiTiet.phanHoiKeHoach}
                choDoiLich={choDoiLich === true}
                onDaTrinh={(chiTietMoi) => {
                  setChiTiet(chiTietMoi)
                  setMoFormCapNhatKeHoach(false)
                  onDaTiepNhan?.(cuocHopId, chiTietMoi)
                }}
              />
            </>
          ) : (
            <HoSoDaTrinh
              key={`${cuocHopId}/${buocXuLy}/${chiTiet.yeuCauBanGiaoId ?? ''}`}
              cuocHopId={cuocHopId}
              token={token}
              buocRaSoat={buocThuKyLanhDao ? buocXuLy : null}
              tenNguoiRaSoat={buocThuKyLanhDao ? chiTiet.tenNguoiDangXuLy : null}
              choChuyenCap={buocXuLy === 'CHO_GUI_CAP_TREN'}
              yeuCauDuyet={yeuCauDuyet}
              onDaXuLy={async (_, thongBao) => {
                setThongBaoTiepNhan(thongBao)
                const chiTietMoi = await layChiTietDeXuat(cuocHopId, token)
                setYeuCauDuyet(null)
                setChiTiet(chiTietMoi)
                onDaTiepNhan?.(cuocHopId, chiTietMoi)
              }}
            />
          )}
        </section>
        <DeXuatGoc key={cuocHopId} cuocHopId={cuocHopId} token={token} />
      </div>

      {buocThuKyLanhDao && loiHoSo && (
        <p role="alert" className="text-sm text-red-800">
          {loiHoSo}
        </p>
      )}
      {!chiXem && buocThuKyLanhDao && yeuCauThuKy && (
        <div className="space-y-3">
          <ThaoTacKeHoach
            key={`${yeuCauThuKy.yeuCauPheDuyetId}/${buocXuLy}`}
            cuocHopId={cuocHopId}
            yeuCauPheDuyetId={yeuCauThuKy.yeuCauPheDuyetId}
            token={token}
            cheDo={buocXuLy === 'CHO_THU_KY_LANH_DAO' ? 'choTiepNhan' : 'dangRaSoat'}
            onDangXuLy={setDangTiepNhan}
            onDaXuLy={async (_, thongBao) => {
              const chiTietMoi = await layChiTietDeXuat(cuocHopId, token)
              setChiTiet(chiTietMoi)
              onDaTiepNhan?.(cuocHopId, chiTietMoi)
              setThongBaoTiepNhan(thongBao)
            }}
          />
        </div>
      )}
      {loiTaiQuyenDuyet &&
        ['CHO_TRUONG_PHONG', 'CHO_TRUONG_NHOM', 'CHO_LANH_DAO'].includes(buocXuLy) && (
          <p role="alert" className="text-sm text-red-800">
            {loiTaiQuyenDuyet}
          </p>
        )}
      {!coTheTiepNhan && loiTiepNhan && (
        <p role="alert" className="text-sm text-red-800">
          {loiTiepNhan}
        </p>
      )}
    </div>
  )
}
