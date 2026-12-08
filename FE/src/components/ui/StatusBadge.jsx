import { badge, badgeColors } from './styles.js'
export default function StatusBadge({ variant = 'neutral', className = '', children, ...props }) {
  return <span {...props} className={badge + ' ' + (badgeColors[variant] ?? badgeColors.neutral) + ' ' + className}>{children}</span>
}
