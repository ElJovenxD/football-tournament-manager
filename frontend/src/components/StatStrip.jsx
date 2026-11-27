import Icon from './Icon'

export default function StatStrip({ items, compact = false }) {
  return (
    <section className={`stat-strip ${compact ? 'stat-strip-compact' : ''}`} aria-label="Resumen">
      {items.map((item, index) => (
        <article className={`stat ${item.tone ? `stat-${item.tone}` : ''}`} key={item.label}>
          <div className="stat-top">
            <span className="stat-index">{String(index + 1).padStart(2, '0')}</span>
            {item.icon ? (
              <span className="stat-icon">
                <Icon name={item.icon} size={compact ? 16 : 18} />
              </span>
            ) : null}
          </div>
          <strong className="stat-value">{item.value}</strong>
          <span className="stat-label">{item.label}</span>
          {item.hint ? <small>{item.hint}</small> : null}
        </article>
      ))}
    </section>
  )
}
