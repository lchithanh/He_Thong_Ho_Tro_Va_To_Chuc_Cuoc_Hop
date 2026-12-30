import { useEffect, useState } from 'react'
import { canPhanHoiDoiLich, trangThaiHienThi } from '../utils/trangThaiLichMoi.js'
import { layTomTatDeXuatMenu } from '../api/deXuatApi.js'
import { layHoSoThuKyLanhDao } from '../api/phanCongThuKyApi.js'
import { layKeHoachChoToiDuyet, layDeNghiMoLaiChoToi } from '../api/keHoachApi.js'
import { layDeNghiHuyChoToi } from '../api/huyCuocHopApi.js'
import { layBienBanChoToiDuyet, layBienBanChoToiPhatHanh } from '../api/bienBanApi.js'
import { layKetLuanChoToiPhatHanh } from '../api/ketLuanCuocHopApi.js'
import { layDanhSachLoiMoi } from '../api/thanhVienCuocHopApi.js'
import { layDanhSachBieuQuyetThamDu } from '../api/bieuQuyetApi.js'
import { layDoiLichCanXuLy, layLoiMoiDoiLich, layLuotCanBau } from '../api/nghiepVuCuocHopApi.js'
import { useDongBoDuLieu } from '../services/useDongBoDuLieu.js'
import { canChinhSuaKeHoach, canChuanBiCuocHopDuocGiao } from '../pages/thu-ky/hienThiDeXuat.js'

const NGUON = [
  [
    'de-xuat',
    layTomTatDeXuatMenu,
    ['de-xuat', 'ho-so-chuyen-cap', 'cuoc-hop-duoc-giao', 'phan-hoi-ke-hoach'],
  ],
  ['ra-soat', layHoSoThuKyLanhDao, ['ho-so-ra-soat']],
  ['ke-hoach', layKeHoachChoToiDuyet, ['ho-so-cho-duyet']],
  ['mo-lai', layDeNghiMoLaiChoToi, ['ho-so-cho-duyet']],
  ['de-nghi-huy', layDeNghiHuyChoToi, ['ho-so-cho-duyet']],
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
  const [trangThaiNguon, setTrangThaiNguon] = useState({ token: null, khoa: '', duLieu: {} })
  // Don't display another account's pending work during role/account changes.
  const nguon =
    trangThaiNguon.token === token && trangThaiNguon.khoa === khoa ? trangThaiNguon.duLieu : {}
  useEffect(() => {
    const controller = new AbortController()
    const hienThi = new Set(khoa.split(','))
    const ghiNguon = (id, muc) => {
      if (controller.signal.aborted) return
      setTrangThaiNguon((cu) => ({
        token,
        khoa,
        duLieu: { ...(cu.token === token && cu.khoa === khoa ? cu.duLieu : {}), [id]: muc },
      }))
    }
    for (const [id, api, menu] of NGUON) {
      if (!menu.some((muc) => hienThi.has(muc))) continue
      api(token, controller.signal)
        .then((hoSo) => {
          ghiNguon(id, { hoSo })
        })
        .catch(() => {
          ghiNguon(id, { loi: true })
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
    'loi-moi': loc('loi-moi', (muc) => trangThaiHienThi(muc) === 'CHO_PHAN_HOI'),
    'phan-hoi-doi-lich': loc('phan-hoi-doi-lich', canPhanHoiDoiLich),
    'bieu-quyet': loc('bieu-quyet', (muc) => muc.daBoPhieu === false),
    'ho-so-ra-soat': nguon['ra-soat'],
    'ket-luan-duyet': loc('ket-luan', (muc) => muc.trangThai === 'CHO_DUYET'),
    'ket-luan-phat-hanh': loc('ket-luan', (muc) => muc.trangThai === 'DA_DUYET'),
  }
  const dem = (muc) => duLieu[muc]?.hoSo?.length
  function tong(...cacMuc) {
    let soViec = 0
    for (const id of cacMuc) {
      const soLuong = dem(id)
      if (soLuong == null) return undefined
      soViec += soLuong
    }
    return soViec
  }
  return {
    hoSoDuocXem: nguon['de-xuat']?.hoSo ?? [],
    duLieu,
    soMuc: {
      'de-xuat': dem('de-xuat'),
      'ho-so-ra-soat': dem('ho-so-ra-soat'),
      'ho-so-chuyen-cap': dem('ho-so-chuyen-cap'),
      'phan-hoi-ke-hoach': dem('phan-hoi-ke-hoach'),
      'cuoc-hop-duoc-giao': dem('cuoc-hop-duoc-giao'),
      'ho-so-cho-duyet': tong(
        'ke-hoach',
        'mo-lai',
        'de-nghi-huy',
        'bien-ban-duyet',
        'ket-luan-duyet',
      ),
      'van-ban-cho-phat-hanh': tong('bien-ban-phat-hanh', 'ket-luan-phat-hanh'),
      'loi-moi': dem('loi-moi'),
      'phan-hoi-doi-lich': tong('phan-hoi-doi-lich', 'doi-lich-can-xu-ly'),
      'tham-gia-bieu-quyet': dem('bieu-quyet'),
      'bau-chon': dem('bau-chon'),
    },
    soTab: Object.fromEntries(
      [
        'ke-hoach',
        'mo-lai',
        'de-nghi-huy',
        'bien-ban-duyet',
        'bien-ban-phat-hanh',
        'ket-luan-duyet',
        'ket-luan-phat-hanh',
      ].map((id) => [id, dem(id)]),
    ),
  }
}
