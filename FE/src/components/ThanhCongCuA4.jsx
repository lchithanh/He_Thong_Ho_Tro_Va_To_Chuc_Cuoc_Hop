import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Eraser,
  Italic,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from 'lucide-react'

// Các định dạng này đều được docTrang chuyển về ký hiệu mà hệ thống đã hỗ trợ.
const nhomLenh = [
  [
    ['undo', 'Hoàn tác', Undo2],
    ['redo', 'Làm lại', Redo2],
  ],
  [
    ['bold', 'In đậm', Bold],
    ['italic', 'In nghiêng', Italic],
    ['underline', 'Gạch chân', Underline],
    ['strikeThrough', 'Gạch ngang', Strikethrough],
  ],
  [
    ['justifyLeft', 'Căn trái', AlignLeft],
    ['justifyCenter', 'Căn giữa', AlignCenter],
    ['justifyRight', 'Căn phải', AlignRight],
    ['justifyFull', 'Căn đều', AlignJustify],
    ['removeFormat', 'Xóa định dạng', Eraser],
  ],
]

export default function ThanhCongCuA4({ thucHien, thuPhong, doiTyLe }) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white phong-toi:bg-phong-mat px-4 py-2">
      {nhomLenh.map((nhom) => (
        <div key={nhom[0][0]} className="flex border-r border-slate-200 pr-2">
          {nhom.map(([ma, ten, Icon]) => (
            <button
              key={ma}
              type="button"
              title={ten}
              aria-label={ten}
              className="rounded-md p-2 hover:bg-teal-50 hover:text-teal-800"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => thucHien(ma)}
            >
              <Icon size={18} />
            </button>
          ))}
        </div>
      ))}
      <label className="ml-auto text-sm">
        Thu phóng
        <select
          className="ml-2 rounded border phong-toi:truong-phong-hop p-1"
          value={thuPhong}
          onChange={(e) => doiTyLe(Number(e.target.value))}
        >
          {[60, 75, 90, 100, 110, 125, 150].map((so) => (
            <option key={so} value={so}>
              {so}%
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
