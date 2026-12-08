import { panel, inset } from './styles.js'
export default function Panel({ as: Tag = 'section', variant = 'default', className = '', children, ...props }) {
  return <Tag {...props} className={(variant === 'inset' ? inset : panel) + ' ' + className}>{children}</Tag>
}
