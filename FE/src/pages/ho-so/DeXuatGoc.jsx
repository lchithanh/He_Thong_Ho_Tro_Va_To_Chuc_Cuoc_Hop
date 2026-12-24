import { NoiDungSoanThao } from '../../components/SoanThaoVanBan.jsx'
import { useEffect, useState } from 'react'
import { layNoiDungDeXuatGoc } from '../../api/nghiepVuCuocHopApi.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import {
  LOP_THE,
  LOP_CHU_PHU,
  LOP_MAU_NHAN,
  LOP_NHAN_THE,
} from '../../components/giaoDienPhongHop.js'

export default function DeXuatGoc({ cuocHopId, token, chiThanhPhan = false }) {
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
      })
      .catch((error) => {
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
    ['Yêu cầu chuẩn bị trước', boSung?.yeuCauChuanBi],
    ['Nội dung cuộc họp', deXuat?.noiDungDuKien],
  ].filter(([, giaTri]) => giaTri)

  const thanhPhan = [
    ['Bắt buộc tham dự', boSung?.thanhPhanBatBuoc, 'vang'],
    ['Tham dự để nắm thông tin', boSung?.thanhPhanTuyChon, 'xanh'],
  ]

  return (
    <section
      className={
        LOP_THE +
        ' space-y-3 border-amber-200! bg-amber-50! phong-toi:border-phong-vien! phong-toi:bg-phong-mat-noi!'
      }
    >
      <h3 className="font-bold text-amber-950 phong-toi:text-phong-chu">
        {chiThanhPhan ? 'Thành phần trong đề xuất gốc' : 'Đề xuất gốc'}
      </h3>
      {loi ? (
        <p role="status" className={LOP_CHU_PHU}>
          {loi}
        </p>
      ) : !deXuat ? (
        <p role="status" className={LOP_CHU_PHU}>
          Đang tải đề xuất…
        </p>
      ) : (
        <>
          {!chiThanhPhan && (
            <>
              <p className="wrap-anywhere text-sm font-semibold">{deXuat.tieuDe}</p>
              <dl className="space-y-3 text-sm">
                {cacMuc.map(([nhan, giaTri]) => (
                  <div
                    key={nhan}
                    className="border-b border-amber-200/70 pb-2 phong-toi:border-phong-vien"
                  >
                    <dt className={LOP_CHU_PHU + ' font-semibold'}>{nhan}</dt>
                    <dd className="mt-0.5 whitespace-pre-wrap wrap-anywhere">
                      {nhan === 'Nội dung cuộc họp' ? <NoiDungSoanThao noiDung={giaTri} /> : giaTri}
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          <div className="space-y-3">
            {thanhPhan.map(([nhan, noiDung, mau]) => {
              const cacDong = (noiDung ?? '')
                .split(/\r?\n/)
                .map((dong) => dong.trim())
                .filter(Boolean)
              return (
                <div
                  key={nhan}
                  className="rounded-xl border border-amber-200/70 bg-white p-3 phong-toi:border-phong-vien phong-toi:bg-phong-mat"
                >
                  <h4 className={LOP_NHAN_THE + ' ' + LOP_MAU_NHAN[mau]}>{nhan}</h4>
                  {cacDong.length > 0 ? (
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                      {cacDong.map((dong, i) => (
                        <li key={`${i}-${dong}`} className="wrap-anywhere">
                          {dong}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className={LOP_CHU_PHU + ' mt-2'}>Chưa ghi trong đề xuất.</p>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}
    </section>
  )
}
