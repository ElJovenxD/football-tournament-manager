import { useMemo, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Crest from '../components/Crest'
import EmptyState from '../components/EmptyState'
import Field from '../components/Field'
import Icon from '../components/Icon'
import Modal from '../components/Modal'
import PageHeader from '../components/PageHeader'
import StatStrip from '../components/StatStrip'
import { initials, normalizeText, toNumber } from '../utils/format'

const emptyForm = {
  nombre: '',
  edad: '',
  posicion: '',
  numeroCamiseta: '',
  equipoId: '',
}

export default function JugadoresPage({ data, onSave, onDelete }) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [filterEquipo, setFilterEquipo] = useState('')
  const [search, setSearch] = useState('')

  const equiposPorId = useMemo(
    () => Object.fromEntries(data.equipos.map((equipo) => [equipo.id, equipo])),
    [data.equipos],
  )

  const term = normalizeText(search)

  const jugadores = useMemo(() => {
    return data.jugadores.filter((jugador) => {
      if (filterEquipo && jugador.equipoId !== filterEquipo) return false
      if (!term) return true

      const equipo = equiposPorId[jugador.equipoId]
      return [
        jugador.nombre,
        jugador.posicion,
        jugador.numeroCamiseta,
        equipo?.nombre,
        equipo?.ciudad,
      ].some((value) => normalizeText(value).includes(term))
    })
  }, [data.jugadores, equiposPorId, filterEquipo, term])

  const edades = data.jugadores.map((jugador) => jugador.edad).filter((edad) => typeof edad === 'number')
  const edadPromedio = edades.length ? (edades.reduce((total, edad) => total + edad, 0) / edades.length).toFixed(0) : '—'
  const posiciones = new Set(data.jugadores.map((jugador) => jugador.posicion).filter(Boolean)).size
  const equiposConJugadores = new Set(data.jugadores.map((jugador) => jugador.equipoId)).size

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm, equipoId: filterEquipo || data.equipos[0]?.id || '' })
    setFieldErrors({})
    setFormError('')
    setOpen(true)
  }

  const openEdit = (jugador) => {
    setEditing(jugador)
    setForm({
      nombre: jugador.nombre || '',
      edad: jugador.edad ?? '',
      posicion: jugador.posicion || '',
      numeroCamiseta: jugador.numeroCamiseta ?? '',
      equipoId: jugador.equipoId || '',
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
      await onSave('jugadores', editing?.id, {
        nombre: form.nombre,
        edad: toNumber(form.edad),
        posicion: form.posicion,
        numeroCamiseta: toNumber(form.numeroCamiseta),
        equipoId: form.equipoId,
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
      await onDelete('jugadores', deleteTarget.id)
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
        index="04"
        label="Plantillas"
        title="Jugadores"
        description="Perfiles, dorsales, posiciones y club de cada futbolista registrado."
        actions={
          <>
            <div className="search-field">
              <Icon name="search" size={16} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar jugador, equipo, dorsal…"
                aria-label="Buscar jugadores"
              />
              {search ? (
                <button type="button" className="search-clear" onClick={() => setSearch('')} aria-label="Limpiar búsqueda">
                  <Icon name="close" size={14} />
                </button>
              ) : null}
            </div>
            <select className="compact-select" value={filterEquipo} onChange={(event) => setFilterEquipo(event.target.value)} aria-label="Filtrar por equipo">
              <option value="">Todos los equipos</option>
              {data.equipos.map((equipo) => (
                <option key={equipo.id} value={equipo.id}>
                  {equipo.nombre}
                </option>
              ))}
            </select>
            <button type="button" className="button primary" onClick={openCreate} disabled={data.equipos.length === 0}>
              <Icon name="plus" size={16} />
              Nuevo jugador
            </button>
          </>
        }
      />

      <StatStrip
        compact
        items={[
          { label: 'Jugadores', value: data.jugadores.length, icon: 'users' },
          { label: 'Edad media', value: edadPromedio, icon: 'activity' },
          { label: 'Posiciones', value: posiciones, icon: 'flag' },
          { label: 'Clubes con plantilla', value: equiposConJugadores, icon: 'shield' },
        ]}
      />

      {data.equipos.length === 0 ? (
        <section className="panel">
          <EmptyState icon="users" title="Primero registra un equipo" message="Los jugadores deben pertenecer a un equipo existente." />
        </section>
      ) : jugadores.length === 0 ? (
        <section className="panel">
          <EmptyState
            icon={search ? 'search' : 'users'}
            title={search ? 'Sin coincidencias' : filterEquipo ? 'Este equipo no tiene jugadores' : 'Todavía no hay jugadores'}
            message={
              search
                ? `No encontramos jugadores que coincidan con “${search}”.`
                : 'Registra jugadores para completar las plantillas de los equipos.'
            }
            action={
              search ? (
                <button type="button" className="button outline small" onClick={() => setSearch('')}>
                  Limpiar búsqueda
                </button>
              ) : (
                <button type="button" className="button primary small" onClick={openCreate}>
                  Registrar jugador
                </button>
              )
            }
          />
        </section>
      ) : (
        <section className="panel table-panel">
          <div className="table-toolbar">
            <span>
              {jugadores.length} {jugadores.length === 1 ? 'jugador' : 'jugadores'}
            </span>
            <span className="table-toolbar-note">Dorsal · club · posición</span>
          </div>
          <div className="table-wrap">
            <table className="roster-table">
              <thead>
                <tr>
                  <th className="index-col">#</th>
                  <th className="jersey-col">Dorsal</th>
                  <th>Jugador</th>
                  <th>Equipo</th>
                  <th>Posición</th>
                  <th className="center">Edad</th>
                  <th className="right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {jugadores.map((jugador, index) => {
                  const equipo = equiposPorId[jugador.equipoId]
                  return (
                    <tr key={jugador.id}>
                      <td className="index-col">{String(index + 1).padStart(2, '0')}</td>
                      <td className="jersey-col">
                        <span className="jersey">{jugador.numeroCamiseta ?? '—'}</span>
                      </td>
                      <td>
                        <div className="cell-person">
                          <span className="avatar">{initials(jugador.nombre)}</span>
                          <strong>{jugador.nombre}</strong>
                        </div>
                      </td>
                      <td>
                        <div className="table-team">
                          <Crest size="xs" name={equipo?.nombre} escudo={equipo?.escudo} />
                          <span>{equipo?.nombre || 'Equipo no disponible'}</span>
                        </div>
                      </td>
                      <td>
                        {jugador.posicion ? <span className="position-tag">{jugador.posicion}</span> : '—'}
                      </td>
                      <td className="center">{jugador.edad ?? '—'}</td>
                      <td className="right">
                        <div className="row-actions">
                          <button type="button" className="icon-button" onClick={() => openEdit(jugador)} aria-label={`Editar ${jugador.nombre}`}>
                            <Icon name="edit" size={16} />
                          </button>
                          <button
                            type="button"
                            className="icon-button danger"
                            onClick={() => setDeleteTarget(jugador)}
                            aria-label={`Eliminar ${jugador.nombre}`}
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
        title={editing ? 'Editar jugador' : 'Nuevo jugador'}
        subtitle="El equipo se guarda como referencia al documento de equipos."
        onClose={() => !saving && setOpen(false)}
        footer={
          <>
            <button type="button" className="button quiet" onClick={() => setOpen(false)} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" form="jugador-form" className="button primary" disabled={saving}>
              {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Registrar jugador'}
            </button>
          </>
        }
      >
        <form id="jugador-form" className="form-grid" onSubmit={submit}>
          {formError ? <div className="form-error">{formError}</div> : null}
          <Field label="Nombre completo" error={fieldErrors.nombre} className="span-2">
            <input value={form.nombre} onChange={update('nombre')} placeholder="Ej. José Martínez" maxLength={120} required />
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
          <Field label="Edad" error={fieldErrors.edad}>
            <input type="number" min="1" max="100" value={form.edad} onChange={update('edad')} placeholder="21" />
          </Field>
          <Field label="Número de camiseta" error={fieldErrors.numeroCamiseta}>
            <input type="number" min="0" max="999" value={form.numeroCamiseta} onChange={update('numeroCamiseta')} placeholder="9" />
          </Field>
          <Field label="Posición" className="span-2">
            <select value={form.posicion} onChange={update('posicion')}>
              <option value="">Selecciona una posición</option>
              <option value="Portero">Portero</option>
              <option value="Defensa">Defensa</option>
              <option value="Mediocampista">Mediocampista</option>
              <option value="Delantero">Delantero</option>
            </select>
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar jugador"
        message={deleteTarget ? `¿Seguro que deseas eliminar a ${deleteTarget.nombre}? Esta acción no se puede deshacer.` : ''}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  )
}
