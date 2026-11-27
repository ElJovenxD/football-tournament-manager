import Modal from './Modal'
import Icon from './Icon'

export default function ConfirmDialog({ open, title, message, confirmLabel = 'Eliminar', onConfirm, onCancel, busy }) {
  return (
    <Modal
      open={open}
      title={title || 'Confirmar eliminación'}
      onClose={busy ? () => {} : onCancel}
      size="sm"
      footer={
        <>
          <button type="button" className="button ghost" onClick={onCancel} disabled={busy}>
            Cancelar
          </button>
          <button type="button" className="button danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Eliminando…' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="confirm-body">
        <span className="confirm-icon">
          <Icon name="alert" size={22} />
        </span>
        <p>{message}</p>
      </div>
    </Modal>
  )
}
