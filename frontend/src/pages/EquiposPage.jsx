import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Crest from '../components/Crest'
import EmptyState from '../components/EmptyState'
import Field from '../components/Field'
import Icon from '../components/Icon'
import Modal from '../components/Modal'
import PageHeader from '../components/PageHeader'
import StatStrip from '../components/StatStrip'
import { dateToInstant, formatDate, initials, toDateInput } from '../utils/format'

const emptyForm = {
  nombre: '',
  ciudad: '',
  entrenador: '',
  fechaFundacion: '',
  escudo: '',
}

export default function EquiposPage({ data, onSave, onDelete }) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const jugadoresDeEquipo = (equipoId) => data.jugadores.filter((jugador) => jugador.equipoId === equipoId)
  const totalCiudades = new Set(data.equipos.map((equipo) => equipo.ciudad).filter(Boolean)).size
  const promedioPlantilla = data.equipos.length ? (data.jugadores.length / data.equipos.length).toFixed(1) : '0.0'

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setFieldErrors({})
    setFormError('')
    setOpen(true)
  }

  const openEdit = (equipo) => {
    setEditing(equipo)
    setForm({
      nombre: equipo.nombre || '',
      ciudad: equipo.ciudad || '',
      entrenador: equipo.entrenador || '',
      fechaFundacion: toDateInput(equipo.fechaFundacion),
      escudo: equipo.escudo || '',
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
      await onSave('equipos', editing?.id, {
        nombre: form.nombre,
        ciudad: form.ciudad,
        entrenador: form.entrenador,
        fechaFundacion: dateToInstant(form.fechaFundacion),
        escudo: form.escudo,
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
      await onDelete('equipos', deleteTarget.id)
      setDeleteTarget(null)
    } catch {
      // El mensaje de error se muestra como notificación global.
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="page">
      <PageHeader
        index="03"
        label="Clubes"
        title="Equipos"
        description="Escudos, cuerpos técnicos, ciudades y plantillas de cada club."
        actions={
          <button type="button" className="button primary" onClick={openCreate}>
            <Icon name="plus" size={16} />
            Nuevo equipo
          </button>
        }
      />

      <StatStrip
        compact
        items={[
          { label: 'Clubes', value: data.equipos.length, icon: 'shield' },
          { label: 'Jugadores', value: data.jugadores.length, icon: 'users' },
          { label: 'Ciudades', value: totalCiudades, icon: 'mapPin' },
          { label: 'Jugadores por club', value: promedioPlantilla, icon: 'activity' },
        ]}
      />

      {data.equipos.length === 0 ? (
        <section className="panel">
          <EmptyState
            icon="shield"
            title="Todavía no hay equipos"
            message="Registra el primer equipo para comenzar a construir las plantillas."
            action={
              <button type="button" className="button primary small" onClick={openCreate}>
                Registrar equipo
              </button>
            }
          />
        </section>
      ) : (
        <div className="club-grid">
          {data.equipos.map((equipo) => {
            const plantilla = jugadoresDeEquipo(equipo.id)
            return (
              <article className="club-card" key={equipo.id}>
                <div className="club-card-head">
                  <Crest size="lg" name={equipo.nombre} escudo={equipo.escudo} />
                  <div className="club-card-title">
                    <h2>{equipo.nombre}</h2>
                    <span>
                      <Icon name="mapPin" size={13} />
                      {equipo.ciudad || 'Ciudad no registrada'}
                    </span>
                  </div>
                  <div className="row-actions">
                    <button type="button" className="icon-button" onClick={() => openEdit(equipo)} aria-label={`Editar ${equipo.nombre}`}>
                      <Icon name="edit" size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-button danger"
                      onClick={() => setDeleteTarget(equipo)}
                      aria-label={`Eliminar ${equipo.nombre}`}
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </div>

                <div className="club-coach">
                  <span>Entrenador</span>
                  <strong>{equipo.entrenador || 'No asignado'}</strong>
                </div>

                <div className="club-facts">
                  <div>
                    <strong>{String(plantilla.length).padStart(2, '0')}</strong>
                    <span>Jugadores</span>
                  </div>
                  <div>
                    <strong>{formatDate(equipo.fechaFundacion)}</strong>
                    <span>Fundación</span>
                  </div>
                </div>

                <div className="club-roster">
                  {plantilla.length === 0 ? (
                    <span className="muted-copy">Plantilla sin registrar.</span>
                  ) : (
                    <>
                      {plantilla.slice(0, 3).map((jugador) => (
                        <span className="mini-player" key={jugador.id}>
                          <span className="mini-avatar">{initials(jugador.nombre)}</span>
                          {jugador.nombre}
                        </span>
                      ))}
                      {plantilla.length > 3 ? <span className="mini-more">+{plantilla.length - 3}</span> : null}
                    </>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      <Modal
        open={open}
        title={editing ? 'Editar equipo' : 'Nuevo equipo'}
        subtitle="Los datos se guardan directamente en MongoDB Atlas."
        onClose={() => !saving && setOpen(false)}
        footer={
          <>
            <button type="button" className="button quiet" onClick={() => setOpen(false)} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" form="equipo-form" className="button primary" disabled={saving}>
              {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Registrar equipo'}
            </button>
          </>
        }
      >
        <form id="equipo-form" className="form-grid" onSubmit={submit}>
          {formError ? <div className="form-error">{formError}</div> : null}
          <Field label="Nombre del equipo" error={fieldErrors.nombre}>
            <input value={form.nombre} onChange={update('nombre')} placeholder="Ej. León FC" maxLength={100} required />
          </Field>
          <Field label="Ciudad">
            <input value={form.ciudad} onChange={update('ciudad')} placeholder="Ej. León" maxLength={100} />
          </Field>
          <Field label="Entrenador">
            <input value={form.entrenador} onChange={update('entrenador')} placeholder="Nombre del entrenador" maxLength={100} />
          </Field>
          <Field label="Fecha de fundación">
            <input type="date" value={form.fechaFundacion} onChange={update('fechaFundacion')} />
          </Field>
          <Field label="URL del escudo" hint="Campo opcional" className="span-2">
            <input value={form.escudo} onChange={update('escudo')} placeholder="https://…" maxLength={500} />
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar equipo"
        message={
          deleteTarget
            ? `¿Seguro que deseas eliminar a ${deleteTarget.nombre}? No se puede deshacer. Si tiene jugadores, inscripciones o partidos, la API impedirá la eliminación.`
            : ''
        }
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  )
}
