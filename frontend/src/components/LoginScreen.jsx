import { useState } from 'react'
import { API_URL } from '../api'
import Icon from './Icon'

export default function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await onLogin(username.trim(), password)
    } catch (loginError) {
      setError(loginError.status === 401
        ? 'Usuario o contraseña incorrectos.'
        : loginError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="login-screen">
      <section className="login-poster">
        <div className="login-poster-top">
          <span className="login-crest" aria-hidden="true">FT</span>
          <div>
            <strong>Football</strong>
            <span>Tournament Manager</span>
          </div>
        </div>

        <div className="login-poster-copy">
          <span className="kicker"><span className="kicker-index">01</span><span>Acceso administrativo</span></span>
          <h1>La mesa de control del torneo.</h1>
          <p>Clubes, plantillas, calendario y resultados en un solo lugar.</p>
        </div>

        <div className="login-poster-foot">
          <span>Spring Boot · MongoDB Atlas</span>
          <span>Temporada 2026</span>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div className="kicker"><span className="kicker-index">02</span><span>Identificación</span></div>
          <h2>Iniciar sesión</h2>
          <p>Ingresa tus credenciales para abrir el panel de administración.</p>

          <form className="login-form" onSubmit={submit}>
            <label className="field">
              <span className="field-label">Usuario</span>
              <span className="login-input">
                <Icon name="user" size={17} />
                <input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  placeholder="Tu usuario"
                  autoFocus
                  required
                />
              </span>
            </label>

            <label className="field">
              <span className="field-label">Contraseña</span>
              <span className="login-input">
                <Icon name="lock" size={17} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  placeholder="Tu contraseña"
                  required
                />
                <button
                  type="button"
                  className="login-eye"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} size={17} />
                </button>
              </span>
            </label>

            {error ? <div className="form-error">{error}</div> : null}

            <button type="submit" className="button primary login-submit" disabled={submitting}>
              {submitting ? 'Verificando…' : 'Entrar al panel'}
              {!submitting ? <Icon name="arrow" size={16} /> : null}
            </button>
          </form>

          <span className="login-foot">API: {API_URL || 'VITE_API_URL no definida'}</span>
        </div>
      </section>
    </main>
  )
}
