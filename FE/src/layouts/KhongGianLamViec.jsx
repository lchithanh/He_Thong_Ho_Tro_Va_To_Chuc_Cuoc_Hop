import MoiPhanPhoi from '../pages/sau-hop/MoiPhanPhoi.jsx'
import { useMoThongBao } from './useMoThongBao.js'
import { NoiDungTongQuan } from './NoiDungTongQuan.jsx'
import ChotLichNhanh from '../components/ChotLichNhanh.jsx'
import DeXuatDoiLich from '../components/DeXuatDoiLich.jsx'
import { phanHoiDoiLich as guiYKienChuTri } from '../api/nghiepVuCuocHopApi.js'
import { xepDoiLich } from '../utils/uuTienDoiLich.js'
import { docNhap, khoaNhap } from '../features/ghi-chu/nhapSoTay.js'
import { menuCanBo } from './dieuHuongTheoViec.js'
import { useCallback, useState } from 'react'
import { useDieuHuongUrl } from './useDieuHuongUrl.js'
import { docUrl, taoUrl } from './dieuHuongUrl.js'
import KhungLoiGiaoDien from '../components/KhungLoiGiaoDien.jsx'
import CuocHopDangDienRa from '../pages/phong-hop/CuocHopDangDienRa.jsx'
import PhongCuocHop from '../pages/phong-hop/TrangPhongCuocHop.jsx'
import BoCucChung from './BoCucChung.jsx'
import TrangTongQuan from '../pages/tong-quan/TrangTongQuan.jsx'
import TieuDeTongQuan from '../pages/tong-quan/TieuDeTongQuan.jsx'
import ChiTietDeXuat from '../pages/ho-so/TrangChiTietHoSo.jsx'
import { useKetNoiHoSo } from '../services/useKetNoiHoSo.js'
import { useSoViecChoXuLy } from './useSoViecChoXuLy.js'
import { layMenuKhongGianLamViec } from './menuKhongGianLamViec.js'

export default function KhongGianLamViec({ nguoiDung, loi, onDangXuat }) {
  const { maVaiTro, token } = nguoiDung
  useKetNoiHoSo(token)
  const laQuanLy = maVaiTro === 'LANH_DAO' || (maVaiTro === 'CAN_BO' && nguoiDung.truongPhong)
  const [route, diDen] = useDieuHuongUrl()
  const [thongBaoHuy, setThongBaoHuy] = useState(null)
  const [hopVuaKetThuc, setHopVuaKetThuc] = useState(null)
  const [loiSaoChepNhap, setLoiSaoChepNhap] = useState('')
  const ghiChuCucBo = hopVuaKetThuc?.laThuKyToChuc
    ? docNhap(khoaNhap(nguoiDung.nguoiDungId, hopVuaKetThuc.cuocHopId))
    : null
  const mucTheoVaiTro = layMenuKhongGianLamViec(maVaiTro, laQuanLy)
  const mucYeuCau = route.loai === 'lam-viec' ? route.muc : route.tu || 'tong-quan'
  const hopLeMuc = mucYeuCau === 'tong-quan' || mucTheoVaiTro.some((m) => m.id === mucYeuCau)
  const mucDangChon = hopLeMuc ? mucYeuCau : 'tong-quan'
  const mucVanBanBanDau = route.loai === 'lam-viec' ? route.tab : null
  const tuViecChoXuLy = route.loai === 'lam-viec' && route.viec === true
  const hoSoDangXem =
    route.loai === 'ho-so' ? { id: route.id, tab: route.tab, chiXem: route.chiXem } : null
  const lichDangMoTuHoSo =
    route.loai === 'lam-viec' && mucDangChon === 'lich-hop' && route.lapLich
      ? { id: route.lapLich, mucTruoc: route.tu }
      : null
  const dichThongBao =
    route.loai === 'lam-viec' && route.dich
      ? {
          id: route.thongBao || route.dich,
          cuocHopId: route.dich,
          lanMo: route.thongBao || route.dich,
          loai: mucDangChon === 'van-ban-da-phat-hanh' ? route.tab : undefined,
          nhatKy: route.nhatKy,
          daHuy: route.daHuy,
          noiDung:
            thongBaoHuy?.id === route.thongBao
              ? thongBaoHuy.noiDung
              : route.daHuy
                ? 'Lịch hoặc cuộc họp đã thay đổi/hủy. Xem thông báo gốc để biết chi tiết.'
                : undefined,
        }
      : null

  const [xacNhanLich, setXacNhanLich] = useState(null)
  const { duLieu, soMuc, soTab, hoSoDuocXem } = useSoViecChoXuLy(token, mucTheoVaiTro)
  const cacMuc =
    maVaiTro === 'CAN_BO' && !laQuanLy
      ? menuCanBo(mucTheoVaiTro, hoSoDuocXem, soMuc, nguoiDung.nguoiDungId, mucDangChon)
      : mucTheoVaiTro
  const mucHienTai = cacMuc.find((muc) => muc.id === mucDangChon)
  const TrangHienTai = mucHienTai?.Trang

  function chonMuc(id, tuViec = false, mucVanBan = null, dich = {}) {
    diDen({ loai: 'lam-viec', muc: id, tab: mucVanBan, viec: tuViec === true, ...dich })
  }

  function setHoSoDangXem(hoSo) {
    if (!hoSo) return chonMuc(mucDangChon)
    diDen({ loai: 'ho-so', id: hoSo.id, tab: hoSo.tab, chiXem: hoSo.chiXem, tu: mucDangChon })
  }

  function xemHoSo(id, chiXem = true) {
    setHoSoDangXem({ id, tab: 'thong-tin', chiXem })
  }

  function moPhongHop(id) {
    const dich = docUrl('#cuoc-hop/' + id)
    if (dich.loai !== 'phong') return
    const cungPhong = route.loai === 'phong' && route.id === dich.id
    diDen({
      ...dich,
      tu: mucDangChon,
      hoSoTab: cungPhong ? route.hoSoTab : hoSoDangXem?.id === dich.id ? hoSoDangXem.tab : null,
      chiXem: cungPhong ? route.chiXem : hoSoDangXem?.chiXem === true,
    })
    if (route.loai !== 'phong' || route.id !== dich.id) window.scrollTo(0, 0)
  }

  const roiPhongHop = useCallback(() => {
    if (route.loai === 'phong' && route.hoSoTab) {
      diDen({
        loai: 'ho-so',
        id: route.id,
        tab: route.hoSoTab,
        chiXem: route.chiXem,
        tu: mucDangChon,
      })
    } else diDen({ loai: 'lam-viec', muc: mucDangChon })
    window.scrollTo(0, 0)
  }, [route.loai, route.id, route.hoSoTab, route.chiXem, mucDangChon, diDen])

  const sauKhiKetThuc = useCallback(
    (hop) => {
      setHopVuaKetThuc(hop)
      setLoiSaoChepNhap('')
      diDen({ loai: 'lam-viec', muc: 'tong-quan' }, true)
      window.scrollTo(0, 0)
    },
    [diDen],
  )

  function moHoSoTuPhongHop(id, laThuKyToChuc, daKetThuc = false) {
    setHoSoDangXem({ id, tab: daKetThuc ? 'bien-ban' : 'ke-hoach', chiXem: !laThuKyToChuc })
  }

  function lapLichTuHoSo(id) {
    diDen({ loai: 'lam-viec', muc: 'lich-hop', lapLich: id, tu: mucDangChon })
  }

  const { moThongBao } = useMoThongBao({
    setHoSoDangXem,
    chonMuc,
    moPhongHop,
    hoSoDuocXem,
    setThongBaoHuy,
    diDen,
    mucDangChon,
  })

  if (route.loai === 'phong') {
    const { id, tab } = route
    const chiXemHoSo = tab === 'luu-tru'
    return (
      <KhungLoiGiaoDien resetKey={taoUrl(route)} onQuayLai={roiPhongHop}>
        <MoiPhanPhoi token={token} />
        <PhongCuocHop
          key={id}
          cuocHopId={id}
          nguoiDung={nguoiDung}
          chiXemHoSo={chiXemHoSo}
          soViec={{
            'bieu-quyet': duLieu['bieu-quyet']?.hoSo?.filter((m) => Number(m.cuocHopId) === id)
              .length,
            'bau-chon': duLieu['bau-chon']?.hoSo?.filter((m) => Number(m.cuocHopId) === id).length,
          }}
          mucBanDau={chiXemHoSo ? 'tai-lieu' : tab}
          onChonMuc={(muc) => diDen({ ...route, tab: chiXemHoSo ? 'luu-tru' : muc })}
          onQuayLai={roiPhongHop}
          onDaKetThuc={sauKhiKetThuc}
          onMoHoSo={moHoSoTuPhongHop}
          onMoThongBao={moThongBao}
        />
      </KhungLoiGiaoDien>
    )
  }

  const canDoiLich = (duLieu['phan-hoi-doi-lich']?.hoSo || [])
    .filter((m) => m.laChuTri)
    .sort(xepDoiLich)
  const oTongQuan = !hoSoDangXem && !TrangHienTai

  return (
    <BoCucChung
      nguoiDung={nguoiDung}
      onDangXuat={onDangXuat}
      dieuHuong={cacMuc}
      soMuc={soMuc}
      mucDangChon={mucDangChon}
      tenTrang={hoSoDangXem ? 'Hồ sơ cuộc họp' : undefined}
      onChonMuc={chonMuc}
      onMoThongBao={moThongBao}
    >
      {xacNhanLich && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-950"
        >
          <span>
            Đã ghi nhận phản hồi “{xacNhanLich.y ? 'Đồng ý' : 'Không đồng ý'}” cho cuộc họp{' '}
            <strong>{xacNhanLich.ten}</strong>.
          </span>
          <button
            type="button"
            className="font-semibold underline"
            onClick={() => setXacNhanLich(null)}
          >
            Đóng
          </button>
        </div>
      )}
      {mucDangChon !== 'phan-hoi-doi-lich' && canDoiLich.length > 0 && (
        <div className="space-y-2">
          <DeXuatDoiLich
            key={canDoiLich[0].lichHopId}
            muc={canDoiLich[0]}
            gui={async (y) => {
              await guiYKienChuTri(canDoiLich[0].lichHopId, y, token)
              setXacNhanLich({ y, ten: canDoiLich[0].tieuDe })
            }}
            mo={() => chonMuc('phan-hoi-doi-lich', true)}
          />
          {canDoiLich.length > 1 && (
            <button
              type="button"
              className="text-sm font-semibold underline"
              onClick={() => chonMuc('phan-hoi-doi-lich', true)}
            >
              Xem cả {canDoiLich.length} đề xuất cần phản hồi
            </button>
          )}
        </div>
      )}
      {(!hopLeMuc || route.loai === 'loi' || route.loai === 'quan-tri') && (
        <p
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
        >
          Địa chỉ không khả dụng trong không gian hiện tại. Đang hiển thị tổng quan.
        </p>
      )}
      {oTongQuan && (
        <ChotLichNhanh
          token={token}
          danhSach={duLieu['doi-lich-can-xu-ly']?.hoSo}
          onMo={(id) => setHoSoDangXem({ id, tab: 'ke-hoach', chiXem: false })}
        />
      )}
      {oTongQuan && (
        <TieuDeTongQuan
          nguoiDung={nguoiDung}
          coDeXuat={cacMuc.some(({ id }) => id === 'de-xuat-cua-toi')}
          coLichHop={cacMuc.some(({ id }) => id === 'lich-hop')}
          thuKyMacDinh={laQuanLy ? (nguoiDung.tenThuKyMacDinh ?? '') : undefined}
          onMoMuc={chonMuc}
        />
      )}
      {!oTongQuan && mucDangChon !== 'bau-chon' && (
        <CuocHopDangDienRa token={token} onMoPhongHop={moPhongHop} />
      )}
      {oTongQuan && hopVuaKetThuc && (
        <NoiDungTongQuan
          hopVuaKetThuc={hopVuaKetThuc}
          setHopVuaKetThuc={setHopVuaKetThuc}
          ghiChuCucBo={ghiChuCucBo}
          setLoiSaoChepNhap={setLoiSaoChepNhap}
          loiSaoChepNhap={loiSaoChepNhap}
          setHoSoDangXem={setHoSoDangXem}
        />
      )}
      {loi && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 phong-toi:border-phong-vien-do bg-red-50 phong-toi:bg-phong-nhan-do p-4 text-sm text-red-800 phong-toi:text-phong-do"
        >
          {loi}
        </p>
      )}

      {hoSoDangXem ? (
        <ChiTietDeXuat
          key={hoSoDangXem.id}
          cuocHopId={hoSoDangXem.id}
          token={token}
          nguoiDung={nguoiDung}
          onMoPhongHop={moPhongHop}
          chiXem={hoSoDangXem.chiXem}
          tabBanDau={hoSoDangXem.tab}
          onChonTab={(tab) => diDen({ ...route, tab })}
          onQuayLai={() => setHoSoDangXem(null)}
          onLapLich={lapLichTuHoSo}
        />
      ) : TrangHienTai ? (
        <TrangHienTai
          key={`${mucDangChon}:${tuViecChoXuLy}:${mucVanBanBanDau ?? ''}:${dichThongBao?.id ?? ''}:${lichDangMoTuHoSo?.id ?? ''}`}
          tuViecChoXuLy={tuViecChoXuLy}
          soViecCho={soMuc[mucDangChon]}
          soTab={soTab}
          luotCanBau={duLieu['bau-chon']?.hoSo}
          doiLichCanXuLy={duLieu['doi-lich-can-xu-ly']?.hoSo}
          onMoDoiLich={(id) => setHoSoDangXem({ id, tab: 'ke-hoach', chiXem: false })}
          mucVanBanBanDau={mucVanBanBanDau}
          onChonTabVanBan={(tab) => chonMuc(mucDangChon, tuViecChoXuLy, tab)}
          onMoVanBan={
            mucDangChon === 'ho-so-sau-hop'
              ? (id, tab) => setHoSoDangXem({ id, tab, chiXem: false })
              : undefined
          }
          onMoPhongHop={moPhongHop}
          onMoMuc={chonMuc}
          onXemCuocHop={laQuanLy ? xemHoSo : undefined}
          token={token}
          nguoiDung={nguoiDung}
          dichThongBao={dichThongBao}
          onMoThongBao={moThongBao}
          hienTrangTrong={mucDangChon === 'phan-hoi-doi-lich'}
          onMoHoSo={(id) =>
            setHoSoDangXem({
              id,
              tab: mucDangChon === 'lich-hop' ? 'ke-hoach' : 'thong-tin',
              chiXem: false,
            })
          }
          chiXemBanGiao={mucDangChon === 'cuoc-hop-duoc-giao'}
          chiXemRaSoat={mucDangChon === 'ho-so-ra-soat'}
          chiXemChuyenCap={mucDangChon === 'ho-so-chuyen-cap'}
          chiXemPhanHoi={mucDangChon === 'phan-hoi-ke-hoach'}
          cuocHopLapLich={lichDangMoTuHoSo?.id}
          onQuayLaiHoSo={
            lichDangMoTuHoSo
              ? () =>
                  diDen({
                    loai: 'ho-so',
                    id: lichDangMoTuHoSo.id,
                    tab: 'ke-hoach',
                    tu: lichDangMoTuHoSo.mucTruoc,
                  })
              : undefined
          }
          onLapLich={lapLichTuHoSo}
        />
      ) : (
        <TrangTongQuan
          key={nguoiDung.nguoiDungId}
          nguoiDung={nguoiDung}
          cuocHopDangDienRa={
            <CuocHopDangDienRa token={token} onMoPhongHop={moPhongHop} oTongQuan />
          }
          token={token}
          coTheMoDanhSach={cacMuc.some((muc) => muc.id === 'de-xuat')}
          onMoDanhSach={() => chonMuc('de-xuat')}
          duLieuViec={duLieu}
          cacMucXuLy={cacMuc.map((muc) => muc.id)}
          onMoMuc={chonMuc}
          onXemCuocHop={xemHoSo}
          coTheXemMoiHoSo={laQuanLy}
          onMoDoiLich={(id) => setHoSoDangXem({ id, tab: 'ke-hoach', chiXem: false })}
          onSoanVanBan={(id, tab) => setHoSoDangXem({ id, tab, chiXem: false })}
        />
      )}
      <MoiPhanPhoi token={token} />
    </BoCucChung>
  )
}
