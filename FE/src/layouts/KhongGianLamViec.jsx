import { dichXuLy, menuCanBo } from './dieuHuongTheoViec.js'
import { useCallback, useEffect, useRef, useState } from 'react'
import CuocHopDangDienRa from '../pages/thamdu/CuocHopDangDienRa.jsx'
import { dinhDangNgayGio } from '../utils/thoiGianCuocHop.js'
import PhongCuocHop from '../pages/thamdu/PhongCuocHop.jsx'
import BoCucChung from './BoCucChung.jsx'
import TongQuanCuocHop from '../pages/TongQuanCuocHop.jsx'
import TieuDeTongQuanCuocHop from '../pages/TieuDeTongQuanCuocHop.jsx'
import ChiTietDeXuat from '../pages/thuky/ChiTietDeXuat.jsx'
import { useKetNoiHoSo } from '../services/useKetNoiHoSo.js'
import { useSoViecChoXuLy } from './useSoViecChoXuLy.js'
import { layMenuKhongGianLamViec } from './menuKhongGianLamViec.js'

function docPhongHopTuHash() {
  return /^#cuoc-hop\/([1-9]\d{0,9}(?:\/(?:tai-lieu|bau-chon|bieu-quyet))?)$/.exec(window.location.hash)?.[1] ?? null
}

export default function KhongGianLamViec({ nguoiDung, loi, onDangXuat }) {
  const { maVaiTro, token } = nguoiDung
  useKetNoiHoSo(token)
  const laQuanLy = maVaiTro === 'LANH_DAO' || (maVaiTro === 'CAN_BO' && nguoiDung.truongPhong)
  const [mucVanBanBanDau, setMucVanBanBanDau] = useState(null)
  const [tuViecChoXuLy, setTuViecChoXuLy] = useState(false)
  const [mucDangChon, setMucDangChon] = useState('tong-quan')
  const [lichDangMoTuHoSo, setLichDangMoTuHoSo] = useState(null)
  const [hoSoDangXem, setHoSoDangXem] = useState(null)
  const lanMoVanBan = useRef(0)
  const [dichThongBao, setDichThongBao] = useState(null)
  const [hopVuaKetThuc, setHopVuaKetThuc] = useState(null)
  const [phongHopId, setPhongHopId] = useState(docPhongHopTuHash)
  useEffect(() => {
    const capNhat = () => setPhongHopId(docPhongHopTuHash())
    window.addEventListener('hashchange', capNhat)
    return () => window.removeEventListener('hashchange', capNhat)
  }, [])

  const laTruongVanPhong = nguoiDung.truongPhong && nguoiDung.tenPhongBan?.trim().toLocaleLowerCase('vi') === 'văn phòng'
  const mucTheoVaiTro = layMenuKhongGianLamViec(maVaiTro, laQuanLy, laTruongVanPhong)

  const { duLieu, soMuc, soTab, hoSoDuocXem } = useSoViecChoXuLy(token, mucTheoVaiTro)
  const cacMuc = maVaiTro === 'CAN_BO' && !laQuanLy
    ? menuCanBo(mucTheoVaiTro, hoSoDuocXem, soMuc, nguoiDung.nguoiDungId, mucDangChon)
    : mucTheoVaiTro
  const mucHienTai = cacMuc.find((muc) => muc.id === mucDangChon)
  const TrangHienTai = mucHienTai?.Trang

  function chonMuc(id, tuViec = false, mucVanBan = null) {
    setMucVanBanBanDau(mucVanBan)
    setDichThongBao(null)
    setTuViecChoXuLy(tuViec === true)
    setHoSoDangXem(null)
    setLichDangMoTuHoSo(null)
    setMucDangChon(id)
  }

  function xemHoSo(id, chiXem = true) {
    setHoSoDangXem({ id, tab: 'thong-tin', chiXem })
  }


  function moPhongHop(id) {
    window.location.hash = `cuoc-hop/${id}`
    setPhongHopId(String(id))
    window.scrollTo(0, 0)
  }

  const roiPhongHop = useCallback(() => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    setPhongHopId(null)
    window.scrollTo(0, 0)
  }, [])

  const veTongQuan = useCallback(() => {
    roiPhongHop()
    setDichThongBao(null)
    setHoSoDangXem(null)
    setLichDangMoTuHoSo(null)
    setMucDangChon('tong-quan')
    setTuViecChoXuLy(false)
  }, [roiPhongHop])

  const sauKhiKetThuc = useCallback((hop) => {
    setHopVuaKetThuc(hop)
    veTongQuan()
  }, [veTongQuan])

  function moHoSoTuPhongHop(id, laThuKyToChuc) {
    veTongQuan()
    setHoSoDangXem({ id, tab: 'ke-hoach', chiXem: !laThuKyToChuc })
  }

  function moThongBao(muc) {
    if (phongHopId) veTongQuan()
    const { cuocHopId, loai } = muc
    // Thông báo nhóm cũ chỉ còn giá trị lịch sử.
    if (muc.nhomId != null || muc.bauLaiYeuCauId != null || loai?.startsWith('NHOM_')) return
    if (cuocHopId == null) return
    // Người nhận văn bản có thể không được xem đề xuất gốc.
    if (['BIEN_BAN_DA_PHAT_HANH', 'KET_LUAN_DA_PHAT_HANH', 'BIEN_BAN_DIEU_CHINH', 'KET_LUAN_DIEU_CHINH'].includes(loai)) {
      chonMuc('van-ban-da-phat-hanh')
      setDichThongBao({ id: muc.id, lanMo: ++lanMoVanBan.current, cuocHopId, loai: loai.startsWith('BIEN_BAN') ? 'bien-ban' : 'ket-luan' })
      window.scrollTo(0, 0)
      return
    }
    const dich = dichXuLy(loai)
    if (dich) {
      chonMuc(dich[0], false, dich[1])
      setDichThongBao({ id: muc.id, cuocHopId, lanMo: ++lanMoVanBan.current })
      window.scrollTo(0, 0)
      return
    }
    if (loai === 'LICH_HOP_GIA_HAN') {
      chonMuc('lich-hop')
      return
    }
    if (loai === 'BIEU_QUYET_MO') {
      moPhongHop(`${cuocHopId}/bieu-quyet`)
      return
    }
    if (loai === 'CUOC_HOP_BAT_DAU' || loai?.startsWith('BAU_CHON')) {
      moPhongHop(loai?.startsWith('BAU_CHON') ? `${cuocHopId}/bau-chon` : cuocHopId)
      return
    }
    if (loai === 'DOI_LICH_KET_QUA' || (loai === 'DOI_LICH_CAP_NHAT'
      && /^(Đã xác nhận giờ họp mới|Hệ thống đã giữ lịch họp cũ|Giữ lịch họp cũ)$/.test(muc.tieuDe))) {
      chonMuc('phan-hoi-doi-lich')
      setDichThongBao({ id: muc.id, cuocHopId, nhatKy: true })
      return
    }
    if (loai === 'DOI_LICH_NAM_THONG_TIN' || (loai === 'DOI_LICH_CAP_NHAT'
      && !hoSoDuocXem.some(hoSo => String(hoSo.cuocHopId) === String(cuocHopId)))) {
      chonMuc('phan-hoi-doi-lich')
      setDichThongBao({ id: muc.id, cuocHopId })
      return
    }
    if (loai === 'LICH_HOP_HUY' || loai === 'CUOC_HOP_HUY') {
      if (hoSoDuocXem.some(hoSo => String(hoSo.cuocHopId) === String(cuocHopId))) {
        setHoSoDangXem({ id: cuocHopId, tab: 'ke-hoach', chiXem: true })
      } else {
        chonMuc('loi-moi')
        setDichThongBao({ id: muc.id, cuocHopId, daHuy: true, noiDung: muc.noiDung })
      }
      window.scrollTo(0, 0)
      return
    }
    if (loai === 'DOI_LICH_CAN_XU_LY' || loai === 'DOI_LICH_CAP_NHAT') {
      setHoSoDangXem({ id: cuocHopId, tab: 'ke-hoach', chiXem: false })
      return
    }
    if (loai === 'PHAN_HOI_LOI_MOI') {
      setHoSoDangXem({ id: cuocHopId, tab: 'loi-moi', chiXem: false })
      window.scrollTo(0, 0)
      return
    }
    if (loai === 'DOI_LICH' || loai?.includes('LOI_MOI') || loai === 'MOI_HOP') {
      chonMuc(loai === 'DOI_LICH' ? 'phan-hoi-doi-lich' : 'loi-moi')
      setDichThongBao({ id: muc.id, cuocHopId })
      return
    }
    const tab = loai?.startsWith('BIEN_BAN') ? 'bien-ban' : loai?.startsWith('KET_LUAN') ? 'ket-luan' : 'ke-hoach'
    setHoSoDangXem({ id: cuocHopId, tab, chiXem: false })
  }

  if (phongHopId) {
    const [id, mucHoSo] = phongHopId.split('/')
    return <PhongCuocHop key={phongHopId} cuocHopId={Number(id)} nguoiDung={nguoiDung} chiXemHoSo={mucHoSo === 'tai-lieu'}
      soViec={{
        'bieu-quyet': duLieu['bieu-quyet']?.hoSo?.filter((muc) => muc.cuocHopId === Number(id)).length,
        'bau-chon': duLieu['bau-chon']?.hoSo?.filter((muc) => muc.cuocHopId === Number(id)).length,
      }}
      mucBanDau={['bau-chon', 'bieu-quyet'].includes(mucHoSo) ? mucHoSo : undefined}
      onQuayLai={roiPhongHop} onDaKetThuc={sauKhiKetThuc} onMoHoSo={moHoSoTuPhongHop} onMoThongBao={moThongBao} />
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
      {oTongQuan && (
        <TieuDeTongQuanCuocHop
          nguoiDung={nguoiDung}
          coDeXuat={cacMuc.some(({ id }) => id === 'de-xuat-cua-toi')}
          coLichHop={cacMuc.some(({ id }) => id === 'lich-hop')}
          thuKyMacDinh={laQuanLy ? nguoiDung.tenThuKyMacDinh ?? '' : undefined}
          onMoMuc={chonMuc}
        />
      )}
      {!oTongQuan && mucDangChon !== 'bau-chon' && <CuocHopDangDienRa token={token} onMoPhongHop={moPhongHop} />}
      {oTongQuan && hopVuaKetThuc && (
        <section aria-label="Cuộc họp vừa kết thúc" className="rounded-xl border border-blue-200 phong-toi:border-phong-vien-xanh bg-blue-50 phong-toi:bg-phong-nhan-xanh p-4">
          <p role="status" className="font-semibold">Cuộc họp «{hopVuaKetThuc.tieuDe}» đã kết thúc.</p>
          <p className="text-sm text-slate-600 phong-toi:text-phong-chu-phu">{dinhDangNgayGio(hopVuaKetThuc.thoiGianKetThucThucTe)}</p>
          <a href={`#cuoc-hop/${hopVuaKetThuc.cuocHopId}/tai-lieu`}
            className="mt-2 inline-block text-sm font-semibold text-blue-900 underline phong-toi:text-phong-xanh">
            Hồ sơ và tài liệu cuộc họp
          </a>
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

      {hoSoDangXem ? (
        <ChiTietDeXuat key={hoSoDangXem.id} cuocHopId={hoSoDangXem.id} token={token} nguoiDung={nguoiDung}
          onMoPhongHop={moPhongHop} chiXem={hoSoDangXem.chiXem} tabBanDau={hoSoDangXem.tab} onQuayLai={() => setHoSoDangXem(null)}
          onLapLich={(id) => {
            setLichDangMoTuHoSo({ id, mucTruoc: mucDangChon })
            setHoSoDangXem(null)
            setMucDangChon('lich-hop')
          }} />
      ) : TrangHienTai ? (
        <TrangHienTai
          key={`${mucDangChon}:${tuViecChoXuLy}:${mucVanBanBanDau ?? ''}:${dichThongBao?.id ?? ''}:${dichThongBao?.lanMo ?? ''}`}
          tuViecChoXuLy={tuViecChoXuLy}
          soViecCho={soMuc[mucDangChon]}
          soTab={soTab}
          luotCanBau={duLieu['bau-chon']?.hoSo}
          doiLichCanXuLy={duLieu['doi-lich-can-xu-ly']?.hoSo}
          onMoDoiLich={(id) => setHoSoDangXem({ id, tab: 'ke-hoach', chiXem: false })}
          mucVanBanBanDau={mucVanBanBanDau}
          onMoVanBan={mucDangChon === 'ho-so-sau-hop'
            ? (id, tab) => setHoSoDangXem({ id, tab, chiXem: false }) : undefined}
          onMoPhongHop={moPhongHop}
          onMoMuc={chonMuc}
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
          onQuayLaiHoSo={lichDangMoTuHoSo ? () => {
            setHoSoDangXem({ id: lichDangMoTuHoSo.id, tab: 'ke-hoach', chiXem: false })
            setMucDangChon(lichDangMoTuHoSo.mucTruoc)
            setLichDangMoTuHoSo(null)
          } : undefined}
          onLapLich={(id) => {
            setLichDangMoTuHoSo({ id, mucTruoc: mucDangChon })
            setMucDangChon('lich-hop')
          }}
        />
      ) : (
        <TongQuanCuocHop
          key={nguoiDung.nguoiDungId} nguoiDung={nguoiDung}
          cuocHopDangDienRa={<CuocHopDangDienRa token={token} onMoPhongHop={moPhongHop} oTongQuan />}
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
    </BoCucChung>
  )
}
