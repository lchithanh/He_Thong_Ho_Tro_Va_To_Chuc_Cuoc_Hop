import { LOP_KHUNG, LOP_PHU } from './hienThiTep.js'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { layLichTheoCuocHop } from '../../api/lichHopApi.js'
import apiClient from '../../api/apiClient.js'

function TongHopSauHop({ cuocHopId, token }) {
  const phienDongBo = useDongBoDuLieu()
  const [lich, setLich] = useState(null)
  const [thamDu, setThamDu] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    layLichTheoCuocHop(cuocHopId, token, signal)
      .then((ds) => {
        if (signal.aborted) return
        const daXacNhan = ds.filter((muc) => muc.trangThai === 'DA_XAC_NHAN')
        daXacNhan.sort((a, b) => b.lichHopId - a.lichHopId)
        setLich({ duLieu: daXacNhan[0] })
      })
      .catch((error) => {
        if (!signal.aborted) setLich({ loi: error.message })
      })

    apiClient
      .get(`/api/cuoc-hop/${cuocHopId}/thanh-vien`, {
        token,
        signal,
        thongBaoLoi: 'Không tải được danh sách điểm danh.',
        uuTienThongBao: true,
        validateStatus: (status) => (status >= 200 && status < 300) || status === 403,
      })
      .then((response) => {
        if (response.status === 403 || signal.aborted) return
        const duLieu = response.data
        if (!signal.aborted) setThamDu({ duLieu })
      })
      .catch((error) => {
        if (!signal.aborted) setThamDu({ loi: error.message })
      })
    return () => controller.abort()
  }, [cuocHopId, token, phienDongBo])

  const gio = lich?.duLieu
  const danhSach = thamDu?.duLieu
  return (
    <section className={LOP_KHUNG + ' space-y-3'}>
      <h3 className="font-bold">Lịch đã xác nhận</h3>
      {!lich && <p role="status">Đang tải lịch…</p>}
      {lich?.loi && <p role="alert">{lich.loi}</p>}
      {lich &&
        !lich.loi &&
        (gio ? (
          <p>
            {dinhDangNgayGio(gio.thoiGianBatDau)}
            {' – '}
            {dinhDangNgayGio(gio.thoiGianKetThuc)}
            {gio.tenPhongHop ? ` · ${gio.tenPhongHop}` : ''}
          </p>
        ) : (
          <p>Chưa có lịch đã xác nhận.</p>
        ))}
      {thamDu?.loi && <p role="alert">{thamDu.loi}</p>}
      {danhSach && (
        <div className="space-y-2">
          <h3 className="font-bold">Danh sách điểm danh nội bộ</h3>
          {danhSach.length === 0 && <p>Chưa có thành viên.</p>}
          {danhSach.length > 0 && (
            <ul className="divide-y divide-slate-200 phong-toi:divide-phong-vien">
              {danhSach.map((muc) => (
                <li
                  key={muc.nguoiDungId}
                  className="flex flex-wrap justify-between gap-x-3 py-2 text-sm"
                >
                  <span>{muc.hoTen}</span>
                  <span className={LOP_PHU}>
                    {muc.trangThaiThamDu === 'CO_MAT'
                      ? 'Có mặt'
                      : muc.trangThaiThamDu === 'VANG_MAT'
                        ? 'Vắng mặt'
                        : 'Chưa điểm danh'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}

export { TongHopSauHop }
