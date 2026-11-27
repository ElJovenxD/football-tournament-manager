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
import { dateParts, dateTimeToInstant, formatDate, toDateTimeInput, toNumber } from '../utils/format'

const emptyForm = {
  torneoId: '',
  equipoLocalId: '',
  equipoVisitanteId: '',
  fecha: '',
  golesLocal: '',
  golesVisitante: '',
  jornada: 1,
  estado: 'programado',
}

export default function PartidosPage({ data, onSave, onDelete }) {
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

  const disponibles = data.torneos.length > 0 && data.equipos.length >= 2

  const equiposDeTorneo = useMemo(() => {
    if (!form.torneoId) return data.equipos
    const ids = new Set(
      data.inscripciones
        .filter((inscripcion) => inscripcion.torneoId === form.torneoId)
        .map((inscripcion) => inscripcion.equipoId),
    )
    const inscritos = data.equipos.filter((equipo) => ids.has(equipo.id))
    return inscritos.length >= 2 ? inscritos : data.equipos
  }, [form.torneoId, data.equipos, data.inscripciones])

  const partidosOrdenados = [...data.partidos].sort((a, b) => new Date(a.fecha) - new Date(b.fecha))
  const jornadas = useMemo(() => {
    const groups = new Map()
    partidosOrdenados.forEach((partido) => {
      const key = partido.jornada ?? 'Sin jornada'
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(partido)
    })
    return [...groups.entries()].sort((a, b) => {
      if (typeof a[0] === 'number' && typeof b[0] === 'number') return a[0] - b[0]
      return String(a[0]).localeCompare(String(b[0]))
    })
  }, [partidosOrdenados])

  const finalizados = data.partidos.filter((partido) => partido.estado?.toLowerCase() === 'finalizado')
  const goles = data.partidos.reduce((total, partido) => total + (partido.golesLocal || 0) + (partido.golesVisitante || 0), 0)

  const openCreate = () => {
    setEditing(null)
    setForm({
      ...emptyForm,
      torneoId: data.torneos[0]?.id || '',
      equipoLocalId: data.equipos[0]?.id || '',
      equipoVisitanteId: data.equipos[1]?.id || '',
      jornada: 1,
    })
    setFieldErrors({})
    setFormError('')
    setOpen(true)
  }

  const openEdit = (partido) => {
    setEditing(partido)
    setForm({
      torneoId: partido.torneoId || '',
      equipoLocalId: partido.equipoLocalId || '',
      equipoVisitanteId: partido.equipoVisitanteId || '',
      fecha: toDateTimeInput(partido.fecha),
      golesLocal: partido.golesLocal ?? '',
      golesVisitante: partido.golesVisitante ?? '',
      jornada: partido.jornada ?? 1,
      estado: partido.estado || 'programado',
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
      await onSave('partidos', editing?.id, {
        torneoId: form.torneoId,
        equipoLocalId: form.equipoLocalId,
        equipoVisitanteId: form.equipoVisitanteId,
        fecha: dateTimeToInstant(form.fecha),
        golesLocal: toNumber(form.golesLocal),
        golesVisitante: toNumber(form.golesVisitante),
        jornada: toNumber(form.jornada),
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
      await onDelete('partidos', deleteTarget.id)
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
        index="06"
        label="Calendario"
        title="Partidos"
        description="Encuentros, marcadores, jornadas y estado de cada resultado."
        actions={
          <button type="button" className="button primary" onClick={openCreate} disabled={!disponibles}>
            <Icon name="plus" size={16} />
            Nuevo partido
          </button>
        }
      />

      <StatStrip
        compact
        items={[
          { label: 'Partidos', value: data.partidos.length, icon: 'calendar' },
          { label: 'Programados', value: data.partidos.filter((p) => p.estado === 'programado').length, icon: 'clock' },
          { label: 'Finalizados', value: finalizados.length, icon: 'check' },
          { label: 'Goles registrados', value: goles, icon: 'activity' },
        ]}
      />

      {!disponibles ? (
        <section className="panel">
          <EmptyState
            icon="calendar"
            title="Faltan datos para programar partidos"
            message="Necesitas al menos un torneo y dos equipos registrados."
          />
        </section>
      ) : partidosOrdenados.length === 0 ? (
        <section className="panel">
          <EmptyState
            icon="calendar"
            title="Todavía no hay partidos"
            message="Programa el primer encuentro entre dos equipos."
            action={
              <button type="button" className="button primary small" onClick={openCreate}>
                Programar partido
              </button>
            }
          />
        </section>
      ) : (
        <div className="matchday-list">
          {jornadas.map(([jornada, partidos]) => (
            <section className="matchday" key={jornada}>
              <div className="matchday-head">
                <div>
                  <span className="panel-kicker">Calendario</span>
                  <h2>{typeof jornada === 'number' ? `Jornada ${String(jornada).padStart(2, '0')}` : jornada}</h2>
                </div>
                <span className="matchday-count">
                  {partidos.length} {partidos.length === 1 ? 'encuentro' : 'encuentros'}
                </span>
              </div>

              <div className="match-card-list">
                {partidos.map((partido) => {
                  const local = equiposPorId[partido.equipoLocalId]
                  const visitante = equiposPorId[partido.equipoVisitanteId]
                  const date = dateParts(partido.fecha)
                  const hasScore = partido.golesLocal != null && partido.golesVisitante != null
                  return (
                    <article className="match-card" key={partido.id}>
                      <div className="match-card-date">
                        <span className="fixture-day">{date.day}</span>
                        <span className="fixture-month">{date.month}</span>
                        <span className="fixture-time">{date.time}</span>
                      </div>
                      <div className="match-card-board">
                        <div className="match-card-team">
                          <Crest name={local?.nombre} escudo={local?.escudo} />
                          <strong>{local?.nombre || 'Equipo no disponible'}</strong>
                        </div>
                        <div className={`match-card-score ${hasScore ? 'done' : ''}`}>
                          {partido.golesLocal ?? '–'}
                          <span>:</span>
                          {partido.golesVisitante ?? '–'}
                        </div>
                        <div className="match-card-team away">
                          <strong>{visitante?.nombre || 'Equipo no disponible'}</strong>
                          <Crest name={visitante?.nombre} escudo={visitante?.escudo} />
                        </div>
                      </div>
                      <div className="match-card-foot">
                        <div className="match-card-meta">
                          <StatusBadge value={partido.estado} />
                          <span>{torneosPorId[partido.torneoId]?.nombre || 'Torneo no disponible'}</span>
                          <span>{formatDate(partido.fecha)}</span>
                        </div>
                        <div className="row-actions">
                          <button type="button" className="icon-button" onClick={() => openEdit(partido)} aria-label="Editar partido">
                            <Icon name="edit" size={16} />
                          </button>
                          <button
                            type="button"
                            className="icon-button danger"
                            onClick={() => setDeleteTarget(partido)}
                            aria-label="Eliminar partido"
                          >
                            <Icon name="trash" size={16} />
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      <Modal
        open={open}
        title={editing ? 'Editar partido' : 'Nuevo partido'}
        subtitle="Los equipos deben ser diferentes. La API valida las referencias."
        onClose={() => !saving && setOpen(false)}
        footer={
          <>
            <button type="button" className="button quiet" onClick={() => setOpen(false)} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" form="partido-form" className="button primary" disabled={saving}>
              {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Programar partido'}
            </button>
          </>
        }
      >
        <form id="partido-form" className="form-grid" onSubmit={submit}>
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
          <Field label="Equipo local" error={fieldErrors.equipoLocalId}>
            <select value={form.equipoLocalId} onChange={update('equipoLocalId')} required>
              <option value="">Selecciona un equipo</option>
              {equiposDeTorneo.map((equipo) => (
                <option key={equipo.id} value={equipo.id}>
                  {equipo.nombre}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Equipo visitante" error={fieldErrors.equipoVisitanteId}>
            <select value={form.equipoVisitanteId} onChange={update('equipoVisitanteId')} required>
              <option value="">Selecciona un equipo</option>
              {equiposDeTorneo.map((equipo) => (
                <option key={equipo.id} value={equipo.id}>
                  {equipo.nombre}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Fecha y hora" error={fieldErrors.fecha}>
            <input type="datetime-local" value={form.fecha} onChange={update('fecha')} required />
          </Field>
          <Field label="Jornada" error={fieldErrors.jornada}>
            <input type="number" min="1" value={form.jornada} onChange={update('jornada')} />
          </Field>
          <Field label="Goles local">
            <input type="number" min="0" value={form.golesLocal} onChange={update('golesLocal')} placeholder="–" />
          </Field>
          <Field label="Goles visitante">
            <input type="number" min="0" value={form.golesVisitante} onChange={update('golesVisitante')} placeholder="–" />
          </Field>
          <Field label="Estado" className="span-2">
            <select value={form.estado} onChange={update('estado')}>
              <option value="programado">Programado</option>
              <option value="en curso">En curso</option>
              <option value="finalizado">Finalizado</option>
            </select>
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar partido"
        message="¿Seguro que deseas eliminar este partido del calendario? Esta acción no se puede deshacer."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  )
}
