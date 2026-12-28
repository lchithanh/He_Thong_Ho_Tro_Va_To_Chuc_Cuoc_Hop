import { useState } from 'react'

// Giữ bộ lọc khi người dùng mở chi tiết rồi quay lại danh sách.
export default function useBoLocHoSo() {
  const [tuKhoa, setTuKhoa] = useState('')
  const [phamVi, setPhamVi] = useState('')
  const [trangThai, setTrangThai] = useState('')
  const [khoangNgay, setKhoangNgay] = useState({})

  function xoaBoLoc() {
    setTuKhoa('')
    setTrangThai('')
    setPhamVi('')
    setKhoangNgay({})
  }
  return {
    tuKhoa,
    setTuKhoa,
    phamVi,
    setPhamVi,
    trangThai,
    setTrangThai,
    khoangNgay,
    setKhoangNgay,
    xoaBoLoc,
  }
}
