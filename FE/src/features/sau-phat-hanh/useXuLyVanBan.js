import { moiPhanPhoi } from '../../services/moiPhanPhoi.js'
import { useEffect, useRef, useState } from 'react'
import { useDongBoDuLieu } from '../../services/useDongBoDuLieu.js'
import { guiXuLy, lichSuXuLy } from '../../api/sauPhatHanhApi.js'

export function useXuLyVanBan(url, token, hl, onDaXuLy) {
  const dongBo = useDongBoDuLieu()
  const [ds, setDs] = useState(null)
  const [loi, setLoi] = useState('')
  const [dangGui, setDangGui] = useState(false)
  const [lan, setLan] = useState(0)
  const khoa = useRef(false)
  const phien = useRef(0)
  const cu = ds?.at(-1)
  useEffect(() => {
    const c = new AbortController()
    const id = ++phien.current
    lichSuXuLy(url, token, c.signal)
      .then((data) => {
        if (id === phien.current && !c.signal.aborted) setDs(data)
      })
      .catch((e) => {
        if (!c.signal.aborted && id === phien.current) setLoi(e.message)
      })
    return () => c.abort()
  }, [url, token, dongBo, lan, hl.phienBan])
  async function gui(hanhDong, thaoTac, form) {
    if (khoa.current || !ds) return
    const tep = form?.get('tep')
    if (
      tep?.name &&
      (!/\.(pdf|docx)$/i.test(tep.name) ||
        !tep.size ||
        tep.size > 10485760 ||
        tep.name.length > 180)
    ) {
      setLoi('Chọn PDF hoặc DOCX tối đa 10 MB, tên tối đa 180 ký tự.')
      return
    }
    if (
      hanhDong === 'DUYET' &&
      !window.confirm('Duyệt đúng bản thư ký đã trình và cập nhật hiệu lực ngay?')
    )
      return
    khoa.current = true
    setDangGui(true)
    setLoi('')
    try {
      const lenh = {
        hanhDong,
        thaoTac,
        phienBan: hl.phienBan,
        maMoc: cu?.maMoc ?? null,
        lyDo: form?.get('lyDo'),
        tieuDe: form?.get('tieuDe'),
        noiDung: form?.get('noiDung'),
      }
      const { moc, hieuLuc } = await guiXuLy(url, token, lenh, tep)
      phien.current++
      setDs([...ds, moc])
      if (hieuLuc) onDaXuLy?.(hieuLuc)
      if (hanhDong === 'DUYET' && hieuLuc?.trangThai === 'HIEN_HANH') {
        const dich = url.match(/cuoc-hop\/(\d+)\/van-ban\/(bien-ban|ket-luan)/)
        if (dich) moiPhanPhoi(Number(dich[1]), dich[2], hieuLuc.tieuDe, true)
      }
    } catch (e) {
      setLoi(e.message)
      if (e.status === 409 || e.response?.status === 409) setLan((n) => n + 1)
    } finally {
      khoa.current = false
      setDangGui(false)
    }
  }
  return {
    ds,
    cu,
    gui,
    loi,
    dangGui,
    taiLai: () => {
      setLoi('')
      setLan((n) => n + 1)
    },
  }
}
