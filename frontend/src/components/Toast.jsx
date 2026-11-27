import Icon from './Icon'

export default function Toast({ toast, onClose }) {
  if (!toast) return null

  return (
    <div className={`toast toast-${toast.type}`} role="status">
      <Icon name={toast.type === 'error' ? 'alert' : 'check'} size={18} />
      <span>{toast.message}</span>
      <button type="button" className="toast-close" onClick={onClose} aria-label="Cerrar notificación">
        <Icon name="close" size={15} />
      </button>
    </div>
  )
}
