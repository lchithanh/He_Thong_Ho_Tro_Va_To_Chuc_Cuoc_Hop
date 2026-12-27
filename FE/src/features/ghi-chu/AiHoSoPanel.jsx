import { BuocGhiAm } from './BuocGhiAm.jsx'
import { BuocPhienAm } from './BuocPhienAm.jsx'
import { KetQuaPhienAm } from './KetQuaPhienAm.jsx'
import { ChenGhiChuAI } from './ChenGhiChuAI.jsx'
import { useCallback, useEffect, useRef, useState } from 'react'
import { aiApi } from '../../api/aiApi.js'
import { buttons } from './styles.js'

export default function AiHoSoPanel({ cuocHopId, token, hop, thanhVien = [], onChenGhiChu }) {
  const [danhSachGhiAm, setDanhSachGhiAm] = useState([])
  const [danhSachPhienAm, setDanhSachPhienAm] = useState([])
  const [lichSu, setLichSu] = useState([])
  const [mucDaChon, setMucDaChon] = useState(null)
  const [ketQuaAI, setKetQuaAI] = useState(null)
  const [banNhap, setBanNhap] = useState('')
  const [tepGhiAm, setTepGhiAm] = useState(null)
  const [dongYGuiAI, setDongYGuiAI] = useState(false)
  const [dangXuLy, setDangXuLy] = useState('')
  const [loi, setLoi] = useState('')
  const [thongBao, setThongBao] = useState('')
  const [filePreview, setFilePreview] = useState('')
  const [errorCode, setErrorCode] = useState('')
  useEffect(() => {
    if (!tepGhiAm) {
      setFilePreview('')
      return
    }
    const url = URL.createObjectURL(tepGhiAm)
    setFilePreview(url)
    return () => URL.revokeObjectURL(url)
  }, [tepGhiAm])
  const [buocHienTai, setBuocHienTai] = useState('ghi-am')
  const [tabKetQua, setTabKetQua] = useState('tom-tat')
  const [micStatus, setMicStatus] = useState('idle')
  const dangGhiAm = micStatus !== 'idle'
  const insertRef = useRef(null)
  const [noiDungChen, setNoiDungChen] = useState(null)
  const nhan = new Set(
    (noiDungChen?.text ?? '')
      .split(/\r?\n/)
      .filter((d) => d.includes(':'))
      .map((d) => d.split(':', 1)[0].trim().toLocaleLowerCase('vi')),
  )
  const goiYTen = [
    ...new Set(
      thanhVien.map((n) => n.hoTen).filter((ten) => ten && nhan.has(ten.toLocaleLowerCase('vi'))),
    ),
  ]
  const moChenGhiChu = (text, source, metadata) => setNoiDungChen({ text, source, metadata })
  const coNoiDungChen = Boolean(noiDungChen)
  useEffect(() => {
    if (coNoiDungChen) insertRef.current?.scrollIntoView({ block: 'nearest' })
  }, [noiDungChen?.source, coNoiDungChen])
  const [soGiayDaQua, setSoGiayDaQua] = useState(0)
  useEffect(() => {
    if (!dangXuLy) {
      setSoGiayDaQua(0)
      return
    }
    const start = Date.now()
    setSoGiayDaQua(0)
    const timer = setInterval(() => setSoGiayDaQua(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [dangXuLy])
  useEffect(() => {
    if (!thongBao) return
    const t = setTimeout(() => setThongBao(''), 5000)
    return () => clearTimeout(t)
  }, [thongBao])
  const [dangSua, setDangSua] = useState(false)
  const [hienBanGoc, setHienBanGoc] = useState(false)
  const lock = useRef(false),
    alive = useRef(true)
  const phienAmDangChon = danhSachPhienAm.find((x) => x.phienAmId === mucDaChon)
  const thucHienTacVu = async (label, fn) => {
    if (lock.current) return
    lock.current = true
    setDangXuLy(label)
    setLoi('')
    setErrorCode('')
    setThongBao('')
    try {
      await fn()
    } catch (e) {
      if (alive.current) {
        setLoi(e.message)
        setErrorCode(e.code || (e.status === 502 ? 'HTTP_502' : ''))
      }
    } finally {
      lock.current = false
      if (alive.current) setDangXuLy('')
    }
  }
  const taiLaiDuLieu = useCallback(async () => {
    const [r, t, h] = await Promise.all([
      aiApi.recordings(cuocHopId, token),
      aiApi.transcripts(cuocHopId, token),
      aiApi.history(cuocHopId, token),
    ])
    if (!alive.current) return
    setDanhSachGhiAm(r)
    setDanhSachPhienAm(t)
    setLichSu(h)
    setMucDaChon((old) =>
      t.some((x) => x.phienAmId === old) ? old : (t.at(-1)?.phienAmId ?? null),
    )
    return t
  }, [cuocHopId, token])
  useEffect(() => {
    alive.current = true
    thucHienTacVu('Đang tải…', taiLaiDuLieu)
    return () => {
      alive.current = false
    }
  }, [cuocHopId, token, taiLaiDuLieu])
  const chonPhienAm = (id) => {
    setMucDaChon(id)
    setDangSua(false)
    setHienBanGoc(false)
    setBuocHienTai('phien-am')
  }
  const hienThiMuc = (title, items) => (
    <section className="ai-phan-noi-dung space-y-2">
      <h4 className="font-semibold">{title}</h4>
      {items?.filter(Boolean).length ? (
        <ul className="space-y-2">
          {items.filter(Boolean).map((x, i) => (
            <li key={i} className="whitespace-pre-wrap text-sm">
              {x}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-slate-500">Chưa có nội dung.</p>
      )}
    </section>
  )
  const hoSo = ketQuaAI?.hoSo,
    ketQuaPhanTich = hoSo?.ketQua
  const canhBao = (ketQuaPhanTich?.thongTinThieu || []).filter((x) => x.startsWith('[CAN_RA_SOAT]'))
  const doiChieu = hoSo?.doiChieu ?? []
  const canXacNhan = doiChieu.filter((d) => d.trangThai !== 'KHOP').length
  const tenTruong = {
    tongMoiKhiBatDau: 'Số người được mời khi bắt đầu',
    coMatKhiBatDau: 'Số người có mặt khi bắt đầu',
    noiDungCanDoiChieu: 'Thông tin từ phiên âm',
  }
  const tenTrangThai = {
    KHOP: 'Khớp',
    SAI_LECH: 'Sai lệch',
    THIEU_DU_LIEU: 'AI thiếu dữ liệu',
    KHONG_CO_NGUON: 'Thiếu nguồn hệ thống',
    CAN_XAC_NHAN: 'Cần xác nhận',
  }
  const buoc = [
    ['ghi-am', 'Ghi âm', danhSachGhiAm.length],
    ['phien-am', 'Phiên âm', danhSachPhienAm.length],
    ['ket-qua', 'Phân tích', ketQuaPhanTich ? 1 : 0],
    ['lich-su', 'Lịch sử', lichSu.length],
  ]
  return (
    <div className="ai-ho-so space-y-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">
          AI hỗ trợ ghi chú, không thay thế kết luận chính thức.
        </p>
        <button
          type="button"
          className={buttons.secondary + ' !min-h-8 !text-xs'}
          disabled={!!dangXuLy || dangGhiAm}
          onClick={() => thucHienTacVu('Đang tải…', taiLaiDuLieu)}
        >
          Tải lại
        </button>
      </div>
      <nav className="ai-buoc" aria-label="Hồ sơ AI">
        {buoc.map(([id, label, count]) => (
          <button
            key={id}
            type="button"
            aria-pressed={buocHienTai === id}
            disabled={(dangGhiAm || dangSua) && id !== buocHienTai}
            onClick={() => setBuocHienTai(id)}
          >
            <span>{label}</span>
            <small>{count}</small>
          </button>
        ))}
      </nav>
      {dangSua && (
        <p role="status" className="text-xs text-slate-500 phong-toi:text-phong-chu-phu">
          Lưu hoặc hủy bản hiệu chỉnh trước khi chuyển mục.
        </p>
      )}
      {dangGhiAm && (
        <p role="status" className="text-xs text-rose-700 phong-toi:text-phong-do">
          Đang ghi âm hoặc xin quyền nguồn âm thanh. Kết thúc ghi âm trước khi chuyển mục.
        </p>
      )}
      {thongBao && (
        <div
          role="status"
          className="fixed right-5 top-20 z-50 max-w-sm rounded-lg border border-teal-200 bg-white p-4 text-teal-800 shadow-lg"
        >
          <strong>{thongBao}</strong>
          <button
            type="button"
            className="ml-3"
            aria-label="Đóng thông báo"
            onClick={() => setThongBao('')}
          >
            ×
          </button>
        </div>
      )}
      {loi && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 p-3 text-rose-700 phong-toi:text-phong-do"
        >
          <strong>{loi}</strong>
          {[
            'AI_RESPONSE_INVALID',
            'AI_RESPONSE_EMPTY',
            'HTTP_502',
            'AI_PROVIDER_UNAVAILABLE',
            'AI_CONNECTION',
          ].includes(errorCode) && (
            <p className="mt-2 text-xs">
              Nếu file nghe được nhưng phiên âm thất bại, kiểm tra log Backend (model, mã HTTP
              Gemini, finishReason). Nếu file im lặng, chọn lại nguồn Meet và bật chia sẻ âm thanh.
              Không cần tải lại file đã lưu để thử phiên âm lại.
            </p>
          )}
        </div>
      )}
      {dangXuLy && (
        <div
          role="status"
          className="sticky top-0 z-10 rounded-lg border border-teal-300 bg-white phong-toi:bg-phong-nen p-3 shadow-sm space-y-2"
        >
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-5 w-5 shrink-0 rounded-full border-2 border-teal-200 border-t-teal-600 motion-safe:animate-spin"
            />
            <strong className="flex-1">{dangXuLy}</strong>
            <span className="tabular-nums text-xs">
              {Math.floor(soGiayDaQua / 60)}:{String(soGiayDaQua % 60).padStart(2, '0')}
            </span>
          </div>
          <div aria-hidden="true" className="em-wait-track" />
          <p className="text-xs text-slate-500">
            {dangXuLy.includes('Gemini')
              ? 'Đang chờ phản hồi Gemini. Vui lòng không đóng panel.'
              : 'Đang xử lý yêu cầu, vui lòng chờ.'}
          </p>
        </div>
      )}
      <BuocGhiAm
        buocHienTai={buocHienTai}
        dangXuLy={dangXuLy}
        hop={hop}
        setMicStatus={setMicStatus}
        setTepGhiAm={setTepGhiAm}
        setDongYGuiAI={setDongYGuiAI}
        tepGhiAm={tepGhiAm}
        filePreview={filePreview}
        dangGhiAm={dangGhiAm}
        dongYGuiAI={dongYGuiAI}
        thucHienTacVu={thucHienTacVu}
        cuocHopId={cuocHopId}
        token={token}
        taiLaiDuLieu={taiLaiDuLieu}
        setThongBao={setThongBao}
        danhSachGhiAm={danhSachGhiAm}
        danhSachPhienAm={danhSachPhienAm}
        chonPhienAm={chonPhienAm}
      />
      <BuocPhienAm
        buocHienTai={buocHienTai}
        danhSachPhienAm={danhSachPhienAm}
        mucDaChon={mucDaChon}
        dangXuLy={dangXuLy}
        dangSua={dangSua}
        chonPhienAm={chonPhienAm}
        phienAmDangChon={phienAmDangChon}
        hienBanGoc={hienBanGoc}
        setHienBanGoc={setHienBanGoc}
        banNhap={banNhap}
        setBanNhap={setBanNhap}
        thucHienTacVu={thucHienTacVu}
        cuocHopId={cuocHopId}
        token={token}
        taiLaiDuLieu={taiLaiDuLieu}
        setDangSua={setDangSua}
        setThongBao={setThongBao}
        onChenGhiChu={onChenGhiChu}
        moChenGhiChu={moChenGhiChu}
        dangGhiAm={dangGhiAm}
        hop={hop}
        setKetQuaAI={setKetQuaAI}
        setBuocHienTai={setBuocHienTai}
        setTabKetQua={setTabKetQua}
        setLichSu={setLichSu}
      />
      <KetQuaPhienAm
        buocHienTai={buocHienTai}
        ketQuaPhanTich={ketQuaPhanTich}
        setBuocHienTai={setBuocHienTai}
        hoSo={hoSo}
        danhSachPhienAm={danhSachPhienAm}
        canXacNhan={canXacNhan}
        canhBao={canhBao}
        setTabKetQua={setTabKetQua}
        tabKetQua={tabKetQua}
        onChenGhiChu={onChenGhiChu}
        dangXuLy={dangXuLy}
        dangSua={dangSua}
        moChenGhiChu={moChenGhiChu}
        ketQuaAI={ketQuaAI}
        hienThiMuc={hienThiMuc}
        doiChieu={doiChieu}
        tenTruong={tenTruong}
        tenTrangThai={tenTrangThai}
      />
      {noiDungChen && (
        <ChenGhiChuAI
          insertRef={insertRef}
          noiDungChen={noiDungChen}
          setNoiDungChen={setNoiDungChen}
          goiYTen={goiYTen}
          dangXuLy={dangXuLy}
          onChenGhiChu={onChenGhiChu}
          setLoi={setLoi}
          setThongBao={setThongBao}
        />
      )}
      <section hidden={buocHienTai !== 'lich-su'} className="space-y-2">
        <h4 className="font-semibold">Lịch sử phân tích (20 gần nhất)</h4>
        {!lichSu.length && <p className="text-xs text-slate-500">Chưa có phân tích đã lưu.</p>}
        {lichSu.map((h) => (
          <button
            type="button"
            key={h.ketQuaAiId}
            className="ai-history-row"
            disabled={!!dangXuLy}
            onClick={() =>
              thucHienTacVu('Đang đọc hồ sơ…', async () => {
                setKetQuaAI(await aiApi.detail(cuocHopId, token, h.ketQuaAiId))
                setBuocHienTai('ket-qua')
                setTabKetQua('tom-tat')
              })
            }
          >
            <strong>Phân tích #{h.ketQuaAiId}</strong>
            <small>
              {h.thoiGianKetThuc
                ? new Date(h.thoiGianKetThuc).toLocaleString('vi-VN')
                : 'Chưa có thời gian'}
            </small>
          </button>
        ))}
      </section>
    </div>
  )
}
