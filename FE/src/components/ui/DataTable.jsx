// Preserve native table semantics and caller-owned rows, sorting and pagination.
export default function DataTable({ label, className = '', tableClassName = '', children, ...props }) {
  return <div role="region" aria-label={label} tabIndex={0} className={'overflow-x-auto rounded-card border border-app-border ' + className}>
    <table {...props} className={'w-full text-left text-sm text-app-ink ' + tableClassName}>{children}</table>
  </div>
}
