import { useState } from 'react'
import { login as apiLogin } from '../services/api'
import { Lock, Mail, ArrowRight } from 'lucide-react'

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const user = await apiLogin(email, password)
      onLogin(user)
    } catch (err) {
      setError(err.message || 'Identifiants invalides')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div style={{
            width: 64, height: 64, margin: '0 auto',
            background: 'linear-gradient(135deg, var(--primary), var(--primary-container))',
            borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, fontWeight: 800, color: '#690006',
            boxShadow: '0 0 30px rgba(255,84,76,0.3)'
          }}>BZ</div>
          <h1>BNZ Connect</h1>
          <p>Industrial Management Platform</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label><Mail size={12} style={{ marginRight: 6 }} />Email</label>
            <input type="email" id="login-email" value={email} onChange={e => setEmail(e.target.value)} placeholder="votre.email@bnz.tn" required />
          </div>
          <div className="form-group">
            <label><Lock size={12} style={{ marginRight: 6 }} />Mot de passe</label>
            <input type="password" id="login-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          {error && <div style={{ color: 'var(--error)', fontSize: 13, marginBottom: 16 }}>{error}</div>}
          <button className="btn btn-primary" type="submit" id="login-btn"
            style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} disabled={loading}>
            {loading ? 'Connexion...' : <>Initialiser l'accès <ArrowRight size={16} /></>}
          </button>
          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--outline)' }}>
            <a href="#" style={{ color: 'var(--primary)', textDecoration: 'none' }}>Mot de passe oublié ?</a>
          </p>
        </form>

        <div style={{ marginTop: 28, padding: 16, background: 'var(--surface-container)', borderRadius: 12, fontSize: 12, color: 'var(--outline)' }}>
          <strong style={{ color: 'var(--on-surface)' }}>Accès démo :</strong><br />
          Email: <code style={{ color: 'var(--tertiary)' }}>oussema@bnz.tn</code> | Mot de passe: <code style={{ color: 'var(--tertiary)' }}>bnz</code>
        </div>
      </div>
    </div>
  )
}
