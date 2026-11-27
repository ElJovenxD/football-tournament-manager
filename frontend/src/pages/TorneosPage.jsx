import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import Field from '../components/Field'
import Icon from '../components/Icon'
import Modal from '../components/Modal'
import PageHeader from '../components/PageHeader'
import StatStrip from '../components/StatStrip'
import StatusBadge from '../components/StatusBadge'
import { dateToInstant, formatDate, toDateInput, yearOf } from '../utils/format'

const emptyForm = {
  nombre: '',
  descripcion: '',
  deporte: 'Futbol',
  fechaInicio: '',
  fechaFin: '',
  formato: 'Liga',
  estado: 'activo',
}

export default function TorneosPage({ data, onSave, onDelete }) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const equiposInscritos = (torneoId) =>
    new Set(data.inscripciones.filter((inscripcion) => inscripcion.torneoId === torneoId).map((i) => i.equipoId)).size

  const partidosDelTorneo = (torneoId) => data.partidos.filter((partido) => partido.torneoId === torneoId).length

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setFieldErrors({})
    setFormError('')
    setOpen(true)
  }

  const openEdit = (torneo) => {
    setEditing(torneo)
    setForm({
      nombre: torneo.nombre || '',
      descripcion: torneo.descripcion || '',
      deporte: torneo.deporte || '',
      fechaInicio: toDateInput(torneo.fechaInicio),
      fechaFin: toDateInput(torneo.fechaFin),
      formato: torneo.formato || '',
      estado: torneo.estado || 'activo',
    })
    setFieldErrors({})
    setFormError('')
    setOpen(true)
  }

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    setFieldErrors({})
    try {
      await onSave('torneos', editing?.id, {
        nombre: form.nombre,
        descripcion: form.descripcion,
        deporte: form.deporte,
        fechaInicio: dateToInstant(form.fechaInicio),
        fechaFin: dateToInstant(form.fechaFin),
        formato: form.formato,
        estado: form.estado,
      })
      setOpen(false)
    } catch (error) {
      setFormError(error.message)
      if (error.fieldErrors) setFieldErrors(error.fieldErrors)
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    setDeleting(true)
    try {
      await onDelete('torneos', deleteTarget.id)
      setDeleteTarget(null)
    } catch {
      // La notificación global muestra el motivo.
    } finally {
      setDeleting(false)
    }
  }

  const equiposUnicos = new Set(data.inscripciones.map((inscripcion) => inscripcion.equipoId)).size

  return (
    <div className="page">
      <PageHeader
        index="02"
        label="Competición"
        title="Torneos"
        description="Configura las competiciones, sus temporadas y el estado de cada edición."
        meta={
          <>
            <span>Temporada activa</span>
            <strong>{yearOf(data.torneos[0]?.fechaInicio) || new Date().getFullYear()}</strong>
          </>
        }
        actions={
          <button type="button" className="button primary" onClick={openCreate}>
            <Icon name="plus" size={16} />
            Nuevo torneo
          </button>
        }
      />

      <StatStrip
        compact
        items={[
          { label: 'Torneos', value: data.torneos.length, icon: 'trophy' },
          { label: 'Activos', value: data.torneos.filter((t) => t.estado === 'activo').length, icon: 'activity' },
          { label: 'Equipos inscritos', value: equiposUnicos, icon: 'shield' },
          { label: 'Partidos', value: data.partidos.length, icon: 'calendar' },
        ]}
      />

      {data.torneos.length === 0 ? (
        <section className="panel">
          <EmptyState
            icon="trophy"
            title="Todavía no hay torneos"
            message="Registra un torneo para poder inscribir equipos y programar partidos."
            action={
              <button type="button" className="button primary small" onClick={openCreate}>
                Registrar torneo
              </button>
            }
          />
        </section>
      ) : (
        <div className="competition-list large">
          {data.torneos.map((torneo, index) => (
            <article className="competition-card" key={torneo.id}>
              <div className="competition-card-index">{String(index + 1).padStart(2, '0')}</div>
              <div className="competition-card-body">
                <div className="competition-card-title">
                  <StatusBadge value={torneo.estado} />
                  <h2>{torneo.nombre}</h2>
                  <p>{torneo.descripcion || 'Sin descripción registrada.'}</p>
                </div>
                <dl className="competition-facts">
                  <div>
                    <dt>Deporte</dt>
                    <dd>{torneo.deporte || '—'}</dd>
                  </div>
                  <div>
                    <dt>Formato</dt>
                    <dd>{torneo.formato || '—'}</dd>
                  </div>
                  <div>
                    <dt>Temporada</dt>
                    <dd>{yearOf(torneo.fechaInicio) || '—'}</dd>
                  </div>
                  <div>
                    <dt>Equipos</dt>
                    <dd>{String(equiposInscritos(torneo.id)).padStart(2, '0')}</dd>
                  </div>
                  <div>
                    <dt>Partidos</dt>
                    <dd>{String(partidosDelTorneo(torneo.id)).padStart(2, '0')}</dd>
                  </div>
                </dl>
                <div className="competition-timeline">
                  <span>{formatDate(torneo.fechaInicio)}</span>
                  <div>
                    <i />
                  </div>
                  <span>{formatDate(torneo.fechaFin)}</span>
                </div>
              </div>
              <div className="competition-card-actions">
                <button type="button" className="button outline small" onClick={() => openEdit(torneo)}>
                  <Icon name="edit" size={14} />
                  Editar
                </button>
                <button type="button" className="button quiet small danger-text" onClick={() => setDeleteTarget(torneo)}>
                  <Icon name="trash" size={14} />
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={open}
        title={editing ? 'Editar torneo' : 'Nuevo torneo'}
        subtitle="Los cambios se guardan en la colección torneos."
        onClose={() => !saving && setOpen(false)}
        footer={
          <>
            <button type="button" className="button quiet" onClick={() => setOpen(false)} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" form="torneo-form" className="button primary" disabled={saving}>
              {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Registrar torneo'}
            </button>
          </>
        }
      >
        <form id="torneo-form" className="form-grid" onSubmit={submit}>
          {formError ? <div className="form-error">{formError}</div> : null}
          <Field label="Nombre del torneo" error={fieldErrors.nombre} className="span-2">
            <input value={form.nombre} onChange={update('nombre')} placeholder="Ej. Liga Universitaria 2026" maxLength={120} required />
          </Field>
          <Field label="Descripción" className="span-2">
            <textarea value={form.descripcion} onChange={update('descripcion')} rows={3} maxLength={500} />
          </Field>
          <Field label="Deporte">
            <input value={form.deporte} onChange={update('deporte')} maxLength={60} />
          </Field>
          <Field label="Formato">
            <select value={form.formato} onChange={update('formato')}>
              <option value="Liga">Liga</option>
              <option value="Eliminatoria">Eliminatoria</option>
              <option value="Grupos">Grupos</option>
              <option value="Mixto">Mixto</option>
            </select>
          </Field>
          <Field label="Fecha de inicio" error={fieldErrors.fechaInicio}>
            <input type="date" value={form.fechaInicio} onChange={update('fechaInicio')} required />
          </Field>
          <Field label="Fecha de fin" error={fieldErrors.fechaFin}>
            <input type="date" value={form.fechaFin} onChange={update('fechaFin')} required />
          </Field>
          <Field label="Estado" className="span-2">
            <select value={form.estado} onChange={update('estado')}>
              <option value="activo">Activo</option>
              <option value="proximo">Próximo</option>
              <option value="finalizado">Finalizado</option>
            </select>
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar torneo"
        message={
          deleteTarget
            ? `¿Seguro que deseas eliminar ${deleteTarget.nombre}? Si tiene inscripciones o partidos registrados, la API impedirá la eliminación.`
            : ''
        }
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  )
}
