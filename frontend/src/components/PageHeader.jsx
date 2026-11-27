export default function PageHeader({ index, label, title, description, meta, actions }) {
  return (
    <header className="page-header">
      <div className="page-header-copy">
        <div className="kicker">
          <span className="kicker-index">{index}</span>
          <span>{label}</span>
        </div>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {(meta || actions) && (
        <div className="page-header-side">
          {meta ? <div className="page-meta">{meta}</div> : null}
          {actions ? <div className="page-actions">{actions}</div> : null}
        </div>
      )}
    </header>
  )
}
