import { field } from './styles.js'
export default function Field({ as: Tag = 'input', className = '', ...props }) {
  return <Tag {...props} className={field + ' ' + className} />
}
