import Feedback from '../components/ui/Feedback.jsx'
import { nextAfterMeeting } from '../utils/workflowNext.js'
import { lazy, Suspense, useCallback, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useWorkspaceRoute } from '../router/useWorkspaceRoute.js'
import { urlMenu, urlHoSo, urlPhongHop, urlHoSoThamDu } from '../router/workspaceRoutes.js'
import PageLoading from '../components/ui/PageLoading.jsx'
import CuocHopDangDienRa from '../pages/thamdu/CuocHopDangDienRa.jsx'
import { dinhDangNgayGio } from '../utils/thoiGianCuocHop.js'
const PhongCuocHop = lazy(() => import('../pages/thamdu/PhongCuocHop.jsx'))
import BoCucChung from './BoCucChung.jsx'
const TongQuanCuocHop = lazy(() => import('../pages/TongQuanCuocHop.jsx'))
import TieuDeTongQuanCuocHop from '../pages/TieuDeTongQuanCuocHop.jsx'
const ChiTietDeXuat = lazy(() => import('../pages/thuky/ChiTietDeXuat.jsx'))
import { useKetNoiHoSo } from '../hooks/useKetNoiHoSo.js'
import { useSoViecChoXuLy } from './useSoViecChoXuLy.js'
import { layMenuKhongGianLamViec } from './menuKhongGianLamViec.js'

export default function KhongGianLamViec({ nguoiDung, loi, onDangXuat }) {
  const { maVaiTro, token } = nguoiDung
  useKetNoiHoSo(token)
  const laQuanLy = maVaiTro === 'LANH_DAO' || (maVaiTro === 'CAN_BO' && nguoiDung.truongPhong)
  const [thongBaoChuyenBuoc, setThongBaoChuyenBuoc] = useState('')
  const [hopVuaKetThuc, setHopVuaKetThuc] = useState(null)
  const laTruongVanPhong = nguoiDung.truongPhong && nguoiDung.tenPhongBan?.trim().toLocaleLowerCase('vi') === 'văn phòng'
  const cacMuc = layMenuKhongGianLamViec(maVaiTro, laQuanLy, laTruongVanPhong)
  const { route, navigate, mucDangChon, chonMuc: chonRoute, setHoSoDangXem, moPhongHop, moLich, quayLaiHoSo, chonTabPhong } = useWorkspaceRoute(cacMuc)
  const { hoSo: hoSoDangXem, phongHop, lapLich: lichDangMoTuHoSo, tuViec: tuViecChoXuLy, mucVanBan: mucVanBanBanDau, dich: dichThongBao } = route

  const { duLieu, soMuc, soTab } = useSoViecChoXuLy(token, cacMuc)
  const mucHienTai = cacMuc.find((muc) => muc.id === mucDangChon)
  const TrangHienTai = mucHienTai?.Trang

  function chonMuc(id, tuViec = false, mucVanBan = null, dich = null) {
    setThongBaoChuyenBuoc('')
    chonRoute(id, tuViec, mucVanBan, dich)
  }

  function chuyenBuoc(id, thongBao, mucVanBan = null) {
    if (!cacMuc.some(muc => muc.id === id)) return
    chonMuc(id, false, mucVanBan)
    setThongBaoChuyenBuoc(thongBao)
    window.scrollTo(0, 0)
  }

  function xemHoSo(id, chiXem = true) {
    setHoSoDangXem({ id, tab: 'thong-tin', chiXem })
  }

  const veTongQuan = useCallback(() => {
    navigate(urlMenu(mucDangChon), { replace: true })
    window.scrollTo(0, 0)
  }, [navigate, mucDangChon])

  const sauKhiKetThuc = useCallback((hop) => {
    setHopVuaKetThuc(hop)
    const dich = nextAfterMeeting(hop)
    if (dich.tab) navigate(urlHoSo(hop.cuocHopId, dich.tab, { chiXem: dich.chiXem, nguon: mucDangChon }), { replace: true })
    else navigate(urlMenu(maVaiTro === 'ADMIN' ? 'tong-quan' : dich.menu), { replace: true })
    window.scrollTo(0, 0)
  }, [navigate, mucDangChon, maVaiTro])

  function moHoSoTuPhongHop(id, laThuKyToChuc) {
    setHoSoDangXem({ id, tab: 'ke-hoach', chiXem: !laThuKyToChuc })
  }

  function moThongBao(muc) {
    const { cuocHopId, loai } = muc
    // Thông báo nhóm cũ chỉ còn giá trị lịch sử.
    if (muc.nhomId != null || muc.bauLaiYeuCauId != null || loai?.startsWith('NHOM_')) return
    if (cuocHopId == null) return
    if (loai === 'CUOC_HOP_BAT_DAU' || loai?.startsWith('BAU_CHON')) {
      moPhongHop(loai?.startsWith('BAU_CHON') ? `${cuocHopId}/bau-chon` : cuocHopId)
      return
    }
    if (loai === 'DOI_LICH_KET_QUA' || (loai === 'DOI_LICH_CAP_NHAT'
      && /^(Đã xác nhận giờ họp mới|Hệ thống đã giữ lịch họp cũ|Giữ lịch họp cũ)$/.test(muc.tieuDe))) {
      chonMuc('phan-hoi-doi-lich', false, null, { id: muc.id, cuocHopId, nhatKy: true })
      return
    }
    if (loai === 'DOI_LICH_CAN_XU_LY' || loai === 'DOI_LICH_CAP_NHAT') {
      setHoSoDangXem({ id: cuocHopId, tab: 'ke-hoach', chiXem: false })
      return
    }
    if (loai === 'DOI_LICH' || loai?.includes('LOI_MOI') || loai === 'MOI_HOP') {
      chonMuc(loai === 'DOI_LICH' ? 'phan-hoi-doi-lich' : 'loi-moi', false, null, { id: muc.id, cuocHopId })
      return
    }
    const tab = loai?.startsWith('BIEN_BAN') ? 'bien-ban' : loai?.startsWith('KET_LUAN') ? 'ket-luan' : 'ke-hoach'
    if (['BIEN_BAN_DA_PHAT_HANH', 'KET_LUAN_DA_PHAT_HANH'].includes(loai)) {
      navigate(urlHoSoThamDu(cuocHopId, tab, 'van-ban-da-phat-hanh'))
      return
    }
    setHoSoDangXem({ id: cuocHopId, tab, chiXem: false })
  }

  if (route.redirect) return <Navigate replace to={route.redirect} />
  if (route.invalid) return <BoCucChung nguoiDung={nguoiDung} onDangXuat={onDangXuat} dieuHuong={cacMuc} soMuc={soMuc}
    mucDangChon="" tenTrang="Không tìm thấy trang" onChonMuc={chonMuc} onMoThongBao={moThongBao}>
    <Feedback variant="warning">Địa chỉ không tồn tại hoặc không thuộc menu của tài khoản này.</Feedback>
    <Link className="text-brand-action underline" to="/tong-quan">Về tổng quan</Link>
  </BoCucChung>
  if (phongHop) {
    const { id, tab, chiXem, nhom } = phongHop
    return <Suspense fallback={<PageLoading />}><PhongCuocHop key={id + '/' + chiXem} cuocHopId={id} nguoiDung={nguoiDung} chiXemHoSo={chiXem}
      soViec={{
        'bieu-quyet': duLieu['bieu-quyet']?.hoSo?.filter((muc) => muc.cuocHopId === id).length,
        'bau-chon': duLieu['bau-chon']?.hoSo?.filter((muc) => muc.cuocHopId === id).length,
      }}
      mucBanDau={tab} mucRoute={tab ?? ''} nhomHoSoRoute={nhom} onMucChange={chonTabPhong}
      onQuayLai={veTongQuan} onDaKetThuc={sauKhiKetThuc} onMoHoSo={moHoSoTuPhongHop} onMoThongBao={moThongBao} /></Suspense>
  }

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
      {thongBaoChuyenBuoc && <Feedback variant="success">{thongBaoChuyenBuoc}</Feedback>}
      {oTongQuan && (
        <TieuDeTongQuanCuocHop
          coDeXuat={cacMuc.some(({ id }) => id === 'de-xuat-cua-toi')}
          coLichHop={cacMuc.some(({ id }) => id === 'lich-hop')}
          thuKyMacDinh={laQuanLy ? nguoiDung.tenThuKyMacDinh ?? '' : undefined}
          onMoMuc={chonMuc}
        />
      )}
      {mucDangChon !== 'bau-chon' && <CuocHopDangDienRa token={token} onMoPhongHop={moPhongHop} oTongQuan={oTongQuan} />}
      {oTongQuan && hopVuaKetThuc && (
        <section aria-label="Cuộc họp vừa kết thúc" className="rounded-xl border border-blue-200 phong-toi:border-phong-vien-xanh bg-blue-50 phong-toi:bg-phong-nhan-xanh p-4">
          <p role="status" className="font-semibold">Cuộc họp «{hopVuaKetThuc.tieuDe}» đã kết thúc.</p>
          <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">{dinhDangNgayGio(hopVuaKetThuc.thoiGianKetThucThucTe)}</p>
          <Link to={urlPhongHop(hopVuaKetThuc.cuocHopId, 'tai-lieu', { chiXem: true, nguon: mucDangChon })}
            className="mt-2 inline-block text-sm font-semibold text-blue-900 underline phong-toi:text-phong-xanh">
            Hồ sơ và tài liệu cuộc họp
          </Link>
          {hopVuaKetThuc.laThuKyToChuc && <p className="mt-1 text-sm">Soạn biên bản và kết luận, trình duyệt rồi theo dõi phát hành.</p>}
          {(hopVuaKetThuc.laChuTri || hopVuaKetThuc.laThuKyToChuc) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {[['bien-ban', 'Mở biên bản'], ['ket-luan', 'Mở kết luận']].map(([tab, ten]) => (
                <button type="button" key={tab} className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-900 hover:bg-blue-100 phong-toi:border-phong-vien-xanh phong-toi:text-phong-xanh phong-toi:hover:bg-phong-mat-noi"
                  onClick={() => setHoSoDangXem({ id: hopVuaKetThuc.cuocHopId, tab, chiXem: !hopVuaKetThuc.laThuKyToChuc })}>
                  {ten}
                </button>
              ))}
            </div>
          )}

        </section>
      )}
      {loi && (
        <p role="alert" className="rounded-xl border border-red-200 phong-toi:border-phong-vien-do bg-red-50 phong-toi:bg-phong-nhan-do p-4 text-sm text-red-800 phong-toi:text-phong-do">
          {loi}
        </p>
      )}

      <Suspense fallback={<PageLoading />}>{hoSoDangXem ? (
        <ChiTietDeXuat key={hoSoDangXem.id + "/" + hoSoDangXem.chiXem} cuocHopId={hoSoDangXem.id} token={token} nguoiDung={nguoiDung}
          onMoPhongHop={moPhongHop} nguon={mucDangChon} chiXem={hoSoDangXem.chiXem} tabBanDau={hoSoDangXem.tab} tabRoute={hoSoDangXem.tab} onTabChange={(tab) => setHoSoDangXem({ ...hoSoDangXem, tab })} onQuayLai={() => setHoSoDangXem(null)}
          onLapLich={moLich} />
      ) : TrangHienTai ? (
        <TrangHienTai
          key={`${mucDangChon}:${tuViecChoXuLy ?? false}:${lichDangMoTuHoSo?.id ?? ''}:${mucDangChon === 'phan-hoi-doi-lich' ? dichThongBao?.cuocHopId ?? '' : ''}`}
          tuViecChoXuLy={tuViecChoXuLy}
          soViecCho={soMuc[mucDangChon]}
          soTab={soTab}
          duLieuBauChon={duLieu['bau-chon']}
          doiLichCanXuLy={duLieu['doi-lich-can-xu-ly']?.hoSo}
          onMoDoiLich={(id) => setHoSoDangXem({ id, tab: 'ke-hoach', chiXem: false })}
          mucVanBanBanDau={mucVanBanBanDau}
          onMucVanBanChange={(tab) => chonMuc(mucDangChon, tuViecChoXuLy, tab)}
          onXemHoSo={(id, tab) => setHoSoDangXem({ id, tab, chiXem: false })}
          onMoLoiMoi={(id, nghiQuyet) => chonMuc('loi-moi', false, null, id ? { cuocHopId: id, nghiQuyet } : null)}
          cuocHopCanDuyet={route.duyet}
          onMoKeHoachDuyet={(id) => navigate(urlMenu('ho-so-cho-duyet', { tab: 'ke-hoach', duyet: id }))}
          onMoVanBan={mucDangChon === 'ho-so-sau-hop'
            ? (id, tab) => setHoSoDangXem({ id, tab, chiXem: false }) : undefined}
          onMoPhongHop={moPhongHop}
          onMoMuc={chonMuc}
          onChuyenBuoc={chuyenBuoc}
          onXemCuocHop={laQuanLy ? xemHoSo : undefined}
          token={token}
          nguoiDung={nguoiDung}
          dichThongBao={dichThongBao}
          onMoThongBao={moThongBao}
          hienTrangTrong={mucDangChon === 'phan-hoi-doi-lich'}
          onMoHoSo={mucDangChon === 'lich-hop' ? (id) => setHoSoDangXem({ id, tab: 'ke-hoach', chiXem: false }) : undefined}
          chiXemBanGiao={mucDangChon === 'cuoc-hop-duoc-giao'}
          chiXemRaSoat={mucDangChon === 'ho-so-ra-soat'}
          chiXemChuyenCap={mucDangChon === 'ho-so-chuyen-cap'}
          chiXemPhanHoi={mucDangChon === 'phan-hoi-ke-hoach'}
          cuocHopLapLich={lichDangMoTuHoSo?.id}
          onQuayLaiHoSo={lichDangMoTuHoSo ? quayLaiHoSo : undefined}
          onLapLich={moLich}
        />
      ) : (
        <TongQuanCuocHop
          token={token}
          coTheMoDanhSach={cacMuc.some((muc) => muc.id === 'de-xuat')}
          onMoDanhSach={() => chonMuc('de-xuat')}
          duLieuViec={duLieu}
          cacMucXuLy={cacMuc.map((muc) => muc.id)}
          onMoMuc={chonMuc}
          onChuyenBuoc={chuyenBuoc}
          onXemCuocHop={xemHoSo}
          coTheXemMoiHoSo={laQuanLy}
          onMoDoiLich={(id) => setHoSoDangXem({ id, tab: 'ke-hoach', chiXem: false })}
          onSoanVanBan={(id, tab) => setHoSoDangXem({ id, tab, chiXem: false })}
        />
      )}</Suspense>
    </BoCucChung>
  )
}
