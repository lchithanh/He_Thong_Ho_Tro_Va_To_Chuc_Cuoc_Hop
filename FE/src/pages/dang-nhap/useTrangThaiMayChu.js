import { useEffect, useState } from 'react'
import { kiemTraMayChu } from '../../api/trangThaiMayChuApi.js'

const GIOI_HAN_CHO = 5 * 60 * 1000
const KHOANG_KIEM_TRA = 5000

export default function useTrangThaiMayChu() {
  const [trangThai, setTrangThai] = useState('KIEM_TRA')
  const [lanThu, setLanThu] = useState(0)

  function thuLai() {
    setTrangThai('KIEM_TRA')
    setLanThu((lan) => lan + 1)
  }

  useEffect(() => {
    const boHuy = new AbortController()
    const hanCho = Date.now() + GIOI_HAN_CHO
    let henGio

    async function kiemTra() {
      const conLai = hanCho - Date.now()
      if (conLai <= 0) {
        setTrangThai('HET_HAN')
        return
      }

      const sanSang = await kiemTraMayChu(boHuy.signal, Math.min(10000, conLai))
      if (boHuy.signal.aborted) return

      if (sanSang) {
        setTrangThai('SAN_SANG')
        return
      }
      if (Date.now() >= hanCho) {
        setTrangThai('HET_HAN')
        return
      }

      setTrangThai('DANG_CHO')
      henGio = setTimeout(kiemTra, Math.min(KHOANG_KIEM_TRA, hanCho - Date.now()))
    }

    kiemTra()
    return () => {
      boHuy.abort()
      clearTimeout(henGio)
    }
  }, [lanThu])

  return { trangThai, thuLai }
}
