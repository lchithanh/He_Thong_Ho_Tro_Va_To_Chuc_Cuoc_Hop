import { buttons } from './styles.js'

export default function Button({ variant = 'primary', busy = false, type = 'button', disabled, className = '', children, ...props }) {
  return <button {...props} type={type} disabled={disabled || busy} aria-busy={busy || undefined}
    className={(buttons[variant] ?? buttons.primary) + ' ' + className}>{children}</button>
}
