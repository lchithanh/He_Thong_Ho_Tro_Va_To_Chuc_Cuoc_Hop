/**
 * Chỉ nhận diện tệp nguồn trên DOM khi chạy Vite ở chế độ phát triển.
 * import.meta.url do module gọi truyền vào, nên đổi tên hoặc di chuyển tệp
 * không phải cập nhật chuỗi đường dẫn bằng tay.
 */
export function dauGiaoDien(url, dangPhatTrien = import.meta.env?.DEV === true) {
  if (!dangPhatTrien) return {}
  try {
    const duongDan = new URL(url).pathname
    const viTri = duongDan.lastIndexOf('/src/')
    if (viTri === -1) return {}
    return { 'data-giao-dien': decodeURIComponent(duongDan.slice(viTri + 5)) }
  } catch {
    return {}
  }
}
