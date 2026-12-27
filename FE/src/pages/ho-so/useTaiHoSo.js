import { useEffect, useState } from 'react'
import { layChiTietDeXuat } from '../../api/deXuatApi.js'
import { layKeHoachChoToiDuyet } from '../../api/keHoachApi.js'
import { layHoSoThuKyLanhDao } from '../../api/phanCongThuKyApi.js'

export function useTaiHoSo({
  cuocHopId,
  token,
  setChiTiet,
  phienDongBo,
  chiXem,
  buocThuKyLanhDao,
  laNguoiRaSoat,
  buocXuLy,
}) {
  const [loi, setLoi] = useState('')
  const [yeuCauThuKy, setYeuCauThuKy] = useState(null)
  const [loiHoSo, setLoiHoSo] = useState('')
  const [yeuCauDuyet, setYeuCauDuyet] = useState(null)
  const [loiTaiQuyenDuyet, setLoiTaiQuyenDuyet] = useState('')
  useEffect(() => {
    const controller = new AbortController()

    async function taiChiTiet() {
      try {
        const duLieu = await layChiTietDeXuat(cuocHopId, token, controller.signal)
        if (controller.signal.aborted) return
        setChiTiet(duLieu)
        setLoi('')
      } catch (loiTaiChiTiet) {
        if (controller.signal.aborted) return

        const thongBao = {
          403: 'Bạn không có quyền xem đề xuất này.',
          404: 'Không tìm thấy đề xuất cuộc họp.',
        }

        if (loiTaiChiTiet.status === 403 || loiTaiChiTiet.status === 404) setChiTiet(null)
        setLoi(thongBao[loiTaiChiTiet.status] || 'Không tải được chi tiết đề xuất.')
      }
    }

    taiChiTiet()
    return () => controller.abort()
  }, [cuocHopId, token, phienDongBo, setChiTiet])

  useEffect(() => {
    if (chiXem || !buocThuKyLanhDao || !laNguoiRaSoat) return

    const controller = new AbortController()
    layHoSoThuKyLanhDao(token, controller.signal)
      .then((hoSo) => {
        if (!controller.signal.aborted) {
          setYeuCauThuKy(hoSo.find((muc) => muc.cuocHopId === cuocHopId) ?? null)
          setLoiHoSo('')
        }
      })
      .catch((loiTai) => {
        if (!controller.signal.aborted) setLoiHoSo(loiTai.message)
      })

    return () => controller.abort()
  }, [chiXem, buocThuKyLanhDao, cuocHopId, laNguoiRaSoat, token, phienDongBo])

  useEffect(() => {
    if (!['CHO_TRUONG_PHONG', 'CHO_TRUONG_NHOM', 'CHO_LANH_DAO'].includes(buocXuLy)) return

    const controller = new AbortController()
    const cap = {
      CHO_TRUONG_PHONG: 'TRUONG_PHONG',
      CHO_TRUONG_NHOM: 'TRUONG_NHOM',
      CHO_LANH_DAO: 'LANH_DAO',
    }[buocXuLy]
    layKeHoachChoToiDuyet(token, controller.signal)
      .then((danhSach) => {
        if (controller.signal.aborted) return
        setYeuCauDuyet(
          danhSach.find(
            (muc) =>
              muc.cuocHopId === cuocHopId &&
              muc.capPheDuyet === cap &&
              muc.trangThai === 'CHO_DUYET',
          ) ?? null,
        )
        setLoiTaiQuyenDuyet('')
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoiTaiQuyenDuyet(error.message)
      })
    return () => controller.abort()
  }, [buocXuLy, cuocHopId, token, phienDongBo])
  return { loi, setLoi, yeuCauThuKy, loiHoSo, yeuCauDuyet, setYeuCauDuyet, loiTaiQuyenDuyet }
}
