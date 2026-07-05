import { colorClasses } from '../../utils/format'

export default function Badge({ color = 'slate', children, className = '' }) {
  return (
    <span className={`badge shadow-sm ${colorClasses[color] || colorClasses.slate} ${className}`}>
      {children}
    </span>
  )
}
