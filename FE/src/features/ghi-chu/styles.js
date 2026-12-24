const base =
  'inline-flex items-center justify-center gap-2 min-h-9 px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
export const buttons = {
  primary: base + ' bg-blue-600 text-white enabled:hover:bg-blue-700',
  secondary:
    base +
    ' border border-slate-300 bg-white text-slate-800 enabled:hover:bg-slate-50 phong-toi:border-phong-vien phong-toi:bg-phong-mat phong-toi:text-phong-chu',
}
export const field =
  'w-full min-h-9 border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 disabled:opacity-60 phong-toi:truong-phong-hop'
