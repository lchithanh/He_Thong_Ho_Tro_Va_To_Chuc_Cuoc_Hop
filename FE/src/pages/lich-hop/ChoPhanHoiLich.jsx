import { dinhDangThoiGian } from './hienThiLichHoSo.js'
import { KhungGio } from './KhungGio.jsx'
import { EmailDoiLich } from './EmailDoiLich.jsx'
import TienDoDoiLich from './TienDoDoiLich.jsx'
import { useEffect, useState } from 'react'
import { xemTienDoDoiLich } from '../../api/nghiepVuCuocHopApi.js'
import { huyCuocHop } from '../../api/huyCuocHopApi.js'
import { layChiTietLichCalendar, xacNhanLichHop, xuLyLichKhongDuyet } from '../../api/lichHopApi.js'

const THAO_TAC_DOI_LICH = {
  chot: { ten: 'Chốt lịch mới', thongBao: 'Đã chốt lịch mới.' },
  giu: { ten: 'Giữ lịch cũ', thongBao: 'Đã giữ lịch cũ.' },
  lamLai: {
    ten: 'Yêu cầu đề xuất lại',
    thongBao: 'Đã trả lại đề xuất. Thư ký có thể chọn lịch khác.',
  },
  huy: { ten: 'Hủy cuộc họp', thongBao: 'Đã hủy cuộc họp và tạo thông báo cho người liên quan.' },
}

function ChoPhanHoiLich({ lich, lichCu, loaiHinh, token, phienDongBo, onDaXuLy, quanLyEmail }) {
  const [quyen, setQuyen] = useState(null)
  const [tienDo, setTienDo] = useState(null)
  const [loiTai, setLoiTai] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const [thaoTac, setThaoTac] = useState(null)
  const [dangLuu, setDangLuu] = useState(false)
  const [daXuLy, setDaXuLy] = useState(false)
  const [loiXuLy, setLoiXuLy] = useState('')
  const lichHopId = lich.lichHopId

  useEffect(() => {
    const controller = new AbortController()
    Promise.allSettled([
      layChiTietLichCalendar(lichHopId, token, controller.signal),
      xemTienDoDoiLich(lichHopId, token, controller.signal),
    ]).then(([chiTiet, phanHoi]) => {
      if (controller.signal.aborted) return
      setQuyen(chiTiet.status === 'fulfilled' ? chiTiet.value : null)
      setTienDo(phanHoi.status === 'fulfilled' ? phanHoi.value : null)
      const loi = [chiTiet, phanHoi].find(
        (muc) => muc.status === 'rejected' && muc.reason?.status !== 403,
      )
      setLoiTai(loi?.reason?.message ?? '')
    })
    return () => controller.abort()
  }, [lichHopId, token, phienDongBo, lanTai])

  const dangChoXuLy = quyen?.lich?.trangThai === 'DE_XUAT'
  const coTheChot = dangChoXuLy && quyen.duocXacNhan && tienDo?.duocChot === true
  const coTheXuLy = {
    chot: coTheChot,
    giu: dangChoXuLy && quyen.duocGiuLichCu,
    lamLai: dangChoXuLy && quyen.duocDeXuatLaiDoiLich,
    huy: dangChoXuLy && quyen.duocHuyCuocHop,
  }

  async function xuLy(event) {
    event.preventDefault()
    if (!coTheXuLy[thaoTac] || dangLuu || daXuLy) return
    const lyDo = String(new FormData(event.currentTarget).get('lyDo') ?? '').trim()
    if (thaoTac !== 'chot' && !lyDo) return setLoiXuLy('Nhập lý do trước khi xác nhận.')
    setLoiXuLy('')
    setDangLuu(true)
    try {
      if (thaoTac === 'chot') await xacNhanLichHop(lichHopId, token)
      if (thaoTac === 'giu') await xuLyLichKhongDuyet(lichHopId, 'tu-choi', lyDo, token)
      if (thaoTac === 'lamLai') await xuLyLichKhongDuyet(lichHopId, 'tra-lai', lyDo, token)
      if (thaoTac === 'huy') await huyCuocHop(lich.cuocHopId, lyDo, token)
      setDaXuLy(true)
      setThaoTac(null)
      onDaXuLy(THAO_TAC_DOI_LICH[thaoTac].thongBao)
    } catch (error) {
      setLoiXuLy(error.message)
      setLanTai((lan) => lan + 1)
    } finally {
      setDangLuu(false)
    }
  }

  function moThaoTac(ma) {
    setLoiXuLy('')
    setThaoTac(ma)
  }

  return (
    <TienDoDoiLich
      daXuLy={daXuLy}
      tienDo={tienDo}
      KhungGio={KhungGio}
      lichCu={lichCu}
      loaiHinh={loaiHinh}
      lich={lich}
      dinhDangThoiGian={dinhDangThoiGian}
      dangChoXuLy={dangChoXuLy}
      quanLyEmail={quanLyEmail}
      EmailDoiLich={EmailDoiLich}
      lichHopId={lichHopId}
      token={token}
      loiTai={loiTai}
      setLanTai={setLanTai}
      quyen={quyen}
      coTheChot={coTheChot}
      moThaoTac={moThaoTac}
      thaoTac={thaoTac}
      THAO_TAC_DOI_LICH={THAO_TAC_DOI_LICH}
      setThaoTac={setThaoTac}
      dangLuu={dangLuu}
      xuLy={xuLy}
      loiXuLy={loiXuLy}
      coTheXuLy={coTheXuLy}
    />
  )
}

export { ChoPhanHoiLich }
