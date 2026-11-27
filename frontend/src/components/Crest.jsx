import { initials } from '../utils/format'

export default function Crest({ name, escudo, size = 'md', tone = 'forest', className = '' }) {
  return (
    <span className={`crest crest-${size} crest-${tone} ${className}`.trim()} title={name || undefined}>
      {escudo ? <img src={escudo} alt="" loading="lazy" /> : <span>{initials(name)}</span>}
    </span>
  )
}
