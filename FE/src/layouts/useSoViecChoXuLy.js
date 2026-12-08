import { useEffect, useState } from 'react'
import { layDanhSachDeXuat } from '../services/cuoc-hop/deXuatService.js'
import { layHoSoThuKyLanhDao, layKeHoachChoToiDuyet } from '../services/cuoc-hop/pheDuyetService.js'
import { layBienBanChoToiDuyet, layBienBanChoToiPhatHanh } from '../services/van-ban/bienBanService.js'
import { layKetLuanChoToiPhatHanh } from '../services/van-ban/ketLuanService.js'
import { layDanhSachLoiMoi } from '../services/tham-du/thanhVienService.js'
import { layDanhSachBieuQuyetThamDu } from '../services/bieu-quyet/bieuQuyetService.js'
import { layDoiLichCanXuLy, layLoiMoiDoiLich } from '../services/lich-hop/doiLichService.js'
import { layLuotCanBau } from '../services/bieu-quyet/bauChonService.js'
import { useDongBoDuLieu } from '../hooks/useDongBoDuLieu.js'
import { canChinhSuaKeHoach, canChuanBiCuocHopDuocGiao } from '../pages/thuky/hienThiDeXuat.js'

const NGUON = [
  ['de-xuat', layDanhSachDeXuat, ['de-xuat', 'ho-so-chuyen-cap', 'cuoc-hop-duoc-giao', 'phan-hoi-ke-hoach']],
  ['ra-soat', layHoSoThuKyLanhDao, ['ho-so-ra-soat']],
  ['ke-hoach', layKeHoachChoToiDuyet, ['ho-so-cho-duyet']],
  ['bien-ban-duyet', layBienBanChoToiDuyet, ['ho-so-cho-duyet']],
  ['bien-ban-phat-hanh', layBienBanChoToiPhatHanh, ['van-ban-cho-phat-hanh']],
  ['ket-luan', layKetLuanChoToiPhatHanh, ['ho-so-cho-duyet', 'van-ban-cho-phat-hanh']],
  ['loi-moi', layDanhSachLoiMoi, ['loi-moi']],
  ['phan-hoi-doi-lich', layLoiMoiDoiLich, ['phan-hoi-doi-lich']],
  ['doi-lich-can-xu-ly', layDoiLichCanXuLy, ['phan-hoi-doi-lich']],
  ['bieu-quyet', layDanhSachBieuQuyetThamDu, ['tham-gia-bieu-quyet']],
  ['bau-chon', layLuotCanBau, ['bau-chon']],
]

export function useSoViecChoXuLy(token, cacMuc) {
  const phien = useDongBoDuLieu()
  const khoa = cacMuc.map(({ id }) => id).join(',')
  const [nguon, setNguon] = useState({})
  useEffect(() => {
    const controller = new AbortController()
    const hienThi = new Set(khoa.split(','))
    for (const [id, api, menu] of NGUON) {
      if (!menu.some((muc) => hienThi.has(muc))) continue
      api(token, controller.signal).then((hoSo) => {
        if (!controller.signal.aborted) setNguon((cu) => ({ ...cu, [id]: { hoSo } }))
      }).catch(() => {
        if (!controller.signal.aborted) setNguon((cu) => ({ ...cu, [id]: { loi: true } }))
      })
    }
    return () => controller.abort()
  }, [token, khoa, phien])

  function loc(id, dieuKien) {
    const muc = nguon[id]
    return muc?.hoSo ? { hoSo: muc.hoSo.filter(dieuKien) } : muc
  }
  const duLieu = {
    ...nguon,
    'ho-so-chuyen-cap': loc('de-xuat', (muc) => muc.yeuCauChoGuiCapTrenId != null),
    'cuoc-hop-duoc-giao': loc('de-xuat', canChuanBiCuocHopDuocGiao),
    'phan-hoi-ke-hoach': loc('de-xuat', canChinhSuaKeHoach),
    'de-xuat': loc('de-xuat', (muc) => muc.trangThai === 'CHO_TIEP_NHAN' && muc.duocLapKeHoach),
    'loi-moi': loc('loi-moi', (muc) => muc.trangThaiMoi === 'CHO_PHAN_HOI'),
    'phan-hoi-doi-lich': loc('phan-hoi-doi-lich', (muc) => muc.conHan && muc.dongY == null),
    'bieu-quyet': loc('bieu-quyet', (muc) => !muc.daBoPhieu),
    'ho-so-ra-soat': nguon['ra-soat'],
    'ket-luan-duyet': loc('ket-luan', (muc) => muc.trangThai === 'CHO_DUYET'),
    'ket-luan-phat-hanh': loc('ket-luan', (muc) => muc.trangThai === 'DA_DUYET'),
  }
  const dem = (muc) => duLieu[muc]?.hoSo?.length
  const tong = (...muc) => muc.some((id) => dem(id) == null) ? undefined : muc.reduce((so, id) => so + dem(id), 0)
  return {
    duLieu,
    soMuc: {
      'de-xuat': dem('de-xuat'),
      'ho-so-ra-soat': dem('ho-so-ra-soat'),
      'ho-so-chuyen-cap': dem('ho-so-chuyen-cap'),
      'phan-hoi-ke-hoach': dem('phan-hoi-ke-hoach'),
      'cuoc-hop-duoc-giao': dem('cuoc-hop-duoc-giao'),
      'ho-so-cho-duyet': tong('ke-hoach', 'bien-ban-duyet', 'ket-luan-duyet'),
      'van-ban-cho-phat-hanh': tong('bien-ban-phat-hanh', 'ket-luan-phat-hanh'),
      'loi-moi': dem('loi-moi'),
      'phan-hoi-doi-lich': tong('phan-hoi-doi-lich', 'doi-lich-can-xu-ly'),
      'tham-gia-bieu-quyet': dem('bieu-quyet'),
      'bau-chon': dem('bau-chon'),
    },
    soTab: Object.fromEntries(['ke-hoach', 'bien-ban-duyet', 'bien-ban-phat-hanh', 'ket-luan-duyet', 'ket-luan-phat-hanh']
      .map((id) => [id, dem(id)])),
  }
}
