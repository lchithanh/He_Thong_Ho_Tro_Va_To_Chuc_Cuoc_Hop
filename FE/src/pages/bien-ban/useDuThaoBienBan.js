import { useEffect, useRef, useState } from 'react'
import { aiApi } from '../../api/aiApi.js'
import { useTacVuAI } from '../../services/useTacVuAI.js'

export function useDuThaoBienBan({
  cuocHopId,
  token,
  bienBan,
  coTheSua,
  capNhatBanXemTruoc,
  setThongBaoGhiChu,
}) {
  const [xacNhanGuiAI, setXacNhanGuiAI] = useState(false)
  const [cheDoAI, setCheDoAI] = useState('NHANH')
  const [taoLaiAI, setTaoLaiAI] = useState(false)
  const [duThaoAI, setDuThaoAI] = useState(null)
  const [nhapTrongHop, setNhapTrongHop] = useState(null)
  const [dangDungNhap, setDangDungNhap] = useState(false)
  const [loiDuThaoAI, setLoiDuThaoAI] = useState('')
  const [lichSuDuThaoAI, setLichSuDuThaoAI] = useState([])
  const [dangTaiLichSuAI, setDangTaiLichSuAI] = useState(false)
  const phienAI = useRef(null)
  const tacVuBB = useTacVuAI(
    cuocHopId,
    token,
    'BIEN_BAN',
    (ketQua) => {
      if (!ketQua) return
      setDuThaoAI(ketQua)
      setLichSuDuThaoAI((ds) =>
        [ketQua, ...ds.filter((m) => m.ketQuaAiId !== ketQua.ketQuaAiId)].slice(0, 20),
      )
      setTaoLaiAI(false)
    },

    bienBan === null || coTheSua,
  )
  const dangTaoDuThaoAI = tacVuBB.busy
  const dangTongHopHeThong = tacVuBB.job?.cheDo === 'HE_THONG' && tacVuBB.busy
  useEffect(() => {
    const scope = { cuocHopId, token }
    phienAI.current = scope
    setDangTaiLichSuAI(false)
    setDuThaoAI(null)
    setNhapTrongHop(null)
    setDangDungNhap(false)
    aiApi
      .summaryDraft(cuocHopId, token)
      .then((ds) => {
        if (phienAI.current === scope) setNhapTrongHop(ds[0] || null)
      })
      .catch((loi) => {
        if (phienAI.current === scope) setLoiDuThaoAI(loi.message)
      })
    setLichSuDuThaoAI([])
    setLoiDuThaoAI('')
    setXacNhanGuiAI(false)
    setTaoLaiAI(false)
    return () => {
      if (phienAI.current === scope) phienAI.current = null
    }
  }, [cuocHopId, token])
  function taoDuThaoAI(event, heThong = false) {
    if (!event.currentTarget.form || dangTaoDuThaoAI || dangDungNhap || (!heThong && !xacNhanGuiAI))
      return
    if (!heThong) setLoiDuThaoAI('')
    void tacVuBB.start(heThong ? 'HE_THONG' : cheDoAI, heThong ? false : taoLaiAI)
  }

  async function taiLichSuDuThaoAI() {
    if (dangTaiLichSuAI) return
    const scope = phienAI.current
    if (!scope) return
    setDangTaiLichSuAI(true)
    setLoiDuThaoAI('')
    try {
      const ds = await aiApi.minutesDraftHistory(cuocHopId, token)
      if (phienAI.current === scope) setLichSuDuThaoAI(ds)
    } catch (loi) {
      if (phienAI.current === scope) setLoiDuThaoAI(loi.message)
    } finally {
      if (phienAI.current === scope) setDangTaiLichSuAI(false)
    }
  }

  async function dungNhapTrongHop(event) {
    const form = event.currentTarget.form
    const truong = form?.elements.namedItem('noiDungChinhThuc')
    if (!truong || dangDungNhap) return
    const scope = phienAI.current
    const banDau = truong.value
    setDangDungNhap(true)
    setLoiDuThaoAI('')
    try {
      const muc = await aiApi.minutesFromSummary(cuocHopId, token)
      if (phienAI.current !== scope || !truong.isConnected) return
      if (truong.value !== banDau) {
        setLoiDuThaoAI('Nội dung đang soạn đã thay đổi. Hãy chọn lại bản nháp.')
        return
      }
      if (
        truong.value.trim() &&
        !window.confirm('Thay nội dung đang soạn bằng nháp AI đã lưu trong cuộc họp?')
      )
        return
      truong.value = muc.noiDung
      truong.dispatchEvent(new Event('input', { bubbles: true }))
      capNhatBanXemTruoc(form)
      setThongBaoGhiChu(
        'Đã ghép nháp AI trong cuộc họp với điểm danh và kết quả bỏ phiếu đã chốt. Hãy rà soát trước khi lưu.',
      )
    } catch (loi) {
      if (phienAI.current === scope) setLoiDuThaoAI(loi.message)
    } finally {
      if (phienAI.current === scope) setDangDungNhap(false)
    }
  }

  function phucHoiDuThaoAI(muc, event) {
    const form = event.currentTarget.form
    const truong = form?.elements.namedItem('noiDungChinhThuc')
    if (!truong) return
    if (
      truong.value.trim() &&
      !window.confirm('Thay nội dung đang soạn bằng dự thảo #' + muc.ketQuaAiId + '?')
    )
      return
    truong.value = muc.noiDung
    truong.dispatchEvent(new Event('input', { bubbles: true }))
    capNhatBanXemTruoc(form)
    setDuThaoAI(null)
    setThongBaoGhiChu(
      'Đã khôi phục dự thảo #' + muc.ketQuaAiId + '. Hãy kiểm tra và lưu thành phiên bản biên bản.',
    )
  }

  return {
    taoDuThaoAI,
    taiLichSuDuThaoAI,
    dungNhapTrongHop,
    phucHoiDuThaoAI,
    xacNhanGuiAI,
    setXacNhanGuiAI,
    cheDoAI,
    setCheDoAI,
    taoLaiAI,
    setTaoLaiAI,
    duThaoAI,

    nhapTrongHop,
    dangDungNhap,

    loiDuThaoAI,
    setLoiDuThaoAI,
    lichSuDuThaoAI,

    dangTaiLichSuAI,

    tacVuBB,
    dangTaoDuThaoAI,
    dangTongHopHeThong,
  }
}
