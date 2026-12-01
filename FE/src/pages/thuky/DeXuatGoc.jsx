import { useEffect, useState } from 'react'
import { layNoiDungDeXuatGoc } from '../../api/nghiepVuCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { LOP_THE, LOP_CHU_PHU } from '../../components/giaoDienPhongHop.js'

export default function DeXuatGoc({ cuocHopId, token }) {
  const phien = useDongBoDuLieu()
  const [duLieu, setDuLieu] = useState(null)
  const [loi, setLoi] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    layNoiDungDeXuatGoc(cuocHopId, token, controller.signal)
      .then((muc) => {
        if (controller.signal.aborted) return
        setDuLieu({ cuocHopId, muc })
        setLoi('')
      }).catch((error) => {
        if (controller.signal.aborted) return
        setDuLieu(null)
        setLoi(error.message)
      })
    return () => controller.abort()
  }, [cuocHopId, token, phien])

  const deXuat = duLieu?.cuocHopId === cuocHopId ? duLieu.muc : null
  const boSung = deXuat?.thongTinDeXuat
  const cacMuc = [
    ['Người đề xuất', deXuat?.tenNguoiDeXuat],
    ['Mục đích', deXuat?.mucTieu],
    ['Kết quả cần đạt', boSung?.ketQuaKyVong],
    ['Thời gian đề xuất', boSung?.khungGioDeXuat?.map(dinhDangNgayGio).join('\n')],
    ['Thời lượng', deXuat?.thoiLuongDuKienPhut && `${deXuat.thoiLuongDuKienPhut} phút`],
    ['Địa điểm', boSung?.diaDiemDeXuat || boSung?.nenTangTrucTuyen],
    ['Bắt buộc tham dự', boSung?.thanhPhanBatBuoc],
    ['Tham dự để nắm thông tin', boSung?.thanhPhanTuyChon],
    ['Yêu cầu chuẩn bị trước', boSung?.yeuCauChuanBi],
    ['Nội dung cuộc họp', deXuat?.noiDungDuKien],
  ].filter(([, giaTri]) => giaTri)

  return (
    <section className={LOP_THE + ' space-y-3'}>
      <h3 className="font-semibold">Đề xuất gốc</h3>
      {loi ? <p role="status" className={LOP_CHU_PHU}>{loi}</p> : !deXuat ? (
        <p role="status" className={LOP_CHU_PHU}>Đang tải đề xuất…</p>
      ) : (
        <>
          <p className="break-words text-sm font-semibold">{deXuat.tieuDe}</p>
          <dl className="space-y-2 text-sm">
            {cacMuc.map(([nhan, giaTri]) => (
              <div key={nhan}>
                <dt className={LOP_CHU_PHU}>{nhan}</dt>
                <dd className="whitespace-pre-wrap break-words">{giaTri}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  )
}
