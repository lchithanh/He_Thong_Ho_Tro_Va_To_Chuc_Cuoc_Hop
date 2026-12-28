import { taiTrangHopThu } from './hopThu.js'
import { useEffect, useState } from 'react'

export function useTaiThongBao({
  mo,
  token,
  nhomId,
  setSoChuaDoc,
  mocThongBao,
  hienThongBaoBauChon,
  phien,
  dangLuu,
  setHopThu,
}) {
  const [tinBauChon, setTinBauChon] = useState(null)
  const [loiTai, setLoiTai] = useState('')
  const [lanTai, setLanTai] = useState(0)
  const [dangTai, setDangTai] = useState(false)
  useEffect(() => {
    if (mo || !token) return
    const controller = new AbortController()
    taiTrangHopThu(token, nhomId, 0, controller.signal, 10)
      .then((muc) => {
        if (controller.signal.aborted) return
        setSoChuaDoc(muc.chuaDoc)
        const ds = muc.danhSach ?? []
        const idMoi = Math.max(0, ...ds.map((tin) => Number(tin.id)))
        const moc = mocThongBao.current
        mocThongBao.current = {
          token,
          nhomId,
          id: Math.max(idMoi, moc?.token === token && moc.nhomId === nhomId ? moc.id : 0),
        }
        if (hienThongBaoBauChon && moc?.token === token && moc.nhomId === nhomId) {
          const tin = ds.find(
            (t) =>
              !t.daDoc &&
              Number(t.id) > moc.id &&
              ['BAU_CHON_DE_CU_MO', 'BAU_CHON_DE_CU_MOI', 'BAU_CHON_MO'].includes(t.loai),
          )
          if (tin) setTinBauChon(tin)
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [mo, token, nhomId, phien, hienThongBaoBauChon, mocThongBao, setSoChuaDoc])

  useEffect(() => {
    if (!mo || !token || dangLuu) return
    const controller = new AbortController()
    async function taiHopThu() {
      try {
        const mucTheoId = new Map()
        let trang = 0
        let duLieu
        do {
          duLieu = await taiTrangHopThu(token, nhomId, trang, controller.signal)
          if (controller.signal.aborted) return
          for (const muc of duLieu.danhSach) mucTheoId.set(muc.id, muc)
          trang++
        } while (duLieu.conTrang && duLieu.danhSach.length > 0)
        setHopThu({ token, nhomId, danhSach: [...mucTheoId.values()] })
        setSoChuaDoc(duLieu.chuaDoc)
        setLoiTai('')
      } catch (error) {
        if (!controller.signal.aborted) setLoiTai(error.message)
      } finally {
        if (!controller.signal.aborted) setDangTai(false)
      }
    }
    taiHopThu()
    return () => controller.abort()
  }, [mo, token, nhomId, lanTai, phien, dangLuu, setSoChuaDoc, setHopThu])
  return { tinBauChon, setTinBauChon, loiTai, setLoiTai, setLanTai, dangTai, setDangTai }
}
