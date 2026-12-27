import { TRANG_THAI, HINH_THUC } from './hienThiLoiMoi.js'
import { LOP_LOI } from './hienThiLoiMoi.js'
import { CanhBaoHuyLich, NhanLoiMoi } from './NhanLoiMoi.jsx'
import { NhanLoaiThamDu } from './NhanLoiMoi.jsx'
import { LichSuPhanHoi } from './ChiTietLoiMoi.jsx'
import { moTaLich } from './moTaLichMoi.js'
import { ChiTietLoiMoi } from './ChiTietLoiMoi.jsx'
import DanhSachLoiMoi from './DanhSachLoiMoi.jsx'
import { useEffect, useRef, useState } from 'react'
import { khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import { layDanhSachLoiMoi, phanHoiLoiMoiCuocHop } from '../../api/thanhVienCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { khopLocLoiMoi } from '../../utils/trangThaiLichMoi.js'
import { khopKhoangNgay } from '../../utils/thoiGianCuocHop.js'

const CAC_LOC = ['CHO_PHAN_HOI', 'DA_XAC_NHAN', 'TU_CHOI', 'TAM_DUNG', 'DA_HUY', 'tat-ca']

export default function PhanHoiLoiMoi({ token, dichThongBao }) {
  const phienDongBo = useDongBoDuLieu()
  const [danhSach, setDanhSach] = useState(null)
  const [dangDoi, setDangDoi] = useState(null)
  const [loiDoi, setLoiDoi] = useState('')
  const [locLoai, setLocLoai] = useState('')
  const [loi, setLoi] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const [boLoc, setBoLoc] = useState(dichThongBao?.cuocHopId != null ? 'tat-ca' : 'CHO_PHAN_HOI')
  const [dangXem, setDangXem] = useState(null)
  const daMoDichThongBao = useRef(false)
  const [tuKhoa, setTuKhoa] = useState('')
  const [khoangNgay, setKhoangNgay] = useState({})
  const [thongBao, setThongBao] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    layDanhSachLoiMoi(token, controller.signal)
      .then((duLieu) => {
        if (controller.signal.aborted) return
        setDanhSach(duLieu)
        setLoi('')
        if (!daMoDichThongBao.current && dichThongBao?.cuocHopId != null) {
          daMoDichThongBao.current = true
          const muc = duLieu.find(
            (item) => String(item.cuocHopId) === String(dichThongBao.cuocHopId),
          )
          if (muc?.coTheXemChiTiet && !dichThongBao.daHuy) setDangXem({ loai: 'loi-moi', muc })
          else if (muc) setBoLoc('tat-ca')
          else if (!dichThongBao.daHuy)
            setThongBao('Lời mời này không còn hiệu lực hoặc không dành cho tài khoản của bạn.')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoi(error.message)
      })
    return () => controller.abort()
  }, [token, phienDongBo, lanTai, dichThongBao?.cuocHopId, dichThongBao?.daHuy])

  function moTrang(muc) {
    setDangXem(muc)
    setThongBao('')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  function daPhanHoi(cuocHopId, thamDu, truoc) {
    const trangThaiMoi = thamDu ? 'DA_XAC_NHAN' : 'TU_CHOI'
    setDanhSach((ds) =>
      ds?.map((muc) =>
        muc.cuocHopId === cuocHopId ? { ...muc, trangThaiMoi, coTheXemChiTiet: thamDu } : muc,
      ),
    )
    setBoLoc(trangThaiMoi)
    setThongBao(
      thamDu
        ? 'Đã xác nhận tham gia cuộc họp.'
        : truoc === 'DA_XAC_NHAN'
          ? 'Đã báo xin vắng cho thư ký và chủ trì.'
          : 'Đã từ chối lời mời và gửi lý do.',
    )
    if (!thamDu) setDangXem(null)
    window.scrollTo({ top: 0, behavior: 'instant' })
    setLanTai((lan) => lan + 1)
  }

  async function xacNhanLai(muc) {
    if (dangDoi != null || !window.confirm('Xác nhận bạn có thể tham dự cuộc họp này?')) return
    setDangDoi(muc.cuocHopId)
    setLoiDoi('')
    try {
      await phanHoiLoiMoiCuocHop(muc.cuocHopId, true, token, null, muc.phienBanLoiMoi)
      daPhanHoi(muc.cuocHopId, true, 'TU_CHOI')
    } catch (err) {
      setLoiDoi(err.message)
      setLanTai((lan) => lan + 1)
    } finally {
      setDangDoi(null)
    }
  }

  const thongBaoPhanHoi = thongBao && (
    <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-900">
      {thongBao}
    </p>
  )
  if (dangXem?.loai === 'loi-moi') {
    return (
      <div className="space-y-4">
        {thongBaoPhanHoi}
        <ChiTietLoiMoi
          key={dangXem.muc.cuocHopId}
          loiMoiBanDau={
            danhSach?.find((muc) => muc.cuocHopId === dangXem.muc.cuocHopId) ?? dangXem.muc
          }
          token={token}
          phienDongBo={phienDongBo}
          onPhanHoi={daPhanHoi}
          onQuayLai={() => moTrang(null)}
        />
      </div>
    )
  }
  const daLoc = danhSach?.filter(
    (muc) =>
      khopLocLoiMoi(muc, boLoc) &&
      (!locLoai || (muc.loaiThamDu ?? 'CHUA_PHAN_LOAI') === locLoai) &&
      khopTuKhoa(muc.tieuDe, tuKhoa) &&
      khopKhoangNgay(muc.thoiGianBatDau, khoangNgay),
  )
  return (
    <div className="space-y-4">
      {thongBaoPhanHoi}
      {dichThongBao?.daHuy && (
        <div role="status" className="em-cancelled-notice whitespace-pre-wrap wrap-anywhere">
          <strong>Thông báo thay đổi lịch</strong>
          <p>{dichThongBao.noiDung}</p>
        </div>
      )}
      <DanhSachLoiMoi
        setLanTai={setLanTai}
        CAC_LOC={CAC_LOC}
        boLoc={boLoc}
        setBoLoc={setBoLoc}
        TRANG_THAI={TRANG_THAI}
        danhSach={danhSach}
        tuKhoa={tuKhoa}
        setTuKhoa={setTuKhoa}
        locLoai={locLoai}
        setLocLoai={setLocLoai}
        khoangNgay={khoangNgay}
        setKhoangNgay={setKhoangNgay}
        loi={loi}
        LOP_LOI={LOP_LOI}
        loiDoi={loiDoi}
        daLoc={daLoc}
        dichThongBao={dichThongBao}
        NhanLoiMoi={NhanLoiMoi}
        NhanLoaiThamDu={NhanLoaiThamDu}
        LichSuPhanHoi={LichSuPhanHoi}
        CanhBaoHuyLich={CanhBaoHuyLich}
        moTaLich={moTaLich}
        HINH_THUC={HINH_THUC}
        dangDoi={dangDoi}
        xacNhanLai={xacNhanLai}
        moTrang={moTrang}
      />
    </div>
  )
}
