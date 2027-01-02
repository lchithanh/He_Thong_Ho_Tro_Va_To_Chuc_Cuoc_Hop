import HieuLucVanBan from '../../components/HieuLucVanBan.jsx'
import { nhanHieuLuc } from '../../components/nhanHieuLuc.js'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import {
  layBienBanChoToiDuyet,
  layBienBanTheoCuocHop,
  phatHanhBienBan,
  xuLyDuyetBienBan,
} from '../../api/bienBanApi.js'
import {
  layKetLuanTheoCuocHop,
  phatHanhKetLuan,
  xuLyDuyetKetLuan,
} from '../../api/ketLuanCuocHopApi.js'
import TaiLieuKetLuan from '../ket-luan/TaiLieuKetLuan.jsx'
import PhatHanhKemTep from '../../components/PhatHanhKemTep.jsx'
import BanXemTruocVanBan from './BanXemTruocVanBan.jsx'
import KhongGianVanBan from './KhongGianVanBan.jsx'

const TEN_TRANG_THAI = {
  NHAP: 'Bản nháp',
  CHO_DUYET: 'Chờ duyệt',
  DA_DUYET: 'Đã duyệt',
  DA_PHE_DUYET: 'Đã duyệt',
  BI_TRA_LAI: 'Bị trả lại',
  DA_PHAT_HANH: 'Đã phát hành',
}

export default function VanBanCuaHoSo({
  loai,
  cuocHopId,
  token,
  choPhepXuLy = false,
  choPhepDieuChinh = false,
  onPhatHanh,
  tenChuTri,
  tenThuKy,
  onSoanKetLuan,
}) {
  const phienDongBo = useDongBoDuLieu()
  const [vanBan, setVanBan] = useState(undefined)
  const [loi, setLoi] = useState('')
  const [dangXuLy, setDangXuLy] = useState(false)
  const [traLai, setTraLai] = useState(false)
  const [loiXuLy, setLoiXuLy] = useState('')
  const [thongBao, setThongBao] = useState('')
  const laKetLuan = loai === 'ket-luan'
  const [quyenDuyet, setQuyenDuyet] = useState(null)
  const [loiQuyen, setLoiQuyen] = useState('')
  const choDuyet = choPhepXuLy && vanBan?.trangThai === 'CHO_DUYET'
  const coTheDuyet =
    choDuyet &&
    (laKetLuan
      ? vanBan.yeuCauPheDuyetId != null
      : quyenDuyet?.bienBanId === vanBan.bienBanId && quyenDuyet?.cuocHopId === vanBan.cuocHopId)
  useEffect(() => {
    setQuyenDuyet(null)
    setLoiQuyen('')
    if (!choDuyet || laKetLuan) return
    const c = new AbortController()
    layBienBanChoToiDuyet(token, c.signal)
      .then((ds) => {
        if (!c.signal.aborted)
          setQuyenDuyet(
            ds.find((m) => m.bienBanId === vanBan.bienBanId && m.cuocHopId === vanBan.cuocHopId) ||
              false,
          )
      })
      .catch((e) => {
        if (!c.signal.aborted) setLoiQuyen(e.message)
      })
    return () => c.abort()
  }, [choDuyet, laKetLuan, token, vanBan?.bienBanId, vanBan?.cuocHopId, phienDongBo])
  const coThePhatHanh =
    choPhepXuLy && laKetLuan && vanBan?.trangThai === (laKetLuan ? 'DA_DUYET' : 'DA_PHE_DUYET')

  async function xuLyDuyet(event) {
    event.preventDefault()
    if (!coTheDuyet || dangXuLy) return

    const thaoTac = event.nativeEvent.submitter?.value
    if (thaoTac !== 'phe-duyet' && thaoTac !== 'tra-lai') return
    const yKien = thaoTac === 'tra-lai' ? new FormData(event.currentTarget).get('yKien')?.trim() : ''
    setThongBao('')
    if (thaoTac === 'tra-lai' && !yKien) {
      setLoiXuLy('Nhập lý do trả lại để thư ký biết nội dung cần sửa.')
      return
    }

    setDangXuLy(true)
    setLoiXuLy('')
    try {
      const yeuCau = laKetLuan
        ? vanBan
        : (await layBienBanChoToiDuyet(token)).find(
            (muc) => muc.bienBanId === vanBan.bienBanId && muc.cuocHopId === vanBan.cuocHopId,
          )
      if (yeuCau?.yeuCauPheDuyetId == null) {
        setLoiXuLy('Không tìm thấy yêu cầu đang chờ bạn duyệt. Hãy mở lại hồ sơ để cập nhật.')
        return
      }
      const guiQuyetDinh = laKetLuan ? xuLyDuyetKetLuan : xuLyDuyetBienBan
      const ketQua = await guiQuyetDinh(yeuCau, thaoTac, yKien || null, token)
      setVanBan((hienTai) => ({ ...hienTai, trangThai: ketQua.trangThai }))
      setThongBao(ketQua.message)
    } catch (error) {
      setLoiXuLy(error.message)
    } finally {
      setDangXuLy(false)
    }
  }

  async function xuLyPhatHanh(tep) {
    if (!coThePhatHanh || dangXuLy) return
    setDangXuLy(true)
    setLoiXuLy('')
    setThongBao('')
    try {
      const phatHanh = laKetLuan ? phatHanhKetLuan : phatHanhBienBan
      setVanBan(await phatHanh(cuocHopId, token, tep))
      onPhatHanh?.()
    } catch (error) {
      setLoiXuLy(error.message)
    } finally {
      setDangXuLy(false)
    }
  }
  useEffect(() => {
    const controller = new AbortController()
    const tai = laKetLuan ? layKetLuanTheoCuocHop : layBienBanTheoCuocHop
    tai(cuocHopId, token, controller.signal)
      .then((duLieu) => {
        if (!controller.signal.aborted) {
          setVanBan(duLieu)
          setLoi('')
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoi(error.message)
      })
    return () => controller.abort()
  }, [cuocHopId, token, laKetLuan, phienDongBo])

  if (loi)
    return (
      <p role="alert" className="text-sm text-red-800">
        {loi}
      </p>
    )
  if (vanBan === undefined)
    return (
      <p role="status" className="text-sm">
        Đang tải văn bản…
      </p>
    )
  if (
    laKetLuan &&
    (!vanBan || (onSoanKetLuan && ['NHAP', 'BI_TRA_LAI'].includes(vanBan.trangThai)))
  ) {
    return (
      <section className="space-y-3 rounded-xl border border-slate-200 p-5 phong-toi:border-phong-vien">
        <h3 className="font-semibold">
          {!vanBan
            ? 'Chưa có kết luận cuộc họp'
            : vanBan.trangThai === 'BI_TRA_LAI'
              ? 'Kết luận cần chỉnh sửa'
              : 'Kết luận đang soạn'}
        </h3>
        {onSoanKetLuan ? (
          <>
            <p className="text-sm">
              Bạn có thể lưu nháp, đối chiếu nội dung và trình chủ trì duyệt.
            </p>
            <button
              type="button"
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
              onClick={onSoanKetLuan}
            >
              {vanBan ? 'Tiếp tục soạn kết luận' : 'Soạn kết luận'}
            </button>
          </>
        ) : (
          <p className="text-sm">
            Thư ký phụ trách{tenThuKy ? ' (' + tenThuKy + ')' : ''} soạn và trình kết luận.
            {choPhepXuLy
              ? ' Bạn có thể duyệt hoặc trả lại sau khi thư ký trình.'
              : ' Tài khoản hiện tại đang ở chế độ xem.'}
          </p>
        )}
      </section>
    )
  }
  if (!vanBan) return <p className="text-sm">Chưa có văn bản cho cuộc họp này.</p>
  return (
    <KhongGianVanBan
      coCheDo
      cheDoDoc
      chiDoc={!choPhepXuLy && !choPhepDieuChinh}
      tenLoai={laKetLuan ? 'Kết luận' : 'Biên bản'}
      trangThai={nhanHieuLuc(vanBan, TEN_TRANG_THAI[vanBan.trangThai])}
      banXem={
        <BanXemTruocVanBan
          token={token}
          cheDoDoc
          tenLoai={laKetLuan ? 'Kết luận cuộc họp' : 'Biên bản cuộc họp'}
          vanBanDaPhatHanh={vanBan.trangThai === 'DA_PHAT_HANH'}
          tieuDe={vanBan.hieuLuc?.tieuDe ?? vanBan.tieuDe}
          trangThai={nhanHieuLuc(vanBan, TEN_TRANG_THAI[vanBan.trangThai] || vanBan.trangThai)}
          tenNguoiKy={tenChuTri}
          tenThuKy={tenThuKy}
          ngayPhatHanh={vanBan.hieuLuc?.lichSu?.at(-1)?.thoiDiem ?? vanBan.ngayPhatHanh}
          noiDung={
            vanBan.hieuLuc
              ? vanBan.hieuLuc.noiDung
              : vanBan.noiDungChinhThuc || vanBan.noiDung || vanBan.noiDungGoc
          }
          thongTin={[
            ['Cuộc họp', vanBan.tieuDeCuocHop],
            ['Người soạn', vanBan.tenNguoiSoan],
            ['Người duyệt', vanBan.tenNguoiDuyet],
            ['Người phát hành', vanBan.tenNguoiPhatHanh],
            [
              'Ngày phát hành',
              vanBan.ngayPhatHanh && new Date(vanBan.ngayPhatHanh).toLocaleString('vi-VN'),
            ],
          ].filter(([, giaTri]) => giaTri)}
        />
      }
    >
      <HieuLucVanBan
        vanBan={vanBan}
        loai={loai}
        cuocHopId={cuocHopId}
        token={token}
        choPhepDieuChinh={choPhepDieuChinh}
        onDaXuLy={(hieuLuc) => setVanBan((cu) => ({ ...cu, hieuLuc }))}
      />
      <TaiLieuKetLuan loai={loai} cuocHopId={cuocHopId} token={token} />
      {loiXuLy && (
        <p role="alert" className="text-sm text-red-800">
          {loiXuLy}
        </p>
      )}
      {thongBao && (
        <p role="status" className="text-sm text-emerald-800">
          {thongBao}
        </p>
      )}
      {choDuyet && !laKetLuan && !coTheDuyet && (
        <p role="status" className="text-sm">
          {loiQuyen ||
            (quyenDuyet === null
              ? 'Đang xác minh yêu cầu duyệt…'
              : 'Không có yêu cầu biên bản đang chờ bạn duyệt.')}
        </p>
      )}
      {coTheDuyet && (
        <form onSubmit={xuLyDuyet} className="space-y-3 rounded-lg border border-slate-200 p-3">
          <h3 className="font-semibold">Xử lý phê duyệt {laKetLuan ? 'kết luận' : 'biên bản'}</h3>
          <p className="text-xs text-slate-500">
            Kiểm tra nội dung trước khi duyệt. Trả lại nếu cần chỉnh sửa.
          </p>
          {traLai && <label className="block text-sm font-medium">
            Lý do trả lại
            <textarea
              name="yKien"
              rows={2}
              disabled={dangXuLy}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>}
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              value="phe-duyet"
              disabled={dangXuLy}
              className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {dangXuLy ? 'Đang xử lý…' : laKetLuan ? 'Duyệt kết luận' : 'Duyệt biên bản'}
            </button>
            {!traLai ? <button type="button" disabled={dangXuLy} className="rounded-lg border px-4 py-2 text-sm font-semibold"
              onClick={() => setTraLai(true)}>Trả lại</button> : <>
            <button type="button" disabled={dangXuLy} onClick={() => setTraLai(false)}>Hủy</button>
            <button
              type="submit"
              value="tra-lai"
              disabled={dangXuLy}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-60"
            >
              Xác nhận trả lại
            </button></>}
          </div>
        </form>
      )}
      {coThePhatHanh && (
        <PhatHanhKemTep
          tenLoai={laKetLuan ? 'kết luận' : 'biên bản'}
          dangXuLy={dangXuLy}
          onPhatHanh={xuLyPhatHanh}
        />
      )}
    </KhongGianVanBan>
  )
}
