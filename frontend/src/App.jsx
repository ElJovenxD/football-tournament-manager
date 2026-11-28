import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import { api, API_URL, clearAuth, getStoredAuth, login as loginRequest } from './api'
import Icon from './components/Icon'
import LoginScreen from './components/LoginScreen'
import Toast from './components/Toast'
import Dashboard from './pages/Dashboard'
import EquiposPage from './pages/EquiposPage'
import InscripcionesPage from './pages/InscripcionesPage'
import JugadoresPage from './pages/JugadoresPage'
import PartidosPage from './pages/PartidosPage'
import TorneosPage from './pages/TorneosPage'
import { todayLabel, yearOf } from './utils/format'

const emptyData = {
  torneos: [],
  equipos: [],
  jugadores: [],
  inscripciones: [],
  partidos: [],
}

const navigation = [
  { id: 'dashboard', label: 'Panel', icon: 'dashboard', resource: null, index: '01' },
  { id: 'torneos', label: 'Torneos', icon: 'trophy', resource: 'torneos', index: '02' },
  { id: 'equipos', label: 'Equipos', icon: 'shield', resource: 'equipos', index: '03' },
  { id: 'jugadores', label: 'Jugadores', icon: 'users', resource: 'jugadores', index: '04' },
  { id: 'inscripciones', label: 'Inscripciones', icon: 'clipboard', resource: 'inscripciones', index: '05' },
  { id: 'partidos', label: 'Partidos', icon: 'calendar', resource: 'partidos', index: '06' },
]

const sectionTitles = {
  dashboard: 'Panel general',
  torneos: 'Torneos',
  equipos: 'Equipos',
  jugadores: 'Jugadores',
  inscripciones: 'Inscripciones',
  partidos: 'Partidos',
}

export default function App() {
  const [active, setActive] = useState('dashboard')
  const [auth, setAuth] = useState(() => getStoredAuth())
  const [data, setData] = useState(emptyData)
  const [health, setHealth] = useState(null)
  const [status, setStatus] = useState('checking')
  const [loading, setLoading] = useState(true)
  const [fatalError, setFatalError] = useState(null)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  const notify = useCallback((type, message) => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast({ type, message })
    toastTimer.current = setTimeout(() => setToast(null), 4500)
  }, [])

  useEffect(() => () => toastTimer.current && clearTimeout(toastTimer.current), [])

  const loadAll = useCallback(async ({ silent = false } = {}) => {
    try {
      const [torneos, equipos, jugadores, inscripciones, partidos, healthData] = await Promise.all([
        api.list('torneos'),
        api.list('equipos'),
        api.list('jugadores'),
        api.list('inscripciones'),
        api.list('partidos'),
        api.health(),
      ])
      setData({ torneos, equipos, jugadores, inscripciones, partidos })
      setHealth(healthData)
      setStatus('up')
      setFatalError(null)
    } catch (error) {
      if (error.status === 401) {
        clearAuth()
        setAuth(null)
        setFatalError(null)
        setStatus('checking')
        if (!silent) setLoading(false)
        return
      }
      setStatus('down')
      if (!silent) setFatalError(error.message)
    } finally {
      if (!silent) setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!auth) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial de datos remotos
    loadAll()
  }, [auth, loadAll])

  const refresh = () => {
    setLoading(true)
    loadAll()
  }

  const handleLogin = async (username, password) => {
    const authData = await loginRequest(username, password)
    setLoading(true)
    setFatalError(null)
    setAuth(authData)
  }

  const handleLogout = () => {
    clearAuth()
    setAuth(null)
    setData(emptyData)
    setHealth(null)
    setStatus('checking')
    setFatalError(null)
    setLoading(false)
    setActive('dashboard')
  }

  const handleSave = useCallback(
    async (resource, id, payload) => {
      try {
        if (id) {
          await api.update(resource, id, payload)
          notify('success', 'Registro actualizado correctamente.')
        } else {
          await api.create(resource, payload)
          notify('success', 'Registro creado correctamente.')
        }
        await loadAll({ silent: true })
      } catch (error) {
        notify('error', error.message)
        throw error
      }
    },
    [loadAll, notify],
  )

  const handleDelete = useCallback(
    async (resource, id) => {
      try {
        await api.remove(resource, id)
        notify('success', 'Registro eliminado correctamente.')
        await loadAll({ silent: true })
      } catch (error) {
        notify('error', error.message)
        throw error
      }
    },
    [loadAll, notify],
  )

  const counts = useMemo(
    () => ({
      torneos: data.torneos.length,
      equipos: data.equipos.length,
      jugadores: data.jugadores.length,
      inscripciones: data.inscripciones.length,
      partidos: data.partidos.length,
    }),
    [data],
  )

  const seasonYear = yearOf(data.torneos[0]?.fechaInicio) || new Date().getFullYear()
  const totalDocuments = health ? Object.values(health.colecciones || {}).reduce((total, value) => total + value, 0) : 0

  const renderPage = () => {
    switch (active) {
      case 'torneos':
        return <TorneosPage data={data} onSave={handleSave} onDelete={handleDelete} />
      case 'equipos':
        return <EquiposPage data={data} onSave={handleSave} onDelete={handleDelete} />
      case 'jugadores':
        return <JugadoresPage data={data} onSave={handleSave} onDelete={handleDelete} />
      case 'inscripciones':
        return <InscripcionesPage data={data} onSave={handleSave} onDelete={handleDelete} />
      case 'partidos':
        return <PartidosPage data={data} onSave={handleSave} onDelete={handleDelete} />
      default:
        return <Dashboard data={data} onNavigate={setActive} />
    }
  }

  if (!auth) {
    return <LoginScreen onLogin={handleLogin} />
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-crest" aria-hidden="true">
            <span>FT</span>
          </span>
          <div className="brand-copy">
            <strong>Football</strong>
            <span>Tournament Manager</span>
          </div>
        </div>

        <div className="nav-block">
          <span className="nav-label">Mesa de control</span>
          <nav className="nav" aria-label="Navegación principal">
            {navigation.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${active === item.id ? 'active' : ''}`}
                onClick={() => setActive(item.id)}
                aria-current={active === item.id ? 'page' : undefined}
              >
                <span className="nav-index">{item.index}</span>
                <Icon name={item.icon} size={17} />
                <span className="nav-text">{item.label}</span>
                {item.resource ? <em>{counts[item.resource]}</em> : null}
              </button>
            ))}
          </nav>
        </div>

        <div className="sidebar-season">
          <span className="sidebar-season-label">Temporada</span>
          <strong>{seasonYear}</strong>
          <span>{data.torneos[0]?.nombre || 'Sin torneo activo'}</span>
        </div>

        <div className={`server-card ${status}`}>
          <div className="server-head">
            <span className="server-dot" />
            <span>MongoDB Atlas</span>
            <strong>{status === 'up' ? 'En línea' : status === 'checking' ? 'Verificando' : 'Sin enlace'}</strong>
          </div>
          {health ? (
            <dl>
              <div>
                <dt>Base</dt>
                <dd>{health.database}</dd>
              </div>
              <div>
                <dt>Ping</dt>
                <dd>{health.ping === 1 ? 'OK' : 'Fallido'}</dd>
              </div>
              <div>
                <dt>Documentos</dt>
                <dd>{totalDocuments}</dd>
              </div>
            </dl>
          ) : (
            <p>{status === 'down' ? 'La API no responde.' : 'Comprobando la API de Spring Boot.'}</p>
          )}
        </div>

        <p className="sidebar-footer">
          <span>FTM / v1.0</span>
          <span>Spring Boot · Atlas</span>
        </p>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-path">
            <span className="topbar-brand">FTM</span>
            <span className="topbar-separator">/</span>
            <strong>{sectionTitles[active]}</strong>
          </div>
          <div className="topbar-meta">
            <span className="topbar-date">{todayLabel()}</span>
            <span className={`topbar-live ${status}`}>
              <i />
              {status === 'up' ? 'Atlas en línea' : status === 'checking' ? 'Conectando' : 'Sin conexión'}
            </span>
            <span className="topbar-user">
              <Icon name="user" size={15} />
              {auth.username}
            </span>
            <button type="button" className="button ghost small" onClick={refresh} disabled={loading}>
              <Icon name="refresh" size={15} className={loading ? 'spin' : ''} />
              Actualizar
            </button>
            <button type="button" className="button quiet small topbar-logout" onClick={handleLogout}>
              <Icon name="logOut" size={15} />
              Salir
            </button>
          </div>
        </header>

        {fatalError ? (
          <section className="connection-error">
            <div className="connection-error-copy">
              <div className="kicker">
                <span className="kicker-index">!</span>
                <span>Enlace interrumpido</span>
              </div>
              <h1>No se pudo abrir la mesa de control.</h1>
              <p>{fatalError}</p>
              <button type="button" className="button primary" onClick={refresh}>
                <Icon name="refresh" size={16} />
                Reintentar conexión
              </button>
            </div>
            <div className="connection-help">
              <span className="connection-help-label">
                {import.meta.env.DEV ? 'Para levantar el sistema' : 'Configuración de conexión'}
              </span>
              {import.meta.env.DEV ? (
                <>
                  <code>cd ~/Documentos/ProyectoFutbol/football-tournament-manager</code>
                  <code>./run-backend.sh</code>
                  <code>./run-frontend.sh</code>
                  <span>Frontend local: http://localhost:5173</span>
                </>
              ) : (
                <span>Verifica que VITE_API_URL apunte a una URL HTTPS accesible desde el dispositivo.</span>
              )}
              <span>Backend configurado: {API_URL || 'VITE_API_URL no definida'}</span>
            </div>
          </section>
        ) : loading ? (
          <div className="loading-screen">
            <div className="loading-mark" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <span className="kicker">Sincronizando datos</span>
            <h2>Estableciendo enlace con Atlas</h2>
            <div className="loading-line" aria-hidden="true">
              <span />
            </div>
          </div>
        ) : (
          renderPage()
        )}
      </main>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  )
}
