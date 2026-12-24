import TepChinhThuc from './TepChinhThuc.jsx'
import TepHoSo from './TepHoSo.jsx'
import DeNghiSauPhatHanh from './DeNghiSauPhatHanh.jsx'
import SoSanhPhatHanh from './SoSanhPhatHanh.jsx'
import { useEffect, useState } from 'react'
import { useDongBoDuLieu } from '../services/useDongBoDuLieu.js'
import apiClient from '../api/apiClient.js'
import { NoiDungSoanThao } from './SoanThaoVanBan.jsx'
import { LOP_TRUONG } from './giaoDienPhongHop.js'

const TEN = {
  PHAT_HANH: 'Phát hành lần đầu',
  DINH_CHINH: 'Đính chính',
  THAY_THE: 'Thay thế',
  THU_HOI: 'Thu hồi',
}

export function nhanHieuLuc(vanBan, macDinh = 'Đã phát hành') {
  const hl = vanBan?.hieuLuc
  if (!hl) return macDinh
  return hl.trangThai === 'DA_THU_HOI' ? 'Đã thu hồi' : `Hiện hành · Bản ${hl.phienBan}`
}

export default function HieuLucVanBan({ vanBan, loai, cuocHopId, token, onDaXuLy }) {
  const phienDongBo = useDongBoDuLieu()
  const hl = vanBan?.hieuLuc
  const [tuKhoa, setTuKhoa] = useState('')
  const [quyen, setQuyen] = useState(null)
  const [loiQuyen, setLoiQuyen] = useState('')
  const [lanQuyen, setLanQuyen] = useState(0)
  const coHieuLuc = Boolean(hl)
  const url = `/api/cuoc-hop/${cuocHopId}/van-ban/${loai}/sau-phat-hanh`
  useEffect(() => {
    setQuyen(null)
  }, [url, token])
  useEffect(() => {
    setLoiQuyen('')
    if (!coHieuLuc || !token || !cuocHopId || !loai) return
    const c = new AbortController()
    apiClient
      .get(url + '/quyen', {
        token,
        signal: c.signal,
        thongBaoLoi: 'Không kiểm tra được quyền điều chỉnh.',
      })
      .then((r) => r.data)
      .then((q) => {
        if (!c.signal.aborted) setQuyen(q)
      })
      .catch((e) => {
        if (!c.signal.aborted) {
          setQuyen(null)
          setLoiQuyen(e.message)
        }
      })
    return () => c.abort()
  }, [url, token, coHieuLuc, lanQuyen, phienDongBo])
  if (!hl) return null
  const loc = tuKhoa.trim().toLocaleLowerCase('vi')
  const lichSu = (hl.lichSu ?? []).filter(
    (m) =>
      !loc ||
      ['Bản ' + m.phienBan, TEN[m.thaoTac], m.hoTen, m.lyDo, m.tieuDe, m.thoiDiem]
        .join(' ')
        .toLocaleLowerCase('vi')
        .includes(loc),
  )
  const daThuHoi = hl.trangThai === 'DA_THU_HOI'
  const mocHienTai = hl.lichSu?.find((lan) => lan.phienBan === hl.phienBan)
  const nhanTep = (lan) =>
    lan.thaoTac === 'THU_HOI'
      ? 'Thông báo / quyết định thu hồi'
      : 'Tệp văn bản phiên bản ' + lan.phienBan
  const hienTep = (lan) => (
    <TepHoSo
      duongDan={url + '/tep/' + lan.phienBan}
      token={token}
      ten={lan.tep.tenTep}
      dinhDang={lan.tep.tenTep.split('.').at(-1).toLowerCase()}
      tomTat={
        <div className="min-w-0 flex-1">
          <p className="font-medium text-sm">{nhanTep(lan)}</p>
          <p className="text-xs break-all opacity-75">{lan.tep.tenTep}</p>
        </div>
      }
    />
  )
  return (
    <section
      className="space-y-4 rounded-xl border border-slate-200 p-3 phong-toi:border-phong-vien"
      aria-label="Hiệu lực và lịch sử văn bản"
    >
      <div className="flex flex-wrap items-center gap-2">
        <strong className="text-base">Quản lý sau phát hành</strong>
        <span
          className={`rounded-md px-2 py-1 text-xs font-semibold ${daThuHoi ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}
        >
          {nhanHieuLuc(vanBan)}
        </span>
      </div>
      {daThuHoi && (
        <p className="text-sm font-medium text-rose-700 phong-toi:text-phong-do">
          Văn bản đã thu hồi, không còn hiệu lực. Bản trước và tệp gốc chỉ dùng để tra cứu lịch sử.
        </p>
      )}
      {!daThuHoi && hl.phienBan > 1 && (
        <p className="text-sm">
          Tệp đính kèm ban đầu thuộc bản 1; không phải tài liệu của phiên bản mới.
        </p>
      )}
      {loiQuyen && (
        <p role="status" className="text-sm">
          {loiQuyen}{' '}
          <button type="button" className="underline" onClick={() => setLanQuyen((n) => n + 1)}>
            Kiểm tra lại quyền
          </button>
        </p>
      )}
      {token && loai && cuocHopId && (
        <TepChinhThuc
          key={JSON.stringify([cuocHopId, loai, hl.phienBan, token])}
          token={token}
          cuocHopId={cuocHopId}
          loai={loai}
          hl={hl}
        />
      )}
      {mocHienTai?.tep && (
        <div className="space-y-2 rounded-lg border border-slate-200 p-3">
          {hienTep(mocHienTai)}
          <p className="text-xs opacity-75">
            Tệp đính kèm quyết định; chưa xác minh chữ ký hoặc đối chiếu nội dung tự động.
          </p>
        </div>
      )}
      {(quyen?.dieuChinh || quyen?.deNghi) && (
        <DeNghiSauPhatHanh
          key={JSON.stringify([url, token, hl.phienBan, quyen.dieuChinh])}
          url={url}
          token={token}
          hl={hl}
          chuTri={quyen.dieuChinh}
          onDaXuLy={onDaXuLy}
        />
      )}
      {!hl.lichSu?.length && (
        <p className="text-xs text-slate-600">Bản 1 · Phát hành lần đầu. Chưa có điều chỉnh.</p>
      )}
      {hl.lichSu?.length > 1 && <SoSanhPhatHanh key={hl.phienBan} lichSu={hl.lichSu} />}
      {hl.lichSu?.length > 0 && (
        <details className="rounded-lg border p-3 phong-toi:border-phong-vien" open>
          <summary className="cursor-pointer font-semibold">
            Lịch sử sau phát hành ({hl.lichSu.length} mốc)
          </summary>
          <input
            type="search"
            className={LOP_TRUONG}
            aria-label="Tìm trong lịch sử phát hành"
            placeholder="Tìm bản, thao tác, người xử lý, lý do…"
            value={tuKhoa}
            onChange={(e) => setTuKhoa(e.target.value)}
          />
          {!lichSu.length && <p role="status">Không có mốc phù hợp.</p>}
          <ol className="mt-3 space-y-3">
            {lichSu.reverse().map((lan) => (
              <li key={lan.phienBan} className="border-s-2 border-slate-300 ps-3">
                <p className="font-medium">
                  Bản {lan.phienBan} · {TEN[lan.thaoTac] ?? lan.thaoTac}{' '}
                  {lan.phienBan !== hl.phienBan && '· Lưu lịch sử'}
                </p>
                <p className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">
                  {[lan.hoTen, lan.thoiDiem && new Date(lan.thoiDiem).toLocaleString('vi-VN')]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {lan.lyDo && <p className="mt-1 text-sm">Lý do: {lan.lyDo}</p>}
                {lan.tep && lan.phienBan !== hl.phienBan && (
                  <div className="mt-2 text-sm">
                    {hienTep(lan)}
                    <details className="text-xs">
                      <summary>Mã kiểm tra SHA-256</summary>
                      <code className="break-all">{lan.tep.sha256}</code>
                    </details>
                  </div>
                )}
                {lan.noiDung && (
                  <details className="mt-2 text-sm">
                    <summary className="cursor-pointer">Xem nội dung phiên bản</summary>
                    <p className="my-2 font-semibold">{lan.tieuDe}</p>
                    <NoiDungSoanThao noiDung={lan.noiDung} />
                  </details>
                )}
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  )
}
