import { useMemo } from 'react'
import Crest from '../components/Crest'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'
import StatStrip from '../components/StatStrip'
import StatusBadge from '../components/StatusBadge'
import { dateParts, formatDate, yearOf } from '../utils/format'

function computeStandings(equipos, partidos) {
  const rows = new Map(
    equipos.map((equipo) => [
      equipo.id,
      { ...equipo, jj: 0, jg: 0, je: 0, jp: 0, gf: 0, gc: 0, dg: 0, pts: 0 },
    ]),
  )

  partidos
    .filter((partido) => partido.estado?.toLowerCase() === 'finalizado' && partido.golesLocal != null && partido.golesVisitante != null)
    .forEach((partido) => {
      const local = rows.get(partido.equipoLocalId)
      const visitante = rows.get(partido.equipoVisitanteId)
      if (!local || !visitante) return

      local.jj += 1
      visitante.jj += 1
      local.gf += partido.golesLocal
      local.gc += partido.golesVisitante
      visitante.gf += partido.golesVisitante
      visitante.gc += partido.golesLocal

      if (partido.golesLocal > partido.golesVisitante) {
        local.jg += 1
        local.pts += 3
        visitante.jp += 1
      } else if (partido.golesLocal < partido.golesVisitante) {
        visitante.jg += 1
        visitante.pts += 3
        local.jp += 1
      } else {
        local.je += 1
        visitante.je += 1
        local.pts += 1
        visitante.pts += 1
      }
    })

  return [...rows.values()]
    .map((row) => ({ ...row, dg: row.gf - row.gc }))
    .sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf || a.nombre.localeCompare(b.nombre))
}

export default function Dashboard({ data, onNavigate }) {
  const { torneos, equipos, jugadores, inscripciones, partidos } = data

  const equiposPorId = useMemo(() => Object.fromEntries(equipos.map((equipo) => [equipo.id, equipo])), [equipos])
  const torneosPorId = useMemo(() => Object.fromEntries(torneos.map((torneo) => [torneo.id, torneo])), [torneos])
  const featured = torneos[0]
  const proximos = [...partidos].sort((a, b) => new Date(a.fecha) - new Date(b.fecha)).slice(0, 5)
  const finalizados = partidos.filter(
    (partido) => partido.estado?.toLowerCase() === 'finalizado' && partido.golesLocal != null && partido.golesVisitante != null,
  )
  const standings = useMemo(() => computeStandings(equipos, partidos), [equipos, partidos])
  const equiposConJugadores = useMemo(
    () =>
      equipos
        .map((equipo) => ({
          ...equipo,
          jugadores: jugadores.filter((jugador) => jugador.equipoId === equipo.id),
        }))
        .sort((a, b) => b.jugadores.length - a.jugadores.length),
    [equipos, jugadores],
  )

  const inscritos = featured
    ? new Set(inscripciones.filter((inscripcion) => inscripcion.torneoId === featured.id).map((i) => i.equipoId)).size
    : 0
  const partidosDelTorneo = featured ? partidos.filter((partido) => partido.torneoId === featured.id).length : 0
  const golesRegistrados = partidos.reduce(
    (total, partido) => total + (partido.golesLocal || 0) + (partido.golesVisitante || 0),
    0,
  )

  const nombreEquipo = (id) => equiposPorId[id]?.nombre || 'Equipo no disponible'
  const nombreTorneo = (id) => torneosPorId[id]?.nombre || 'Torneo no disponible'

  return (
    <div className="page dashboard-page">
      <section className="dashboard-hero">
        <div className="hero-copy">
          <div className="kicker">
            <span className="kicker-index">01</span>
            <span>Centro de competición</span>
          </div>
          <h1 className="hero-title">
            El torneo,
            <br />
            <em>en una sola mirada.</em>
          </h1>
          <p className="hero-lead">
            Control editorial de clubes, plantillas, inscripciones y resultados. Datos en vivo desde
            <strong> MongoDB Atlas</strong>.
          </p>
          <div className="hero-actions">
            <button type="button" className="button primary" onClick={() => onNavigate('partidos')}>
              Ver calendario
              <Icon name="arrow" size={16} />
            </button>
            <button type="button" className="button outline" onClick={() => onNavigate('equipos')}>
              Gestionar equipos
            </button>
          </div>
        </div>

        <aside className="hero-card">
          <div className="hero-card-head">
            <span>Torneo principal</span>
            <StatusBadge value={featured?.estado} />
          </div>
          {featured ? (
            <>
              <div className="hero-tournament">
                <span className="hero-trophy">
                  <Icon name="trophy" size={24} />
                </span>
                <div>
                  <h2>{featured.nombre}</h2>
                  <p>{featured.descripcion || 'Sin descripción registrada'}</p>
                </div>
              </div>
              <div className="hero-facts">
                <div>
                  <span>Formato</span>
                  <strong>{featured.formato || '—'}</strong>
                </div>
                <div>
                  <span>Temporada</span>
                  <strong>{yearOf(featured.fechaInicio) || '—'}</strong>
                </div>
                <div>
                  <span>Equipos</span>
                  <strong>{String(inscritos).padStart(2, '0')}</strong>
                </div>
                <div>
                  <span>Partidos</span>
                  <strong>{String(partidosDelTorneo).padStart(2, '0')}</strong>
                </div>
              </div>
              <div className="hero-timeline">
                <span>{formatDate(featured.fechaInicio)}</span>
                <i />
                <span>{formatDate(featured.fechaFin)}</span>
              </div>
            </>
          ) : (
            <div className="hero-card-empty">
              <p>No hay torneos registrados.</p>
              <button type="button" className="text-button" onClick={() => onNavigate('torneos')}>
                Crear el primero
                <Icon name="arrowUpRight" size={14} />
              </button>
            </div>
          )}
        </aside>
      </section>

      <StatStrip
        items={[
          { label: 'Torneos', value: torneos.length, icon: 'trophy', hint: `${torneos.filter((t) => t.estado === 'activo').length} activos` },
          { label: 'Equipos', value: equipos.length, icon: 'shield', hint: `${new Set(equipos.map((e) => e.ciudad).filter(Boolean)).size} ciudades` },
          { label: 'Jugadores', value: jugadores.length, icon: 'users', hint: `${equipos.length ? (jugadores.length / equipos.length).toFixed(1) : '0.0'} por club` },
          { label: 'Inscripciones', value: inscripciones.length, icon: 'clipboard', hint: `${inscripciones.filter((i) => i.estado === 'aceptada').length} aceptadas` },
          { label: 'Goles', value: golesRegistrados, icon: 'activity', hint: `${finalizados.length} partidos cerrados` },
        ]}
      />

      <div className="dashboard-grid">
        <section className="panel panel-agenda">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Calendario</span>
              <h2>Próximos partidos</h2>
            </div>
            <button type="button" className="text-button" onClick={() => onNavigate('partidos')}>
              Ver todos
              <Icon name="arrowUpRight" size={14} />
            </button>
          </div>

          {proximos.length === 0 ? (
            <EmptyState
              icon="calendar"
              title="Sin partidos programados"
              message="Cuando registres encuentros, aparecerán en esta agenda."
              action={
                <button type="button" className="button outline small" onClick={() => onNavigate('partidos')}>
                  Programar partido
                </button>
              }
            />
          ) : (
            <div className="fixture-list">
              {proximos.map((partido) => {
                const date = dateParts(partido.fecha)
                return (
                  <article className="fixture" key={partido.id}>
                    <div className="fixture-date">
                      <span className="fixture-day">{date.day}</span>
                      <span className="fixture-month">{date.month}</span>
                      <span className="fixture-time">{date.time}</span>
                    </div>
                    <div className="fixture-body">
                      <div className="fixture-team">
                        <Crest size="sm" name={nombreEquipo(partido.equipoLocalId)} escudo={equiposPorId[partido.equipoLocalId]?.escudo} />
                        <span>{nombreEquipo(partido.equipoLocalId)}</span>
                      </div>
                      <div className={`fixture-score ${partido.golesLocal != null ? 'done' : ''}`}>
                        {partido.golesLocal ?? '–'}
                        <span>:</span>
                        {partido.golesVisitante ?? '–'}
                      </div>
                      <div className="fixture-team away">
                        <span>{nombreEquipo(partido.equipoVisitanteId)}</span>
                        <Crest size="sm" name={nombreEquipo(partido.equipoVisitanteId)} escudo={equiposPorId[partido.equipoVisitanteId]?.escudo} />
                      </div>
                      <div className="fixture-meta">
                        <StatusBadge value={partido.estado} />
                        <span>
                          {nombreTorneo(partido.torneoId)} · J{partido.jornada ?? '—'}
                        </span>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <section className="panel panel-standings">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Competencia</span>
              <h2>Clasificación</h2>
            </div>
            <span className="panel-note">Calculada</span>
          </div>

          {finalizados.length === 0 ? (
            <EmptyState
              icon="activity"
              title="Aún no hay resultados"
              message="La tabla se calcula únicamente con partidos finalizados y marcadores registrados."
            />
          ) : (
            <table className="standings-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Club</th>
                  <th>JJ</th>
                  <th>DG</th>
                  <th>PTS</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((equipo, index) => (
                  <tr key={equipo.id}>
                    <td className="standings-pos">{String(index + 1).padStart(2, '0')}</td>
                    <td>
                      <div className="table-team">
                        <Crest size="xs" name={equipo.nombre} escudo={equipo.escudo} />
                        <span>{equipo.nombre}</span>
                      </div>
                    </td>
                    <td>{equipo.jj}</td>
                    <td>{equipo.dg > 0 ? `+${equipo.dg}` : equipo.dg}</td>
                    <td className="standings-points">{equipo.pts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <div className="dashboard-grid lower">
        <section className="panel panel-clubs">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Plantillas</span>
              <h2>Clubes registrados</h2>
            </div>
            <button type="button" className="text-button" onClick={() => onNavigate('equipos')}>
              Administrar
              <Icon name="arrowUpRight" size={14} />
            </button>
          </div>

          {equiposConJugadores.length === 0 ? (
            <EmptyState icon="shield" title="Sin equipos" message="Registra el primer club para construir su plantilla." />
          ) : (
            <div className="club-strip">
              {equiposConJugadores.slice(0, 6).map((equipo) => (
                <button type="button" className="club-chip" key={equipo.id} onClick={() => onNavigate('equipos')}>
                  <Crest name={equipo.nombre} escudo={equipo.escudo} />
                  <span className="club-chip-copy">
                    <strong>{equipo.nombre}</strong>
                    <span>{equipo.ciudad || 'Sin ciudad'}</span>
                  </span>
                  <span className="club-chip-count">{equipo.jugadores.length}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="panel panel-competitions">
          <div className="panel-head">
            <div>
              <span className="panel-kicker">Competiciones</span>
              <h2>Torneos</h2>
            </div>
            <button type="button" className="text-button" onClick={() => onNavigate('torneos')}>
              Ver todos
              <Icon name="arrowUpRight" size={14} />
            </button>
          </div>

          {torneos.length === 0 ? (
            <EmptyState icon="trophy" title="Sin torneos" message="Configura la primera competición del club." />
          ) : (
            <div className="competition-list">
              {torneos.map((torneo) => (
                <button type="button" className="competition-row" key={torneo.id} onClick={() => onNavigate('torneos')}>
                  <span className="competition-row-copy">
                    <strong>{torneo.nombre}</strong>
                    <span>
                      {formatDate(torneo.fechaInicio)} — {formatDate(torneo.fechaFin)}
                    </span>
                  </span>
                  <span className="competition-row-meta">
                    <StatusBadge value={torneo.estado} />
                    <span>{torneo.formato || 'Sin formato'}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
