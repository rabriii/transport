import { useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { login } from '../services/api'

function LoginPage({ onLogin, token }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (token) {
    return <Navigate to="/dashboard" />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const response = await login(username, password)
      onLogin(response.data.access_token)
    } catch (err) {
      setError('Nom d’utilisateur ou mot de passe incorrect.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-container">
      <section className="login-layout">
        <div className="auth-panel">
          <h2>Connexion</h2>
          <p>Identifiez-vous pour gérer les recettes de transport régional.</p>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">Nom d’utilisateur</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Mot de passe</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            {error && <p style={{ color: '#b91c1c', marginBottom: '1rem' }}>{error}</p>}
            <button type="submit" className="button-primary" disabled={loading}>
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>
          <p style={{ marginTop: '1rem', color: '#6b7280' }}>
            Utilisez <strong>admin</strong> / <strong>Transport123</strong> pour démarrer.
          </p>
          <p style={{ marginTop: '1rem' }}>
            <Link to="/">Retour à l’accueil</Link>
          </p>
        </div>

        <div className="info-panel">
          <h2>Un outil pensé pour le transport régional</h2>
          <p>
            Enregistrez rapidement les recettes et suivez les performances de chaque trajet au fil du temps.
          </p>
          <div style={{ marginTop: '1.5rem', display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '1.4rem' }}>🧭</span>
              <div>
                <strong>Clarté des données</strong>
                <p style={{ margin: 0, color: '#6b7280' }}>Des informations lisibles par tous.</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '1.4rem' }}>⚡</span>
              <div>
                <strong>Animation fluide</strong>
                <p style={{ margin: 0, color: '#6b7280' }}>Navigation douce et responsive.</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '1.4rem' }}>✅</span>
              <div>
                <strong>Sécurité native</strong>
                <p style={{ margin: 0, color: '#6b7280' }}>Connexion sécurisée au backend.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default LoginPage
