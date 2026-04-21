import { useState, useEffect } from 'react'
import { Settings, Calendar, Link, Unlink, ExternalLink, Save, Shield, Users, Cpu } from 'lucide-react'
import { getGoogleStatus, getGoogleConfig, saveGoogleConfig, getGoogleAuthUrl, getUsers, getMachines } from '../services/api'

export default function Parametres({ user }) {
  const [googleStatus, setGoogleStatus] = useState({ connected: false, configured: false })
  const [config, setConfig] = useState({ client_id: '', calendars: {} })
  const [saving, setSaving] = useState(false)
  const [users, setUsers] = useState([])
  const [machines, setMachines] = useState([])
  const [tab, setTab] = useState('google')

  useEffect(() => {
    getGoogleStatus().then(setGoogleStatus).catch(() => {})
    getGoogleConfig().then(setConfig).catch(() => {})
    getUsers().then(setUsers).catch(() => {})
    getMachines().then(setMachines).catch(() => {})
  }, [])

  const handleSaveConfig = async () => {
    setSaving(true)
    try {
      await saveGoogleConfig(config)
      const status = await getGoogleStatus()
      setGoogleStatus(status)
    } catch (e) {}
    setSaving(false)
  }

  const handleConnect = async () => {
    try {
      const { url } = await getGoogleAuthUrl()
      window.open(url, '_blank', 'width=600,height=700')
    } catch (e) {
      alert(e.message)
    }
  }

  const isAdmin = user.role === 'Responsable'

  const TABS = [
    { id: 'google', label: 'Google Calendar', icon: Calendar },
    { id: 'users', label: 'Utilisateurs', icon: Users },
    { id: 'machines', label: 'Machines', icon: Cpu },
  ]

  return (
    <div>
      <div className="page-header">
        <div><h2>Paramètres</h2><p>Configuration du système BNZ Connect</p></div>
      </div>

      {/* Tabs */}
      <div className="flex gap-8" style={{ marginBottom: 24 }}>
        {TABS.map(t => (
          <button key={t.id} className={`btn btn-sm ${tab === t.id ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab(t.id)}>
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {/* Google Calendar Tab */}
      {tab === 'google' && (
        <div>
          {/* Connection Status */}
          <div className="glass-card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="flex items-center gap-16">
                <div style={{
                  width: 48, height: 48, borderRadius: 12,
                  background: googleStatus.connected ? 'rgba(67,160,71,0.15)' : 'rgba(255,179,0,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {googleStatus.connected ? <Link size={22} color="#66bb6a" /> : <Unlink size={22} color="#FFB300" />}
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>
                    Google Calendar {googleStatus.connected ? 'Connecté' : 'Non connecté'}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--outline)' }}>
                    {googleStatus.connected
                      ? 'Les événements sont synchronisés automatiquement'
                      : 'Configurez vos identifiants Google Cloud pour activer la synchronisation'}
                  </div>
                </div>
              </div>
              {googleStatus.configured && !googleStatus.connected && (
                <button className="btn btn-primary" onClick={handleConnect}>
                  <ExternalLink size={16} /> Autoriser Google
                </button>
              )}
              {googleStatus.connected && (
                <div className="status-badge status-done"><span className="dot"></span>Synchronisé</div>
              )}
            </div>
          </div>

          {/* Configuration */}
          {isAdmin && (
            <div className="glass-card" style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>
                <Settings size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                Configuration OAuth2
              </h3>
              <div style={{
                padding: 12, background: 'rgba(114,212,239,0.08)', borderRadius: 8,
                fontSize: 13, color: 'var(--tertiary)', marginBottom: 20,
                lineHeight: 1.6
              }}>
                <strong>Instructions :</strong><br />
                1. Allez sur <a href="https://console.cloud.google.com" target="_blank" style={{ color: 'var(--primary)' }}>console.cloud.google.com</a><br />
                2. Créez un projet → Activez "Google Calendar API"<br />
                3. Créez des identifiants OAuth 2.0 (type: Application Web)<br />
                4. Ajoutez <code style={{ background: 'var(--surface-high)', padding: '2px 6px', borderRadius: 4 }}>http://localhost:3001/api/google/callback</code> comme URI de redirection<br />
                5. Copiez le Client ID et Client Secret ci-dessous
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label>Client ID</label>
                  <input placeholder="xxx.apps.googleusercontent.com" value={config.client_id || ''}
                    onChange={e => setConfig({ ...config, client_id: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Client Secret</label>
                  <input type="password" placeholder="GOCSPX-xxx"
                    onChange={e => setConfig({ ...config, client_secret: e.target.value })} />
                </div>
              </div>

              <h4 style={{ fontSize: 14, fontWeight: 600, margin: '24px 0 12px', color: 'var(--outline)' }}>
                IDs des Calendriers par Département (optionnel)
              </h4>
              <div className="grid-2">
                {['maintenance', 'logistique', 'it', 'nettoyage'].map(dept => (
                  <div className="form-group" key={dept}>
                    <label>{dept.charAt(0).toUpperCase() + dept.slice(1)}</label>
                    <input placeholder={`${dept}@group.calendar.google.com`}
                      value={config.calendars?.[dept] || ''}
                      onChange={e => setConfig({
                        ...config,
                        calendars: { ...config.calendars, [dept]: e.target.value }
                      })} />
                  </div>
                ))}
              </div>

              <button className="btn btn-primary" onClick={handleSaveConfig} disabled={saving} style={{ marginTop: 16 }}>
                <Save size={16} /> {saving ? 'Enregistrement...' : 'Enregistrer la configuration'}
              </button>
            </div>
          )}

          {!isAdmin && (
            <div className="glass-card">
              <div className="flex items-center gap-12">
                <Shield size={20} color="var(--outline)" />
                <span style={{ color: 'var(--outline)' }}>Seuls les responsables peuvent configurer Google Calendar.</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="glass-card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Utilisateurs du système</h3>
          <table className="data-table">
            <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Département</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td className="flex items-center gap-8">
                    <div className="user-avatar" style={{ width: 28, height: 28, fontSize: 10 }}>{u.initials}</div>
                    <span style={{ fontWeight: 600 }}>{u.name}</span>
                  </td>
                  <td style={{ color: 'var(--tertiary)' }}>{u.email}</td>
                  <td><span className={`dept-tag dept-${u.role === 'Responsable' ? 'maintenance' : u.role === 'Logistique' ? 'logistique' : u.role === 'IT' ? 'it' : 'nettoyage'}`}>{u.role}</span></td>
                  <td>{u.dept}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Machines Tab */}
      {tab === 'machines' && (
        <div className="glass-card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Parc Machines</h3>
          <table className="data-table">
            <thead><tr><th>ID</th><th>Nom</th><th>Type</th><th>Statut</th></tr></thead>
            <tbody>
              {machines.map(m => (
                <tr key={m.id}>
                  <td style={{ fontWeight: 700 }}>{m.id}</td>
                  <td>{m.name}</td>
                  <td><span className={`dept-tag ${m.type === 'CNC' ? 'dept-it' : 'dept-logistique'}`}>{m.type}</span></td>
                  <td>
                    <div className="flex items-center gap-8">
                      <div style={{
                        width: 10, height: 10, borderRadius: '50%',
                        background: m.status === 'active' ? '#66bb6a' : m.status === 'panne' ? '#ff6b6b' : '#FFB300',
                        boxShadow: `0 0 8px ${m.status === 'active' ? '#66bb6a' : m.status === 'panne' ? '#ff6b6b' : '#FFB300'}`
                      }}></div>
                      {m.status === 'active' ? 'Actif' : m.status === 'panne' ? 'En panne' : 'Maintenance'}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
