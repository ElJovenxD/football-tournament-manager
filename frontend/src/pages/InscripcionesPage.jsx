import { useMemo, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Crest from '../components/Crest'
import EmptyState from '../components/EmptyState'
import Field from '../components/Field'
import Icon from '../components/Icon'
import Modal from '../components/Modal'
import PageHeader from '../components/PageHeader'
import StatStrip from '../components/StatStrip'
import StatusBadge from '../components/StatusBadge'
import { dateToInstant, formatDate, toDateInput } from '../utils/format'

const emptyForm = {
  torneoId: '',
  equipoId: '',
  fechaInscripcion: '',
  estado: 'pendiente',
}

export default function InscripcionesPage({ data, onSave, onDelete }) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const torneosPorId = useMemo(() => Object.fromEntries(data.torneos.map((t) => [t.id, t])), [data.torneos])
  const equiposPorId = useMemo(() => Object.fromEntries(data.equipos.map((e) => [e.id, e])), [data.equipos])

  const disponibles = data.torneos.length > 0 && data.equipos.length > 0
  const aceptadas = data.inscripciones.filter((inscripcion) => inscripcion.estado === 'aceptada').length
  const pendientes = data.inscripciones.filter((inscripcion) => inscripcion.estado === 'pendiente').length
  const clubesUnicos = new Set(data.inscripciones.map((inscripcion) => inscripcion.equipoId)).size

  const openCreate = () => {
    setEditing(null)
    setForm({
      ...emptyForm,
      torneoId: data.torneos[0]?.id || '',
      equipoId: data.equipos[0]?.id || '',
    })
    setFieldErrors({})
    setFormError('')
    setOpen(true)
  }

  const openEdit = (inscripcion) => {
    setEditing(inscripcion)
    setForm({
      torneoId: inscripcion.torneoId || '',
      equipoId: inscripcion.equipoId || '',
      fechaInscripcion: toDateInput(inscripcion.fechaInscripcion),
      estado: inscripcion.estado || 'pendiente',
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
      await onSave('inscripciones', editing?.id, {
        torneoId: form.torneoId,
        equipoId: form.equipoId,
        fechaInscripcion: dateToInstant(form.fechaInscripcion),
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
      await onDelete('inscripciones', deleteTarget.id)
      setDeleteTarget(null)
    } catch {
      // La notificación global muestra el motivo.
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="page">
      <PageHeader
        index="05"
        label="Participantes"
        title="Inscripciones"
        description="Relaciona clubes con torneos y controla el estado de cada alta."
        actions={
          <button type="button" className="button primary" onClick={openCreate} disabled={!disponibles}>
            <Icon name="plus" size={16} />
            Nueva inscripción
          </button>
        }
      />

      <StatStrip
        compact
        items={[
          { label: 'Inscripciones', value: data.inscripciones.length, icon: 'clipboard' },
          { label: 'Aceptadas', value: aceptadas, icon: 'check' },
          { label: 'Pendientes', value: pendientes, icon: 'clock' },
          { label: 'Clubes participantes', value: clubesUnicos, icon: 'shield' },
        ]}
      />

      {!disponibles ? (
        <section className="panel">
          <EmptyState
            icon="clipboard"
            title="Faltan datos para inscribir"
            message="Necesitas al menos un torneo y un equipo registrados antes de crear inscripciones."
          />
        </section>
      ) : data.inscripciones.length === 0 ? (
        <section className="panel">
          <EmptyState
            icon="clipboard"
            title="Todavía no hay inscripciones"
            message="Inscribe un equipo en un torneo para que pueda disputar partidos."
            action={
              <button type="button" className="button primary small" onClick={openCreate}>
                Crear inscripción
              </button>
            }
          />
        </section>
      ) : (
        <section className="panel table-panel">
          <div className="table-toolbar">
            <span>{data.inscripciones.length} registros</span>
            <span className="table-toolbar-note">{aceptadas} aceptadas · {pendientes} pendientes</span>
          </div>
          <div className="table-wrap">
            <table className="inscription-table">
              <thead>
                <tr>
                  <th>Torneo</th>
                  <th>Equipo</th>
                  <th>Fecha de inscripción</th>
                  <th>Estado</th>
                  <th className="right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {data.inscripciones.map((inscripcion) => {
                  const equipo = equiposPorId[inscripcion.equipoId]
                  return (
                    <tr key={inscripcion.id}>
                      <td>
                        <div className="cell-icon">
                          <span className="cell-icon-mark">
                            <Icon name="trophy" size={15} />
                          </span>
                          <strong>{torneosPorId[inscripcion.torneoId]?.nombre || 'Torneo no disponible'}</strong>
                        </div>
                      </td>
                      <td>
                        <div className="table-team">
                          <Crest size="xs" name={equipo?.nombre} escudo={equipo?.escudo} />
                          <span>{equipo?.nombre || 'Equipo no disponible'}</span>
                        </div>
                      </td>
                      <td>{formatDate(inscripcion.fechaInscripcion)}</td>
                      <td>
                        <StatusBadge value={inscripcion.estado} />
                      </td>
                      <td className="right">
                        <div className="row-actions">
                          <button type="button" className="icon-button" onClick={() => openEdit(inscripcion)} aria-label="Editar inscripción">
                            <Icon name="edit" size={16} />
                          </button>
                          <button
                            type="button"
                            className="icon-button danger"
                            onClick={() => setDeleteTarget(inscripcion)}
                            aria-label="Eliminar inscripción"
                          >
                            <Icon name="trash" size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Modal
        open={open}
        title={editing ? 'Editar inscripción' : 'Nueva inscripción'}
        subtitle="La API valida que el torneo y el equipo existan."
        onClose={() => !saving && setOpen(false)}
        footer={
          <>
            <button type="button" className="button quiet" onClick={() => setOpen(false)} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" form="inscripcion-form" className="button primary" disabled={saving}>
              {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear inscripción'}
            </button>
          </>
        }
      >
        <form id="inscripcion-form" className="form-grid" onSubmit={submit}>
          {formError ? <div className="form-error">{formError}</div> : null}
          <Field label="Torneo" error={fieldErrors.torneoId} className="span-2">
            <select value={form.torneoId} onChange={update('torneoId')} required>
              <option value="">Selecciona un torneo</option>
              {data.torneos.map((torneo) => (
                <option key={torneo.id} value={torneo.id}>
                  {torneo.nombre}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Equipo" error={fieldErrors.equipoId} className="span-2">
            <select value={form.equipoId} onChange={update('equipoId')} required>
              <option value="">Selecciona un equipo</option>
              {data.equipos.map((equipo) => (
                <option key={equipo.id} value={equipo.id}>
                  {equipo.nombre}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Fecha de inscripción">
            <input type="date" value={form.fechaInscripcion} onChange={update('fechaInscripcion')} />
          </Field>
          <Field label="Estado">
            <select value={form.estado} onChange={update('estado')}>
              <option value="pendiente">Pendiente</option>
              <option value="aceptada">Aceptada</option>
              <option value="rechazada">Rechazada</option>
            </select>
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar inscripción"
        message="¿Seguro que deseas eliminar esta inscripción? Esta acción no se puede deshacer."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  )
}
