import { badgeColors } from './styles.js'
export default function Feedback({ variant = 'info', children, className = '', ...props }) {
  if (children == null || children === '') return null
  return <div role={variant === 'danger' ? 'alert' : 'status'} {...props}
    className={'rounded-lg border border-app-border p-3 text-sm ' + (badgeColors[variant] ?? badgeColors.info) + ' ' + className}>{children}</div>
}
