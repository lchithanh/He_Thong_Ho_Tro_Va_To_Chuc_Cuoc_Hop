import TaiZipPhanPhoi from './TaiZipPhanPhoi.jsx'
import { taoUrl } from '../../layouts/dieuHuongUrl.js'
import { TongHopSauHop } from '../phong-hop/TongHopSauHop.jsx'
import { NhomNghiQuyet } from '../phong-hop/NhomNghiQuyet.jsx'
import { ChoDuLieu } from '../../components/TrangThaiCho.jsx'
import { useEffect, useState } from 'react'
import apiClient from '../../api/apiClient.js'
import { layHoSoPhongHop } from '../../api/hoSoPhongHopApi.js'
import TepHoSo from '../../components/TepHoSo.jsx'
import { khopTuKhoa } from '../../components/giaoDienPhongHop.js'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { dinhDangNgayGio } from '../../utils/thoiGianCuocHop.js'
import { danhSachTep, vanBanHienHanh } from '../tham-du/khoTaiLieu.js'

async function doc(url, token, signal) {
  return (await apiClient.get(url, { token, signal, thongBaoLoi: 'Không tải được dữ liệu.' })).data
}

// Phòng đã kết thúc và tab Tài liệu họp dùng cùng danh sách, không có thao tác ghi.
export default function KhoTaiLieuSauHop({ hop, token, tuPhongHop = false }) {
  const base = '/api/cuoc-hop/' + hop
  const phien = useDongBoDuLieu()
  const [kho, setKho] = useState(null)
  const [tim, setTim] = useState('')
  const [loai, setLoai] = useState('')
  const [lichSu, setLichSu] = useState(null)
  const [xemLich, setXemLich] = useState(false)
  const [lan, setLan] = useState(0)

  useEffect(() => {
    const c = new AbortController()
    const { signal } = c
    async function tai() {
      const hs = await layHoSoPhongHop(hop, token, signal)
      const vanBan = vanBanHienHanh(hs)
      const pdf = {}
      let thieu = false
      await Promise.all(
        vanBan.map(async ([ma]) => {
          try {
            pdf[ma] = await doc(base + '/van-ban/' + ma + '/tep-chinh-thuc', token, signal)
          } catch {
            thieu = true
          }
        }),
      )
      if (signal.aborted) return
      setKho({
        ds: danhSachTep(hs, base, pdf),
        thieu,
        chuongTrinh: hs.noiDungDuKien,
        nghiQuyet: hs.nghiQuyet ?? [],
        duocTaiZip: vanBan.some(([, , vb]) => vb.hieuLuc.duocTaiZip),
        moHoSo: hs.duocQuanLyHoSo || vanBan.length > 0,
      })
    }
    tai().catch(() => {
      if (!signal.aborted) setKho({ loi: true })
    })
    return () => c.abort()
  }, [hop, token, base, phien])

  useEffect(() => {
    if (!lan) return
    const c = new AbortController()
    doc(base + '/ho-so-phong-hop/lich-su-tai', token, c.signal)
      .then((ds) => {
        if (!c.signal.aborted) setLichSu(ds)
      })
      .catch(() => {
        if (!c.signal.aborted) setLichSu(false)
      })
    return () => c.abort()
  }, [lan, base, token])

  const ds = kho?.ds?.filter(
    (t) => khopTuKhoa(t.ten + ' ' + t.nhom, tim) && t.dinhDang.startsWith(loai),
  )
  return (
    <section className="min-w-0 basis-full space-y-3 rounded-xl border border-slate-200 bg-white p-4 text-sm phong-toi:bg-phong-mat">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-slate-600 phong-toi:text-phong-chu-phu">
          <strong>Chỉ đọc</strong> · Cuộc họp đã kết thúc. Bạn có thể xem và tải các tệp được phép.
        </p>
        {tuPhongHop && kho?.duocTaiZip && <TaiZipPhanPhoi id={hop} token={token} />}
        {tuPhongHop && kho?.moHoSo && (
          <a className="rounded-lg bg-teal-700 px-3 py-2 font-semibold text-white"
            href={taoUrl({ loai: 'lam-viec', muc: 'ho-so-sau-hop', dich: hop })}>
            Mở hồ sơ sau họp
          </a>
        )}
      </div>
      {kho?.chuongTrinh && (
        <details>
          <summary className="cursor-pointer font-semibold">Chương trình họp</summary>
          <p className="mt-2 whitespace-pre-wrap wrap-anywhere">{kho.chuongTrinh}</p>
        </details>
      )}
      {kho?.nghiQuyet?.length > 0 && (
        <details>
          <summary className="cursor-pointer font-semibold">Nghị quyết ({kho.nghiQuyet.length})</summary>
          <NhomNghiQuyet danhSach={kho.nghiQuyet} token={token} cuocHopId={hop} />
        </details>
      )}
      {kho?.ds && (
        <details onToggle={(e) => setXemLich(e.currentTarget.open)}>
          <summary className="cursor-pointer font-semibold">Lịch và điểm danh</summary>
          {xemLich && <TongHopSauHop cuocHopId={hop} token={token} />}
        </details>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <strong>Kho tài liệu</strong>
        <input
          type="search"
          className="min-w-0 flex-1 rounded-lg border p-2"
          placeholder="Tìm theo tên tệp hoặc nguồn"
          aria-label="Tìm tệp"
          value={tim}
          onChange={(e) => setTim(e.target.value)}
        />
        <select
          className="rounded-lg border p-2"
          aria-label="Định dạng"
          value={loai}
          onChange={(e) => setLoai(e.target.value)}
        >
          <option value="">Tất cả định dạng</option>
          <option value="pdf">PDF</option>
          <option value="doc">Word</option>
          <option value="xls">Excel</option>
        </select>
        <button
          type="button"
          className="font-semibold text-teal-700"
          aria-expanded={!!lan}
          onClick={() => {
            setLichSu(null)
            setLan(lan ? 0 : 1)
          }}
        >
          {lan ? 'Đóng lịch sử' : 'Lịch sử của tôi'}
        </button>
      </div>
      {lan > 0 && (
        <div className="max-h-48 overflow-auto rounded-lg bg-slate-50 p-3 text-slate-800">
          <strong>50 lượt xem và tải gần nhất</strong>
          <button
            type="button"
            className="ml-3 underline"
            onClick={() => {
              setLichSu(null)
              setLan(lan + 1)
            }}
          >
            Làm mới
          </button>
          {lichSu === null ? (
            <p role="status">Đang tải…</p>
          ) : !lichSu ? (
            <p role="alert">Không tải được lịch sử.</p>
          ) : !lichSu.length ? (
            <p>Chưa có lượt xem hoặc tải.</p>
          ) : (
            lichSu.map((m, i) => (
              <p key={i} className="break-all">
                {dinhDangNgayGio(m.luc)} · {m.loai === 'XEM_TRUOC' ? 'Xem trước' : 'Tải xuống'} ·{' '}
                {m.ten}
              </p>
            ))
          )}
        </div>
      )}
      {!kho && <ChoDuLieu>Đang tải tài liệu…</ChoDuLieu>}
      {kho?.loi && (
        <p role="alert" className="text-red-700">
          Không mở được kho tài liệu. Hãy kiểm tra quyền truy cập hoặc thử lại.
        </p>
      )}
      {kho?.thieu && (
        <p role="alert" className="text-red-700">
          Chưa tải đủ danh sách PDF chính thức.
        </p>
      )}
      {ds?.length === 0 && <p>Không có tệp phù hợp.</p>}
      {ds?.map((t) => (
        <div key={t.duongDan} className="border-t border-slate-200 pt-3">
          <TepHoSo
            token={token}
            ten={t.ten}
            duongDan={t.duongDan}
            dinhDang={t.dinhDang}
            choXem={t.choXem}
            tomTat={
              <div className="min-w-0 break-words">
                <strong>{t.ten}</strong>
                <p className="text-xs text-slate-500">
                  {t.nhom}
                  {t.nguoiTaiLen && ' · ' + t.nguoiTaiLen}
                  {t.ngayTaiLen && ' · ' + dinhDangNgayGio(t.ngayTaiLen)}
                  {t.ghiChu && ' · ' + t.ghiChu}
                  {!t.choXem && ' · Tải về để mở'}
                </p>
              </div>
            }
          />
        </div>
      ))}
    </section>
  )
}
