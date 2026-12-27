import DauTrangKhach from './DauTrangKhach.jsx'
import DangNhapKhach from './DangNhapKhach.jsx'
import { useDongBoKhach } from '../tham-du/useDongBoKhach.js'
import { phanHoiLoiMoiKhach } from '../../api/nghiepVuCuocHopApi.js'
import { xepDoiLich } from '../../utils/uuTienDoiLich.js'
import DeXuatDoiLich from '../../components/DeXuatDoiLich.jsx'
import { useEffect, useState } from 'react'
import apiClient from '../../api/apiClient.js'
import LoiMoiKhachNgoai from './LoiMoiKhachNgoai.jsx'

const nut =
  'rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50'
const nhap = 'mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base'
const ten = { DONG_Y: 'Đã xác nhận', TU_CHOI: 'Đã từ chối', CHO_PHAN_HOI: 'Chờ phản hồi' }
async function api(path, token, duLieu, signal) {
  const res = await apiClient.request({
    url: '/api/loi-moi-khach/' + path,
    signal,
    cache: 'no-store',
    method: duLieu ? 'POST' : 'GET',
    headers: token ? { 'X-Ma-Loi-Moi': token } : {},
    thongBaoLoi: 'Không thể kết nối cổng khách mời.',
    data: duLieu,
  })
  return res.data
}

export default function CongKhach() {
  const [token, setToken] = useState('')
  const [doi, setDoi] = useState(false)
  const [ds, setDs] = useState([])
  const [id, setId] = useState(null)
  const [loi, setLoi] = useState('')
  const [ban, setBan] = useState(false)
  useEffect(() => {
    if (location.hash) history.replaceState(null, '', '/khach')
    if (!token) return
    const timer = setTimeout(() => window.location.replace('/khach'), 3600000)
    return () => clearTimeout(timer)
  }, [token])

  const { phien, online } = useDongBoKhach(token)
  const [lan, setLan] = useState(0)
  const [loiTai, setLoiTai] = useState('')
  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    api('danh-sach', token, null, controller.signal)
      .then((list) => {
        if (controller.signal.aborted) return
        setDs(
          list.sort(
            (a, b) => Number(b.giaiDoan === 'DANG_HOP') - Number(a.giaiDoan === 'DANG_HOP'),
          ),
        )
        setLoiTai('')
        setId((old) => (list.some((m) => m.id === old) ? old : null))
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        if ([401, 403].includes(err.status)) {
          setToken('')
          setDs([])
          setId(null)
          setLoi('Phiên đã hết hạn. Vui lòng đăng nhập lại.')
        } else setLoiTai('Chưa tải được lịch mới nhất. Đang kết nối lại…')
      })
      .finally(() => {
        if (!controller.signal.aborted) setBan(false)
      })
    return () => controller.abort()
  }, [token, phien, lan])
  const uuTien = ds
    .filter((m) => m.deXuat && (m.id === id || (m.deXuat.conHan && m.deXuat.dongY == null)))
    .sort((a, b) => xepDoiLich(a.deXuat, b.deXuat))
  async function traLoi(m, y) {
    try {
      const res = await phanHoiLoiMoiKhach(token + ':' + m.id, y, m.deXuat.lichHopId)
      setDs((cu) =>
        cu.map((x) =>
          x.id === m.id && x.deXuat?.lichHopId === m.deXuat.lichHopId
            ? { ...x, deXuat: { ...x.deXuat, dongY: res.dongYLichMoi } }
            : x,
        ),
      )
      setLoi(y ? 'Đã đồng ý lịch mới. Đang chờ chốt lịch.' : 'Đã gửi phản hồi không đồng ý.')
    } finally {
      setLan((n) => n + 1)
    }
  }

  async function vao(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setLoi('')
    setBan(true)
    try {
      if (doi && form.get('matKhauMoi') !== form.get('xacNhan'))
        throw new Error('Mật khẩu nhập lại chưa khớp.')
      const ketQua = await api(
        'dang-nhap',
        null,
        Object.fromEntries(['email', 'matKhau', 'matKhauMoi'].map((k) => [k, form.get(k)])),
      )
      if (ketQua.doiMatKhau) {
        setDoi(true)
        return
      }
      setDoi(false)
      setDs(await api('danh-sach', ketQua.phien))
      setToken(ketQua.phien)
    } catch (err) {
      setLoi(
        err.status === 401
          ? 'Sai thông tin, mật khẩu tạm hết hạn hoặc tài khoản đang tạm khóa.'
          : err.message,
      )
    } finally {
      setBan(false)
    }
  }
  function tai() {
    setLoi('')
    setId(null)
    setLan((n) => n + 1)
  }
  async function thoat() {
    setId(null)
    setDs([])
    setToken('')
    setLoi('')
    try {
      await api('dang-xuat', token, {})
    } catch {
      setLoi('Đã đóng giao diện. Không thể xác nhận đăng xuất trên máy chủ.')
    }
  }
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <DauTrangKhach token={token} online={online} tai={tai} ban={ban} id={id} thoat={thoat} />
      {token && (uuTien.length > 0 || loiTai || loi) && (
        <div className="mx-auto max-w-4xl space-y-3 px-5 pt-5">
          {loiTai && (
            <p role="alert" className="text-amber-900">
              {loiTai}
            </p>
          )}
          {loi && (
            <p role="status" className="text-sm font-semibold">
              {loi}
            </p>
          )}
          {uuTien.map((m) => (
            <DeXuatDoiLich
              key={m.deXuat.lichHopId}
              muc={m.deXuat}
              gui={(y) => traLoi(m, y)}
              mo={
                m.id === id
                  ? null
                  : () => {
                      setLoi('')
                      setId(m.id)
                    }
              }
            />
          ))}
        </div>
      )}
      {!token ? (
        <DangNhapKhach
          vao={vao}
          doi={doi}
          nhap={nhap}
          setDoi={setDoi}
          loi={loi}
          ban={ban}
          nut={nut}
        />
      ) : id ? (
        <LoiMoiKhachNgoai
          thoat={tai}
          giaiDoan={ds.find((m) => m.id === id)?.giaiDoan}
          key={id}
          phien={phien + lan}
          coTheMoi={uuTien.some((m) => m.id === id)}
          ma={token + ':' + id}
        />
      ) : (
        <main className="mx-auto max-w-4xl space-y-4 px-5 py-9">
          <h1 className="text-2xl font-bold">Cuộc họp của tôi</h1>

          {!ds.length && !loi && (
            <p>{ban ? 'Đang tải…' : 'Không có lời mời còn quyền truy cập.'}</p>
          )}
          {ds.map((m) => (
            <button
              className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-emerald-600"
              key={m.id}
              onClick={() => {
                setLoi('')
                setId(m.id)
              }}
            >
              <span>
                <span className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                  {
                    { DANG_HOP: '● Đang diễn ra', KET_THUC: 'Đã kết thúc', DA_HUY: 'Đã hủy' }[
                      m.giaiDoan
                    ]
                  }
                </span>
                <strong className="block">{m.tieuDe}</strong>
                <span className="text-sm text-slate-600">
                  {m.loaiKhach === 'BAT_BUOC'
                    ? 'Bắt buộc'
                    : m.loaiKhach === 'DU_THINH'
                      ? 'Dự thính'
                      : 'Khách mời thông thường'}
                </span>
              </span>
              <span className="text-sm font-semibold text-emerald-800">
                {m.giaiDoan === 'DANG_HOP' && m.trangThai === 'DONG_Y'
                  ? 'Vào phòng họp'
                  : m.giaiDoan === 'KET_THUC'
                    ? 'Xem sau họp'
                    : m.giaiDoan === 'DA_HUY'
                      ? 'Xem thông báo'
                      : m.deXuat
                        ? m.deXuat.dongY === true
                          ? 'Đã đồng ý lịch mới'
                          : m.deXuat.dongY === false
                            ? 'Không đồng ý lịch mới'
                            : m.deXuat.conHan
                              ? 'Cần phản hồi lịch mới'
                              : 'Đã hết hạn phản hồi'
                        : ten[m.trangThai] || m.trangThai}{' '}
                →
              </span>
            </button>
          ))}
        </main>
      )}
    </div>
  )
}
