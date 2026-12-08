// Shared Tailwind styles, also used by legacy class imports during migration.
export const panel = 'em-panel min-w-0 rounded-card border border-app-border bg-app-surface p-4 sm:p-5 text-app-ink'
export const inset = 'min-w-0 rounded-card border border-app-border bg-app-bg p-3 text-app-ink'
export const muted = 'text-sm text-app-muted'
const baseButton = 'inline-flex items-center justify-center gap-2 min-h-10 rounded-lg px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed'
export const buttons = {
  primary: baseButton + ' bg-brand-action text-white enabled:hover:bg-brand-hover',
  secondary: baseButton + ' border border-app-border bg-app-surface text-app-ink enabled:hover:bg-app-bg',
  danger: baseButton + ' border border-red-300 bg-app-surface text-red-700 enabled:hover:bg-red-50 phong-toi:text-phong-do phong-toi:hover:bg-phong-nhan-do',
}
export const field = 'w-full min-h-10 rounded-lg border border-app-border bg-app-surface px-3 py-2 text-sm text-app-ink focus:border-brand disabled:opacity-60'
export const badge = 'inline-flex w-fit shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold'
export const badgeColors = {
  neutral: 'bg-slate-100 text-slate-700 phong-toi:bg-phong-mat-noi phong-toi:text-phong-chu-phu',
  info: 'bg-blue-100 text-blue-900 phong-toi:bg-phong-nhan-xanh phong-toi:text-phong-xanh',
  success: 'bg-[#dcfce7] text-[#166534] phong-toi:bg-phong-nhan-luc phong-toi:text-phong-luc',
  warning: 'bg-amber-50 text-amber-900 phong-toi:bg-phong-nhan-vang phong-toi:text-phong-vang',
  danger: 'bg-rose-50 text-rose-900 phong-toi:bg-phong-nhan-do phong-toi:text-phong-do',
}
export const dialog = 'fixed inset-0 m-auto max-h-[90dvh] w-[min(44rem,calc(100vw-2rem))] overflow-y-auto rounded-card border border-app-border bg-app-surface p-4 text-app-ink shadow-xl backdrop:bg-slate-950/70 sm:p-6'
